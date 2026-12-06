import * as THREE from 'three';

/**
 * Procedural 3D Staunton Chess Pieces.
 * Assembled as 3-12 part composite THREE.Group meshes with LatheGeometry,
 * ExtrudeGeometry, TorusGeometry, and SphereGeometry.
 * Bottom-center pivoted so y=0 rests flush on the chessboard square.
 */

export type PieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k';

/**
 * Creates standard Staunton base profile used across pieces
 */
function createBasePoints(radius: number = 0.42, height: number = 0.22): THREE.Vector2[] {
  const points: THREE.Vector2[] = [];
  // Bottom felt ring
  points.push(new THREE.Vector2(0, 0));
  points.push(new THREE.Vector2(radius, 0));
  points.push(new THREE.Vector2(radius * 0.98, height * 0.25));
  points.push(new THREE.Vector2(radius * 0.94, height * 0.45));
  points.push(new THREE.Vector2(radius * 0.82, height * 0.55)); // Tier step
  points.push(new THREE.Vector2(radius * 0.85, height * 0.75)); // Second bead
  points.push(new THREE.Vector2(radius * 0.72, height * 0.9));
  points.push(new THREE.Vector2(radius * 0.62, height));
  return points;
}

/**
 * PAWN (Height ~ 1.35)
 * 4 parts: Tiered Base + Tapered Stem + Torus Collar + Head Sphere
 */
export function createPawnGeometry(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'piece_pawn';

  // 1. Base + stem (lathe)
  const lathePoints: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.38, 0),
    new THREE.Vector2(0.38, 0.08),
    new THREE.Vector2(0.34, 0.16),
    new THREE.Vector2(0.36, 0.22),
    new THREE.Vector2(0.31, 0.28),
    new THREE.Vector2(0.24, 0.45),
    new THREE.Vector2(0.18, 0.75),
    new THREE.Vector2(0.16, 0.92),
    new THREE.Vector2(0.24, 0.96),
    new THREE.Vector2(0.25, 1.02),
    new THREE.Vector2(0.18, 1.05),
    new THREE.Vector2(0, 1.05),
  ];
  const bodyGeo = new THREE.LatheGeometry(lathePoints, 32);
  const bodyMesh = new THREE.Mesh(bodyGeo);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // 2. Collar ring
  const collarGeo = new THREE.TorusGeometry(0.22, 0.04, 16, 32);
  collarGeo.rotateX(Math.PI / 2);
  collarGeo.translate(0, 0.98, 0);
  const collarMesh = new THREE.Mesh(collarGeo);
  collarMesh.castShadow = true;
  group.add(collarMesh);

  // 3. Head Sphere
  const headGeo = new THREE.SphereGeometry(0.26, 32, 24);
  headGeo.translate(0, 1.22, 0);
  const headMesh = new THREE.Mesh(headGeo);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  group.add(headMesh);

  return group;
}

/**
 * ROOK (Height ~ 1.55)
 * 5 parts: Stepped Base + Fluted Tapered Column + Turret Platform + Battlements Ring + Hollow core
 */
export function createRookGeometry(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'piece_rook';

  // 1. Base & Stem Lathe
  const lathePoints: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.44, 0),
    new THREE.Vector2(0.44, 0.1),
    new THREE.Vector2(0.39, 0.22),
    new THREE.Vector2(0.41, 0.28),
    new THREE.Vector2(0.34, 0.35),
    new THREE.Vector2(0.28, 0.7),
    new THREE.Vector2(0.26, 1.05),
    new THREE.Vector2(0.35, 1.15),
    new THREE.Vector2(0.38, 1.25),
    new THREE.Vector2(0.32, 1.25),
    new THREE.Vector2(0.22, 1.25),
    new THREE.Vector2(0, 1.25),
  ];
  const stemGeo = new THREE.LatheGeometry(lathePoints, 32);
  const stemMesh = new THREE.Mesh(stemGeo);
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  group.add(stemMesh);

  // 2. Turret Platform Collar
  const platformGeo = new THREE.CylinderGeometry(0.38, 0.35, 0.08, 32);
  platformGeo.translate(0, 1.22, 0);
  const platformMesh = new THREE.Mesh(platformGeo);
  platformMesh.castShadow = true;
  group.add(platformMesh);

  // 3. Castle Parapet Battlements (4 crenellations with gaps)
  const numMerlons = 4;
  for (let i = 0; i < numMerlons; i++) {
    const angle = (i * Math.PI * 2) / numMerlons;
    const merlonGeo = new THREE.BoxGeometry(0.18, 0.26, 0.14);
    const radius = 0.28;
    merlonGeo.translate(0, 1.4, radius);
    merlonGeo.rotateY(angle);
    const merlonMesh = new THREE.Mesh(merlonGeo);
    merlonMesh.castShadow = true;
    merlonMesh.receiveShadow = true;
    group.add(merlonMesh);
  }

  // 4. Parapet Rim Ring
  const rimGeo = new THREE.TorusGeometry(0.32, 0.035, 12, 32);
  rimGeo.rotateX(Math.PI / 2);
  rimGeo.translate(0, 1.28, 0);
  const rimMesh = new THREE.Mesh(rimGeo);
  group.add(rimMesh);

  return group;
}

