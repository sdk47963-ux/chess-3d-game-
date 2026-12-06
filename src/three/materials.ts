import * as THREE from 'three';
import { BoardThemeId } from '../chess/types';
import { createWoodTexture, createMarbleTexture } from './proceduralTextures';

export interface ThemeMaterials {
  whitePiece: THREE.MeshPhysicalMaterial;
  blackPiece: THREE.MeshPhysicalMaterial;
  lightSquare: THREE.MeshStandardMaterial;
  darkSquare: THREE.MeshStandardMaterial;
  boardFrame: THREE.MeshStandardMaterial;
  tableBackground: THREE.Color;
  ambientColor: number;
}

let cachedWoodLight: THREE.CanvasTexture | null = null;
let cachedWoodDark: THREE.CanvasTexture | null = null;
let cachedMarbleLight: THREE.CanvasTexture | null = null;
let cachedMarbleDark: THREE.CanvasTexture | null = null;

function getWoodTextures() {
  if (!cachedWoodLight) cachedWoodLight = createWoodTexture(false);
  if (!cachedWoodDark) cachedWoodDark = createWoodTexture(true);
  return { woodLight: cachedWoodLight, woodDark: cachedWoodDark };
}

function getMarbleTextures() {
  if (!cachedMarbleLight) cachedMarbleLight = createMarbleTexture(false);
  if (!cachedMarbleDark) cachedMarbleDark = createMarbleTexture(true);
  return { marbleLight: cachedMarbleLight, marbleDark: cachedMarbleDark };
}

export function createThemeMaterials(
  themeId: BoardThemeId,
  isSoftwareGl: boolean
): ThemeMaterials {
  switch (themeId) {
    case 'luxury-metal': {
      const whitePiece = new THREE.MeshPhysicalMaterial({
        color: 0xf5d77f,
        metalness: 0.92,
        roughness: 0.16,
        clearcoat: isSoftwareGl ? 0 : 0.6,
        clearcoatRoughness: 0.1,
      });

      const blackPiece = new THREE.MeshPhysicalMaterial({
        color: 0x242830,
        metalness: 0.94,
        roughness: 0.22,
        clearcoat: isSoftwareGl ? 0 : 0.5,
        clearcoatRoughness: 0.15,
      });

      const lightSquare = new THREE.MeshStandardMaterial({
        color: 0xd8dde3,
        metalness: 0.7,
        roughness: 0.25,
      });

      const darkSquare = new THREE.MeshStandardMaterial({
        color: 0x1b1e23,
        metalness: 0.8,
        roughness: 0.3,
      });

      const boardFrame = new THREE.MeshStandardMaterial({
        color: 0xb58e38,
        metalness: 0.9,
        roughness: 0.2,
      });

      return {
        whitePiece,
        blackPiece,
        lightSquare,
        darkSquare,
        boardFrame,
        tableBackground: new THREE.Color(0x0a0c10),
        ambientColor: 0x1a202c,
      };
    }

    case 'royal-marble': {
      const { marbleLight, marbleDark } = getMarbleTextures();
      const whitePiece = new THREE.MeshPhysicalMaterial({
        color: 0xf4f6f8,
        map: marbleLight,
        metalness: 0.04,
        roughness: 0.15,
        clearcoat: isSoftwareGl ? 0 : 0.85,
        clearcoatRoughness: 0.1,
      });

      const blackPiece = new THREE.MeshPhysicalMaterial({
        color: 0x0d1f19,
        map: marbleDark,
        metalness: 0.08,
        roughness: 0.18,
        clearcoat: isSoftwareGl ? 0 : 0.85,
        clearcoatRoughness: 0.1,
      });

      const lightSquare = new THREE.MeshStandardMaterial({
        map: marbleLight,
        roughness: 0.2,
        metalness: 0.05,
      });

      const darkSquare = new THREE.MeshStandardMaterial({
        map: marbleDark,
        roughness: 0.2,
        metalness: 0.05,
      });

      const boardFrame = new THREE.MeshStandardMaterial({
        color: 0x16221c,
        metalness: 0.2,
        roughness: 0.3,
      });

      return {
        whitePiece,
        blackPiece,
        lightSquare,
        darkSquare,
        boardFrame,
        tableBackground: new THREE.Color(0x060c09),
        ambientColor: 0x0c1e17,
      };
    }

    case 'cyber-neon': {
      const whitePiece = new THREE.MeshPhysicalMaterial({
        color: 0xff8c00,
        emissive: 0xff6600,
        emissiveIntensity: 0.22,
        metalness: 0.3,
        roughness: 0.2,
        clearcoat: isSoftwareGl ? 0 : 0.5,
      });

      const blackPiece = new THREE.MeshPhysicalMaterial({
        color: 0x00d2d3,
        emissive: 0x0088cc,
        emissiveIntensity: 0.24,
        metalness: 0.3,
        roughness: 0.2,
        clearcoat: isSoftwareGl ? 0 : 0.5,
      });

      const lightSquare = new THREE.MeshStandardMaterial({
        color: 0x1f2430,
        roughness: 0.3,
        metalness: 0.6,
        emissive: 0xff8c00,
        emissiveIntensity: 0.06,
      });

      const darkSquare = new THREE.MeshStandardMaterial({
        color: 0x0d1117,
        roughness: 0.35,
        metalness: 0.7,
        emissive: 0x00d2d3,
        emissiveIntensity: 0.06,
      });

      const boardFrame = new THREE.MeshStandardMaterial({
        color: 0x111625,
        metalness: 0.85,
        roughness: 0.2,
      });

      return {
        whitePiece,
        blackPiece,
        lightSquare,
        darkSquare,
        boardFrame,
        tableBackground: new THREE.Color(0x05070c),
        ambientColor: 0x09101d,
      };
    }

    case 'classical':
    default: {
      const { woodLight, woodDark } = getWoodTextures();
      const whitePiece = new THREE.MeshPhysicalMaterial({
        color: 0xf5eedc,
        map: woodLight,
        metalness: 0.03,
        roughness: 0.22,
        clearcoat: isSoftwareGl ? 0 : 0.45,
        clearcoatRoughness: 0.15,
      });

      const blackPiece = new THREE.MeshPhysicalMaterial({
        color: 0x221a14,
        map: woodDark,
        metalness: 0.04,
        roughness: 0.28,
        clearcoat: isSoftwareGl ? 0 : 0.35,
        clearcoatRoughness: 0.2,
      });

      const lightSquare = new THREE.MeshStandardMaterial({
        map: woodLight,
        roughness: 0.3,
        metalness: 0.05,
      });

      const darkSquare = new THREE.MeshStandardMaterial({
        map: woodDark,
        roughness: 0.35,
        metalness: 0.05,
      });

      const boardFrame = new THREE.MeshStandardMaterial({
        color: 0x2d1a0e,
        roughness: 0.4,
        metalness: 0.1,
      });

      return {
        whitePiece,
        blackPiece,
        lightSquare,
        darkSquare,
        boardFrame,
        tableBackground: new THREE.Color(0x0e0c0a),
        ambientColor: 0x1f1914,
      };
    }
  }
}
