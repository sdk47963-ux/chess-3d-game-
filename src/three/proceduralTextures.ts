import * as THREE from 'three';

/**
 * Procedural textures generator for Chessboard and pieces.
 * Zero external image dependencies.
 */

export function createWoodTexture(isDark: boolean = false): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const baseHue = isDark ? 24 : 36;
  const baseSat = isDark ? 45 : 30;
  const baseLight = isDark ? 16 : 74;

  ctx.fillStyle = `hsl(${baseHue}, ${baseSat}%, ${baseLight}%)`;
  ctx.fillRect(0, 0, size, size);

  // Fast, rich wood grain lines
  for (let i = 0; i < 140; i++) {
    const y = Math.random() * size;
    const thickness = 0.6 + Math.random() * 1.8;
    const alpha = 0.05 + Math.random() * 0.08;
    const waveFreq = 0.02 + Math.random() * 0.03;
    const waveAmp = 3 + Math.random() * 8;

    ctx.beginPath();
    ctx.strokeStyle = isDark
      ? `rgba(15, 8, 4, ${alpha})`
      : `rgba(170, 130, 80, ${alpha})`;
    ctx.lineWidth = thickness;

    for (let x = 0; x <= size; x += 16) {
      const offset = Math.sin(x * waveFreq) * waveAmp;
      if (x === 0) ctx.moveTo(x, y + offset);
      else ctx.lineTo(x, y + offset);
    }
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createMarbleTexture(isDark: boolean = false): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isDark ? '#14171a' : '#eceff1';
  ctx.fillRect(0, 0, size, size);

  const veinColor = isDark ? 'rgba(70, 90, 110, ' : 'rgba(120, 140, 150, ';
  for (let v = 0; v < 10; v++) {
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);

    const steps = 18 + Math.floor(Math.random() * 20);
    const alpha = 0.09 + Math.random() * 0.16;
    ctx.strokeStyle = veinColor + alpha + ')';
    ctx.lineWidth = 1 + Math.random() * 2.5;

    for (let s = 0; s < steps; s++) {
      x += (Math.random() - 0.45) * 18;
      y += (Math.random() - 0.45) * 18;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const gradient = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
  gradient.addColorStop(0.3, 'rgba(0, 0, 0, 0.4)');
  gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.12)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createBoardCoordinatesTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 1024, 1024);
  ctx.font = 'bold 24px "Cinzel", Georgia, serif';
  ctx.fillStyle = 'rgba(212, 175, 55, 0.65)'; // Soft brass/gold
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const files = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  // Board margin coords
  const marginOffset = 42;
  const squareSize = (1024 - marginOffset * 2) / 8;

  for (let i = 0; i < 8; i++) {
    const centerPos = marginOffset + (i + 0.5) * squareSize;

    // Files at top and bottom margins
    ctx.fillText(files[i], centerPos, marginOffset * 0.45);
    ctx.fillText(files[i], centerPos, 1024 - marginOffset * 0.45);

    // Ranks at left and right margins
    ctx.fillText(ranks[i], marginOffset * 0.45, centerPos);
    ctx.fillText(ranks[i], 1024 - marginOffset * 0.45, centerPos);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