/**
 * KNIGHT (Height ~ 1.7)
 * 6 parts: Tiered Pedestal + Sculpted Horse Body/Neck + Mane + Muzzle/Head + Ears + Nostril/Eye accents
 */
export function createKnightGeometry(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'piece_knight';

  // 1. Pedestal Base
  const basePoints = createBasePoints(0.42, 0.35);
  const baseGeo = new THREE.LatheGeometry(basePoints, 32);
  const baseMesh = new THREE.Mesh(baseGeo);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // 2. Horse Neck and Head (Extruded 2D beveled profile)
  const horseShape = new THREE.Shape();
  // Start at base collar center-back
  horseShape.moveTo(-0.16, 0.35);
  horseShape.quadraticCurveTo(-0.25, 0.7, -0.22, 1.1); // Arched back mane
  horseShape.lineTo(-0.2, 1.42); // Ear base back
  horseShape.lineTo(-0.16, 1.62); // Ear tip
  horseShape.lineTo(-0.1, 1.45); // Forehead
  horseShape.quadraticCurveTo(0.1, 1.4, 0.24, 1.26); // Snout bridge
  horseShape.quadraticCurveTo(0.34, 1.16, 0.32, 1.02); // Nose muzzle
  horseShape.lineTo(0.24, 0.98); // Lower jaw
  horseShape.quadraticCurveTo(0.12, 1.02, 0.05, 0.92); // Throat under-chin
  horseShape.quadraticCurveTo(0.08, 0.65, 0.14, 0.35); // Chest
  horseShape.closePath();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    steps: 1,
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelOffset: 0,
    bevelSegments: 4,
  };

  const horseGeo = new THREE.ExtrudeGeometry(horseShape, extrudeSettings);
  horseGeo.translate(0, 0, -0.17); // Center depth
  const horseMesh = new THREE.Mesh(horseGeo);
  horseMesh.castShadow = true;
  horseMesh.receiveShadow = true;
  group.add(horseMesh);

  // 3. Mane Ridges (Accent detail on back curve)
  for (let i = 0; i < 4; i++) {
    const yPos = 0.75 + i * 0.16;
    const ridgeGeo = new THREE.BoxGeometry(0.08, 0.07, 0.22);
    ridgeGeo.rotateZ(0.25);
    ridgeGeo.translate(-0.24, yPos, 0);
    const ridgeMesh = new THREE.Mesh(ridgeGeo);
    ridgeMesh.castShadow = true;
    group.add(ridgeMesh);
  }

  // 4. Left and Right Eye Accents
  const eyeGeoL = new THREE.SphereGeometry(0.035, 12, 12);
  eyeGeoL.translate(0.06, 1.26, 0.17);
  const eyeMeshL = new THREE.Mesh(eyeGeoL);
  group.add(eyeMeshL);

  const eyeGeoR = new THREE.SphereGeometry(0.035, 12, 12);
  eyeGeoR.translate(0.06, 1.26, -0.17);
  const eyeMeshR = new THREE.Mesh(eyeGeoR);
  group.add(eyeMeshR);

  return group;
}

/**
 * BISHOP (Height ~ 1.8)
 * 5 parts: Stepped Base + Graceful Tapered Body + Collar Ring + Mitre Head with Sliced Slit + Finial Ball
 */
