import * as THREE from 'three';

/**
 * Procedural textures generator for Chessboard and pieces.
 * Zero external image dependencies.
 */

export function createWoodTexture(isDark: boolean = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const baseHue = isDark ? 24 : 36;
  const baseSat = isDark ? 45 : 30;
  const baseLight = isDark ? 16 : 74;

  ctx.fillStyle = `hsl(${baseHue}, ${baseSat}%, ${baseLight}%)`;
  ctx.fillRect(0, 0, 512, 512);

  // Wood grain rings & fiber lines
  for (let i = 0; i < 400; i++) {
    const y = Math.random() * 512;
    const thickness = 0.5 + Math.random() * 2.2;
    const alpha = 0.04 + Math.random() * 0.08;
    const waveFreq = 0.01 + Math.random() * 0.02;
    const waveAmp = 4 + Math.random() * 12;

    ctx.beginPath();
    ctx.strokeStyle = isDark
      ? `rgba(15, 8, 4, ${alpha})`
      : `rgba(180, 140, 90, ${alpha})`;
    ctx.lineWidth = thickness;

    for (let x = 0; x <= 512; x += 8) {
      const offset = Math.sin(x * waveFreq) * waveAmp;
      if (x === 0) ctx.moveTo(x, y + offset);
      else ctx.lineTo(x, y + offset);
    }
    ctx.stroke();
  }

  // Subtle wood pores
  const imgData = ctx.getImageData(0, 0, 512, 512);
  const data = imgData.data;
  for (let p = 0; p < data.length; p += 4) {
    const noise = (Math.random() - 0.5) * (isDark ? 8 : 12);
    data[p] = Math.min(255, Math.max(0, data[p] + noise));
    data[p + 1] = Math.min(255, Math.max(0, data[p + 1] + noise));
    data[p + 2] = Math.min(255, Math.max(0, data[p + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createMarbleTexture(isDark: boolean = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isDark ? '#14171a' : '#eceff1';
  ctx.fillRect(0, 0, 512, 512);

  // Veins
  const veinColor = isDark ? 'rgba(70, 90, 110, ' : 'rgba(120, 140, 150, ';
  for (let v = 0; v < 14; v++) {
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);

    const steps = 30 + Math.floor(Math.random() * 40);
    const alpha = 0.08 + Math.random() * 0.16;
    ctx.strokeStyle = veinColor + alpha + ')';
    ctx.lineWidth = 1 + Math.random() * 3.5;

    for (let s = 0; s < steps; s++) {
      x += (Math.random() - 0.45) * 25;
      y += (Math.random() - 0.45) * 25;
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
