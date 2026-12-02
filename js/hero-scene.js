import * as THREE from 'https://esm.sh/three@0.170.0';
import { createStudioEnvMap } from './studio-env.js';

/**
 * Hero 3D Sculpture: Frosted Glass Torus Knot + Brushed Metallic Orbit Rings
 * + Floating Glass Spheres under Studio Lighting.
 * Supports smooth pointer orbit + click-drag rotation.
 */
function initHeroScene() {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const envMap = createStudioEnvMap();
  scene.environment = envMap;

  const parent = canvas.parentElement;
  const width = parent ? parent.clientWidth : 520;
  const height = parent ? Math.max(parent.clientHeight, 380) : 440;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(0, 0.3, 6.4);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  // Studio 3-point lighting
  const ambient = new THREE.AmbientLight(0xffffff, 1.35);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const blueRimLight = new THREE.PointLight(0x2563eb, 5.5, 16);
  blueRimLight.position.set(-4, 2, 3);
  scene.add(blueRimLight);

  const cyanFillLight = new THREE.PointLight(0x38bdf8, 4.2, 16);
  cyanFillLight.position.set(3.5, -3, 2.5);
  scene.add(cyanFillLight);

  const rig = new THREE.Group();
  scene.add(rig);

  // Centerpiece: Optical Sapphire-Tinted Glass Torus Knot (high-contrast on Light Mode)
  const knotGeo = new THREE.TorusKnotGeometry(1.18, 0.36, 180, 32);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x60a5fa,
    attenuationColor: new THREE.Color(0x1d4ed8),
    attenuationDistance: 1.6,
    metalness: 0.18,
    roughness: 0.08,
    transmission: 0.62,
    thickness: 1.8,
    ior: 1.55,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    sheen: 0.6,
    sheenColor: new THREE.Color(0x38bdf8),
    envMapIntensity: 1.65,
  });
  const knotMesh = new THREE.Mesh(knotGeo, glassMat);
  rig.add(knotMesh);

  // Inner electric-blue chrome core wireframe
  const coreGeo = new THREE.IcosahedronGeometry(0.65, 1);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x1d6ff2,
    metalness: 0.9,
    roughness: 0.16,
    wireframe: true,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  rig.add(coreMesh);

  // Outer brushed-aluminum / chrome rings
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.94,
    roughness: 0.15,
    envMapIntensity: 1.4,
  });

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.028, 20, 120), ringMat);
  ring1.rotation.x = Math.PI * 0.35;
  ring1.rotation.y = Math.PI * 0.15;
  rig.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.38, 0.018, 16, 120),
    new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      metalness: 0.85,
      roughness: 0.2,
    })
  );
  ring2.rotation.x = -Math.PI * 0.28;
  ring2.rotation.z = Math.PI * 0.22;
  rig.add(ring2);

  // Orbiting mini glass/chrome spheres
  const satellites = [];
  const sphereGeo = new THREE.SphereGeometry(0.14, 32, 32);
  const satConfigs = [
    { radius: 2.1, speed: 0.7, offset: 0, color: 0x2563eb },
    { radius: 2.38, speed: -0.55, offset: 2.1, color: 0x38bdf8 },
    { radius: 1.85, speed: 0.9, offset: 4.2, color: 0x0f172a },
  ];

  satConfigs.forEach((cfg) => {
    const mesh = new THREE.Mesh(
      sphereGeo,
      new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        metalness: 0.75,
        roughness: 0.12,
        clearcoat: 1,
      })
    );
    rig.add(mesh);
    satellites.push({ mesh, ...cfg });
  });

  // Pointer interaction (hover + drag)
  let targetRotX = 0.15;
  let targetRotY = -0.2;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  window.addEventListener('pointermove', (e) => {
    if (isDragging) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      targetRotY += dx * 0.008;
      targetRotX += dy * 0.008;
      prevX = e.clientX;
      prevY = e.clientY;
    } else {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0) {
        const nx = (e.clientX - (rect.left + rect.width / 2)) / window.innerWidth;
        const ny = (e.clientY - (rect.top + rect.height / 2)) / window.innerHeight;
        targetRotY = nx * 0.9;
        targetRotX = ny * 0.6;
      }
    }
  }, { passive: true });

  function handleResize() {
    if (!parent) return;
    const w = parent.clientWidth;
    const h = Math.max(parent.clientHeight, 380);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener('resize', handleResize);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    knotMesh.rotation.y = t * 0.25;
    knotMesh.rotation.x = Math.sin(t * 0.4) * 0.25;
    coreMesh.rotation.y = -t * 0.4;
    coreMesh.rotation.z = t * 0.2;

    ring1.rotation.z = t * 0.16;
    ring2.rotation.y = -t * 0.14;

    satellites.forEach((s) => {
      const angle = t * s.speed + s.offset;
      s.mesh.position.set(
        Math.cos(angle) * s.radius,
        Math.sin(angle * 1.4) * 0.75,
        Math.sin(angle) * s.radius * 0.65
      );
    });

    rig.position.y = Math.sin(t * 1.2) * 0.1;
    rig.rotation.y += (targetRotY - rig.rotation.y) * 0.06;
    rig.rotation.x += (targetRotX - rig.rotation.x) * 0.06;

    renderer.render(scene, camera);
  }

  animate();
}

initHeroScene();