export function createBishopGeometry(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'piece_bishop';

  // 1. Base and Lower Shaft
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.42, 0),
    new THREE.Vector2(0.42, 0.09),
    new THREE.Vector2(0.38, 0.18),
    new THREE.Vector2(0.4, 0.24),
    new THREE.Vector2(0.32, 0.32),
    new THREE.Vector2(0.24, 0.65),
    new THREE.Vector2(0.18, 1.05),
    new THREE.Vector2(0.26, 1.12),
    new THREE.Vector2(0.27, 1.18),
    new THREE.Vector2(0.2, 1.22),
    new THREE.Vector2(0, 1.22),
  ];
  const baseGeo = new THREE.LatheGeometry(points, 32);
  const baseMesh = new THREE.Mesh(baseGeo);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // 2. Collar Bead
  const collarGeo = new THREE.TorusGeometry(0.25, 0.045, 16, 32);
  collarGeo.rotateX(Math.PI / 2);
  collarGeo.translate(0, 1.16, 0);
  const collarMesh = new THREE.Mesh(collarGeo);
  collarMesh.castShadow = true;
  group.add(collarMesh);

  // 3. Mitre Oval Head (Elongated teardrop / capsule)
  const mitrePoints: THREE.Vector2[] = [
    new THREE.Vector2(0, 1.22),
    new THREE.Vector2(0.19, 1.24),
    new THREE.Vector2(0.26, 1.38),
    new THREE.Vector2(0.24, 1.54),
    new THREE.Vector2(0.14, 1.68),
    new THREE.Vector2(0.04, 1.74),
    new THREE.Vector2(0, 1.75),
  ];
  const mitreGeo = new THREE.LatheGeometry(mitrePoints, 32);
  const mitreMesh = new THREE.Mesh(mitreGeo);
  mitreMesh.castShadow = true;
  mitreMesh.receiveShadow = true;
  group.add(mitreMesh);

  // 4. Iconic Mitre Diagonal Cut Slit (Dark indented accent wedge)
  const slitGeo = new THREE.BoxGeometry(0.08, 0.35, 0.32);
  slitGeo.rotateZ(Math.PI / 4.2);
  slitGeo.translate(0.16, 1.52, 0);
  const slitMesh = new THREE.Mesh(slitGeo);
  group.add(slitMesh);

  // 5. Finial Spherical Apex
  const apexGeo = new THREE.SphereGeometry(0.075, 20, 16);
  apexGeo.translate(0, 1.82, 0);
  const apexMesh = new THREE.Mesh(apexGeo);
  apexMesh.castShadow = true;
  group.add(apexMesh);

  return group;
}

/**
 * QUEEN (Height ~ 2.05)
 * 6 parts: Wide Stepped Base + Curvaceous Column + Waist Ring + Radiating Coronet + Apex Orb
 */
export function createQueenGeometry(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'piece_queen';

  // 1. Base and Fluted Stem
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.46, 0),
    new THREE.Vector2(0.46, 0.1),
    new THREE.Vector2(0.41, 0.22),
    new THREE.Vector2(0.43, 0.28),
    new THREE.Vector2(0.35, 0.38),
    new THREE.Vector2(0.26, 0.75),
    new THREE.Vector2(0.2, 1.25),
    new THREE.Vector2(0.28, 1.36),
    new THREE.Vector2(0.3, 1.44),
    new THREE.Vector2(0.23, 1.5),
    new THREE.Vector2(0, 1.5),
  ];
  const stemGeo = new THREE.LatheGeometry(points, 32);
  const stemMesh = new THREE.Mesh(stemGeo);
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  group.add(stemMesh);

  // 2. Waist Collar
  const waistGeo = new THREE.TorusGeometry(0.28, 0.045, 16, 32);
  waistGeo.rotateX(Math.PI / 2);
  waistGeo.translate(0, 1.42, 0);
  const waistMesh = new THREE.Mesh(waistGeo);
  group.add(waistMesh);

  // 3. Coronet Bowl
  const bowlPoints: THREE.Vector2[] = [
    new THREE.Vector2(0, 1.5),
    new THREE.Vector2(0.23, 1.5),
    new THREE.Vector2(0.32, 1.68),
    new THREE.Vector2(0.36, 1.84),
    new THREE.Vector2(0.32, 1.88),
    new THREE.Vector2(0.26, 1.88),
    new THREE.Vector2(0.12, 1.82),
    new THREE.Vector2(0, 1.82),
  ];
  const bowlGeo = new THREE.LatheGeometry(bowlPoints, 32);
  const bowlMesh = new THREE.Mesh(bowlGeo);
  bowlMesh.castShadow = true;
  bowlMesh.receiveShadow = true;
  group.add(bowlMesh);

  // 4. Coronet Spikes / Petals (8 radial crowns)
  const numSpikes = 8;
  for (let i = 0; i < numSpikes; i++) {
    const angle = (i * Math.PI * 2) / numSpikes;
    const spikeGeo = new THREE.ConeGeometry(0.045, 0.12, 8);
    const radius = 0.34;
    spikeGeo.translate(0, 1.94, radius);
    spikeGeo.rotateY(angle);
    const spikeMesh = new THREE.Mesh(spikeGeo);
    spikeMesh.castShadow = true;
    group.add(spikeMesh);
  }

  // 5. Crown Finial Center Orb
  const crownOrbGeo = new THREE.SphereGeometry(0.09, 20, 16);
  crownOrbGeo.translate(0, 1.95, 0);
  const crownOrbMesh = new THREE.Mesh(crownOrbGeo);
  crownOrbMesh.castShadow = true;
  group.add(crownOrbMesh);

  return group;
}

