import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

/* ==========================================================================
   THRESHOLD: VICTORIA MEMORIAL · IMMERSIVE SCROLL PORTAL
   ========================================================================== */

class ThresholdApp {
  constructor() {
    this.canvas = document.getElementById('webgl-canvas');
    this.dimensionFlash = document.getElementById('dimension-flash');
    this.interactionHint = document.getElementById('interaction-hint');
    this.progressPercent = document.getElementById('progress-percent');
    this.scrubFill = document.getElementById('scrub-fill');
    this.scrubHandle = document.getElementById('scrub-handle');
    this.scrubTrack = document.getElementById('scrub-track');
    this.realmLabel = document.getElementById('realm-label');
    this.realmIndicator = document.getElementById('realm-indicator');
    
    // Journey Progress
    this.targetProgress = 0.0;
    this.currentProgress = 0.0;
    this.hasInteracted = false;
    this.freeLookMode = false;
    this.isDraggingScrub = false;
    
    // Look-around inertial state
    this.mouse = { x: 0, y: 0 };
    this.targetLook = { yaw: 0, pitch: 0 };
    this.currentLook = { yaw: 0, pitch: 0 };
    this.dragStart = { x: 0, y: 0 };
    this.isMouseDown = false;
    
    // Audio engine state
    this.audioInitialized = false;
    this.soundActive = false;
    this.hasCrossedThreshold = false;
    
    this.initThree();
    this.buildScenes();
    this.initAudio();
    this.initEvents();
    this.animate();
  }

