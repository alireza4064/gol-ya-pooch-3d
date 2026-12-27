// Real-Time Three.js 3D Qahveh-Khaneh Table, Swinging Tungsten Lamp, Volumetric Dust,
// Persian Estekan Tea Glass, 2.5D Volumetric Curved Photorealistic Iranian Opponent,
// & Anatomically Natural Sculpted 3D Hands (Proper Closed Fist <-> Palm-Up Open + Golden Gol Coin!)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class GolYaPoochScene3D {
  constructor(canvas, onHandClick) {
    this.canvas = canvas;
    this.onHandClick = onHandClick;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0705);
    this.scene.fog = new THREE.FogExp2(0x0b0705, 0.085);

    this.camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 40);
    this.camBasePos = new THREE.Vector3(0.22, 2.18, 3.85);
    this.camTargetPos = this.camBasePos.clone();
    this.camLookAt = new THREE.Vector3(0, 0.94, -0.78);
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
    this.renderer.toneMappingExposure = 1.2;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.clock = new THREE.Clock();
    this.hoveredHand = null;
    this.selectedHandKey = null;
    this.interactiveOwner = null;
    this.oppMood = 'idle'; // 'idle' | 'nervous' | 'bluff' | 'win' | 'lose'
    this.paused = false;

    this.handStates = {
      opp_left: { open: false, hasGol: false, wiggleUntil: 0, tremor: 0 },
      opp_right: { open: false, hasGol: false, wiggleUntil: 0, tremor: 0 },
      me_left: { open: true, hasGol: false, wiggleUntil: 0, tremor: 0 },
      me_right: { open: true, hasGol: false, wiggleUntil: 0, tremor: 0 },
    };

    this.handMeshes = {};
    this.clickableMeshes = [];
    this.texLoader = new THREE.TextureLoader();
    this.gltfLoader = new GLTFLoader();
    this.oppModelGroup = null;

    this._buildRoomAndLights();
    this._buildWoodenTable();
    this._buildTeaGlass();
    this._buildDustParticles();
    this._buildOpponentSeat();
    this._buildHands();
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
    this.scene.add(new THREE.AmbientLight(0x3a2417, 0.65));

    const rim = new THREE.DirectionalLight(0x6398b0, 0.52);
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

    // Warm 2700K tungsten overhead SpotLight shining DOWN onto table & hands
    this.lampLight = new THREE.SpotLight(0xffb452, 52, 15, Math.PI / 2.65, 0.65, 1.35);
    this.lampLight.position.set(0, -2.3, 0);
    this.lampLight.target.position.set(0, -5.15, 0.08);
    this.lampLight.castShadow = true;
    this.lampLight.shadow.mapSize.set(1024, 1024);
    this.lampLight.shadow.bias = -0.0005;
    this.lampPivot.add(this.lampLight);
    this.lampPivot.add(this.lampLight.target);

    // Warm tabletop bounce light illuminating the opponent & knuckles
    this.tableBounce = new THREE.PointLight(0xffa947, 11, 7.5, 1.35);
    this.tableBounce.position.set(0, 0.78, -0.35);
    this.scene.add(this.tableBounce);

    // Dedicated soft key light aimed at the seated photorealistic opponent
    this.oppFaceLight = new THREE.SpotLight(0xffce85, 22, 10, Math.PI / 3.1, 0.78, 1.15);
    this.oppFaceLight.position.set(0.3, 2.75, 0.75);
    this.oppFaceLight.target.position.set(0, 1.32, -1.78);
    this.scene.add(this.oppFaceLight);
    this.scene.add(this.oppFaceLight.target);

    // Volumetric warm light cone under the shade
    const coneGeo = new THREE.ConeGeometry(2.35, 3.2, 28, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xffc168,
      transparent: true,
      opacity: 0.06,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = -3.88;
    this.lampPivot.add(cone);

    // Moody Qahveh-Khaneh textured back wall
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x624a38, roughness: 0.94, metalness: 0.04 });
    this.texLoader.load('./assets/room-bg.jpg', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      wallMat.map = tex;
      wallMat.needsUpdate = true;
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 8.5), wallMat);
    wall.position.set(0, 2.25, -4.5);
    this.scene.add(wall);
  }

  _buildWoodenTable() {
    const woodTex = this._createWoodTexture();
    const topGeo = new THREE.BoxGeometry(4.6, 0.18, 2.9);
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
    teaGroup.position.set(-1.72, 0.09, -0.45);

    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.03, 24),
      new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.3, metalness: 0.15 })
    );
    saucer.receiveShadow = true;
    teaGroup.add(saucer);

    const tea = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.095, 0.22, 20),
      new THREE.MeshStandardMaterial({
        color: 0xa63a0e,
        emissive: 0x3b1000,
        roughness: 0.15,
        metalness: 0.1,
        transparent: true,
        opacity: 0.88,
      })
    );
    tea.position.y = 0.14;
    tea.castShadow = true;
    teaGroup.add(tea);

    const glassRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.105, 0.29, 20, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.28,
        roughness: 0.08,
        side: THREE.DoubleSide,
      })
    );
    glassRim.position.y = 0.17;
    teaGroup.add(glassRim);

    this.scene.add(teaGroup);
  }

  _buildDustParticles() {
    const count = 85;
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
      size: 0.032,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
  }

  _createPortraitFeatherMask() {
    // Seamless soft oval feather mask so the photorealistic cinema character melts naturally into the room
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 256, 256);
    const g = ctx.createRadialGradient(128, 122, 58, 128, 128, 125);
    g.addColorStop(0.0, '#ffffff');
    g.addColorStop(0.64, '#ffffff');
    g.addColorStop(0.86, '#707070');
    g.addColorStop(1.0, '#000000');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  _buildOpponentSeat() {
    // 2.5D Volumetric Curved Cinema Character Relief (exact Pixar/Stop-Motion portrait with real 3D parallax bulge!)
    this.oppGroup = new THREE.Group();
    this.oppGroup.position.set(0, 1.32, -1.78);

    const segs = 24;
    const geo = new THREE.PlaneGeometry(2.38, 2.72, segs, segs);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / 1.19; // -1..1
      const y = pos.getY(i) / 1.36; // -1..1
      // Gentle volumetric dome bulge on face/torso for real 3D parallax as camera pans/zooms!
      const distSq = x * x * 0.9 + (y - 0.08) * (y - 0.08) * 0.7;
      const bulge = Math.max(0, 1 - distSq) * 0.34;
      pos.setZ(i, bulge);
    }
    geo.computeVertexNormals();

    this.oppPortraitMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x24160c,
      emissiveIntensity: 0.42,
      roughness: 0.58,
      metalness: 0.04,
      transparent: true,
      alphaMap: this._createPortraitFeatherMask(),
      depthWrite: false,
    });
    this.oppMesh = new THREE.Mesh(geo, this.oppPortraitMat);
    this.oppGroup.add(this.oppMesh);
    this.scene.add(this.oppGroup);
  }

  setOpponentCharacter(charId = 'taghi') {
    const sleeveColors = {
      taghi: 0x5c2026,
      morteza: 0x613c21,
      nader: 0x204741,
      mahin: 0x382842,
    };
    const hex = sleeveColors[charId] || 0x5c2026;
    if (this.handMeshes.opp_left && this.handMeshes.opp_left.sleeveMat) {
      this.handMeshes.opp_left.sleeveMat.color.setHex(hex);
      this.handMeshes.opp_right.sleeveMat.color.setHex(hex);
    }

    // Automatically load a real sculpted 3D .glb character if present in ./assets/models/char-<id>.glb!
    if (this.oppModelGroup) {
      this.oppGroup.remove(this.oppModelGroup);
      this.oppModelGroup = null;
    }
    this.oppMesh.visible = true;
    this.setOpponentTexture(`./assets/char-${charId}.jpg`);

    const glbPath = `./assets/models/char-${charId}.glb`;
    fetch(glbPath, { method: 'HEAD' }).then((r) => {
      if (!r.ok) return;
      this.gltfLoader.load(glbPath, (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const scale = 2.05 / Math.max(size.y, 0.001);
        model.scale.setScalar(scale);
        box.setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.set(-center.x, -center.y, -center.z);
        model.traverse((n) => {
          if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; }
        });
        this.oppModelGroup = new THREE.Group();
        this.oppModelGroup.add(model);
        this.oppGroup.add(this.oppModelGroup);
        this.oppMesh.visible = false; // Hide 2.5D fallback once real 3D GLB mesh loads!
      });
    }).catch(() => {});
  }

  setOpponentTexture(imgPath) {
    this.texLoader.load(imgPath, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      this.oppPortraitMat.map = tex;
      this.oppPortraitMat.needsUpdate = true;
    });
  }

  setOpponentMood(mood = 'idle') {
    this.oppMood = mood;
  }

  setHandTremor(key, level = 0) {
    if (this.handStates[key]) this.handStates[key].tremor = level;
  }

  clearAllTremors() {
    Object.values(this.handStates).forEach((s) => { s.tremor = 0; });
  }

  _createSculptedHand(key, sleeveColorHex, isOpponent) {
    const root = new THREE.Group();
    const isLeft = key.endsWith('left');
    // Thumb always faces INWARD toward the center of the table!
    const thumbSide = isLeft ? 1 : -1;
    const dir = isOpponent ? 1 : -1;

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdba078, roughness: 0.52, metalness: 0.03 });
    const knuckleMat = new THREE.MeshStandardMaterial({ color: 0xc98a63, roughness: 0.58, metalness: 0.03 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: sleeveColorHex, roughness: 0.78 });
    const cuffMat = new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.85 });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd46b, transparent: true, opacity: 0.0, side: THREE.DoubleSide });

    // Forearm & rolled shirt sleeve resting naturally on the table edge
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.18, 0.82, 20), sleeveMat);
    sleeve.rotation.x = Math.PI / 2;
    sleeve.position.set(0, 0.135, -dir * 0.56);
    sleeve.castShadow = true;
    root.add(sleeve);

    // Rolled sleeve cuff fold
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 10, 20), cuffMat);
    cuff.position.set(0, 0.135, -dir * 0.18);
    root.add(cuff);

    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.13, 0.28, 18), skinMat);
    wrist.rotation.x = Math.PI / 2;
    wrist.position.set(0, 0.125, -dir * 0.1);
    wrist.castShadow = true;
    root.add(wrist);

    // Hand Pivot (rotates smoothly on Z to flip from knuckles-up Fist -> palm-up Open Hand!)
    const handPivot = new THREE.Group();
    handPivot.position.set(0, 0.15, dir * 0.12);
    root.add(handPivot);

    // Anatomical sculpted palm (rounded metacarpal pad)
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), skinMat);
    palm.scale.set(0.96, 0.44, 1.06);
    palm.castShadow = true;
    palm.receiveShadow = true;
    handPivot.add(palm);

    // 4 Proportional Anatomical Fingers (each has knuckle + proximal + distal curl segments!)
    const fingerLengths = [0.135, 0.155, 0.145, 0.115]; // index, middle, ring, pinky
    const fingers = [];
    for (let i = 0; i < 4; i++) {
      // Order from thumb-side outward so index is nearest thumb
      const fx = thumbSide * (0.115 - i * 0.076);
      const len = fingerLengths[i];

      const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), knuckleMat);
      knuckle.position.set(fx, 0.025, dir * 0.16);
      handPivot.add(knuckle);

      const fPivot = new THREE.Group();
      fPivot.position.set(fx, 0.015, dir * 0.165);

      const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, len * 0.55, 6, 10), skinMat);
      seg1.rotation.x = Math.PI / 2;
      seg1.position.set(0, 0, dir * (len * 0.32));
      seg1.castShadow = true;
      fPivot.add(seg1);

      // Distal joint curls further inward into palm when fist is closed!
      const tipPivot = new THREE.Group();
      tipPivot.position.set(0, 0, dir * (len * 0.62));
      const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, len * 0.48, 6, 10), skinMat);
      seg2.rotation.x = Math.PI / 2;
      seg2.position.set(0, 0, dir * (len * 0.25));
      seg2.castShadow = true;
      tipPivot.add(seg2);
      fPivot.add(tipPivot);

      handPivot.add(fPivot);
      fingers.push({ fPivot, tipPivot });
    }

    // Anatomical Opposable Thumb tucked naturally against the inner side of the fist
    const thumbPivot = new THREE.Group();
    thumbPivot.position.set(thumbSide * 0.155, -0.01, dir * 0.03);
    const thumbSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.11, 6, 10), skinMat);
    thumbSeg.rotation.x = Math.PI / 2;
    thumbSeg.position.set(thumbSide * 0.02, 0, dir * 0.07);
    thumbSeg.castShadow = true;
    thumbPivot.add(thumbSeg);
    handPivot.add(thumbPivot);

    // 3D Gleaming Golden Gol Coin (sits inside palm; visible when palm flips open!)
    const coin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.03, 28),
      new THREE.MeshStandardMaterial({
        color: 0xffcc48,
        emissive: 0x7a4a00,
        metalness: 0.92,
        roughness: 0.16,
      })
    );
    coin.position.set(0, 0.25, dir * 0.12);
    coin.visible = false;
    coin.castShadow = true;
    root.add(coin);

    // Golden Table Selection Glow Ring
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.37, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.098, dir * 0.12);
    root.add(ring);

    // Generous invisible touch hit-sphere
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.set(0, 0.18, dir * 0.12);
    hitMesh.userData.handKey = key;
    root.add(hitMesh);
    this.clickableMeshes.push(hitMesh);

    this.scene.add(root);
    return { root, handPivot, fingers, thumbPivot, thumbSide, coin, ringMat, sleeveMat, dir, basePos: new THREE.Vector3(), isOpponent };
  }

  _buildHands() {
    const oppL = this._createSculptedHand('opp_left', 0x5c2026, true);
    oppL.basePos.set(-0.66, 0.05, -0.58);
    oppL.root.position.copy(oppL.basePos);

    const oppR = this._createSculptedHand('opp_right', 0x5c2026, true);
    oppR.basePos.set(0.66, 0.05, -0.58);
    oppR.root.position.copy(oppR.basePos);

    const meL = this._createSculptedHand('me_left', 0x1f4b46, false);
    meL.basePos.set(-0.7, 0.05, 0.86);
    meL.root.position.copy(meL.basePos);

    const meR = this._createSculptedHand('me_right', 0x1f4b46, false);
    meR.basePos.set(0.7, 0.05, 0.86);
    meR.root.position.copy(meR.basePos);

    this.handMeshes = { opp_left: oppL, opp_right: oppR, me_left: meL, me_right: meR };
  }

  setModeView(mode, snap = false) {
    if (mode === 'top_down' || mode === 'hide') {
      this.camTargetPos.set(0, 3.25, 2.25);
      this.camTargetLook.set(0, 0.25, 0.05);
    } else if (mode === 'over_shoulder' || mode === 'guess') {
      this.camTargetPos.set(-0.22, 2.08, 3.72);
      this.camTargetLook.set(0, 0.96, -0.82);
    } else if (mode === 'zoom_opp_left') {
      this.camTargetPos.set(-0.54, 1.56, 2.28);
      this.camTargetLook.set(-0.44, 0.56, -0.82);
    } else if (mode === 'zoom_opp_right') {
      this.camTargetPos.set(0.54, 1.56, 2.28);
      this.camTargetLook.set(0.44, 0.56, -0.82);
    } else if (mode === 'establishing') {
      this.camTargetPos.set(0.28, 2.26, 3.92);
      this.camTargetLook.set(0, 0.94, -0.74);
    } else {
      this.camTargetPos.copy(this.camBasePos);
      this.camTargetLook.set(0, 0.94, -0.78);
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
    this.lampPivot.rotation.z = Math.sin(t * 0.72) * 0.045;
    this.lampPivot.rotation.x = Math.cos(t * 0.55) * 0.018;
    this.lampLight.intensity = 51.0 + Math.sin(t * 9.5) * 1.0 + Math.sin(t * 3.1) * 1.6;

    if (this.dustPoints) {
      this.dustPoints.rotation.y = t * 0.032;
      this.dustPoints.position.y = Math.sin(t * 0.6) * 0.05;
    }

    // Alive 2.5D Volumetric Photorealistic Opponent (breathing, subtle lean-in, glance toward selected hand!)
    if (this.oppGroup) {
      const breathe = Math.sin(t * 1.55) * 0.022;
      let targetYaw = Math.sin(t * 0.6) * 0.05;
      let targetZ = -1.78;
      if (this.selectedHandKey === 'opp_left' || this.hoveredHand === 'opp_left') targetYaw = -0.1;
      else if (this.selectedHandKey === 'opp_right' || this.hoveredHand === 'opp_right') targetYaw = 0.1;
      if (this.oppMood === 'nervous') targetZ = -1.84;
      else if (this.oppMood === 'bluff' || this.oppMood === 'win') targetZ = -1.68;

      this.oppGroup.position.y = 1.32 + breathe;
      this.oppGroup.position.z += (targetZ - this.oppGroup.position.z) * 0.06;
      this.oppGroup.rotation.y += (targetYaw - this.oppGroup.rotation.y) * 0.06;
      this.oppGroup.rotation.z = Math.sin(t * 0.85) * 0.015;
    }

    // Smooth camera glide + damped impact shake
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

    // Update each anatomically natural 3D hand!
    const isSlamming = now < this.slamUntil;
    Object.entries(this.handMeshes).forEach(([key, h]) => {
      const st = this.handStates[key];
      const isSelected = this.selectedHandKey === key;
      const isHovered = this.hoveredHand === key;
      const isWiggling = now < (st.wiggleUntil || 0);
      const tremor = st.tremor || 0;

      const tremorX = tremor > 0 ? Math.sin(t * 44 + key.length) * 0.01 * tremor : 0;
      const tremorY = tremor > 0 ? Math.cos(t * 36) * 0.005 * tremor : 0;
      const targetZ = h.basePos.z + (isSelected ? h.dir * 0.14 : 0);
      const slamDrop = isSlamming ? -0.05 : 0;
      const targetY = h.basePos.y + slamDrop + tremorY + (isSelected ? 0.065 : isHovered ? 0.038 : 0) + Math.sin(t * 1.7 + key.length) * 0.006;

      h.root.position.x = h.basePos.x + tremorX;
      h.root.position.y += (targetY - h.root.position.y) * 0.2;
      h.root.position.z += (targetZ - h.root.position.z) * 0.15;
      h.root.rotation.z = isWiggling ? Math.sin(t * 34) * 0.16 : tremor > 0 ? Math.sin(t * 38) * 0.025 * tremor : 0;

      // Proper anatomical Fist (knuckles up, fingers curled DOWN under palm) <-> Open Palm (flipped palm-up, fingers relaxed!)
      const targetFlip = st.open ? Math.PI : 0;
      h.handPivot.rotation.z += (targetFlip - h.handPivot.rotation.z) * 0.16;

      const curl1 = st.open ? -0.14 * h.dir : 1.38 * h.dir;
      const curl2 = st.open ? -0.1 * h.dir : 1.25 * h.dir;
      h.fingers.forEach(({ fPivot, tipPivot }) => {
        fPivot.rotation.x += (curl1 - fPivot.rotation.x) * 0.18;
        tipPivot.rotation.x += (curl2 - tipPivot.rotation.x) * 0.18;
      });

      // Natural thumb tuck when closed vs relaxed outward when open
      const targetThumbY = st.open ? -h.thumbSide * 0.35 * h.dir : h.thumbSide * 0.42 * h.dir;
      h.thumbPivot.rotation.y += (targetThumbY - h.thumbPivot.rotation.y) * 0.16;

      // Gleaming 3D golden Gol coin
      h.coin.visible = !!st.hasGol && (st.open || (!h.isOpponent && isSelected));
      if (h.coin.visible) {
        h.coin.rotation.y = t * 2.8;
        h.coin.position.y = 0.25 + Math.sin(t * 4) * 0.018;
      }

      const targetOpacity = isSelected ? 0.85 : isHovered ? 0.45 : 0.0;
      h.ringMat.opacity += (targetOpacity - h.ringMat.opacity) * 0.18;
    });

    this.renderer.render(this.scene, this.camera);
  }
}
