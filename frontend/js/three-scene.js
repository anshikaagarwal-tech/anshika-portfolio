/* =================================================================
   THREE.JS — Neural Constellation Hero Background
   Signature element: nodes + edges, gently drifting, brightening
   near the cursor — a literal "data network" for an AI/ML portfolio.
================================================================= */
(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const heroSection = document.getElementById('home');
  let width = heroSection.clientWidth;
  let height = heroSection.clientHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
  camera.position.z = 60;

  // ---- Build nodes ----
  const NODE_COUNT = window.innerWidth < 700 ? 38 : 80;
  const SPREAD = { x: 80, y: 48, z: 40 };

  const nodes = [];
  const positions = new Float32Array(NODE_COUNT * 3);

  for (let i = 0; i < NODE_COUNT; i++) {
    const x = (Math.random() - 0.5) * SPREAD.x * 2;
    const y = (Math.random() - 0.5) * SPREAD.y * 2;
    const z = (Math.random() - 0.5) * SPREAD.z;
    positions.set([x, y, z], i * 3);
    nodes.push({
      pos: new THREE.Vector3(x, y, z),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.01
      ),
    });
  }

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const pointsMat = new THREE.PointsMaterial({
    color: 0x00d9ff,
    size: 1.6,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
  });
  const pointCloud = new THREE.Points(pointsGeo, pointsMat);
  scene.add(pointCloud);

  // ---- Build connecting lines (computed every frame from proximity) ----
  const MAX_LINKS = NODE_COUNT * 6;
  const linePositions = new Float32Array(MAX_LINKS * 2 * 3);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x7c5cff,
    transparent: true,
    opacity: 0.18,
  });
  const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lineSegments);

  const LINK_DIST = 18;

  // ---- Mouse parallax ----
  const mouse = { x: 0, y: 0 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  function updateLines() {
    let idx = 0;
    for (let i = 0; i < NODE_COUNT && idx < MAX_LINKS; i++) {
      for (let j = i + 1; j < NODE_COUNT && idx < MAX_LINKS; j++) {
        const d = nodes[i].pos.distanceTo(nodes[j].pos);
        if (d < LINK_DIST) {
          linePositions.set(
            [nodes[i].pos.x, nodes[i].pos.y, nodes[i].pos.z, nodes[j].pos.x, nodes[j].pos.y, nodes[j].pos.z],
            idx * 6
          );
          idx++;
        }
      }
    }
    // zero-out remaining segments
    for (let k = idx; k < MAX_LINKS; k++) {
      linePositions.set([0, 0, 0, 0, 0, 0], k * 6);
    }
    lineGeo.attributes.position.needsUpdate = true;
  }

  function animateNodes() {
    for (let i = 0; i < NODE_COUNT; i++) {
      const n = nodes[i];
      n.pos.add(n.velocity);
      if (Math.abs(n.pos.x) > SPREAD.x) n.velocity.x *= -1;
      if (Math.abs(n.pos.y) > SPREAD.y) n.velocity.y *= -1;
      if (Math.abs(n.pos.z) > SPREAD.z) n.velocity.z *= -1;
      positions.set([n.pos.x, n.pos.y, n.pos.z], i * 3);
    }
    pointsGeo.attributes.position.needsUpdate = true;
  }

  let frame = 0;
  function tick() {
    frame++;
    if (!prefersReducedMotion) {
      animateNodes();
      if (frame % 2 === 0) updateLines(); // throttle the O(n^2) link pass

      camera.position.x += (mouse.x * 8 - camera.position.x) * 0.03;
      camera.position.y += (mouse.y * 5 - camera.position.y) * 0.03;
      camera.lookAt(scene.position);

      pointCloud.rotation.y += 0.0006;
      lineSegments.rotation.y += 0.0006;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  updateLines();
  tick();

  function onResize() {
    width = heroSection.clientWidth;
    height = heroSection.clientHeight;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', onResize);
})();
