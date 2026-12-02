import * as THREE from 'https://esm.sh/three@0.170.0';

/**
 * Subtle ambient Three.js background running across the entire page.
 * Shifts smoothly with scroll and mouse position without hurting readability.
 */
function initAmbientScene() {
  const canvas = document.getElementById('ambient-3d-canvas');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / Math.max(window.innerHeight, 1),
    0.1,
    100
  );
  camera.position.z = 12;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const count = 130;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const c1 = new THREE.Color('#2563eb');
  const c2 = new THREE.Color('#38bdf8');
  const c3 = new THREE.Color('#94a3b8');

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;

    const pick = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
    colors[i * 3] = pick.r;
    colors[i * 3 + 1] = pick.g;
    colors[i * 3 + 2] = pick.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.085,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
  });

  const cloud = new THREE.Points(geo, mat);
  scene.add(cloud);

  // Subtle large wireframe wave ribbon in light slate-blue
  const ribbonGeo = new THREE.PlaneGeometry(24, 14, 24, 14);
  const ribbonMat = new THREE.MeshBasicMaterial({
    color: 0xcbd5e1,
    wireframe: true,
    transparent: true,
    opacity: 0.25,
  });
  const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
  ribbon.rotation.x = -Math.PI * 0.36;
  ribbon.position.set(0, -3.5, -4);
  scene.add(ribbon);

  let scrollY = window.scrollY;
  let pointerX = 0;
  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
  }, { passive: true });
  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 0.6;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  });

  const clock = new THREE.Clock();
  const basePos = ribbonGeo.attributes.position.array.slice();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    cloud.rotation.y = t * 0.025 + pointerX * 0.15;
    cloud.position.y = (scrollY * 0.0018) % 6;

    const arr = ribbonGeo.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = basePos[i];
      const y = basePos[i + 1];
      arr[i + 2] = Math.sin(x * 0.35 + t * 0.8) * 0.45 + Math.cos(y * 0.4 + t * 0.6) * 0.35;
    }
    ribbonGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  animate();
}

initAmbientScene();
