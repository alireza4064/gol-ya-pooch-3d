// Real-Time Three.js 3D Qahveh-Khaneh Table, Swinging Tungsten Lamp, Volumetric Dust,
// Persian Estekan Tea Glass & ONE UNIFIED FULL-BODY SKELETALLY RIGGED 3D CHARACTER (Mixamo .glb)!
// Zero detached arms, zero 4-arm artifacts — the character's OWN real arms, hands & 30 finger bones
// rest on the table, clench into fists, and open to reveal the gleaming 3D golden Gol coin!
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CHAR_CONFIG_KEY = 'gol_ya_pooch_3d_char_config_v1';
export const ROSTER_CONFIG_KEY = 'gol_ya_pooch_3d_roster_v1';

export const DEFAULT_CHAR_CONFIG = {
  seatY: -1.18,
  seatZ: -1.48,
  scale: 1.56,
  headScale: 1.0,
  headWidth: 1.0,
  headHeight: 1.0,
  shoulderWidth: 1.0,
  spineLean: 0.12,
  hipsTilt: 0.0,
  upLegL: 1.38,
  upLegR: 1.38,
  kneeL: 1.38,
  kneeR: 1.38,
  footL: 0.0,
  footR: 0.0,
  armDown: 0.68,
  armForward: 0.65,
  forearmBend: 0.52,
  forearmIn: 0.26,
  handSpread: 0.12,
  wristL: 0.0,
  wristR: 0.0,
  headPitch: 0.12,
  headYawOffset: 0.0,
  tintColor: '#ffffff',
  roughness: 0.65,
  lampIntensity: 54,
  bounceIntensity: 13,
  faceKeyIntensity: 24,
  hatStyle: 'none',
  hatColor: '#b5956b',
  beardStyle: 'none',
  hairColor: '#d8d2c8',
  glassesStyle: 'none',
  browAngle: 0.0,
  browHeight: 0.0,
  showCustomBrows: false,
  boneOverrides: {},
  morphValues: {},
};

