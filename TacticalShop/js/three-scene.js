/**
 * TACTICAL SHOP — Three.js 3D Scene
 */
export function initThreeScene() {
  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('three-canvas');
  if (!canvas) return;

  canvas.style.pointerEvents = 'none';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 5;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Floating geometric objects
  const objects = [];
  const geometries = [
    new THREE.IcosahedronGeometry(0.4, 0),
    new THREE.OctahedronGeometry(0.35, 0),
    new THREE.TetrahedronGeometry(0.3, 0)
  ];

  const material = new THREE.MeshStandardMaterial({
    color: 0x39FF14,
    metalness: 0.8,
    roughness: 0.2,
    emissive: 0x1a5a10,
    emissiveIntensity: 0.3,
    wireframe: true
  });

  for (let i = 0; i < 8; i++) {
    const geo = geometries[i % geometries.length];
    const mesh = new THREE.Mesh(geo, material.clone());
    mesh.position.set(
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 6 - 3
    );
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    mesh.userData.speed = 0.002 + Math.random() * 0.003;
    scene.add(mesh);
    objects.push(mesh);
  }

  // Lights
  const ambientLight = new THREE.AmbientLight(0x111111, 0.5);
  scene.add(ambientLight);

  const pointLight = new THREE.PointLight(0x39FF14, 1, 20);
  pointLight.position.set(2, 3, 4);
  scene.add(pointLight);

  const pointLight2 = new THREE.PointLight(0xFF6B2C, 0.5, 15);
  pointLight2.position.set(-3, -2, 2);
  scene.add(pointLight2);

  // Mouse parallax
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Animation loop
  const animate = () => {
    requestAnimationFrame(animate);
    objects.forEach(obj => {
      obj.rotation.x += obj.userData.speed;
      obj.rotation.y += obj.userData.speed * 1.5;
      obj.position.y += Math.sin(Date.now() * 0.001 + obj.id) * 0.001;
    });
    camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 0.3 - camera.position.y) * 0.02;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
  };
  animate();

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
