import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BoardThemeId, CameraPreset, PlayerColor } from '../chess/types';
import { createPieceMeshGroup, PieceType } from './proceduralPieces';
import { createThemeMaterials, ThemeMaterials } from './materials';
import { createBoardCoordinatesTexture, createContactShadowTexture } from './proceduralTextures';

// Square size and board dimensions
const SQ_SIZE = 1.2;
const HALF_BOARD = (8 * SQ_SIZE) / 2; // 4.8

export interface SquareCoord {
  file: number; // 0 to 7 (a to h)
  rank: number; // 0 to 7 (1 to 8)
  algebraic: string; // 'e4', etc.
}

export interface PieceObject {
  id: string;
  type: PieceType;
  color: PlayerColor;
  square: string; // 'e4'
  mesh: THREE.Group;
  currentPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  isMoving: boolean;
  moveProgress: number;
  startPos: THREE.Vector3;
}

export class ChessSceneManager {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private isSoftwareGl: boolean;
  private frameId: number = 0;
  private clock: THREE.Clock;

  // Materials & Themes
  private currentTheme: BoardThemeId = 'classical';
  private materials: ThemeMaterials;

  // Board & Pieces state
  private boardSquares: Map<string, THREE.Mesh> = new Map();
  private pieces: Map<string, PieceObject> = new Map();
  private squareHighlightMeshes: THREE.Mesh[] = [];
  private lastMoveHighlights: THREE.Mesh[] = [];
  private checkHighlightMesh: THREE.Mesh | null = null;
  private checkAlertRing: THREE.Mesh | null = null;
  private hintHighlightMeshes: THREE.Mesh[] = [];
  private capturedTrayPieces: THREE.Group[] = [];

  // Interaction
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2(-999, -999);
  private selectedSquare: string | null = null;
  private legalTargetSquares: string[] = [];
  private onSquareClickCallback?: (square: string) => void;

  // Camera presets animation & lock state
  private targetCameraPos = new THREE.Vector3(0, 9.5, 10.5);
  private targetCameraLookAt = new THREE.Vector3(0, 0, 0);
  private currentLookAt = new THREE.Vector3(0, 0, 0);
  private isCameraTransitioning: boolean = false;
  private isCameraLocked: boolean = true;
  private elevatedPieceSquare: string | null = null;

  constructor(container: HTMLElement, onSquareClick: (sq: string) => void) {
    this.container = container;
    this.onSquareClickCallback = onSquareClick;
    this.clock = new THREE.Clock();

    // 1. Detect Software WebGL
    this.isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    // 2. Initialize Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    container.appendChild(this.renderer.domElement);

    // 3. Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    this.camera.position.set(0, 9.5, 10.5);

    // 4. Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05; // Prevent dipping beneath table
    this.controls.minDistance = 5;
    this.controls.maxDistance = 24;
    this.controls.target.set(0, 0, 0);

    // Lock board in place by default so touches move pieces instead of rotating whole board
    this.controls.enableRotate = false;
    this.controls.enablePan = false;
    this.controls.enableZoom = true;

    // Cancel camera animation when user interacts
    this.controls.addEventListener('start', () => {
      this.isCameraTransitioning = false;
    });

    // 5. Studio Environment & Lighting
    this.setupEnvironmentAndLighting();

    // 6. Materials
    this.materials = createThemeMaterials(this.currentTheme, this.isSoftwareGl);
    this.scene.background = this.materials.tableBackground;

    // 7. Build Board & Table
    this.buildTableAndBoard();

    // 8. Event Listeners
    this.setupEventListeners();

    // 9. Start Render Loop
    this.startLoop();
  }

