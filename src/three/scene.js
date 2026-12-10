import * as THREE from 'three';
import { SHADES } from '../data/catalog.js';
import {
  createStudioEnv,
  createLipstick,
  createGlossyRibbonGeometry,
  createPetalGeometry,
} from './lipstick.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (x, a, b) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

export function init3DScene({ getSelectedIndex, onHotspotProject }) {
  const canvas = document.getElementById('cv');
  if (!canvas) return () => {};

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.warn('WebGL unavailable, falling back gracefully.', err);
    canvas.remove();
    return () => {};
  }

  // Sharper on high-DPI phones, capped at 2 for battery
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.environment = createStudioEnv(renderer);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  camera.position.set(0, 1.0, 14.2);
  camera.lookAt(0, 0.85, 0);

  // Studio lighting
  scene.add(new THREE.HemisphereLight(0xffe9df, 0x3a0c1b, 1.15));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.7);
  keyLight.position.set(4.5, 7, 6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xff9b7a, 1.6, 42);
  rimLight.position.set(-6, 2.5, 5);
  scene.add(rimLight);

  // Create 8 procedural lipsticks
  const lipsticks = SHADES.map((s) => {
    const obj = createLipstick(s.hex, s.finish);
    scene.add(obj.root);
    return obj;
  });

  // Glossy S-shaped ribbon for Swirl section
  const ribbonGeo = createGlossyRibbonGeometry();
  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xc0102a,
    roughness: 0.14,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide,
  });
  const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
  scene.add(ribbon);

  // Instanced 3D swirling rose petals
  const petalCount = 140;
  const petalGeo = createPetalGeometry();
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xffb3c1,
    roughness: 0.45,
    metalness: 0.05,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
  });
  const petals = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  const petalSeeds = Array.from({ length: petalCount }, (_, i) => ({
    angle: (i / petalCount) * Math.PI * 10,
    radius: 1.4 + Math.random() * 2.8,
    y: Math.random() * 6 - 1.5,
    speed: 0.5 + Math.random() * 0.9,
    rotSpeed: 0.8 + Math.random() * 1.8,
    scale: 0.55 + Math.random() * 0.85,
  }));
  scene.add(petals);

  const dummy = new THREE.Object3D();
  const tmpVec = new THREE.Vector3();

  const insideEl = document.getElementById('inside');
  const swirlEl = document.getElementById('swirl');
  const shopEl = document.getElementById('shop');

  const sectionProgress = (el) => {
    if (!el) return 0;
    const b = el.getBoundingClientRect();
    return clamp(-b.top / Math.max(1, b.height - window.innerHeight));
  };

  let smoothSel = getSelectedIndex();
  let lastSize = '';
  let rafId = 0;

  const renderFrame = (now) => {
    rafId = requestAnimationFrame(renderFrame);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const sz = `${w}x${h}`;
    if (sz !== lastSize) {
      lastSize = sz;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    // Pause 3D rendering when scrolled past Swirl into Shop & below
    if (shopEl && shopEl.getBoundingClientRect().top < -h * 0.15) {
      canvas.style.visibility = 'hidden';
      return;
    }
    canvas.style.visibility = 'visible';

    const mobile = w < 820;
    const y = window.scrollY;
    const heroExit = clamp(y / Math.max(1, h));
    const st = sectionProgress(insideEl);
    const sw = sectionProgress(swirlEl);
    const t = now * 0.001;

    const sel = getSelectedIndex();
    smoothSel += (sel - smoothSel) * 0.12;

    // Cap open & bullet twist choreography across Inside chapters
    const open = smooth(st, 0.18, 0.34) * (1 - smooth(st, 0.86, 0.97));
    const twist = smooth(st, 0.3, 0.5) * (1 - smooth(st, 0.9, 1.0));
    const heroOpen = (1 - heroExit) * 0.72;
    const activeOpen = Math.max(open, heroOpen);

    const insideX = mobile ? 0 : -2.45;

    lipsticks.forEach((o, i) => {
      const d = i - smoothSel;
      const weight = clamp(1 - Math.abs(d));
      const isMain = weight > 0.5;

      // Fan out on hero, converge to left stage on Inside, center on Swirl
      let x = d * (mobile ? 1.85 : 2.35);
      const targetInsideX = lerp(0, insideX, heroExit);
      x = lerp(x, targetInsideX, weight * heroExit);
      x = lerp(x, 0, weight * clamp(sw * 3.5));

      const baseY = mobile ? lerp(-2.2, -1.15, heroExit) : lerp(-2.35, -2.45, heroExit);
      const arcY = Math.abs(d) * 0.18 * (1 - heroExit);
      o.root.position.set(x, baseY + arcY, -Math.abs(d) * 0.7 * (1 - heroExit));

      const sc = lerp(0.84, mobile ? 0.78 : 1.08, heroExit * weight) * (isMain ? 1 : 1 - heroExit * 0.92);
      o.root.scale.setScalar(Math.max(0.001, sc));
      o.root.visible = isMain || heroExit < 0.96;

      // Tilt fanned lipsticks in hero, upright in Inside, tilted spin in Swirl
      const heroTilt = -d * 0.14 * (1 - heroExit);
      const swirlTilt = sw > 0.05 ? Math.sin(sw * Math.PI) * 0.22 : 0;
      o.root.rotation.z = heroTilt + swirlTilt;
      o.root.rotation.y =
        weight * (st * Math.PI * 2 + sw * Math.PI * 6) + Math.sin(t * 0.75 + i) * 0.07;

      const capOpen = isMain ? activeOpen : 0;
      o.cap.position.y = 1.56 + capOpen * 2.15;
      o.cap.position.x = capOpen * (isMain && heroExit < 0.5 ? 0.25 : 0.72);
      o.cap.rotation.z = -capOpen * 0.22;

      const bulletLift = isMain ? Math.max(twist * 0.85, heroOpen * 0.52) : 0;
      o.bullet.position.y = 1.48 + bulletLift;

      o.pedestal.scale.setScalar(Math.max(0.001, 1 - heroExit * 1.25));
      o.pedestal.visible = heroExit < 0.85;
    });

    const active = lipsticks[sel] || lipsticks[0];
    const mp = active.root.position;

    // Glossy S-ribbon drawRange pour
    ribbon.position.set(mp.x, mp.y - 0.1, 0);
    ribbon.scale.setScalar(active.root.scale.x);
    ribbon.rotation.y = active.root.rotation.y * 0.6;
    ribbonMat.color.copy(active.lacquer.color);

    const drawProgress = smooth(sw, 0.04, 0.72);
    const indexCount = ribbonGeo.index ? ribbonGeo.index.count : 0;
    const drawCount = Math.floor((indexCount * drawProgress) / 3) * 3;
    ribbonGeo.setDrawRange(0, drawCount);
    ribbon.visible = drawCount > 0 && sw < 0.98;

    // Swirling instanced petals (visible during Inside & Swirl)
    const petalAlpha = Math.max(
      smooth(st, 0.1, 0.25) * (1 - smooth(st, 0.92, 1.0)) * 0.55,
      smooth(sw, 0.05, 0.3) * (1 - smooth(sw, 0.85, 0.99))
    );
    petals.visible = petalAlpha > 0.02;
    if (petals.visible) {
      petalMat.opacity = petalAlpha * 0.9;
      for (let i = 0; i < petalCount; i++) {
        const s = petalSeeds[i];
        const a = s.angle + t * s.speed * (0.6 + sw * 2.4);
        const r = s.radius * (1 - sw * 0.22);
        const py = ((s.y + t * 0.45 + 2) % 6) - 2 + mp.y;
        dummy.position.set(mp.x + Math.cos(a) * r, py, Math.sin(a) * r);
        dummy.rotation.set(t * s.rotSpeed, a, t * s.rotSpeed * 0.7);
        dummy.scale.setScalar(s.scale * (0.6 + petalAlpha * 0.6));
        dummy.updateMatrix();
        petals.setMatrixAt(i, dummy.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    }

    // Project 3D hotspot anchors to 2D screen coords for Chapter 01-02 leader lines
    if (onHotspotProject) {
      const showHotspots = heroExit > 0.85 && st < 0.46 && !mobile;
      if (showHotspots) {
        const coords = {};
        for (const [key, obj] of Object.entries(active.anchors)) {
          obj.getWorldPosition(tmpVec);
          tmpVec.project(camera);
          coords[key] = {
            x: (tmpVec.x * 0.5 + 0.5) * w,
            y: (-tmpVec.y * 0.5 + 0.5) * h,
          };
        }
        onHotspotProject(true, coords);
      } else {
        onHotspotProject(false, null);
      }
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(renderFrame);

  return () => {
    cancelAnimationFrame(rafId);
    renderer.dispose();
  };
}
