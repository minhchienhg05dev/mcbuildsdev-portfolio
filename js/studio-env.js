import * as THREE from 'https://esm.sh/three@0.170.0';

/**
 * Generates a bright Apple/Studio-style equirectangular reflection map
 * procedurally so MeshPhysicalMaterial glass & brushed metal have rich highlights
 * with zero external HDRI network dependencies.
 */
export function createStudioEnvMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Soft cool-white studio dome gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.45, '#e2e8f0');
  grad.addColorStop(0.7, '#cbd5e1');
  grad.addColorStop(1, '#f8fafc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Studio softbox highlights (left warm-white, right electric-blue rim)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.fillRect(40, 24, 140, 75);

  ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.fillRect(320, 40, 130, 80);

  ctx.fillStyle = 'rgba(37, 99, 235, 0.65)';
  ctx.fillRect(200, 155, 160, 45);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