export function loadRosterConfig() {
  try {
    const raw = localStorage.getItem(ROSTER_CONFIG_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

export function saveRosterConfig(roster) {
  try { localStorage.setItem(ROSTER_CONFIG_KEY, JSON.stringify(roster)); } catch {}
}

export function loadCharConfig(charId = null) {
  const roster = loadRosterConfig();
  if (charId && roster[charId]) {
    return { ...DEFAULT_CHAR_CONFIG, ...roster[charId] };
  }
  try {
    const raw = localStorage.getItem(CHAR_CONFIG_KEY);
    if (raw) return { ...DEFAULT_CHAR_CONFIG, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULT_CHAR_CONFIG };
}

export class GolYaPoochScene3D {
  constructor(canvas, onHandClick, customConfig = null) {
    this.canvas = canvas;
    this.onHandClick = onHandClick;
    this.charConfig = customConfig ? { ...DEFAULT_CHAR_CONFIG, ...customConfig } : loadCharConfig();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0705);
    this.scene.fog = new THREE.FogExp2(0x0b0705, 0.082);

    this.camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 40);
    this.camBasePos = new THREE.Vector3(0.18, 2.02, 3.55);
    this.camTargetPos = this.camBasePos.clone();
    this.camLookAt = new THREE.Vector3(0, 0.78, -0.68);
    this.camTargetLook = this.camLookAt.clone();
    this.camera.position.copy(this.camBasePos);
    this.shakeIntensity = 0;
    this.slamUntil = 0;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.clock = new THREE.Clock();
    this.hoveredHand = null;
    this.selectedHandKey = null;
    this.interactiveOwner = null;
    this.oppMood = 'idle';
    this.paused = false;

    this.handStates = {
      opp_left: { open: false, hasGol: false, wiggleUntil: 0, tremor: 0 },
      opp_right: { open: false, hasGol: false, wiggleUntil: 0, tremor: 0 },
      me_left: { open: true, hasGol: false, wiggleUntil: 0, tremor: 0 },
      me_right: { open: true, hasGol: false, wiggleUntil: 0, tremor: 0 },
    };

    this.rig = null; // Unified full-body Mixamo bone rig!
    this.oppHandVisuals = {}; // Coins, rings & hit spheres attached directly to real 3D hand bones!
    this.meHands = {};
    this.clickableMeshes = [];
    this.texLoader = new THREE.TextureLoader();
    this.gltfLoader = new GLTFLoader();
    this.curlSmooth = { opp_left: 1, opp_right: 1 };
    this.worldPosTmp = new THREE.Vector3();

    this._buildRoomAndLights();
    this._buildWoodenTable();
    this._buildTeaGlass();
    this._buildDustParticles();
    this._buildOpponentHumanoid();
    this._buildPlayerTableTokens();
    this._bindEvents();
    this._animate();
  }

  _createWoodTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 160; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(24,13,7,0.34)' : 'rgba(92,58,34,0.25)';
      ctx.lineWidth = 1 + Math.random() * 4;
      ctx.beginPath();
      const y = (i / 160) * 512;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 14, 340, y + (Math.random() - 0.5) * 14, 512, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(218, 165, 82, 0.42)';
    ctx.lineWidth = 5;
    ctx.strokeRect(24, 24, 464, 464);
    ctx.strokeStyle = 'rgba(46, 134, 122, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 34, 444, 444);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _buildRoomAndLights() {
    this.scene.add(new THREE.AmbientLight(0x4a3122, 0.78));

    const rim = new THREE.DirectionalLight(0x6fa6bf, 0.65);
    rim.position.set(-4, 4.2, -5.5);
    this.scene.add(rim);

    // Swinging vintage pendant lamp assembly
    this.lampPivot = new THREE.Group();
    this.lampPivot.position.set(0, 5.15, -0.2);
    this.scene.add(this.lampPivot);

    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 2.15, 8),
      new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.9 })
    );
    cord.position.y = -1.08;
    this.lampPivot.add(cord);

    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.56, 0.36, 28, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x1d1c1a, metalness: 0.68, roughness: 0.36, side: THREE.DoubleSide })
    );
    shade.position.y = -2.22;
    this.lampPivot.add(shade);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe6a3 })
    );
    bulb.position.y = -2.32;
    this.lampPivot.add(bulb);

    // Warm 2700K tungsten overhead SpotLight shining DOWN onto table & character
    this.lampLight = new THREE.SpotLight(0xffb452, 54, 15, Math.PI / 2.55, 0.65, 1.35);
    this.lampLight.position.set(0, -2.3, 0);
    this.lampLight.target.position.set(0, -5.15, 0.08);
    this.lampLight.castShadow = true;
    this.lampLight.shadow.mapSize.set(1024, 1024);
    this.lampLight.shadow.bias = -0.0005;
    this.lampPivot.add(this.lampLight);
    this.lampPivot.add(this.lampLight.target);

    // Warm tabletop bounce light illuminating the character's face & hands
    this.tableBounce = new THREE.PointLight(0xffa947, 13, 8, 1.3);
    this.tableBounce.position.set(0, 0.85, -0.25);
    this.scene.add(this.tableBounce);

    // Soft face key light for clear expressions
    this.oppFaceLight = new THREE.SpotLight(0xffd28e, 24, 10, Math.PI / 3.0, 0.78, 1.15);
    this.oppFaceLight.position.set(0.4, 2.7, 0.9);
    this.oppFaceLight.target.position.set(0, 1.15, -1.5);
    this.scene.add(this.oppFaceLight);
    this.scene.add(this.oppFaceLight.target);

    const coneGeo = new THREE.ConeGeometry(2.35, 3.2, 28, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xffc168,
      transparent: true,
      opacity: 0.055,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = -3.88;
    this.lampPivot.add(cone);

    // Moody Qahveh-Khaneh textured back wall
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x604836, roughness: 0.94, metalness: 0.04 });
    this.texLoader.load('./assets/room-bg.jpg', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      wallMat.map = tex;
      wallMat.needsUpdate = true;
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(15, 8.8), wallMat);
    wall.position.set(0, 2.25, -4.5);
    this.scene.add(wall);
  }

  _buildWoodenTable() {
    const woodTex = this._createWoodTexture();
    const topGeo = new THREE.BoxGeometry(4.6, 0.18, 2.8);
    const topMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.52, metalness: 0.08 });
    const tableTop = new THREE.Mesh(topGeo, topMat);
    tableTop.position.set(0, 0, 0);
    tableTop.receiveShadow = true;
    this.scene.add(tableTop);

    const legMat = new THREE.MeshStandardMaterial({ color: 0x24150c, roughness: 0.8 });
    [[-2, -1.1], [2, -1.1], [-2, 1.1], [2, 1.1]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 0.18), legMat);
      leg.position.set(x, -1.15, z);
      this.scene.add(leg);
    });
  }

  _buildTeaGlass() {
    const teaGroup = new THREE.Group();
    teaGroup.position.set(-1.68, 0.09, -0.45);
    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.03, 24),
      new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.3, metalness: 0.15 })
    );
    saucer.receiveShadow = true;
    teaGroup.add(saucer);

    const tea = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.095, 0.22, 20),
      new THREE.MeshStandardMaterial({ color: 0xa63a0e, emissive: 0x3b1000, roughness: 0.15, transparent: true, opacity: 0.88 })
    );
    tea.position.y = 0.14;
    tea.castShadow = true;
    teaGroup.add(tea);

    const glassRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.105, 0.29, 20, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.08, side: THREE.DoubleSide })
    );
    glassRim.position.y = 0.17;
    teaGroup.add(glassRim);
    this.scene.add(teaGroup);
  }

  _buildDustParticles() {
    const count = 80;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 4.5;
      pos[i * 3 + 1] = 0.3 + Math.random() * 2.8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffd58a,
      size: 0.03,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
  }

  _buildOpponentHumanoid(url = './assets/models/Michelle.glb') {
    if (this.oppRoot) {
      this.scene.remove(this.oppRoot);
      this.oppRoot = null;
    }
    this.oppRoot = new THREE.Group();
    this.scene.add(this.oppRoot);

    // Create interactive table visuals (golden coin, selection ring & hit sphere) for opponent's real Left & Right hands!
    ['opp_left', 'opp_right'].forEach((key) => {
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd46b, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.31, 32), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(key === 'opp_left' ? -0.42 : 0.42, 0.098, -0.58);
      this.scene.add(ring);

      const coin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.095, 0.026, 24),
        new THREE.MeshStandardMaterial({ color: 0xffcc48, emissive: 0x7a4a00, metalness: 0.92, roughness: 0.16 })
      );
      coin.visible = false;
      coin.castShadow = true;
      this.scene.add(coin);

      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData.handKey = key;
      this.scene.add(hitMesh);
      this.clickableMeshes.push(hitMesh);

      this.oppHandVisuals[key] = { ring, ringMat, coin, hitMesh };
    });

    this.loadHumanoidGlb(url);
  }

  loadHumanoidGlb(url) {
    if (!this.oppRoot) return;
    while (this.oppRoot.children.length) this.oppRoot.remove(this.oppRoot.children[0]);
    this.rig = null;

    this.gltfLoader.load(url, (gltf) => {
      const model = gltf.scene;

      // Auto-normalize ANY uploaded .glb (Mixamo, TRELLIS, AccuRIG, Blender) to exact 1.75m human height with feet at y = 0!
      const rawBox = new THREE.Box3().setFromObject(model);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const normScale = rawSize.y > 0.001 ? 1.75 / rawSize.y : 1.0;
      const wrapper = new THREE.Group();
      model.scale.multiplyScalar(normScale);
      rawBox.setFromObject(model);
      const normCenter = rawBox.getCenter(new THREE.Vector3());
      model.position.set(-normCenter.x, -rawBox.min.y, -normCenter.z);
      wrapper.add(model);

      const bones = {};
      const baseQuats = {};
      const leftFingers = [];
      const rightFingers = [];
      const meshes = [];

      model.traverse((n) => {
        if (n.isMesh || n.isSkinnedMesh) {
          n.castShadow = true;
          n.receiveShadow = true;
          meshes.push(n);
        }
        if (n.isBone) {
          const clean = n.name.replace(/^mixamorig:?/i, '');
          bones[clean] = n;
          baseQuats[clean] = n.quaternion.clone();
          if (/^LeftHand(Index|Middle|Ring|Pinky|Thumb)[123]$/i.test(clean)) {
            leftFingers.push({ bone: n, isThumb: /Thumb/i.test(clean), baseQuat: n.quaternion.clone() });
          } else if (/^RightHand(Index|Middle|Ring|Pinky|Thumb)[123]$/i.test(clean)) {
            rightFingers.push({ bone: n, isThumb: /Thumb/i.test(clean), baseQuat: n.quaternion.clone() });
          }
        }
      });

      // Attach rich 3D Iranian Headwear, Facial Hair & Glasses directly onto the real Head bone!
      // Note: Mixamo Armature is in centimeters (0.01 root scale), so scale accessories to match Head bone units!
      const accGroup = new THREE.Group();
      accGroup.scale.setScalar(95);
      if (bones.Head) bones.Head.add(accGroup);

      const hatMat = new THREE.MeshStandardMaterial({ color: 0xb5956b, roughness: 0.88, side: THREE.DoubleSide });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c8, roughness: 0.85 });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 0.85, roughness: 0.22 });
      const darkFrameMat = new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.4, metalness: 0.3 });
      const clearLensMat = new THREE.MeshPhysicalMaterial({ color: 0xd9f2ff, transparent: true, opacity: 0.24, roughness: 0.08 });
      const sunLensMat = new THREE.MeshStandardMaterial({ color: 0x111014, roughness: 0.12, metalness: 0.55 });

      // --- HEADWEAR COLLECTION ---
      const hats = {};
      // 1. Knitted Beanie (کلاه بافتنی)
      const hBeanie = new THREE.Group();
      const bDome = new THREE.Mesh(new THREE.SphereGeometry(0.118, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), hatMat);
      bDome.position.set(0, 0.132, -0.008);
      hBeanie.add(bDome);
      const bCuff = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.022, 10, 22), hatMat);
      bCuff.rotation.x = Math.PI / 2 + 0.12;
      bCuff.position.set(0, 0.152, -0.005);
      hBeanie.add(bCuff);
      hats.beanie = hBeanie;

      // 2. Vintage Iranian Flat Cap / Kopy (کلاه کپی آقا تقی)
      const hFlat = new THREE.Group();
      const fTop = new THREE.Mesh(new THREE.SphereGeometry(0.125, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.48), hatMat);
      fTop.scale.set(1.04, 0.62, 1.18);
      fTop.position.set(0, 0.155, 0.005);
      hFlat.add(fTop);
      const fBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.014, 20, 1, false, -Math.PI * 0.45, Math.PI * 0.9), hatMat);
      fBrim.position.set(0, 0.152, 0.075);
      fBrim.rotation.x = 0.18;
      hFlat.add(fBrim);
      hats.flatcap = hFlat;

      // 3. Traditional Draped Iranian Scarf (روسری سنتی خاله مهین)
      const hScarf = new THREE.Group();
      const sHood = new THREE.Mesh(new THREE.SphereGeometry(0.132, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.72), hatMat);
      sHood.position.set(0, 0.115, -0.018);
      sHood.rotation.x = -0.22;
      hScarf.add(sHood);
      const sDrape = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.165, 0.18, 20, 1, true), hatMat);
      sDrape.position.set(0, 0.005, -0.025);
      hScarf.add(sDrape);
      hats.scarf = hScarf;

      // 4. Traditional Arakchin (عرقچین سنتی)
      const hArak = new THREE.Group();
      const aCap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.075, 24), hatMat);
      aCap.position.set(0, 0.175, -0.01);
      hArak.add(aCap);
      hats.arakchin = hArak;

      // 5. Classic Fedora (کلاه شاپو)
      const hFed = new THREE.Group();
      const fedCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.105, 0.11, 22), hatMat);
      fedCrown.position.set(0, 0.2, -0.005);
      hFed.add(fedCrown);
      const fedBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.178, 0.012, 28), hatMat);
      fedBrim.position.set(0, 0.152, 0.0);
      hFed.add(fedBrim);
      hats.fedora = hFed;

      Object.values(hats).forEach((h) => accGroup.add(h));

      // --- FACIAL HAIR COLLECTION ---
      const beards = {};
      const makeStache = (r, len, tilt) => {
        const g = new THREE.Group();
        [-1, 1].forEach((s) => {
          const st = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 10), hairMat);
          st.rotation.z = Math.PI / 2 - s * tilt;
          st.position.set(s * (len * 0.65), 0.042, 0.118);
          g.add(st);
        });
        return g;
      };
      beards.thin = makeStache(0.007, 0.032, 0.14);
      beards.handlebar = makeStache(0.014, 0.042, 0.32);

      const bGoatee = makeStache(0.01, 0.035, 0.2);
      const gChin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), hairMat);
      gChin.scale.set(0.9, 1.2, 0.65);
      gChin.position.set(0, -0.005, 0.102);
      bGoatee.add(gChin);
      beards.goatee = bGoatee;

      const bFull = makeStache(0.013, 0.04, 0.25);
      const fJaw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), hairMat);
      fJaw.scale.set(0.95, 1.05, 0.92);
      fJaw.position.set(0, 0.03, 0.032);
      bFull.add(fJaw);
      beards.fullbeard = bFull;

      Object.values(beards).forEach((b) => accGroup.add(b));

      // --- GLASSES COLLECTION ---
      const glasses = {};
      const makeRoundGlasses = (frameM, lensM) => {
        const g = new THREE.Group();
        [-1, 1].forEach((s) => {
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.004, 10, 20), frameM);
          rim.position.set(s * 0.043, 0.095, 0.115);
          g.add(rim);
          const lens = new THREE.Mesh(new THREE.CircleGeometry(0.033, 18), lensM);
          lens.position.set(s * 0.043, 0.095, 0.115);
          g.add(lens);
        });
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.024, 8), frameM);
        br.rotation.z = Math.PI / 2;
        br.position.set(0, 0.1, 0.116);
        g.add(br);
        return g;
      };
      glasses.round = makeRoundGlasses(brassMat, clearLensMat);
      glasses.sunglasses = makeRoundGlasses(darkFrameMat, sunLensMat);

      const gSq = new THREE.Group();
      [-1, 1].forEach((s) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.045, 0.008), clearLensMat);
        box.position.set(s * 0.044, 0.095, 0.115);
        gSq.add(box);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.051, 0.004), darkFrameMat);
        frame.position.set(s * 0.044, 0.095, 0.112);
        gSq.add(frame);
      });
      glasses.square = gSq;

      Object.values(glasses).forEach((g) => accGroup.add(g));

      // --- EXPRESSIVE 3D EYEBROWS (for fine facial expression sculpting!) ---
      const customBrows = new THREE.Group();
      const browL = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.036, 6, 10), hairMat);
      browL.rotation.z = Math.PI / 2;
      browL.position.set(-0.04, 0.132, 0.118);
      const browR = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.036, 6, 10), hairMat);
      browR.rotation.z = Math.PI / 2;
      browR.position.set(0.04, 0.132, 0.118);
      customBrows.add(browL, browR);
      accGroup.add(customBrows);

      // Auto-discover ALL facial / body Morph Targets (Blendshapes) on any loaded .glb!
      const morphTargets = {};
      meshes.forEach((m) => {
        if (m.morphTargetDictionary && m.morphTargetInfluences) {
          Object.entries(m.morphTargetDictionary).forEach(([name, idx]) => {
            if (!morphTargets[name]) morphTargets[name] = [];
            morphTargets[name].push({ mesh: m, idx });
          });
        }
      });

      this.oppRoot.add(wrapper);
      this.rig = {
        model: wrapper, bones, baseQuats, leftFingers, rightFingers, meshes,
        hats, beards, glasses, hatMat, hairMat,
        customBrows, browL, browR, morphTargets,
        headYawCur: 0, headPitchCur: 0, handFlipL: 0, handFlipR: 0,
      };
      this.applyCharConfig(this.charConfig);
      if (typeof this.onRigReady === 'function') this.onRigReady(this.rig);
    });
  }

  applyCharConfig(cfg) {
    this.charConfig = { ...this.charConfig, ...cfg };
    if (!this.rig) return;
    const c = this.charConfig;
    this.rig.model.scale.setScalar(c.scale);
    this.rig.model.position.set(0, c.seatY, c.seatZ);

    if (this.rig.bones.Head) {
      const hs = c.headScale || 1.0;
      this.rig.bones.Head.scale.set(hs * (c.headWidth || 1.0), hs * (c.headHeight || 1.0), hs);
    }
    if (this.rig.bones.Spine2) this.rig.bones.Spine2.scale.set(c.shoulderWidth || 1.0, 1.0, 1.0);

    // Toggle headwear, facial hair, glasses & custom sculpted eyebrows
    Object.entries(this.rig.hats).forEach(([k, g]) => { g.visible = c.hatStyle === k; });
    Object.entries(this.rig.beards).forEach(([k, g]) => { g.visible = c.beardStyle === k; });
    Object.entries(this.rig.glasses).forEach(([k, g]) => { g.visible = c.glassesStyle === k; });
    this.rig.hatMat.color.set(c.hatColor || '#b5956b');
    this.rig.hairMat.color.set(c.hairColor || '#d8d2c8');

    this.rig.customBrows.visible = !!c.showCustomBrows;
    const bh = 0.132 + (c.browHeight || 0);
    const ba = c.browAngle || 0;
    this.rig.browL.position.y = bh;
    this.rig.browR.position.y = bh;
    this.rig.browL.rotation.z = Math.PI / 2 + ba;
    this.rig.browR.rotation.z = Math.PI / 2 - ba;

    // Apply lighting sliders live
    if (this.tableBounce && typeof c.bounceIntensity === 'number') this.tableBounce.intensity = c.bounceIntensity;
    if (this.oppFaceLight && typeof c.faceKeyIntensity === 'number') this.oppFaceLight.intensity = c.faceKeyIntensity;

    // Apply any discovered facial/body Morph Target blendshapes
    if (c.morphValues && this.rig.morphTargets) {
      Object.entries(c.morphValues).forEach(([mName, val]) => {
        const list = this.rig.morphTargets[mName];
        if (list) list.forEach(({ mesh, idx }) => { mesh.morphTargetInfluences[idx] = val; });
      });
    }

    const tint = new THREE.Color(c.tintColor || '#ffffff');
    this.rig.meshes.forEach((m) => {
      if (m.material) {
        if (m.material.color) m.material.color.copy(tint);
        if (typeof m.material.roughness === 'number' && typeof c.roughness === 'number') {
          m.material.roughness = c.roughness;
        }
      }
    });
  }

  // Minimal clean player hiding pads (ONLY visible when it is YOUR turn to hide the Gol!)
  _buildPlayerTableTokens() {
    ['me_left', 'me_right'].forEach((key) => {
      const isLeft = key === 'me_left';
      const g = new THREE.Group();
      g.position.set(isLeft ? -0.68 : 0.68, 0.11, 0.82);

      // Clean warm leather/brass Persian hiding cup/pad for player's own choice (no clunky detached cylinders!)
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 0.08, 28),
        new THREE.MeshStandardMaterial({ color: 0x224a44, roughness: 0.45, metalness: 0.25 })
      );
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({ color: 0xdba078, roughness: 0.55, metalness: 0.06 })
      );
      lid.position.y = 0.04;
      lid.castShadow = true;
      g.add(lid);

      const coin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.028, 24),
        new THREE.MeshStandardMaterial({ color: 0xffcc48, emissive: 0x7a4a00, metalness: 0.92, roughness: 0.16 })
      );
      coin.position.y = 0.22;
      coin.visible = false;
      g.add(coin);

      const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd46b, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.37, 32), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.01;
      g.add(ring);

      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData.handKey = key;
      g.add(hitMesh);
      this.clickableMeshes.push(hitMesh);

      this.scene.add(g);
      this.meHands[key] = { root: g, lid, coin, ringMat, basePos: g.position.clone() };
    });
  }

  setOpponentCharacter(charId = 'taghi') {
    const presets = {
      taghi:   { hatStyle: 'flatcap', hatColor: '#6e523a', beardStyle: 'thin',      hairColor: '#c4beb6', glassesStyle: 'none',  tintColor: '#f5dec9' },
      morteza: { hatStyle: 'beanie',  hatColor: '#b5956b', beardStyle: 'handlebar', hairColor: '#ebe7e0', glassesStyle: 'none',  tintColor: '#ffe8d2' },
      nader:   { hatStyle: 'none',    hatColor: '#5c4b3c', beardStyle: 'goatee',    hairColor: '#d0ccc4', glassesStyle: 'round', tintColor: '#e8e0d8' },
      mahin:   { hatStyle: 'scarf',   hatColor: '#7a2538', beardStyle: 'none',      hairColor: '#3b2b23', glassesStyle: 'none',  tintColor: '#fff0e4' },
    };
    const roster = loadRosterConfig();
    if (roster[charId]) {
      this.applyCharConfig({ ...DEFAULT_CHAR_CONFIG, ...roster[charId] });
    } else if (presets[charId]) {
      this.applyCharConfig({ ...DEFAULT_CHAR_CONFIG, ...presets[charId] });
    } else {
      this.applyCharConfig(loadCharConfig());
    }
  }

  setOpponentTexture() {}
  setOpponentMood(mood = 'idle') { this.oppMood = mood; }
  setHandTremor(key, level = 0) { if (this.handStates[key]) this.handStates[key].tremor = level; }
  clearAllTremors() { Object.values(this.handStates).forEach((s) => { s.tremor = 0; }); }

  setModeView(mode, snap = false) {
    if (mode === 'top_down' || mode === 'hide') {
      this.camTargetPos.set(0, 3.05, 2.35);
      this.camTargetLook.set(0, 0.22, 0.15);
    } else if (mode === 'over_shoulder' || mode === 'guess') {
      this.camTargetPos.set(-0.18, 1.92, 3.45);
      this.camTargetLook.set(0, 0.88, -0.78);
    } else if (mode === 'zoom_opp_left') {
      this.camTargetPos.set(-0.48, 1.48, 2.05);
      this.camTargetLook.set(-0.36, 0.45, -0.72);
    } else if (mode === 'zoom_opp_right') {
      this.camTargetPos.set(0.48, 1.48, 2.05);
      this.camTargetLook.set(0.36, 0.45, -0.72);
    } else if (mode === 'establishing') {
      this.camTargetPos.set(0.22, 2.08, 3.65);
      this.camTargetLook.set(0, 0.88, -0.75);
    } else {
      this.camTargetPos.copy(this.camBasePos);
      this.camTargetLook.set(0, 0.78, -0.68);
    }
    if (snap) {
      this.camera.position.copy(this.camTargetPos);
      this.camLookAt.copy(this.camTargetLook);
    }
  }

  triggerImpact(strength = 0.14) {
    this.shakeIntensity = Math.max(this.shakeIntensity, strength);
    this.slamUntil = performance.now() + 260;
  }

  updateHands(stateMap, interactiveOwner, selectedKey = null) {
    this.interactiveOwner = interactiveOwner;
    this.selectedHandKey = selectedKey;
    Object.keys(stateMap).forEach((k) => {
      if (this.handStates[k]) Object.assign(this.handStates[k], stateMap[k]);
    });
  }

  triggerWiggle(key) {
    if (this.handStates[key]) this.handStates[key].wiggleUntil = performance.now() + 900;
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const getHitKey = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickableMeshes, false);
      if (!hits.length) return null;
      const key = hits[0].object.userData.handKey;
      if (this.interactiveOwner && !key.startsWith(this.interactiveOwner + '_')) return null;
      return key;
    };

    this.canvas.addEventListener('pointermove', (e) => {
      this.hoveredHand = getHitKey(e.clientX, e.clientY);
      this.canvas.style.cursor = this.hoveredHand ? 'pointer' : 'default';
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const key = getHitKey(e.clientX, e.clientY);
      if (key && this.onHandClick) this.onHandClick(key);
    });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    if (this.paused) return;

    const t = this.clock.getElapsedTime();
    const now = performance.now();

    // Swinging overhead tungsten lamp
    this.lampPivot.rotation.z = Math.sin(t * 0.72) * 0.042;
    this.lampPivot.rotation.x = Math.cos(t * 0.55) * 0.018;
    const baseLamp = this.charConfig.lampIntensity || 54;
    this.lampLight.intensity = baseLamp + Math.sin(t * 9.5) * 1.0 + Math.sin(t * 3.1) * 1.6;

    if (this.dustPoints) {
      this.dustPoints.rotation.y = t * 0.03;
      this.dustPoints.position.y = Math.sin(t * 0.6) * 0.05;
    }

    // ==================== ANIMATE UNIFIED FULL-BODY RIGGED 3D CHARACTER ====================
    // Always apply relative deltas on top of each bone's original Mixamo rest-pose quaternion (baseQuats)!
    if (this.rig) {
      const { bones, baseQuats, leftFingers, rightFingers } = this.rig;
      const c = this.charConfig;
      const breathe = Math.sin(t * 1.6) * 0.02;
      const isSlamming = now < this.slamUntil;
      const qEuler = new THREE.Euler(0, 0, 0, 'XYZ');
      const qTmp = new THREE.Quaternion();

      const setBoneDelta = (name, rx = 0, ry = 0, rz = 0) => {
        const b = bones[name];
        const base = baseQuats[name];
        if (!b || !base) return;
        const ov = c.boneOverrides && c.boneOverrides[name];
        qEuler.set(rx + (ov?.rx || 0), ry + (ov?.ry || 0), rz + (ov?.rz || 0), 'XYZ');
        qTmp.setFromEuler(qEuler);
        b.quaternion.copy(base).multiply(qTmp);
      };

      // Full-body Hips, Spine & Seated Leg Controls (clean relative deltas from upright rest pose!)
      setBoneDelta('Hips', c.hipsTilt || 0, 0, 0);
      setBoneDelta('Spine', c.spineLean + breathe, 0, 0);
      setBoneDelta('Spine1', 0.05 + breathe * 0.5, 0, 0);
      setBoneDelta('LeftUpLeg', c.upLegL ?? 1.38, 0, 0);
      setBoneDelta('RightUpLeg', c.upLegR ?? 1.38, 0, 0);
      setBoneDelta('LeftLeg', c.kneeL ?? 1.38, 0, 0);
      setBoneDelta('RightLeg', c.kneeR ?? 1.38, 0, 0);
      setBoneDelta('LeftFoot', c.footL || 0, 0, 0);
      setBoneDelta('RightFoot', c.footR || 0, 0, 0);

      // Expressive Head tracking hovered/selected hand & mood!
      let headYaw = Math.sin(t * 0.65) * 0.12;
      let headPitch = c.headPitch;
      if (this.selectedHandKey === 'opp_left' || this.hoveredHand === 'opp_left') { headYaw = -0.24; headPitch = c.headPitch + 0.12; }
      else if (this.selectedHandKey === 'opp_right' || this.hoveredHand === 'opp_right') { headYaw = 0.24; headPitch = c.headPitch + 0.12; }
      else if (this.oppMood === 'win') { headPitch = -0.1 + Math.sin(t * 8) * 0.07; }
      else if (this.oppMood === 'lose') { headPitch = 0.28; }
      else if (this.oppMood === 'nervous') { headYaw = Math.sin(t * 3.2) * 0.16; }

      this.rig.headYawCur += (headYaw + (c.headYawOffset || 0) - this.rig.headYawCur) * 0.08;
      this.rig.headPitchCur += (headPitch - this.rig.headPitchCur) * 0.08;
      setBoneDelta('Head', this.rig.headPitchCur, this.rig.headYawCur, Math.sin(t * 0.9) * 0.025);

      // Pose Character's OWN REAL ARMS reaching forward onto the walnut table!
      const stScreenL = this.handStates.opp_left;
      const stScreenR = this.handStates.opp_right;
      const wiggleR = now < (stScreenL.wiggleUntil || 0) ? Math.sin(t * 34) * 0.12 : 0;
      const wiggleL = now < (stScreenR.wiggleUntil || 0) ? Math.sin(t * 34) * 0.12 : 0;
      const tremR = (stScreenL.tremor || 0) * Math.sin(t * 42) * 0.025;
      const tremL = (stScreenR.tremor || 0) * Math.sin(t * 44) * 0.025;
      const slam = isSlamming ? 0.08 : 0;

      // Character's RIGHT arm (screen-left = 'opp_left')
      setBoneDelta('RightArm', c.armForward + slam, -c.handSpread, -c.armDown + wiggleR + tremR);
      setBoneDelta('RightForeArm', c.forearmBend, 0, -c.forearmIn);
      const targetFlipL = (stScreenL.open ? 1.55 : -0.15) + (c.wristL || 0);
      this.rig.handFlipL += (targetFlipL - this.rig.handFlipL) * 0.16;
      setBoneDelta('RightHand', 0, this.rig.handFlipL, 0);

      // Character's LEFT arm (screen-right = 'opp_right')
      setBoneDelta('LeftArm', c.armForward + slam, c.handSpread, c.armDown + wiggleL + tremL);
      setBoneDelta('LeftForeArm', c.forearmBend, 0, c.forearmIn);
      const targetFlipR = (stScreenR.open ? -1.55 : 0.15) + (c.wristR || 0);
      this.rig.handFlipR += (targetFlipR - this.rig.handFlipR) * 0.16;
      setBoneDelta('LeftHand', 0, this.rig.handFlipR, 0);

      // Apply any remaining surgical boneOverrides on non-core bones (Neck, Shoulders, Spine2, etc.)
      if (c.boneOverrides) {
        const handled = new Set(['Hips', 'Spine', 'Spine1', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'Head', 'RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand']);
        Object.entries(c.boneOverrides).forEach(([bName, ov]) => {
          if (!handled.has(bName) && bones[bName] && baseQuats[bName]) {
            setBoneDelta(bName, 0, 0, 0);
          }
        });
      }

      // Curl all 30 REAL FINGER BONES into fists when closed, uncurl when open!
      const tCurlL = stScreenL.open ? 0.08 : 1.0; // character's right fingers
      const tCurlR = stScreenR.open ? 0.08 : 1.0; // character's left fingers
      this.curlSmooth.opp_left += (tCurlL - this.curlSmooth.opp_left) * 0.18;
      this.curlSmooth.opp_right += (tCurlR - this.curlSmooth.opp_right) * 0.18;

      const zAxis = new THREE.Vector3(0, 0, 1);
      rightFingers.forEach((f) => {
        const ang = -this.curlSmooth.opp_left * (f.isThumb ? 0.65 : 1.15);
        qTmp.setFromAxisAngle(zAxis, ang);
        f.bone.quaternion.copy(f.baseQuat).multiply(qTmp);
      });
      leftFingers.forEach((f) => {
        const ang = this.curlSmooth.opp_right * (f.isThumb ? 0.65 : 1.15);
        qTmp.setFromAxisAngle(zAxis, ang);
        f.bone.quaternion.copy(f.baseQuat).multiply(qTmp);
      });

      // Lock clickable hit spheres, golden rings, and spinning Gol coin directly to the REAL 3D hand bone world positions!
      const bindVisualToBone = (key, bone) => {
        const vis = this.oppHandVisuals[key];
        const st = this.handStates[key];
        if (!vis || !bone) return;
        bone.getWorldPosition(this.worldPosTmp);
        vis.hitMesh.position.copy(this.worldPosTmp);
        vis.ring.position.set(this.worldPosTmp.x, 0.098, this.worldPosTmp.z);
        const isSel = this.selectedHandKey === key;
        const isHov = this.hoveredHand === key;
        const targetOp = isSel ? 0.88 : isHov ? 0.45 : 0.0;
        vis.ringMat.opacity += (targetOp - vis.ringMat.opacity) * 0.18;

        vis.coin.visible = !!st.hasGol && st.open;
        if (vis.coin.visible) {
          vis.coin.position.set(this.worldPosTmp.x, this.worldPosTmp.y + 0.16 + Math.sin(t * 4) * 0.018, this.worldPosTmp.z);
          vis.coin.rotation.y = t * 2.8;
        }
      };
      bindVisualToBone('opp_left', bones.RightHand);
      bindVisualToBone('opp_right', bones.LeftHand);
    }

    // Update player's own clean hiding tokens (visible ONLY when player is hiding/holding!)
    Object.entries(this.meHands).forEach(([key, h]) => {
      const st = this.handStates[key];
      const showMe = this.interactiveOwner === 'me' || st.hasGol;
      h.root.visible = showMe;
      if (!showMe) return;
      const isSel = this.selectedHandKey === key;
      const isHov = this.hoveredHand === key;
      const isWig = now < (st.wiggleUntil || 0);
      h.root.position.y = h.basePos.y + (isSel ? 0.06 : isHov ? 0.03 : 0);
      h.root.rotation.z = isWig ? Math.sin(t * 34) * 0.16 : 0;
      h.lid.visible = !st.open;
      h.coin.visible = !!st.hasGol && (st.open || isSel);
      if (h.coin.visible) h.coin.rotation.y = t * 2.8;
      h.ringMat.opacity += ((isSel ? 0.88 : isHov ? 0.45 : 0.0) - h.ringMat.opacity) * 0.18;
    });

    // Smooth camera glide + damped impact shake
    if (!this.freeOrbit) {
      this.camera.position.lerp(this.camTargetPos, 0.075);
      this.camLookAt.lerp(this.camTargetLook, 0.085);
      if (this.shakeIntensity > 0.001) {
        this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
        this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity;
        this.shakeIntensity *= 0.84;
      } else {
        this.shakeIntensity = 0;
      }
      this.camera.lookAt(this.camLookAt);
    }

    this.renderer.render(this.scene, this.camera);
  }
}