  private setupEnvironmentAndLighting() {
    // PMREM Room Environment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Hemisphere light (warm key / cool sky balance)
    const hemiLight = new THREE.HemisphereLight(0xfff7e6, 0x1a2636, 0.85);
    hemiLight.position.set(0, 20, 0);
    this.scene.add(hemiLight);

    // Key Directional Light (Warm sunlight caster)
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.6);
    keyLight.position.set(7, 14, 8);
    keyLight.castShadow = !this.isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 30;
      const d = 8.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    // Fill Directional Light (Cool contrast opposite side)
    const fillLight = new THREE.DirectionalLight(0x90b4d6, 0.7);
    fillLight.position.set(-8, 10, -8);
    this.scene.add(fillLight);

    // Subtle center top soft accent
    const topAccent = new THREE.PointLight(0xffffff, 0.4, 25);
    topAccent.position.set(0, 6, 0);
    this.scene.add(topAccent);
  }

  private buildTableAndBoard() {
    // 1. Table Top Surface
    const tableGeo = new THREE.BoxGeometry(26, 0.8, 26);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x141210,
      roughness: 0.5,
      metalness: 0.1,
    });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.y = -0.45;
    tableMesh.receiveShadow = true;
    this.scene.add(tableMesh);

    // 2. Soft Contact Shadow directly beneath chess board
    const shadowGeo = new THREE.PlaneGeometry(13, 13);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    });
    const boardShadow = new THREE.Mesh(shadowGeo, shadowMat);
    boardShadow.rotation.x = -Math.PI / 2;
    boardShadow.position.y = 0.005;
    this.scene.add(boardShadow);

    // 3. Wooden / Metal Border Plinth (Chamfered Bevel Frame)
    const frameGeo = new THREE.BoxGeometry(11.2, 0.55, 11.2);
    const frameMesh = new THREE.Mesh(frameGeo, this.materials.boardFrame);
    frameMesh.position.y = 0.27;
    frameMesh.castShadow = true;
    frameMesh.receiveShadow = true;
    this.scene.add(frameMesh);

    // 4. Inset Coordinate Border Trim
    const coordTrimGeo = new THREE.PlaneGeometry(10.2, 10.2);
    const coordMat = new THREE.MeshBasicMaterial({
      map: createBoardCoordinatesTexture(),
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const coordMesh = new THREE.Mesh(coordTrimGeo, coordMat);
    coordMesh.rotation.x = -Math.PI / 2;
    coordMesh.position.y = 0.552;
    this.scene.add(coordMesh);

    // 5. 64 Chess Squares
    const squareGeo = new THREE.BoxGeometry(SQ_SIZE, 0.08, SQ_SIZE);

    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const isDark = (file + rank) % 2 === 0;
        const mat = isDark ? this.materials.darkSquare : this.materials.lightSquare;
        const squareMesh = new THREE.Mesh(squareGeo, mat);

        const x = (file - 3.5) * SQ_SIZE;
        // rank 0 is '1' (White side, +z), rank 7 is '8' (Black side, -z)
        const z = (3.5 - rank) * SQ_SIZE;

        squareMesh.position.set(x, 0.54, z);
        squareMesh.receiveShadow = true;

        const algebraic = `${String.fromCharCode(97 + file)}${rank + 1}`;
        squareMesh.name = `square_${algebraic}`;
        squareMesh.userData = { square: algebraic, file, rank };

        this.scene.add(squareMesh);
        this.boardSquares.set(algebraic, squareMesh);
      }
    }

    // 6. Velvet Captured Pieces Trays (Flanking Left & Right)
    this.buildGraveyardTrays();
  }

  private buildGraveyardTrays() {
    const trayGeo = new THREE.BoxGeometry(2.2, 0.2, 8.8);
    const trayMat = new THREE.MeshStandardMaterial({
      color: 0x111317,
      roughness: 0.7,
      metalness: 0.1,
    });

    // Left Tray (White's captures)
    const leftTray = new THREE.Mesh(trayGeo, trayMat);
    leftTray.position.set(-6.8, 0.1, 0);
    leftTray.receiveShadow = true;
    this.scene.add(leftTray);

    // Right Tray (Black's captures)
    const rightTray = new THREE.Mesh(trayGeo, trayMat);
    rightTray.position.set(6.8, 0.1, 0);
    rightTray.receiveShadow = true;
    this.scene.add(rightTray);
  }

  /**
   * Convert algebraic notation ('e4') to 3D world coordinates on board surface
   */
  public squareToWorldPos(algebraic: string): THREE.Vector3 {
    const file = algebraic.charCodeAt(0) - 97; // 0 to 7
    const rank = parseInt(algebraic[1], 10) - 1; // 0 to 7

    const x = (file - 3.5) * SQ_SIZE;
    const z = (3.5 - rank) * SQ_SIZE;
    return new THREE.Vector3(x, 0.58, z);
  }

  /**
   * Apply material to piece group hierarchy
   */
  private applyPieceMaterial(pieceGroup: THREE.Group, color: PlayerColor) {
    const mat = color === 'w' ? this.materials.whitePiece : this.materials.blackPiece;
    pieceGroup.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = mat;
        child.castShadow = !this.isSoftwareGl;
        child.receiveShadow = true;
      }
    });
  }

  /**
   * Sync complete board state from FEN or piece positions
   */
  public syncBoard(boardState: (null | { type: string; color: string })[][]) {
    // Collect occupied squares
    const occupied = new Set<string>();

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = boardState[r][c];
        const algebraic = `${String.fromCharCode(97 + c)}${8 - r}`;

        if (piece) {
          occupied.add(algebraic);
          const pieceId = `${piece.color}_${piece.type}_${algebraic}`;
          const existing = this.pieces.get(algebraic);

          if (existing && existing.type === piece.type && existing.color === piece.color) {
            // Same piece still on this square, update position cleanly
            const worldPos = this.squareToWorldPos(algebraic);
            if (!existing.isMoving) {
              existing.mesh.position.copy(worldPos);
              existing.currentPos.copy(worldPos);
              existing.targetPos.copy(worldPos);
            }
          } else {
            // Replace or spawn piece
            if (existing) {
              this.scene.remove(existing.mesh);
              this.pieces.delete(algebraic);
            }
            this.spawnPiece(piece.type as PieceType, piece.color as PlayerColor, algebraic);
          }
        }
      }
    }

    // Remove any ghost pieces no longer present
    for (const [sq, pieceObj] of this.pieces.entries()) {
      if (!occupied.has(sq) && !pieceObj.isMoving) {
        this.scene.remove(pieceObj.mesh);
        this.pieces.delete(sq);
      }
    }
  }

  private spawnPiece(type: PieceType, color: PlayerColor, square: string): PieceObject {
    const meshGroup = createPieceMeshGroup(type);
    this.applyPieceMaterial(meshGroup, color);

    const worldPos = this.squareToWorldPos(square);
    meshGroup.position.copy(worldPos);

    // Orientation: Knights face opponent
    if (type === 'n') {
      meshGroup.rotation.y = color === 'w' ? 0 : Math.PI;
    }

    meshGroup.name = `piece_${color}_${type}_${square}`;
    meshGroup.userData = { square, color, type };

    this.scene.add(meshGroup);

    const pieceObj: PieceObject = {
      id: `${color}_${type}_${square}`,
      type,
      color,
      square,
      mesh: meshGroup,
      currentPos: worldPos.clone(),
      targetPos: worldPos.clone(),
      isMoving: false,
      moveProgress: 1,
      startPos: worldPos.clone(),
    };

    this.pieces.set(square, pieceObj);
    return pieceObj;
  }

  /**
   * Animate a piece movement smoothly along a parabolic arc
   */
  public animateMove(from: string, to: string, onComplete?: () => void) {
    if (this.elevatedPieceSquare === from) {
      this.elevatedPieceSquare = null;
    }
    const piece = this.pieces.get(from);
    if (!piece) {
      if (onComplete) onComplete();
      return;
    }

    // Check if target has enemy piece to capture
    const captured = this.pieces.get(to);
    if (captured && captured !== piece) {
      // Animate capture kick-off to side tray
      this.animateCaptureToTray(captured);
      this.pieces.delete(to);
    }

    this.pieces.delete(from);
    piece.square = to;
    this.pieces.set(to, piece);

    piece.startPos.copy(piece.mesh.position);
    piece.targetPos.copy(this.squareToWorldPos(to));
    piece.isMoving = true;
    piece.moveProgress = 0;

    // Track onComplete
    const checkArrival = () => {
      if (!piece.isMoving) {
        if (onComplete) onComplete();
      } else {
        requestAnimationFrame(checkArrival);
      }
    };
    requestAnimationFrame(checkArrival);
  }

  private animateCaptureToTray(captured: PieceObject) {
    const isWhite = captured.color === 'w';
    const trayX = isWhite ? 6.8 : -6.8;
    const trayZ = (Math.random() - 0.5) * 6.5;

    const trayTarget = new THREE.Vector3(trayX, 0.22, trayZ);
    captured.startPos.copy(captured.mesh.position);
    captured.targetPos.copy(trayTarget);
    captured.isMoving = true;
    captured.moveProgress = 0;

    // Scale slightly down to fit tray neatly
    captured.mesh.scale.set(0.85, 0.85, 0.85);
    this.capturedTrayPieces.push(captured.mesh);
  }

  /**
   * Set square selection & legal move indicator beacons
   */
  public setSelectedSquare(sq: string | null, legalMoves: string[] = []) {
    // 1. Lower previously elevated piece back to resting board surface
    if (this.elevatedPieceSquare && this.elevatedPieceSquare !== sq) {
      const prevPiece = this.pieces.get(this.elevatedPieceSquare);
      if (prevPiece && !prevPiece.isMoving) {
        prevPiece.mesh.position.y = 0.58;
      }
      this.elevatedPieceSquare = null;
    }

    this.selectedSquare = sq;
    this.legalTargetSquares = legalMoves;

    // 2. Physically elevate selected piece (+0.32) for instant tactile confirmation
    if (sq) {
      const piece = this.pieces.get(sq);
      if (piece && !piece.isMoving) {
        piece.mesh.position.y = 0.58 + 0.32;
        this.elevatedPieceSquare = sq;
      }
    }

    this.rebuildHighlights();
  }

  public setLastMove(from: string | null, to: string | null) {
    // Clear last move rings
    this.lastMoveHighlights.forEach((m) => this.scene.remove(m));
    this.lastMoveHighlights = [];

    if (!from || !to) return;

    [from, to].forEach((sq) => {
      const pos = this.squareToWorldPos(sq);
      const ringGeo = new THREE.RingGeometry(0.35, 0.54, 32);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xe6b800,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(pos.x, 0.582, pos.z);
      ringMesh.userData = { square: sq };
      this.scene.add(ringMesh);
      this.lastMoveHighlights.push(ringMesh);
    });
  }

  public setCheckSquare(kingSquare: string | null, isCritical: boolean = false) {
    if (this.checkHighlightMesh) {
      this.scene.remove(this.checkHighlightMesh);
      this.checkHighlightMesh = null;
    }
    if (this.checkAlertRing) {
      this.scene.remove(this.checkAlertRing);
      this.checkAlertRing = null;
    }

    if (!kingSquare) return;

    const pos = this.squareToWorldPos(kingSquare);
    const geo = new THREE.CircleGeometry(0.56, 32);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: isCritical ? 0xff1e1e : 0xef4444,
      transparent: true,
      opacity: isCritical ? 0.75 : 0.5,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, 0.583, pos.z);
    mesh.userData = { square: kingSquare };
    this.scene.add(mesh);
    this.checkHighlightMesh = mesh;

    // Critical Check outer warning ring
    if (isCritical) {
      const ringGeo = new THREE.RingGeometry(0.58, 0.76, 32);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xff0000,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const alertRing = new THREE.Mesh(ringGeo, ringMat);
      alertRing.position.set(pos.x, 0.584, pos.z);
      alertRing.userData = { square: kingSquare };
      this.scene.add(alertRing);
      this.checkAlertRing = alertRing;
    }
  }

  /**
   * Highlight recommended opening or coach move (From -> To in radiant gold)
   */
  public setHintMove(from: string | null, to: string | null) {
    this.hintHighlightMeshes.forEach((m) => this.scene.remove(m));
    this.hintHighlightMeshes = [];

    if (!from || !to) return;

    // 1. Highlight source piece with warm gold beacon
    const fromPos = this.squareToWorldPos(from);
    const fromGeo = new THREE.RingGeometry(0.38, 0.56, 32);
    fromGeo.rotateX(-Math.PI / 2);
    const fromMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b, // Amber Gold
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const fromMesh = new THREE.Mesh(fromGeo, fromMat);
    fromMesh.position.set(fromPos.x, 0.585, fromPos.z);
    fromMesh.userData = { square: from };
    this.scene.add(fromMesh);
    this.hintHighlightMeshes.push(fromMesh);

    // 2. Highlight target square with luminous golden beacon
    const toPos = this.squareToWorldPos(to);
    const toGeo = new THREE.CircleGeometry(0.48, 32);
    toGeo.rotateX(-Math.PI / 2);
    const toMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24, // Bright Gold
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const toMesh = new THREE.Mesh(toGeo, toMat);
    toMesh.position.set(toPos.x, 0.585, toPos.z);
    toMesh.userData = { square: to };
    this.scene.add(toMesh);
    this.hintHighlightMeshes.push(toMesh);
  }

  private rebuildHighlights() {
    // Remove existing move highlights
    this.squareHighlightMeshes.forEach((mesh) => this.scene.remove(mesh));
    this.squareHighlightMeshes = [];

    // 1. Highlight selected piece square (soft blue glow)
    if (this.selectedSquare) {
      const pos = this.squareToWorldPos(this.selectedSquare);
      const selGeo = new THREE.PlaneGeometry(SQ_SIZE * 0.94, SQ_SIZE * 0.94);
      selGeo.rotateX(-Math.PI / 2);
      const selMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      });
      const selMesh = new THREE.Mesh(selGeo, selMat);
      selMesh.position.set(pos.x, 0.583, pos.z);
      selMesh.userData = { square: this.selectedSquare };
      this.scene.add(selMesh);
      this.squareHighlightMeshes.push(selMesh);
    }

    // 2. Highlight legal destinations (dots and rings with userData so tapping directly on them triggers move)
    for (const sq of this.legalTargetSquares) {
      const pos = this.squareToWorldPos(sq);
      const hasEnemyPiece = this.pieces.has(sq);

      if (hasEnemyPiece) {
        // Capture indicator: Pulsing corner/ring bracket
        const capGeo = new THREE.RingGeometry(0.38, 0.54, 32);
        capGeo.rotateX(-Math.PI / 2);
        const capMat = new THREE.MeshBasicMaterial({
          color: 0xf87171,
          transparent: true,
          opacity: 0.7,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const capMesh = new THREE.Mesh(capGeo, capMat);
        capMesh.position.set(pos.x, 0.584, pos.z);
        capMesh.userData = { square: sq };
        this.scene.add(capMesh);
        this.squareHighlightMeshes.push(capMesh);
      } else {
        // Quiet move: Centered hovering glowing dot
        const dotGeo = new THREE.CircleGeometry(0.24, 24);
        dotGeo.rotateX(-Math.PI / 2);
        const dotMat = new THREE.MeshBasicMaterial({
          color: 0x4ade80, // Emerald Green
          transparent: true,
          opacity: 0.7,
          depthWrite: false,
        });
        const dotMesh = new THREE.Mesh(dotGeo, dotMat);
        dotMesh.position.set(pos.x, 0.584, pos.z);
        dotMesh.userData = { square: sq };
        this.scene.add(dotMesh);
        this.squareHighlightMeshes.push(dotMesh);
      }
    }
  }

  /**
   * Lock camera in position so touches move pieces without board rotation
   */
  public setCameraLocked(locked: boolean) {
    this.isCameraLocked = locked;
    this.controls.enableRotate = !locked;
    this.controls.enablePan = !locked;
  }

  public getCameraLocked(): boolean {
    return this.isCameraLocked;
  }

  /**
   * Change Camera Perspective with silky smooth damping
   */
  public setCameraPreset(preset: CameraPreset) {
    if (preset === 'free') {
      this.isCameraTransitioning = false;
      this.setCameraLocked(false);
      return;
    }

    this.setCameraLocked(true);
    this.isCameraTransitioning = true;
    switch (preset) {
      case 'white':
        this.targetCameraPos.set(0, 9.2, 10.2);
        this.targetCameraLookAt.set(0, 0, 0);
        break;
      case 'black':
        this.targetCameraPos.set(0, 9.2, -10.2);
        this.targetCameraLookAt.set(0, 0, 0);
        break;
      case 'top-down':
        this.targetCameraPos.set(0, 14.5, 0.05);
        this.targetCameraLookAt.set(0, 0, 0);
        break;
      case 'cinematic':
        this.targetCameraPos.set(8.5, 7.5, 8.5);
        this.targetCameraLookAt.set(0, 0.3, 0);
        break;
    }
  }

  /**
   * Set theme materials dynamically
   */
  public setTheme(themeId: BoardThemeId) {
    this.currentTheme = themeId;
    this.materials = createThemeMaterials(themeId, this.isSoftwareGl);
    this.scene.background = this.materials.tableBackground;

    // Update board squares
    for (const [sq, squareMesh] of this.boardSquares.entries()) {
      const file = sq.charCodeAt(0) - 97;
      const rank = parseInt(sq[1], 10) - 1;
      const isDark = (file + rank) % 2 === 0;
      squareMesh.material = isDark ? this.materials.darkSquare : this.materials.lightSquare;
    }

    // Update all pieces
    for (const piece of this.pieces.values()) {
      this.applyPieceMaterial(piece.mesh, piece.color);
    }
  }

  /**
   * Precise raycaster hit test across highlighted destination dots, capture rings, pieces, and tiles
   */
  public getSquareAtPointer(clientX: number, clientY: number): string | null {
    const dom = this.renderer.domElement;
    const rect = dom.getBoundingClientRect();
    this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    const interactiveObjects: THREE.Object3D[] = [];
    // 1. Move highlight indicators (dots, capture rings) have top priority
    for (const hl of this.squareHighlightMeshes) {
      interactiveObjects.push(hl);
    }
    // 2. Hint beacons
    for (const hl of this.hintHighlightMeshes) {
      interactiveObjects.push(hl);
    }
    // 3. Pieces
    for (const p of this.pieces.values()) {
      interactiveObjects.push(p.mesh);
    }
    // 4. Board squares
    for (const sq of this.boardSquares.values()) {
      interactiveObjects.push(sq);
    }

    const intersects = this.raycaster.intersectObjects(interactiveObjects, true);
    if (intersects.length === 0) return null;

    for (const hit of intersects) {
      let curr: THREE.Object3D | null = hit.object;
      while (curr && curr !== this.scene) {
        if (curr.userData && typeof curr.userData.square === 'string') {
          return curr.userData.square;
        }
        curr = curr.parent;
      }
    }
    return null;
  }

  private setupEventListeners() {
    const dom = this.renderer.domElement;

    let startX = 0;
    let startY = 0;
    let downHitSquare: string | null = null;

    const onPointerDown = (e: PointerEvent) => {
      startX = e.clientX;
      startY = e.clientY;
      downHitSquare = this.getSquareAtPointer(e.clientX, e.clientY);

      // If user touches a chess piece, square, or highlight dot,
      // or camera is locked, disable OrbitControls so dragging/tapping never rotates the board!
      if (downHitSquare || this.isCameraLocked) {
        this.controls.enabled = false;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - startX, e.clientY - startY);

      // Re-enable controls if camera is unlocked
      this.controls.enabled = !this.isCameraLocked;

      // Tap / touch gesture detection (< 15px movement is considered a clean touch/click)
      if (dist < 15) {
        const upHitSquare = this.getSquareAtPointer(e.clientX, e.clientY);
        const clickedSquare = upHitSquare || downHitSquare;
        if (clickedSquare && this.onSquareClickCallback) {
          this.onSquareClickCallback(clickedSquare);
        }
      }
      downHitSquare = null;
    };

    const onPointerCancel = () => {
      this.controls.enabled = !this.isCameraLocked;
      downHitSquare = null;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerCancel);

    const onResize = () => {
      if (!this.container) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (w === 0 || h === 0) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    window.addEventListener('resize', onResize);
  }

  private startLoop() {
    const tick = () => {
      const delta = Math.min(this.clock.getDelta(), 0.1);

      // 1. Camera interpolation when transitioning
      if (this.isCameraTransitioning) {
        this.camera.position.lerp(this.targetCameraPos, delta * 4.5);
        this.currentLookAt.lerp(this.targetCameraLookAt, delta * 4.5);
        this.camera.lookAt(this.currentLookAt);
        this.controls.target.copy(this.currentLookAt);

        if (this.camera.position.distanceTo(this.targetCameraPos) < 0.05) {
          this.isCameraTransitioning = false;
        }
      } else {
        this.controls.update();
      }

      // 2. Animate pieces in motion
      for (const piece of this.pieces.values()) {
        if (piece.isMoving) {
          piece.moveProgress += delta * 3.2; // ~0.3s move duration
          const t = Math.min(piece.moveProgress, 1);

          // Ease in-out parabolic jump
          const x = THREE.MathUtils.lerp(piece.startPos.x, piece.targetPos.x, t);
          const z = THREE.MathUtils.lerp(piece.startPos.z, piece.targetPos.z, t);
          // Parabola arc: peak at t = 0.5 with height = 1.2
          const y = THREE.MathUtils.lerp(piece.startPos.y, piece.targetPos.y, t) + Math.sin(t * Math.PI) * 1.1;

          piece.mesh.position.set(x, y, z);

          if (t >= 1) {
            piece.mesh.position.copy(piece.targetPos);
            piece.isMoving = false;
          }
        }
      }

      // 3. Subtle floating pulse for active indicators
      const time = this.clock.getElapsedTime();
      for (const mesh of this.squareHighlightMeshes) {
        mesh.position.y = 0.584 + Math.sin(time * 6) * 0.015;
      }

      // 4. Luminous pulse for recommended hint beacons
      for (const hintMesh of this.hintHighlightMeshes) {
        const pulse = 1 + Math.sin(time * 7) * 0.08;
        hintMesh.scale.set(pulse, pulse, pulse);
        hintMesh.position.y = 0.585 + Math.sin(time * 6) * 0.02;
      }

      // 5. Critical check danger ring expansion ripple
      if (this.checkAlertRing) {
        const ringScale = 1 + (Math.sin(time * 8) + 1) * 0.12;
        this.checkAlertRing.scale.set(ringScale, ringScale, ringScale);
        (this.checkAlertRing.material as THREE.MeshBasicMaterial).opacity = 0.4 + Math.sin(time * 8) * 0.3;
      }

      this.renderer.render(this.scene, this.camera);
      this.frameId = requestAnimationFrame(tick);
    };

    this.frameId = requestAnimationFrame(tick);
  }

  public dispose() {
    cancelAnimationFrame(this.frameId);
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}