  /* ------------------------------------------------------------------------
     THREE.JS SETUP
     ------------------------------------------------------------------------ */
  initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      stencil: true
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.autoClear = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1500);
    this.camera.position.set(0, 1.8, 14.0);

    // Scenes
    this.sceneExterior = new THREE.Scene();
    this.sceneInterior = new THREE.Scene();
    this.scenePortal = new THREE.Scene();

    // Lighting
    const ambientExt = new THREE.AmbientLight(0xffecd2, 1.4);
    this.sceneExterior.add(ambientExt);
    const sunExt = new THREE.DirectionalLight(0xffa24b, 2.0);
    sunExt.position.set(20, 25, 30);
    this.sceneExterior.add(sunExt);

    const ambientInt = new THREE.AmbientLight(0xfff5e6, 1.6);
    this.sceneInterior.add(ambientInt);
    const rotundaLight = new THREE.PointLight(0xffddaa, 3.0, 50);
    rotundaLight.position.set(0, 12, -10);
    this.sceneInterior.add(rotundaLight);

    // Texture Loader
    this.textureLoader = new THREE.TextureLoader();
  }

  /* ------------------------------------------------------------------------
     SCENE BUILDER (360 SPHERES, PORTAL, PARTICLES)
     ------------------------------------------------------------------------ */
  buildScenes() {
    const sphereGeo = new THREE.SphereGeometry(600, 60, 40);
    sphereGeo.scale(-1, 1, 1); // Invert sphere for panoramic skybox

    // World A: Exterior Victoria Memorial Panorama
    this.textureLoader.load(
      './assets/exterior.jpg',
      (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        texture.colorSpace = THREE.SRGBColorSpace;
        const matExt = new THREE.MeshBasicMaterial({ map: texture });
        const skyExterior = new THREE.Mesh(sphereGeo, matExt);
        this.sceneExterior.add(skyExterior);
        this.updateLoadingProgress(50);
      },
      undefined,
      (err) => console.error('Failed loading exterior texture', err)
    );

    // World B: Interior Royal Rotunda Panorama
    this.textureLoader.load(
      './assets/interior.jpg',
      (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        texture.colorSpace = THREE.SRGBColorSpace;
        const matInt = new THREE.MeshBasicMaterial({ map: texture });
        const skyInterior = new THREE.Mesh(sphereGeo, matInt);
        this.sceneInterior.add(skyInterior);
        this.updateLoadingProgress(100);
      },
      undefined,
      (err) => console.error('Failed loading interior texture', err)
    );

    // Build the Indo-Saracenic Gilded Portal Frame & Aperture
    this.buildPortal();

    // Ambient floating golden sunset dust particles
    this.buildMotes();
  }

  /* ------------------------------------------------------------------------
     PORTAL GEOMETRY (INDO-SARACENIC GILDED ARCHWAY)
     ------------------------------------------------------------------------ */
  buildPortal() {
    this.portalGroup = new THREE.Group();
    this.portalGroup.position.set(0, 0, 0);

    // Materials
    const goldPBR = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.9,
      roughness: 0.25,
      emissive: 0x3d2c05,
      emissiveIntensity: 0.2
    });

    const marbleWhite = new THREE.MeshStandardMaterial({
      color: 0xf5f3ee,
      metalness: 0.1,
      roughness: 0.35
    });

    // Portal Dimensions
    const portalWidth = 4.2;
    const portalHeight = 6.4;
    const pillarRadius = 0.32;

    // 1. Left & Right Classical Fluted Pillars
    const pillarGeo = new THREE.CylinderGeometry(pillarRadius, pillarRadius * 1.15, portalHeight, 24);
    
    const leftPillar = new THREE.Mesh(pillarGeo, marbleWhite);
    leftPillar.position.set(-portalWidth / 2, portalHeight / 2, 0);
    this.portalGroup.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, marbleWhite);
    rightPillar.position.set(portalWidth / 2, portalHeight / 2, 0);
    this.portalGroup.add(rightPillar);

    // Pillar Gold Rings & Capitals
    for (let p of [-portalWidth / 2, portalWidth / 2]) {
      // Base Plinth
      const baseGeo = new THREE.BoxGeometry(0.9, 0.4, 0.9);
      const baseMesh = new THREE.Mesh(baseGeo, goldPBR);
      baseMesh.position.set(p, 0.2, 0);
      this.portalGroup.add(baseMesh);

      // Top Capital
      const capGeo = new THREE.CylinderGeometry(0.48, 0.32, 0.5, 16);
      const capMesh = new THREE.Mesh(capGeo, goldPBR);
      capMesh.position.set(p, portalHeight - 0.25, 0);
      this.portalGroup.add(capMesh);

      // Gold Torus Bands
      for (let y = 1.2; y < portalHeight - 1; y += 1.4) {
        const ringGeo = new THREE.TorusGeometry(pillarRadius + 0.04, 0.04, 12, 24);
        const ringMesh = new THREE.Mesh(ringGeo, goldPBR);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.position.set(p, y, 0);
        this.portalGroup.add(ringMesh);
      }
    }

    // 2. Grand Architectural Arch Spanning Above
    const archRadius = portalWidth / 2;
    const archTube = 0.35;
    const archGeo = new THREE.TorusGeometry(archRadius, archTube, 16, 48, Math.PI);
    const archMesh = new THREE.Mesh(archGeo, marbleWhite);
    archMesh.position.set(0, portalHeight - 0.1, 0);
    this.portalGroup.add(archMesh);

    // Gilded Inner Arch Trim
    const innerArchGeo = new THREE.TorusGeometry(archRadius - 0.22, 0.08, 12, 48, Math.PI);
    const innerArchMesh = new THREE.Mesh(innerArchGeo, goldPBR);
    innerArchMesh.position.set(0, portalHeight - 0.1, 0.05);
    this.portalGroup.add(innerArchMesh);

    // 3. Decorative Keystone / Crown of Victory
    const crownGeo = new THREE.ConeGeometry(0.4, 0.8, 6);
    const crownMesh = new THREE.Mesh(crownGeo, goldPBR);
    crownMesh.position.set(0, portalHeight + archRadius + 0.3, 0);
    this.portalGroup.add(crownMesh);

    // Ornate Side Spandrels (filigree wings)
    const spandrelGeo = new THREE.TorusGeometry(0.7, 0.08, 12, 24, Math.PI * 1.5);
    const leftSpandrel = new THREE.Mesh(spandrelGeo, goldPBR);
    leftSpandrel.position.set(-portalWidth / 2 - 0.2, portalHeight + 0.2, 0);
    this.portalGroup.add(leftSpandrel);

    const rightSpandrel = new THREE.Mesh(spandrelGeo, goldPBR);
    rightSpandrel.position.set(portalWidth / 2 + 0.2, portalHeight + 0.2, 0);
    rightSpandrel.rotation.y = Math.PI;
    this.portalGroup.add(rightSpandrel);

    // 4. Marble Threshold Steps
    const step1Geo = new THREE.BoxGeometry(portalWidth + 1.8, 0.25, 2.2);
    const step1Mesh = new THREE.Mesh(step1Geo, marbleWhite);
    step1Mesh.position.set(0, -0.12, 0);
    this.portalGroup.add(step1Mesh);

    const step2Geo = new THREE.BoxGeometry(portalWidth + 2.4, 0.2, 2.8);
    const step2Mesh = new THREE.Mesh(step2Geo, marbleWhite);
    step2Mesh.position.set(0, -0.32, 0);
    this.portalGroup.add(step2Mesh);

    // 5. Lantern Lights on Pillars
    const lanternGeo = new THREE.OctahedronGeometry(0.22);
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffd27d });
    
    const leftLantern = new THREE.Mesh(lanternGeo, lanternMat);
    leftLantern.position.set(-portalWidth / 2 - 0.45, 3.2, 0.4);
    this.portalGroup.add(leftLantern);

    const rightLantern = new THREE.Mesh(lanternGeo, lanternMat);
    rightLantern.position.set(portalWidth / 2 + 0.45, 3.2, 0.4);
    this.portalGroup.add(rightLantern);

    const lanternLightL = new THREE.PointLight(0xffaa44, 2, 8);
    lanternLightL.position.copy(leftLantern.position);
    this.portalGroup.add(lanternLightL);

    const lanternLightR = new THREE.PointLight(0xffaa44, 2, 8);
    lanternLightR.position.copy(rightLantern.position);
    this.portalGroup.add(lanternLightR);

    // Add Frame to Exterior Scene
    this.sceneExterior.add(this.portalGroup);

    // ------------------------------------------------------------------------
    // PORTAL APERTURE (STENCIL MASK)
    // ------------------------------------------------------------------------
    // Shape matching the archway opening: rectangle bottom + semicircular top
    const shape = new THREE.Shape();
    const w2 = portalWidth / 2 - 0.15;
    const hRect = portalHeight - 0.1;
    
    shape.moveTo(-w2, 0);
    shape.lineTo(w2, 0);
    shape.lineTo(w2, hRect);
    shape.absarc(0, hRect, w2, 0, Math.PI, false);
    shape.lineTo(-w2, 0);

    const portalApertureGeo = new THREE.ShapeGeometry(shape, 32);

    // Stencil Material: Writes value 1 into the stencil buffer
    this.portalStencilMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: THREE.AlwaysStencilFunc,
      stencilZPass: THREE.ReplaceStencilOp,
      colorWrite: false,
      depthWrite: false
    });

    this.portalMesh = new THREE.Mesh(portalApertureGeo, this.portalStencilMat);
    this.portalMesh.position.set(0, 0, 0);
    this.scenePortal.add(this.portalMesh);

    // Portal Ethereal Rim Glow
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0xfbf1c7,
      transparent: true,
      opacity: 0.35,
      wireframe: true
    });
    const rimMesh = new THREE.Mesh(portalApertureGeo, rimMat);
    rimMesh.position.set(0, 0, 0.02);
    this.portalGroup.add(rimMesh);
  }

  /* ------------------------------------------------------------------------
     FLOATING DUST & GOLDEN SUNSET PARTICLES
     ------------------------------------------------------------------------ */
  buildMotes() {
    const particleCount = 400;
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 20;
      pos[i + 1] = Math.random() * 8;
      pos[i + 2] = (Math.random() - 0.5) * 25;
    }

    const motesGeo = new THREE.BufferGeometry();
    motesGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const motesMat = new THREE.PointsMaterial({
      color: 0xffd97d,
      size: 0.08,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending
    });

    this.motes = new THREE.Points(motesGeo, motesMat);
    this.sceneExterior.add(this.motes);
  }

  /* ------------------------------------------------------------------------
     LOADING SCREEN PROGRESS
     ------------------------------------------------------------------------ */
  updateLoadingProgress(percent) {
    const bar = document.getElementById('loader-bar');
    const text = document.getElementById('loader-text');
    if (bar) bar.style.width = `${percent}%`;
    
    if (percent >= 100) {
      if (text) text.textContent = 'Threshold stabilized. Enter the realm.';
      setTimeout(() => {
        document.body.classList.remove('loading');
      }, 600);
    }
  }

  /* ------------------------------------------------------------------------
     WEB AUDIO PROCEDURAL SOUNDSCAPE
     ------------------------------------------------------------------------ */
  initAudio() {
    this.soundBtn = document.getElementById('sound-btn');
    this.soundStatusLabel = document.getElementById('sound-status-label');

    this.soundBtn.addEventListener('click', () => {
      this.toggleAudio();
    });
  }

  toggleAudio() {
    if (!this.audioInitialized) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AudioContext();
        this.setupAudioGraph();
        this.audioInitialized = true;
      } catch (e) {
        console.warn('Web Audio not supported', e);
        return;
      }
    }

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    this.soundActive = !this.soundActive;
    if (this.soundActive) {
      this.masterGain.gain.setTargetAtTime(0.45, this.audioCtx.currentTime, 0.4);
      this.soundBtn.classList.add('sound-active');
      this.soundStatusLabel.textContent = 'SOUND ON';
    } else {
      this.masterGain.gain.setTargetAtTime(0.0001, this.audioCtx.currentTime, 0.3);
      this.soundBtn.classList.remove('sound-active');
      this.soundStatusLabel.textContent = 'SOUND OFF';
    }
  }

  setupAudioGraph() {
    const ctx = this.audioCtx;

    // Master Output Gain
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.masterGain.connect(ctx.destination);

    // 1. Ambient Evening Breeze / Wind (Filtered Pink Noise)
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;
    whiteNoise.start();

    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'lowpass';
    this.windFilter.frequency.setValueAtTime(450, ctx.currentTime);

    const windGain = ctx.createGain();
    windGain.gain.value = 0.28;

    whiteNoise.connect(this.windFilter);
    this.windFilter.connect(windGain);
    windGain.connect(this.masterGain);

    // 2. Ethereal Resonant Pad (Harmonic Drone)
    // Frequencies: C3, G3, C4, E4
    const padFreqs = [130.81, 196.00, 261.63, 329.63];
    this.padOscs = [];
    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.setValueAtTime(320, ctx.currentTime);
    this.padFilter.Q.value = 4.0;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.35;

    padFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 8, ctx.currentTime);
      osc.start();
      osc.connect(this.padFilter);
      this.padOscs.push(osc);
    });

    this.padFilter.connect(padGain);
    padGain.connect(this.masterGain);
  }

  // Crystalline chime triggered upon crossing the portal threshold
  playCrossingChime() {
    if (!this.soundActive || !this.audioCtx) return;
    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    // Pentatonic Chime Frequencies (C6, E6, G6, B6, D7)
    const chimeFreqs = [1046.50, 1318.51, 1567.98, 1975.53, 2349.32];
    chimeFreqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);

      gain.gain.setValueAtTime(0.0001, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.2, now + i * 0.06 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 2.4);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 2.5);
    });
  }

  updateAudioParameters(progress) {
    if (!this.soundActive || !this.audioCtx) return;
    const now = this.audioCtx.currentTime;

    // Filter opens up as we approach the portal threshold
    const distToThreshold = Math.abs(progress - 0.5);
    const resonanceFactor = Math.max(0, 1 - distToThreshold * 2);
    const cutoffFreq = 300 + resonanceFactor * 1800;
    
    if (this.padFilter) {
      this.padFilter.frequency.setTargetAtTime(cutoffFreq, now, 0.1);
    }
    if (this.windFilter) {
      const windCutoff = 400 + (1 - progress) * 600;
      this.windFilter.frequency.setTargetAtTime(windCutoff, now, 0.1);
    }
  }

  /* ------------------------------------------------------------------------
     INTERACTIVE EVENTS & USER CONTROLS
     ------------------------------------------------------------------------ */
  initEvents() {
    window.addEventListener('resize', () => this.onResize());

    // 1. Mouse Wheel Scroll
    window.addEventListener(
      'wheel',
      (e) => {
        this.onUserInteract();
        const delta = e.deltaY * 0.00065;
        this.targetProgress = Math.max(0, Math.min(1, this.targetProgress + delta));
      },
      { passive: true }
    );

    // 2. Mouse Look / Drag
    window.addEventListener('mousedown', (e) => {
      if (e.target.closest('header, footer, .modal-card')) return;
      this.isMouseDown = true;
      this.dragStart.x = e.clientX;
      this.dragStart.y = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      this.onUserInteract();

      // Normal glance look-around
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = -(e.clientY / window.innerHeight) * 2 + 1;
      this.targetLook.yaw = normX * 0.35;
      this.targetLook.pitch = normY * 0.2;

      // Click & Drag Scrub or 360 Pan
      if (this.isMouseDown) {
        const deltaY = (e.clientY - this.dragStart.y) * 0.002;
        if (!this.freeLookMode) {
          this.targetProgress = Math.max(0, Math.min(1, this.targetProgress + deltaY));
          this.dragStart.y = e.clientY;
        } else {
          // Free Look 360 Orbit
          const deltaX = (e.clientX - this.dragStart.x) * 0.004;
          this.targetLook.yaw += deltaX;
          this.dragStart.x = e.clientX;
          this.dragStart.y = e.clientY;
        }
      }
    });

    window.addEventListener('mouseup', () => {
      this.isMouseDown = false;
    });

    // 3. Touch Gestures (Mobile & Tablet)
    let touchStartY = 0;
    let touchStartX = 0;
    window.addEventListener(
      'touchstart',
      (e) => {
        if (e.target.closest('header, footer, .modal-card')) return;
        this.onUserInteract();
        touchStartY = e.touches[0].clientY;
        touchStartX = e.touches[0].clientX;
      },
      { passive: true }
    );

    window.addEventListener(
      'touchmove',
      (e) => {
        if (e.target.closest('header, footer, .modal-card')) return;
        const currentY = e.touches[0].clientY;
        const currentX = e.touches[0].clientX;
        const diffY = (touchStartY - currentY) * 0.003;
        const diffX = (touchStartX - currentX) * 0.003;

        if (this.freeLookMode) {
          this.targetLook.yaw -= diffX;
          this.targetLook.pitch += diffY * 0.5;
        } else {
          this.targetProgress = Math.max(0, Math.min(1, this.targetProgress + diffY));
        }

        touchStartY = currentY;
        touchStartX = currentX;
      },
      { passive: true }
    );

    // 4. Keyboard Navigation
    window.addEventListener('keydown', (e) => {
      this.onUserInteract();
      if (e.key === 'ArrowDown' || e.key === 'KeyS' || e.key === 'PageDown') {
        this.targetProgress = Math.min(1, this.targetProgress + 0.06);
      } else if (e.key === 'ArrowUp' || e.key === 'KeyW' || e.key === 'PageUp') {
        this.targetProgress = Math.max(0, this.targetProgress - 0.06);
      } else if (e.key === 'Home') {
        this.targetProgress = 0;
      } else if (e.key === 'End') {
        this.targetProgress = 1;
      }
    });

    // 5. Scrubber Track Drag & Click
    const handleScrub = (clientX) => {
      const rect = this.scrubTrack.getBoundingClientRect();
      const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      this.targetProgress = pos;
    };

    this.scrubTrack.addEventListener('mousedown', (e) => {
      this.isDraggingScrub = true;
      handleScrub(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isDraggingScrub) handleScrub(e.clientX);
    });

    window.addEventListener('mouseup', () => {
      this.isDraggingScrub = false;
    });

    // 6. Chapter Buttons
    document.querySelectorAll('.chapter-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        this.onUserInteract();
        const target = parseFloat(btn.getAttribute('data-target'));
        this.targetProgress = target;
      });
    });

    // 7. Step Buttons
    document.getElementById('step-back-btn').addEventListener('click', () => {
      this.onUserInteract();
      this.targetProgress = Math.max(0, this.targetProgress - 0.1);
    });
    document.getElementById('step-forward-btn').addEventListener('click', () => {
      this.onUserInteract();
      this.targetProgress = Math.min(1, this.targetProgress + 0.1);
    });

    // 8. Free Look Mode Button
    const freeLookBtn = document.getElementById('freelook-btn');
    freeLookBtn.addEventListener('click', () => {
      this.freeLookMode = !this.freeLookMode;
      freeLookBtn.classList.toggle('active', this.freeLookMode);
      const label = freeLookBtn.querySelector('.btn-label');
      if (label) label.textContent = this.freeLookMode ? 'SCROLL MODE' : 'FREE LOOK';
    });

    // 9. Lore Modal
    const loreBtn = document.getElementById('lore-btn');
    const loreModal = document.getElementById('lore-modal');
    const closeLoreBtn = document.getElementById('close-lore-btn');

    loreBtn.addEventListener('click', () => loreModal.classList.add('open'));
    closeLoreBtn.addEventListener('click', () => loreModal.classList.remove('open'));
    loreModal.addEventListener('click', (e) => {
      if (e.target === loreModal) loreModal.classList.remove('open');
    });

    // 10. Fullscreen Button
    const fsBtn = document.getElementById('fullscreen-btn');
    fsBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });
  }

  onUserInteract() {
    if (!this.hasInteracted) {
      this.hasInteracted = true;
      if (this.interactionHint) {
        this.interactionHint.classList.add('fade-out');
      }
    }
  }

  onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  /* ------------------------------------------------------------------------
     RENDER LOOP & FRAME LOGIC
     ------------------------------------------------------------------------ */
  animate() {
    requestAnimationFrame(() => this.animate());

    // 1. Damped Exponential Progress Smoothing
    this.currentProgress += (this.targetProgress - this.currentProgress) * 0.085;
    const p = this.currentProgress;

    // 2. Smooth Look-around Inertia
    this.currentLook.yaw += (this.targetLook.yaw - this.currentLook.yaw) * 0.06;
    this.currentLook.pitch += (this.targetLook.pitch - this.currentLook.pitch) * 0.06;

    // 3. Camera Position along the Grand Promenade
    // At p = 0.0: (0, 1.8, 14.0) -> Lake reflection view
    // At p = 0.5: (0, 1.8, 0.0)  -> At the gilded portal threshold
    // At p = 1.0: (0, 1.8, -14.0)-> Deep inside royal marble rotunda
    let camZ;
    if (p <= 0.5) {
      camZ = 14.0 * (1 - p * 2);
    } else {
      camZ = -14.0 * ((p - 0.5) * 2);
    }

    const camY = 1.8 + Math.sin(p * Math.PI) * 0.25;
    this.camera.position.set(0, camY, camZ);

    // Apply look-around rotation
    this.camera.rotation.set(0, 0, 0);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.currentLook.yaw + (p > 0.5 ? Math.PI : 0);
    this.camera.rotation.x = this.currentLook.pitch;

    // Animate subtle floating dust particles
    if (this.motes) {
      this.motes.rotation.y += 0.0006;
      this.motes.position.y = Math.sin(Date.now() * 0.001) * 0.1;
    }

    // 4. Dimension Shift Crossing Visuals & Audio
    const distToThreshold = Math.abs(p - 0.5);
    if (distToThreshold < 0.04) {
      // Warp pulse intensity
      const flashOpacity = Math.sin((1 - distToThreshold / 0.04) * (Math.PI / 2));
      this.dimensionFlash.style.opacity = (flashOpacity * 0.75).toString();

      if (!this.hasCrossedThreshold) {
        this.hasCrossedThreshold = true;
        this.playCrossingChime();
      }
    } else {
      this.dimensionFlash.style.opacity = '0';
      this.hasCrossedThreshold = false;
    }

    // 5. Update UI Controls & Realm Labels
    this.updateUI(p);

    // 6. Update Web Audio Frequencies
    this.updateAudioParameters(p);

    // 7. Render with Stencil Portal
    this.renderPortalScene(p);
  }

  /* ------------------------------------------------------------------------
     STENCIL BUFFER PORTAL RENDERING
     ------------------------------------------------------------------------ */
  renderPortalScene(p) {
    const gl = this.renderer.getContext();
    this.renderer.clear(true, true, true);

    if (p < 0.5) {
      // ----------------------------------------------------------------------
      // CAMERA IS OUTSIDE IN THE GARDENS LOOKING AT THE PORTAL
      // ----------------------------------------------------------------------

      // Step 1: Render the portal aperture mask to Stencil Buffer (value = 1)
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.ALWAYS, 1, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      gl.stencilMask(0xff);
      gl.colorMask(false, false, false, false);
      gl.depthMask(false);

      this.renderer.render(this.scenePortal, this.camera);

      // Step 2: Render Scene Interior ONLY inside the stencil mask (where stencil == 1)
      gl.stencilFunc(gl.EQUAL, 1, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      gl.stencilMask(0x00);
      gl.colorMask(true, true, true, true);
      gl.depthMask(true);

      this.renderer.render(this.sceneInterior, this.camera);

      // Step 3: Render Scene Exterior (Exterior panorama + ornate gold arch frame)
      // where stencil != 1
      gl.stencilFunc(gl.NOTEQUAL, 1, 0xff);
      gl.stencilMask(0x00);

      this.renderer.render(this.sceneExterior, this.camera);

      // Cleanup
      gl.disable(gl.STENCIL_TEST);
    } else {
      // ----------------------------------------------------------------------
      // CAMERA HAS CROSSED THROUGH INTO THE ROYAL ROTUNDA
      // ----------------------------------------------------------------------
      // The interior dome surrounds the camera
      this.renderer.render(this.sceneInterior, this.camera);

      // Render the portal frame looking backward towards the gardens
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.ALWAYS, 1, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      gl.stencilMask(0xff);
      gl.colorMask(false, false, false, false);
      gl.depthMask(false);

      this.renderer.render(this.scenePortal, this.camera);

      // Render exterior world through the portal when looking back
      gl.stencilFunc(gl.EQUAL, 1, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      gl.stencilMask(0x00);
      gl.colorMask(true, true, true, true);
      gl.depthMask(true);

      this.renderer.render(this.sceneExterior, this.camera);

      gl.disable(gl.STENCIL_TEST);
    }
  }

  /* ------------------------------------------------------------------------
     UPDATE UI METRICS
     ------------------------------------------------------------------------ */
  updateUI(p) {
    const pct = Math.round(p * 100);
    this.progressPercent.textContent = `${pct < 10 ? '0' : ''}${pct}%`;
    this.scrubFill.style.width = `${pct}%`;
    this.scrubHandle.style.left = `${pct}%`;

    // Realm Label
    if (p < 0.46) {
      this.realmLabel.textContent = 'GARDEN PROMENADE';
    } else if (p >= 0.46 && p <= 0.54) {
      this.realmLabel.textContent = 'THE GILDED THRESHOLD';
    } else {
      this.realmLabel.textContent = 'ROYAL MARBLE ROTUNDA';
    }

    // Active Chapter buttons
    const chapterBtns = document.querySelectorAll('.chapter-btn');
    chapterBtns.forEach((btn) => {
      const target = parseFloat(btn.getAttribute('data-target'));
      const isActive = Math.abs(p - target) < 0.25;
      btn.classList.toggle('active', isActive);
    });
  }
}

// Instantiate on DOM load
window.addEventListener('DOMContentLoaded', () => {
  new ThresholdApp();
});
