import * as THREE from 'https://esm.sh/three@0.170.0';
import { createStudioEnvMap } from './studio-env.js';

/**
 * Interactive 3D Showcase Cluster in the bottom CTA section.
 * Features a faceted crystal dodecahedron + floating chrome rings
 * that accelerate smoothly when hovering the CTA action buttons.
 */
function initCtaScene() {
  const canvas = document.getElementById('cta-3d-canvas');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  scene.environment = createStudioEnvMap();

  const parent = canvas.parentElement;
  const width = parent ? parent.clientWidth : 420;
  const height = parent ? Math.max(parent.clientHeight, 280) : 320;

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 0.2, 5.2);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  scene.add(new THREE.AmbientLight(0xffffff, 1.4));
  const dir = new THREE.DirectionalLight(0xffffff, 2.0);
  dir.position.set(3, 5, 4);
  scene.add(dir);

  const accentLight = new THREE.PointLight(0x2563eb, 4.5, 14);
  accentLight.position.set(-3, -2, 3);
  scene.add(accentLight);

  const cluster = new THREE.Group();
  scene.add(cluster);

  // Faceted Sapphire Glass Prism
  const crystalGeo = new THREE.DodecahedronGeometry(1.15, 0);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x60a5fa,
    attenuationColor: new THREE.Color(0x1d4ed8),
    attenuationDistance: 1.5,
    metalness: 0.2,
    roughness: 0.07,
    transmission: 0.65,
    thickness: 1.6,
    ior: 1.5,
    clearcoat: 1,
    flatShading: true,
    envMapIntensity: 1.6,
  });
  const crystal = new THREE.Mesh(crystalGeo, crystalMat);
  cluster.add(crystal);

  // Wireframe cage in navy
  const cage = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.42, 0),
    new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    })
  );
  cluster.add(cage);

  // Orbiting pill capsules / metallic nodes
  const nodeGeo = new THREE.OctahedronGeometry(0.2, 0);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x1d6ff2,
    metalness: 0.85,
    roughness: 0.15,
  });
  const nodes = [];
  for (let i = 0; i < 4; i++) {
    const n = new THREE.Mesh(nodeGeo, nodeMat);
    cluster.add(n);
    nodes.push({ mesh: n, angle: (Math.PI / 2) * i });
  }

  let boostSpeed = 1;
  const ctaSection = document.getElementById('contact');
  if (ctaSection) {
    const triggers = ctaSection.querySelectorAll('a, button');
    triggers.forEach((el) => {
      el.addEventListener('mouseenter', () => { boostSpeed = 2.6; });
      el.addEventListener('mouseleave', () => { boostSpeed = 1; });
    });
  }

  let pointerX = 0;
  let pointerY = 0;
  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 0.8;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 0.5;
  }, { passive: true });

  window.addEventListener('resize', () => {
    if (!parent) return;
    const w = parent.clientWidth;
    const h = Math.max(parent.clientHeight, 280);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });

  let currentSpeed = 1;
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    const elapsed = clock.elapsedTime;

    currentSpeed += (boostSpeed - currentSpeed) * 0.08;
    crystal.rotation.y += dt * 0.35 * currentSpeed;
    crystal.rotation.x += dt * 0.18 * currentSpeed;
    cage.rotation.y -= dt * 0.22 * currentSpeed;

    nodes.forEach((n, idx) => {
      const a = elapsed * 0.65 * currentSpeed + n.angle;
      const r = 1.95;
      n.mesh.position.set(
        Math.cos(a) * r,
        Math.sin(elapsed * 1.3 + idx) * 0.65,
        Math.sin(a) * r * 0.7
      );
      n.mesh.rotation.y += dt * 1.2;
    });

    cluster.rotation.y += (pointerX - cluster.rotation.y) * 0.05;
    cluster.rotation.x += (pointerY - cluster.rotation.x) * 0.05;

    renderer.render(scene, camera);
  }

  animate();
}

initCtaScene();
