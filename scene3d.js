// Real-Time Three.js 3D Qahveh-Khaneh Table, Swinging Tungsten Lamp, Volumetric Dust,
// Persian Estekan Tea Glass, Photorealistic Seated Character & Articulated 3D Hands + Golden Gol Coin!
import * as THREE from 'three';

export class GolYaPoochScene3D {
  constructor(canvas, onHandClick) {
    this.canvas = canvas;
    this.onHandClick = onHandClick;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c0806);
    this.scene.fog = new THREE.FogExp2(0x0c0806, 0.095);

    this.camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 40);
    this.camBasePos = new THREE.Vector3(0.24, 2.22, 3.88);
    this.camTargetPos = this.camBasePos.clone();
    this.camLookAt = new THREE.Vector3(0, 0.92, -0.72);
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
    this.renderer.toneMappingExposure = 1.24;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.clock = new THREE.Clock();
    this.hoveredHand = null;
    this.selectedHandKey = null;
    this.interactiveOwner = null; // 'opp' | 'me' | null
    this.handStates = {
      opp_left: { open: false, hasGol: false, wiggleUntil: 0, tremor: 0 },
      opp_right: { open: false, hasGol: false, wiggleUntil: 0, tremor: 0 },
      me_left: { open: true, hasGol: false, wiggleUntil: 0, tremor: 0 },
      me_right: { open: true, hasGol: false, wiggleUntil: 0, tremor: 0 },
    };
    this.oppMood = 'idle'; // 'idle' | 'nervous' | 'bluff' | 'win' | 'lose'
    this.oppLookTarget = new THREE.Vector3(0, 0.4, 2.5);
    this.oppRig = null;
    this.nextBlinkAt = 2.2;
    this.blinkPhase = 0;

    this.handMeshes = {};
    this.clickableMeshes = [];
    this.texLoader = new THREE.TextureLoader();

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
    // Subtle Persian turquoise & brass center inlay border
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
    // Subtle dark-warm ambient base for chiaroscuro contrast
    this.scene.add(new THREE.AmbientLight(0x3a2417, 0.65));

    // Subtle cool-teal rim backlight from behind for silhouette separation
    const rim = new THREE.DirectionalLight(0x6398b0, 0.55);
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

    // Main warm 2700K tungsten overhead SpotLight shining DOWN onto table & hands!
    this.lampLight = new THREE.SpotLight(0xffb452, 54, 15, Math.PI / 2.65, 0.65, 1.35);
    this.lampLight.position.set(0, -2.3, 0);
    this.lampLight.target.position.set(0, -5.15, 0.08);
    this.lampLight.castShadow = true;
    this.lampLight.shadow.mapSize.set(1024, 1024);
    this.lampLight.shadow.bias = -0.0005;
    this.lampPivot.add(this.lampLight);
    this.lampPivot.add(this.lampLight.target);

    // Warm tabletop bounce light illuminating the opponent's face, chin & knuckles (LinkedIn video look!)
    this.tableBounce = new THREE.PointLight(0xffa947, 11.5, 7.5, 1.35);
    this.tableBounce.position.set(0, 0.78, -0.35);
    this.scene.add(this.tableBounce);

    // Dedicated soft key light aimed right at the seated opponent so their expression is always crystal clear
    this.oppFaceLight = new THREE.SpotLight(0xffce85, 22, 10, Math.PI / 3.2, 0.78, 1.15);
    this.oppFaceLight.position.set(0.35, 2.85, 0.65);
    this.oppFaceLight.target.position.set(0, 1.35, -1.85);
    this.scene.add(this.oppFaceLight);
    this.scene.add(this.oppFaceLight.target);

    // Soft volumetric warm light cone under the pendant shade
    const coneGeo = new THREE.ConeGeometry(2.35, 3.2, 28, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xffc168,
      transparent: true,
      opacity: 0.065,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = -3.88;
    this.lampPivot.add(cone);

    // Moody Qahveh-Khaneh textured back wall
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x6e5440, roughness: 0.94, metalness: 0.04 });
    this.texLoader.load('./assets/room-bg.jpg', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      wallMat.map = tex;
      wallMat.needsUpdate = true;
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 8.2), wallMat);
    wall.position.set(0, 2.25, -4.6);
    this.scene.add(wall);
  }

  _buildWoodenTable() {
    const woodTex = this._createWoodTexture();
    const topGeo = new THREE.BoxGeometry(4.6, 0.18, 2.9);
    const topMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.52,
      metalness: 0.08,
    });
    const tableTop = new THREE.Mesh(topGeo, topMat);
    tableTop.position.set(0, 0, 0);
    tableTop.receiveShadow = true;
    this.scene.add(tableTop);

    // Subtle dark rim around table
    const legMat = new THREE.MeshStandardMaterial({ color: 0x24150c, roughness: 0.8 });
    [[-2, -1.1], [2, -1.1], [-2, 1.1], [2, 1.1]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 0.18), legMat);
      leg.position.set(x, -1.15, z);
      this.scene.add(leg);
    });
  }

  _buildTeaGlass() {
    // Iconic Persian waisted tea glass (Estekan) + saucer on left side of wooden table!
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
    const count = 90;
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

  _createPatternedShirtTex(baseColor, accentColor, motif = 'dots') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = accentColor;
    ctx.strokeStyle = accentColor;
    for (let y = 16; y < 256; y += 36) {
      for (let x = 16; x < 256; x += 36) {
        const ox = x + ((y / 36) % 2) * 16;
        if (motif === 'boteh') {
          ctx.beginPath();
          ctx.ellipse(ox, y, 7, 11, 0.35, 0, Math.PI * 2);
          ctx.fill();
        } else if (motif === 'plaid') {
          ctx.globalAlpha = 0.25;
          ctx.fillRect(x, 0, 6, 256);
          ctx.fillRect(0, y, 256, 6);
          ctx.globalAlpha = 1;
        } else {
          ctx.beginPath();
          ctx.arc(ox, y, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  _buildOpponentSeat() {
    // Container for real 3D articulated Iranian opponent sitting across the walnut table!
    this.oppGroup = new THREE.Group();
    this.oppGroup.position.set(0, 0.08, -1.68);
    this.scene.add(this.oppGroup);
    this.setOpponentCharacter('taghi');
  }

  setOpponentTexture(imgPath) {
    // Kept for backwards compatibility — infer character ID from path and build real 3D character!
    const m = String(imgPath || '').match(/char-([a-z]+)/i);
    this.setOpponentCharacter(m ? m[1].toLowerCase() : 'taghi');
  }

  setOpponentCharacter(charId = 'taghi') {
    if (!this.oppGroup) return;
    while (this.oppGroup.children.length) {
      this.oppGroup.remove(this.oppGroup.children[0]);
    }

    const presets = {
      taghi: {
        skin: 0xd99e76,
        shirtBase: '#5b1e24',
        shirtAccent: '#d99f4c',
        motif: 'boteh',
        sleeveHex: 0x5b1e24,
        hairColor: 0xbcb8b2,
        style: 'taghi',
      },
      morteza: {
        skin: 0xdca47e,
        shirtBase: '#3c2a1e',
        shirtAccent: '#e28836',
        motif: 'dots',
        sleeveHex: 0x5c3a21,
        hairColor: 0xe6e2dc,
        style: 'morteza',
      },
      nader: {
        skin: 0xd49a74,
        shirtBase: '#1f423d',
        shirtAccent: '#c4a15a',
        motif: 'plaid',
        sleeveHex: 0x1f423d,
        hairColor: 0xc8c4be,
        style: 'nader',
      },
      mahin: {
        skin: 0xe0aa86,
        shirtBase: '#243547',
        shirtAccent: '#d48d9e',
        motif: 'boteh',
        sleeveHex: 0x243547,
        hairColor: 0x3b2a22,
        style: 'mahin',
      },
    };
    const cfg = presets[charId] || presets.taghi;

    // Sync opponent's 3D table sleeves to match their real 3D shirt!
    if (this.handMeshes.opp_left && this.handMeshes.opp_left.sleeveMat) {
      this.handMeshes.opp_left.sleeveMat.color.setHex(cfg.sleeveHex);
      this.handMeshes.opp_right.sleeveMat.color.setHex(cfg.sleeveHex);
    }

    const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.56, metalness: 0.04 });
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xd47d64, roughness: 0.65, transparent: true, opacity: 0.32 });
    const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.78, metalness: 0.06 });
    const shirtTex = this._createPatternedShirtTex(cfg.shirtBase, cfg.shirtAccent, cfg.motif);
    const shirtMat = new THREE.MeshStandardMaterial({ map: shirtTex, roughness: 0.82, metalness: 0.03 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1c1410, roughness: 0.85 });

    // 1. Torso & Shoulders seated behind the wooden table
    const torsoGroup = new THREE.Group();
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 1.05, 22), shirtMat);
    chest.position.set(0, 0.52, 0);
    chest.scale.set(1.18, 1, 0.72);
    chest.castShadow = true;
    chest.receiveShadow = true;
    torsoGroup.add(chest);

    // Broad sculpted shoulders + upper arms reaching forward to table
    [-1, 1].forEach((s) => {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), shirtMat);
      shoulder.position.set(s * 0.52, 0.86, 0.04);
      shoulder.castShadow = true;
      torsoGroup.add(shoulder);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.58, 8, 14), shirtMat);
      upperArm.position.set(s * 0.61, 0.52, 0.32);
      upperArm.rotation.x = 0.65;
      upperArm.rotation.z = -s * 0.14;
      upperArm.castShadow = true;
      torsoGroup.add(upperArm);
    });

    // Shirt collar / V-neck
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 10, 20), shirtMat);
    collar.rotation.x = Math.PI / 2 + 0.18;
    collar.position.set(0, 1.02, 0.04);
    torsoGroup.add(collar);

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.155, 0.28, 16), skinMat);
    neck.position.set(0, 1.12, 0.02);
    neck.castShadow = true;
    torsoGroup.add(neck);

    this.oppGroup.add(torsoGroup);

    // 2. Articulated 3D Head Pivot (turns, nods, leans in, reacts!)
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.38, 0.06);
    this.oppGroup.add(headPivot);

    // Sculpted stylized Pixar-proportion cranium + jaw
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.35, 28, 22), skinMat);
    cranium.scale.set(0.92, 1.08, 0.98);
    cranium.position.set(0, 0.08, 0);
    cranium.castShadow = true;
    cranium.receiveShadow = true;
    headPivot.add(cranium);

    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), skinMat);
    jaw.scale.set(cfg.style === 'morteza' ? 1.08 : 0.9, 0.78, 0.92);
    jaw.position.set(0, -0.14, 0.06);
    jaw.castShadow = true;
    headPivot.add(jaw);

    // Warm cheeks
    [-1, 1].forEach((s) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), cheekMat);
      cheek.position.set(s * 0.18, -0.02, 0.26);
      headPivot.add(cheek);
    });

    // Sculpted Ears
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), skinMat);
      ear.scale.set(0.42, 1.05, 0.72);
      ear.position.set(s * 0.32, 0.02, -0.02);
      headPivot.add(ear);
    });

    // Expressive Iranian Nose (bridge + tip)
    const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.12, 8, 12), skinMat);
    noseBridge.position.set(0, 0.02, 0.33);
    noseBridge.rotation.x = -0.22;
    noseBridge.castShadow = true;
    headPivot.add(noseBridge);
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), skinMat);
    noseTip.position.set(0, -0.04, 0.37);
    headPivot.add(noseTip);

    // 3. Real 3D Tracking Eyes + Blinking Eyelids + Expressive Eyebrows!
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.2, metalness: 0.05 });
    const irisMat = new THREE.MeshStandardMaterial({ color: 0x3b2414, roughness: 0.15 });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x090706 });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const eyes = [];
    const eyelids = [];
    const brows = [];
    [-1, 1].forEach((s) => {
      const eyeSocket = new THREE.Group();
      eyeSocket.position.set(s * 0.125, 0.09, 0.275);
      headPivot.add(eyeSocket);

      const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), scleraMat);
      eyeSocket.add(eyeball);

      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), irisMat);
      iris.position.set(0, 0, 0.066);
      eyeSocket.add(iris);

      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.02, 14), pupilMat);
      pupil.position.set(0, 0, 0.068);
      eyeSocket.add(pupil);

      const glint = new THREE.Mesh(new THREE.CircleGeometry(0.009, 10), glintMat);
      glint.position.set(0.012, 0.014, 0.0695);
      eyeSocket.add(glint);

      // Upper blinking eyelid
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.073, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
        skinMat
      );
      lid.rotation.x = -0.35;
      eyeSocket.add(lid);

      // Expressive 3D Eyebrow
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.11, 6, 10), hairMat);
      brow.rotation.z = Math.PI / 2;
      brow.position.set(s * 0.125, 0.2, 0.31);
      brow.castShadow = true;
      headPivot.add(brow);

      eyes.push(eyeSocket);
      eyelids.push(lid);
      brows.push(brow);
    });

    // Animated Mouth
    const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.12, 6, 10), darkMat);
    mouth.rotation.z = Math.PI / 2;
    mouth.position.set(0, -0.17, 0.31);
    headPivot.add(mouth);

    // 4. Unique Authentic Iranian Character Features (Hair, Mustache, Beanie, Glasses, Headscarf)
    if (cfg.style === 'taghi') {
      // Swept silver hair + sly thin mustache
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.365, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat);
      hairCap.position.set(0, 0.11, -0.02);
      headPivot.add(hairCap);
      const wave = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.26, 8, 12), hairMat);
      wave.rotation.z = 1.25;
      wave.position.set(-0.08, 0.35, 0.18);
      headPivot.add(wave);
      // Thin sly mustache
      [-1, 1].forEach((s) => {
        const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.085, 6, 10), hairMat);
        st.rotation.z = Math.PI / 2 - s * 0.16;
        st.position.set(s * 0.06, -0.11, 0.34);
        headPivot.add(st);
      });
    } else if (cfg.style === 'morteza') {
      // Knitted beige beanie (کلاه بافتنی) + thick white handlebar mustache
      const beanieMat = new THREE.MeshStandardMaterial({ color: 0xb89b72, roughness: 0.92 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), beanieMat);
      dome.position.set(0, 0.16, -0.01);
      headPivot.add(dome);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.068, 12, 24), beanieMat);
      cuff.rotation.x = Math.PI / 2 + 0.12;
      cuff.position.set(0, 0.22, 0.0);
      headPivot.add(cuff);
      // Thick white handlebar mustache
      [-1, 1].forEach((s) => {
        const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.12, 8, 12), hairMat);
        st.rotation.z = Math.PI / 2 - s * 0.28;
        st.position.set(s * 0.085, -0.11, 0.35);
        headPivot.add(st);
      });
    } else if (cfg.style === 'nader') {
      // Round wire-frame brass glasses + neat silver hair & goatee
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.358, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat);
      hairCap.position.set(0, 0.12, -0.03);
      headPivot.add(hairCap);
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a652, metalness: 0.85, roughness: 0.24 });
      const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xd9f2ff, transparent: true, opacity: 0.22, roughness: 0.08 });
      [-1, 1].forEach((s) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.012, 10, 24), brassMat);
        rim.position.set(s * 0.13, 0.085, 0.36);
        headPivot.add(rim);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), lensMat);
        lens.position.set(s * 0.13, 0.085, 0.36);
        headPivot.add(lens);
      });
      const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.08, 8), brassMat);
      bridge.rotation.z = Math.PI / 2;
      bridge.position.set(0, 0.1, 0.365);
      headPivot.add(bridge);
      // Neat white goatee
      const goatee = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), hairMat);
      goatee.scale.set(0.95, 1.15, 0.65);
      goatee.position.set(0, -0.27, 0.25);
      headPivot.add(goatee);
    } else if (cfg.style === 'mahin') {
      // Traditional Iranian patterned headscarf (روسری سنتی) + gold earrings
      const scarfTex = this._createPatternedShirtTex('#6b1f32', '#e8b86d', 'boteh');
      const scarfMat = new THREE.MeshStandardMaterial({ map: scarfTex, roughness: 0.72, side: THREE.DoubleSide });
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.39, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.72), scarfMat);
      hood.position.set(0, 0.1, -0.05);
      hood.rotation.x = -0.22;
      headPivot.add(hood);
      const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.56, 20, 1, true), scarfMat);
      drape.position.set(0, -0.26, -0.06);
      headPivot.add(drape);
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c44e, metalness: 0.9, roughness: 0.2 });
      [-1, 1].forEach((s) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 16), goldMat);
        ring.position.set(s * 0.32, -0.06, 0.02);
        headPivot.add(ring);
      });
    }

    this.oppRig = { torsoGroup, headPivot, eyes, eyelids, brows, mouth, style: cfg.style };
  }

  setOpponentMood(mood = 'idle') {
    this.oppMood = mood;
  }

  setHandTremor(key, level = 0) {
    if (this.handStates[key]) {
      this.handStates[key].tremor = level;
    }
  }

  clearAllTremors() {
    Object.values(this.handStates).forEach((s) => { s.tremor = 0; });
  }

  _createSculptedHand(key, sleeveColorHex, isOpponent) {
    const root = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe3ac84, roughness: 0.54, metalness: 0.04 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: sleeveColorHex, roughness: 0.72 });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd46b, transparent: true, opacity: 0.0, side: THREE.DoubleSide });

    // Forearm & vintage patterned shirt sleeve
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.78, 18), sleeveMat);
    sleeve.rotation.x = Math.PI / 2;
    sleeve.position.set(0, 0.14, isOpponent ? -0.58 : 0.58);
    sleeve.castShadow = true;
    root.add(sleeve);

    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.145, 0.34, 18), skinMat);
    wrist.rotation.x = Math.PI / 2;
    wrist.position.set(0, 0.13, isOpponent ? -0.18 : 0.18);
    wrist.castShadow = true;
    root.add(wrist);

    // Sculpted rounded palm + knuckle ridge
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), skinMat);
    palm.scale.set(0.95, 0.45, 1.02);
    palm.position.set(0, 0.14, 0.06 * (isOpponent ? 1 : -1));
    palm.castShadow = true;
    palm.receiveShadow = true;
    root.add(palm);

    // 4 Articulated Fingers + Thumb (curled for Fist, extended flat for Open Palm!)
    const fingers = [];
    const dir = isOpponent ? 1 : -1;
    for (let i = 0; i < 4; i++) {
      const fPivot = new THREE.Group();
      const fx = -0.12 + i * 0.08;
      fPivot.position.set(fx, 0.16, dir * 0.21);
      const seg = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.16, 6, 10), skinMat);
      seg.rotation.x = Math.PI / 2;
      seg.position.set(0, 0, dir * 0.1);
      seg.castShadow = true;
      fPivot.add(seg);
      root.add(fPivot);
      fingers.push(fPivot);
    }

    // Thumb
    const thumbPivot = new THREE.Group();
    const isLeft = key.endsWith('left');
    const sideSign = (isLeft ? 1 : -1) * (isOpponent ? -1 : 1);
    thumbPivot.position.set(sideSign * 0.18, 0.14, dir * 0.08);
    const thumbMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.13, 6, 10), skinMat);
    thumbMesh.rotation.z = sideSign * 0.9;
    thumbMesh.position.set(sideSign * 0.06, 0, dir * 0.04);
    thumbMesh.castShadow = true;
    thumbPivot.add(thumbMesh);
    root.add(thumbPivot);

    // 3D Gleaming Golden Gol Coin (hidden inside fist, revealed & spinning when palm opens!)
    const coin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 0.032, 24),
      new THREE.MeshStandardMaterial({
        color: 0xffc842,
        emissive: 0x6b4300,
        metalness: 0.92,
        roughness: 0.18,
      })
    );
    coin.position.set(0, 0.24, dir * 0.06);
    coin.visible = false;
    coin.castShadow = true;
    root.add(coin);

    // Golden Table Selection Glow Ring
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.39, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.105, dir * 0.06);
    root.add(ring);

    // Invisible generous hit sphere for easy mobile touch raycasting
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.set(0, 0.18, dir * 0.06);
    hitMesh.userData.handKey = key;
    root.add(hitMesh);
    this.clickableMeshes.push(hitMesh);

    this.scene.add(root);
    return { root, fingers, thumbPivot, coin, ringMat, sleeveMat, dir, basePos: new THREE.Vector3(), isOpponent };
  }

  _buildHands() {
    const oppL = this._createSculptedHand('opp_left', 0x5c2329, true);
    oppL.basePos.set(-0.68, 0.06, -0.58);
    oppL.root.position.copy(oppL.basePos);

    const oppR = this._createSculptedHand('opp_right', 0x5c2329, true);
    oppR.basePos.set(0.68, 0.06, -0.58);
    oppR.root.position.copy(oppR.basePos);

    const meL = this._createSculptedHand('me_left', 0x1f4b46, false);
    meL.basePos.set(-0.72, 0.06, 0.85);
    meL.root.position.copy(meL.basePos);

    const meR = this._createSculptedHand('me_right', 0x1f4b46, false);
    meR.basePos.set(0.72, 0.06, 0.85);
    meR.root.position.copy(meR.basePos);

    this.handMeshes = { opp_left: oppL, opp_right: oppR, me_left: meL, me_right: meR };
  }

  setModeView(mode, snap = false) {
    // Pre-locked cinematic camera grammar inspired by the LinkedIn breakdown!
    if (mode === 'top_down' || mode === 'hide') {
      // High overhead ~80deg table shot for hiding/revealing hands
      this.camTargetPos.set(0, 3.25, 2.25);
      this.camTargetLook.set(0, 0.25, 0.05);
    } else if (mode === 'over_shoulder' || mode === 'guess') {
      // Across-the-table duel framing: opponent's face & fists clearly framed under the warm lamp!
      this.camTargetPos.set(-0.24, 2.08, 3.72);
      this.camTargetLook.set(0, 0.96, -0.82);
    } else if (mode === 'zoom_opp_left') {
      // Low table-skimming close-up on opponent's left fist with opponent looming above
      this.camTargetPos.set(-0.54, 1.56, 2.25);
      this.camTargetLook.set(-0.46, 0.52, -0.82);
    } else if (mode === 'zoom_opp_right') {
      // Low table-skimming close-up on opponent's right fist with opponent looming above
      this.camTargetPos.set(0.54, 1.56, 2.25);
      this.camTargetLook.set(0.46, 0.52, -0.82);
    } else if (mode === 'establishing') {
      // High 3/4 wide establishing shot of table, lamp & opponent
      this.camTargetPos.set(0.32, 2.28, 3.92);
      this.camTargetLook.set(0, 0.94, -0.74);
    } else {
      this.camTargetPos.copy(this.camBasePos);
      this.camTargetLook.set(0, 0.92, -0.72);
    }
    if (snap) {
      this.camera.position.copy(this.camTargetPos);
      this.camLookAt.copy(this.camTargetLook);
    }
  }

  triggerImpact(strength = 0.14) {
    // Camera shake + subtle table-hand slam (ضربه روی میز)
    this.shakeIntensity = Math.max(this.shakeIntensity, strength);
    this.slamUntil = performance.now() + 260;
  }

  updateHands(stateMap, interactiveOwner, selectedKey = null) {
    this.interactiveOwner = interactiveOwner;
    this.selectedHandKey = selectedKey;
    Object.keys(stateMap).forEach((k) => {
      if (this.handStates[k]) {
        Object.assign(this.handStates[k], stateMap[k]);
      }
    });
  }

  triggerWiggle(key) {
    if (this.handStates[key]) {
      this.handStates[key].wiggleUntil = performance.now() + 900;
    }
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
      if (key && this.onHandClick) {
        this.onHandClick(key);
      }
    });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const t = this.clock.getElapsedTime();
    const now = performance.now();

    // Gentle swinging tungsten lamp + warm organic flicker
    this.lampPivot.rotation.z = Math.sin(t * 0.72) * 0.048;
    this.lampPivot.rotation.x = Math.cos(t * 0.55) * 0.02;
    this.lampLight.intensity = 53.0 + Math.sin(t * 9.5) * 1.1 + Math.sin(t * 3.1) * 1.8;

    // Floating golden dust motes
    if (this.dustPoints) {
      this.dustPoints.rotation.y = t * 0.035;
      this.dustPoints.position.y = Math.sin(t * 0.6) * 0.06;
    }

    // Alive 3D Iranian opponent animation: breathing, head-tracking, blinking & expressive eyebrows/mouth!
    if (this.oppRig) {
      const { torsoGroup, headPivot, eyes, eyelids, brows, mouth } = this.oppRig;
      torsoGroup.position.y = Math.sin(t * 1.6) * 0.018;

      // Determine where the opponent is looking (tracks hovered/selected hand or glances slyly at you!)
      let targetYaw = Math.sin(t * 0.65) * 0.14;
      let targetPitch = 0.12;
      if (this.selectedHandKey === 'opp_left' || this.hoveredHand === 'opp_left') {
        targetYaw = -0.28;
        targetPitch = 0.24;
      } else if (this.selectedHandKey === 'opp_right' || this.hoveredHand === 'opp_right') {
        targetYaw = 0.28;
        targetPitch = 0.24;
      } else if (this.oppMood === 'nervous') {
        targetYaw = Math.sin(t * 3.2) * 0.2;
        targetPitch = 0.18;
      } else if (this.oppMood === 'win') {
        targetPitch = -0.14 + Math.sin(t * 8) * 0.06;
      } else if (this.oppMood === 'lose') {
        targetPitch = 0.22;
      }
      headPivot.rotation.y += (targetYaw - headPivot.rotation.y) * 0.08;
      headPivot.rotation.x += (targetPitch - headPivot.rotation.x) * 0.08;
      headPivot.rotation.z = Math.sin(t * 0.9) * 0.035;

      // Eyes track slightly ahead of head
      eyes.forEach((eye) => {
        eye.rotation.y += (targetYaw * 0.65 - eye.rotation.y) * 0.16;
        eye.rotation.x += (targetPitch * 0.5 - eye.rotation.x) * 0.16;
      });

      // Natural blinking
      if (t > this.nextBlinkAt) {
        this.blinkPhase = 1.0;
        this.nextBlinkAt = t + 2.4 + Math.random() * 3.2;
      }
      if (this.blinkPhase > 0) {
        this.blinkPhase = Math.max(0, this.blinkPhase - 0.14);
      }
      const blinkCurve = Math.sin(this.blinkPhase * Math.PI);
      const baseLid = this.oppMood === 'bluff' ? -0.15 : this.oppMood === 'lose' ? -0.58 : -0.36;
      eyelids.forEach((lid) => {
        lid.rotation.x = baseLid + blinkCurve * 1.15;
      });

      // Eyebrow expression by mood
      const [bL, bR] = brows;
      if (this.oppMood === 'nervous') {
        bL.position.y = 0.225; bR.position.y = 0.225;
        bL.rotation.z = Math.PI / 2 - 0.22; bR.rotation.z = Math.PI / 2 + 0.22;
      } else if (this.oppMood === 'bluff') {
        bL.position.y = 0.235; bR.position.y = 0.19;
        bL.rotation.z = Math.PI / 2 + 0.14; bR.rotation.z = Math.PI / 2 + 0.08;
      } else if (this.oppMood === 'lose') {
        bL.position.y = 0.25; bR.position.y = 0.25;
        bL.rotation.z = Math.PI / 2; bR.rotation.z = Math.PI / 2;
      } else {
        bL.position.y = 0.205; bR.position.y = 0.205;
        bL.rotation.z = Math.PI / 2 + 0.08; bR.rotation.z = Math.PI / 2 - 0.08;
      }

      // Mouth expression
      if (this.oppMood === 'win') {
        mouth.scale.set(1.25, 1.35, 1);
      } else if (this.oppMood === 'lose') {
        mouth.scale.set(0.65, 1.9, 1);
      } else if (this.oppMood === 'nervous') {
        mouth.scale.set(0.82, 0.72, 1);
      } else {
        mouth.scale.set(1, 0.9, 1);
      }
    }

    // Smooth camera glide + damped impact shake (ضربه روی میز)
    this.camera.position.lerp(this.camTargetPos, 0.075);
    this.camLookAt.lerp(this.camTargetLook, 0.085);
    if (this.shakeIntensity > 0.001) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.x += sx;
      this.camera.position.y += sy;
      this.shakeIntensity *= 0.84;
    } else {
      this.shakeIntensity = 0;
    }
    this.camera.lookAt(this.camLookAt);

    // Update each 3D hand (fist curl vs open palm, golden Gol coin spin, hover glow, bluff wiggle & table slam!)
    const isSlamming = now < this.slamUntil;
    Object.entries(this.handMeshes).forEach(([key, h]) => {
      const st = this.handStates[key];
      const isSelected = this.selectedHandKey === key;
      const isHovered = this.hoveredHand === key;
      const isWiggling = now < (st.wiggleUntil || 0);

      // Show only active team's hands prominently, tuck inactive hands slightly back
      const tremor = st.tremor || 0;
      const tremorX = tremor > 0 ? Math.sin(t * 42 + key.length) * 0.011 * tremor : 0;
      const tremorY = tremor > 0 ? Math.cos(t * 34) * 0.006 * tremor : 0;
      const targetZ = h.basePos.z + (isSelected ? h.dir * 0.14 : 0);
      const slamDrop = isSlamming ? -0.055 : 0;
      const targetY = h.basePos.y + slamDrop + tremorY + (isSelected ? 0.07 : isHovered ? 0.04 : 0) + Math.sin(t * 1.8 + (key.length)) * 0.008;
      h.root.position.x = h.basePos.x + tremorX;
      h.root.position.y += (targetY - h.root.position.y) * 0.2;
      h.root.position.z += (targetZ - h.root.position.z) * 0.15;
      h.root.rotation.z = isWiggling ? Math.sin(t * 36) * 0.18 : tremor > 0 ? Math.sin(t * 38) * 0.028 * tremor : 0;

      // Finger curl animation (open = flat extended, closed = curled into tight fist!)
      const targetCurl = st.open ? 0.08 : -1.45 * h.dir;
      h.fingers.forEach((f, idx) => {
        f.rotation.x += (targetCurl - f.rotation.x) * 0.16;
        f.position.y = st.open ? 0.15 : 0.19 - idx * 0.002;
      });

      // Golden Gol coin visibility & smooth celebratory spin
      h.coin.visible = !!st.hasGol && (st.open || (!h.isOpponent && isSelected));
      if (h.coin.visible) {
        h.coin.rotation.y = t * 2.8;
        h.coin.position.y = 0.25 + Math.sin(t * 4) * 0.02;
      }

      // Golden selection/hover table ring
      const targetOpacity = isSelected ? 0.85 : isHovered ? 0.45 : 0.0;
      h.ringMat.opacity += (targetOpacity - h.ringMat.opacity) * 0.18;
    });

    this.renderer.render(this.scene, this.camera);
  }
}
