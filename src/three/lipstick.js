import * as THREE from 'three';

/**
 * Generates a procedural studio HDR-like environment map for realistic
 * rose-gold metal and high-gloss lacquer clearcoat reflections.
 */
export function createStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x2a0713);

  const addPanel = (color, intensity, pos, scale) => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  // Warm studio softboxes
  addPanel(0xfff1e6, 3.2, [6, 8, 6], [6, 10, 1]);
  addPanel(0xffcbb8, 2.4, [-7, 4, 5], [5, 9, 1]);
  addPanel(0xd9a86a, 1.8, [0, 9, -4], [10, 4, 1]);
  addPanel(0xb0102a, 1.4, [0, -6, 4], [10, 6, 1]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

function toVec2(pts) {
  return pts.map(([x, y]) => new THREE.Vector2(x, y));
}

/**
 * Builds an angled, bevelled lipstick bullet geometry from a lathed cylinder
 * by slicing/shearing the upper vertices along a diagonal plane.
 */
function createBulletGeometry() {
  const geo = new THREE.CylinderGeometry(0.41, 0.43, 1.32, 48, 20, false);
  geo.translate(0, 0.66, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y > 0.72) {
      const slope = 0.72 + (z + 0.43) * 0.56;
      if (y > slope) {
        pos.setY(i, slope);
        // Subtle inward bevel at tip
        pos.setX(i, x * 0.92);
      }
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a single procedural luxury lipstick with:
 * - Tiered hero pedestal
 * - Weighted rose-gold base trim & magnetic collar
 * - Lacquered shade-matched body & cap
 * - Angled lipstick bullet + inner gold sleeve
 */
export function createLipstick(shadeHex, finish) {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const roseGold = new THREE.MeshStandardMaterial({
    color: 0xe6b68a,
    roughness: 0.18,
    metalness: 0.92,
    side: THREE.DoubleSide,
  });

  const lacquer = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(shadeHex),
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide,
  });

  const isMatte = finish === 'matte' || finish === 'velvet';
  const bulletMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(shadeHex),
    roughness: isMatte ? 0.52 : 0.22,
    metalness: finish === 'shimmer' ? 0.25 : 0.04,
    clearcoat: isMatte ? 0.15 : 0.85,
    clearcoatRoughness: isMatte ? 0.4 : 0.12,
  });

  // 1. Weighted rose-gold base ring
  const baseTrim = new THREE.Mesh(
    new THREE.LatheGeometry(
      toVec2([[0, 0], [0.54, 0], [0.57, 0.04], [0.57, 0.18], [0.52, 0.18]]),
      48
    ),
    roseGold
  );
  pivot.add(baseTrim);

  // 2. Lacquered lower body
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(
      toVec2([[0.52, 0.18], [0.57, 0.18], [0.57, 1.38], [0.52, 1.38]]),
      48
    ),
    lacquer
  );
  pivot.add(body);

  // 3. Magnetic rose-gold collar
  const collar = new THREE.Mesh(
    new THREE.LatheGeometry(
      toVec2([[0.48, 0], [0.59, 0], [0.59, 0.24], [0.51, 0.24], [0.48, 0.28], [0.48, 0.42], [0.43, 0.42]]),
      48
    ),
    roseGold
  );
  collar.position.y = 1.38;
  pivot.add(collar);

  // 4. Bullet
  const bullet = new THREE.Mesh(createBulletGeometry(), bulletMat);
  bullet.position.y = 1.48;
  pivot.add(bullet);

  // 5. Cap group (lacquered tube + rose-gold rim + top medallion)
  const cap = new THREE.Group();
  cap.position.y = 1.56;

  const capBand = new THREE.Mesh(
    new THREE.LatheGeometry(
      toVec2([[0.52, 0], [0.585, 0], [0.585, 0.18], [0.52, 0.18]]),
      48
    ),
    roseGold
  );
  cap.add(capBand);

  const capBody = new THREE.Mesh(
    new THREE.LatheGeometry(
      toVec2([[0.52, 0.18], [0.585, 0.18], [0.585, 2.08], [0.52, 2.18], [0, 2.18]]),
      48
    ),
    lacquer
  );
  cap.add(capBody);

  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 40), roseGold);
  capTop.position.y = 2.18;
  cap.add(capTop);

  pivot.add(cap);

  // 6. Tiered hero pedestal
  const pedestal = new THREE.Group();
  const pedMat = new THREE.MeshStandardMaterial({
    color: 0x3f0a19,
    roughness: 0.28,
    metalness: 0.35,
  });

  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, 0.18, 56), pedMat);
  tier1.position.y = -0.09;
  const rim1 = new THREE.Mesh(new THREE.TorusGeometry(1.21, 0.025, 16, 64), roseGold);
  rim1.rotation.x = Math.PI / 2;
  rim1.position.y = -0.01;

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.64, 0.2, 56), pedMat);
  tier2.position.y = -0.28;
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.025, 16, 64), roseGold);
  rim2.rotation.x = Math.PI / 2;
  rim2.position.y = -0.19;

  pedestal.add(tier1, rim1, tier2, rim2);
  root.add(pedestal);

  // Hotspot anchors in pivot local space
  const anchors = {
    collar: new THREE.Object3D(),
    case: new THREE.Object3D(),
    base: new THREE.Object3D(),
  };
  anchors.collar.position.set(-0.58, 1.5, 0);
  anchors.case.position.set(-0.56, 0.78, 0);
  anchors.base.position.set(-0.56, 0.1, 0);
  pivot.add(anchors.collar, anchors.case, anchors.base);

  return { root, pivot, cap, bullet, pedestal, bulletMat, lacquer, anchors };
}

/**
 * Builds a flattened, glossy S-shaped ribbon geometry along a 3D spiral curve.
 */
export function createGlossyRibbonGeometry() {
  const pts = [];
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 5.2 - 0.6;
    const radius = 0.95 + 0.55 * Math.sin(t * Math.PI);
    const y = 3.85 - t * 4.05;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const segs = 280;
  const radSegs = 12;
  const geo = new THREE.TubeGeometry(curve, segs, 0.14, radSegs, false);

  // Flatten radial profile into a wide glossy tape
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    curve.getPointAt(i / segs, center);
    for (let j = 0; j <= radSegs; j++) {
      const idx = i * (radSegs + 1) + j;
      const vx = pos.getX(idx) - center.x;
      const vy = pos.getY(idx) - center.y;
      const vz = pos.getZ(idx) - center.z;
      pos.setXYZ(idx, center.x + vx * 0.35, center.y + vy * 1.45, center.z + vz * 0.35);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a curved rose-petal geometry for InstancedMesh tornado particles.
 */
export function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.08, 0.05, 0.1, 0.16, 0, 0.22);
  shape.bezierCurveTo(-0.1, 0.16, -0.08, 0.05, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, Math.sin(y * 12) * 0.025 - x * x * 0.8);
  }
  geo.computeVertexNormals();
  return geo;
}