/**
 * KING (Height ~ 2.25)
 * 7 parts: Regal Tiered Base + Tower Column + Capital Collar + Royal Coronet + Finial Maltese Cross
 */
export function createKingGeometry(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'piece_king';

  // 1. Heavy Royal Base & Stem
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.48, 0),
    new THREE.Vector2(0.48, 0.11),
    new THREE.Vector2(0.43, 0.24),
    new THREE.Vector2(0.45, 0.3),
    new THREE.Vector2(0.37, 0.42),
    new THREE.Vector2(0.28, 0.85),
    new THREE.Vector2(0.23, 1.35),
    new THREE.Vector2(0.32, 1.48),
    new THREE.Vector2(0.34, 1.56),
    new THREE.Vector2(0.26, 1.62),
    new THREE.Vector2(0, 1.62),
  ];
  const stemGeo = new THREE.LatheGeometry(points, 32);
  const stemMesh = new THREE.Mesh(stemGeo);
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  group.add(stemMesh);

  // 2. Capital Torus Collar
  const capitalGeo = new THREE.TorusGeometry(0.32, 0.05, 16, 32);
  capitalGeo.rotateX(Math.PI / 2);
  capitalGeo.translate(0, 1.54, 0);
  const capitalMesh = new THREE.Mesh(capitalGeo);
  group.add(capitalMesh);

  // 3. Royal Pavilion Dome / Cap
  const domePoints: THREE.Vector2[] = [
    new THREE.Vector2(0, 1.62),
    new THREE.Vector2(0.25, 1.62),
    new THREE.Vector2(0.35, 1.78),
    new THREE.Vector2(0.36, 1.92),
    new THREE.Vector2(0.24, 2.02),
    new THREE.Vector2(0.12, 2.06),
    new THREE.Vector2(0, 2.06),
  ];
  const domeGeo = new THREE.LatheGeometry(domePoints, 32);
  const domeMesh = new THREE.Mesh(domeGeo);
  domeMesh.castShadow = true;
  domeMesh.receiveShadow = true;
  group.add(domeMesh);

  // 4. Cross Base Mount
  const crossMountGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.08, 16);
  crossMountGeo.translate(0, 2.08, 0);
  const crossMountMesh = new THREE.Mesh(crossMountGeo);
  group.add(crossMountMesh);

  // 5. Maltese Cross (Vertical bar)
  const crossVGeo = new THREE.BoxGeometry(0.08, 0.28, 0.07);
  crossVGeo.translate(0, 2.22, 0);
  const crossVMesh = new THREE.Mesh(crossVGeo);
  crossVMesh.castShadow = true;
  group.add(crossVMesh);

  // 6. Maltese Cross (Horizontal bar)
  const crossHGeo = new THREE.BoxGeometry(0.24, 0.08, 0.07);
  crossHGeo.translate(0, 2.24, 0);
  const crossHMesh = new THREE.Mesh(crossHGeo);
  crossHMesh.castShadow = true;
  group.add(crossHMesh);

  return group;
}

const pieceTemplateCache = new Map<string, THREE.Group>();

/**
 * Factory creating piece group by type (cached template cloning shares BufferGeometry across all 32 pieces)
 */
export function createPieceMeshGroup(type: PieceType): THREE.Group {
  const key = type.toLowerCase();
  let template = pieceTemplateCache.get(key);

  if (!template) {
    switch (key) {
      case 'p':
        template = createPawnGeometry();
        break;
      case 'r':
        template = createRookGeometry();
        break;
      case 'n':
        template = createKnightGeometry();
        break;
      case 'b':
        template = createBishopGeometry();
        break;
      case 'q':
        template = createQueenGeometry();
        break;
      case 'k':
        template = createKingGeometry();
        break;
      default:
        template = createPawnGeometry();
    }
    pieceTemplateCache.set(key, template);
  }

  return template.clone();
}
