"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Leva, useControls } from "leva";
import { BIRTHDAY_CONFIG } from "./birthdayConfig";
import "./BirthdayScene.css";

function createCakeTopperTexture(name, colors) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, 512, 256);

  // Soft cream & gold-bordered rounded banner
  const x = 24;
  const y = 24;
  const w = 464;
  const h = 208;
  const r = 48;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  ctx.fillStyle = "rgba(255, 248, 240, 0.96)";
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = colors.warmGold;
  ctx.stroke();

  ctx.fillStyle = "#977D71";
  ctx.font = "italic 34px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Happy Birthday", 256, 98);

  ctx.fillStyle = "#B84A62";
  ctx.font = "bold 66px Georgia, serif";
  ctx.fillText(name.trim(), 256, 174);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function decorateUploadedCake(objRoot, config) {
  const cakeWrapper = new THREE.Group();

  const creamMat = new THREE.MeshStandardMaterial({
    color: config.colors.cream,
    roughness: 0.45,
  });
  const pinkFrostingMat = new THREE.MeshStandardMaterial({
    color: config.colors.blushPink,
    roughness: 0.35,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: config.colors.warmGold,
    roughness: 0.25,
    metalness: 0.75,
  });

  objRoot.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = child.name.includes("Cylinder") ? creamMat : pinkFrostingMat;
    }
  });

  const box = new THREE.Box3().setFromObject(objRoot);
  const center = box.getCenter(new THREE.Vector3());
  objRoot.position.set(-center.x, -box.min.y, -center.z);
  cakeWrapper.add(objRoot);

  const normalizedBox = new THREE.Box3().setFromObject(cakeWrapper);
  const topY = normalizedBox.max.y;
  const radius = (normalizedBox.max.x - normalizedBox.min.x) * 0.5;

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.18, radius * 1.12, 0.04, 32),
    goldMat
  );
  plate.position.y = -0.02;
  cakeWrapper.add(plate);

  const flames = [];
  const candleRadius = Math.max(0.022, radius * 0.045);
  const candleHeight = Math.max(0.18, radius * 0.34);
  const candleGeo = new THREE.CylinderGeometry(candleRadius, candleRadius, candleHeight, 12);
  const flameGeo = new THREE.SphereGeometry(candleRadius * 1.25, 10, 8);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc845 });

  const candleRingRadius = radius * 0.48;
  const candleBaseY = topY - radius * 0.34;
  const candleCount = 5;
  for (let i = 0; i < candleCount; i++) {
    const angle = (i / candleCount) * Math.PI * 2 - Math.PI / 2;
    const cx = Math.cos(angle) * candleRingRadius;
    const cz = Math.sin(angle) * candleRingRadius;

    const candle = new THREE.Mesh(
      candleGeo,
      i % 2 === 0 ? pinkFrostingMat : goldMat
    );
    candle.position.set(cx, candleBaseY + candleHeight * 0.5, cz);
    cakeWrapper.add(candle);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.scale.set(0.75, 1.65, 0.75);
    flame.position.set(cx, candleBaseY + candleHeight + candleRadius * 1.4, cz);
    cakeWrapper.add(flame);
    flames.push(flame);
  }

  // Upright Personalized Cake Topper with her name
  const topperGroup = new THREE.Group();
  const pickGeo = new THREE.CylinderGeometry(radius * 0.015, radius * 0.015, radius * 0.45, 8);
  [-radius * 0.22, radius * 0.22].forEach((px) => {
    const pick = new THREE.Mesh(pickGeo, goldMat);
    pick.position.set(px, candleBaseY + radius * 0.16, -radius * 0.12);
    topperGroup.add(pick);
  });

  const topperSign = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 1.15, radius * 0.58),
    new THREE.MeshBasicMaterial({
      map: createCakeTopperTexture(config.name, config.colors),
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  topperSign.position.set(0, candleBaseY + radius * 0.52, -radius * 0.12);
  topperSign.rotation.x = -0.1;
  topperGroup.add(topperSign);
  cakeWrapper.add(topperGroup);

  return { cakeWrapper, flames };
}

export default function BirthdayScene() {
  const mountRef = useRef(null);
  const micRef = useRef({ stream: null, context: null, analyser: null, source: null, frame: 0 });
  const stateRef = useRef({
    phase: "entering", // entering | idle | celebrating | wish
    elapsed: 0,
    celebrateTimer: 0,
    wishProgress: 0,
    candlesBlown: false,
    petBounce: 0,
    pointer: { x: 0, y: 0 },
    reducedMotion: false,
  });

  const [uiPhase, setUiPhase] = useState("entering");
  const [hasCelebrated, setHasCelebrated] = useState(false);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [micStatus, setMicStatus] = useState("idle");
  const [giftOpened, setGiftOpened] = useState(false);
  const [giftPranked, setGiftPranked] = useState(false);
  const giftActionRef = useRef(null);

  const tuning = useControls("3D Positioning", {
    cakeX: { value: BIRTHDAY_CONFIG.cakeAttachment.offset.x, min: -1, max: 1, step: 0.01 },
    cakeY: { value: BIRTHDAY_CONFIG.cakeAttachment.offset.y, min: -0.5, max: 2.0, step: 0.01 },
    cakeZ: { value: BIRTHDAY_CONFIG.cakeAttachment.offset.z, min: -1, max: 1.5, step: 0.01 },
    cakeScale: { value: BIRTHDAY_CONFIG.cakeAttachment.scale, min: 0.05, max: 0.8, step: 0.01 },
    catY: { value: 0, min: -0.5, max: 0.5, step: 0.01 },
    catRotY: { value: 0, min: -Math.PI, max: Math.PI, step: 0.05 },
    enableOrbit: true,
  });

  const tuningRef = useRef(tuning);
  useEffect(() => {
    tuningRef.current = tuning;
  }, [tuning]);

  const playSound = useCallback((url) => {
    if (!url) return;
    const audio = new Audio(url);
    audio.volume = 0.5;
    audio.play().catch(() => {});
  }, []);

  const triggerReplay = useCallback(() => {
    stateRef.current.phase = stateRef.current.reducedMotion ? "idle" : "entering";
    stateRef.current.elapsed = 0;
    stateRef.current.celebrateTimer = 0;
    stateRef.current.wishProgress = 0;
    stateRef.current.candlesBlown = false;
    setUiPhase(stateRef.current.phase);
    setHasCelebrated(false);
    setCandlesBlown(false);
    setGiftOpened(false);
    setGiftPranked(false);
    setMicStatus("idle");
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stateRef.current.reducedMotion = prefersReduced;
    if (prefersReduced) {
      stateRef.current.phase = "idle";
      setUiPhase("idle");
    }

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const playfulBg = new THREE.Color(BIRTHDAY_CONFIG.colors.backgroundPlayful);
    const romanticBg = new THREE.Color(BIRTHDAY_CONFIG.colors.backgroundRomantic);
    scene.background = playfulBg.clone();

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / container.clientHeight,
      0.1,
      50
    );
    camera.position.set(0, 1.45, 3.8);
    camera.lookAt(0, 0.85, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0.85, 0);
    controls.minDistance = 1.4;
    controls.maxDistance = 8;
    controls.update();

    // 2. Lighting
    const ambientLight = new THREE.AmbientLight(0xfff5f0, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(2.5, 4.5, 3.5);
    scene.add(keyLight);

    const warmCandleLight = new THREE.PointLight(0xffb86c, 0.6, 7);
    warmCandleLight.position.set(0, 1.3, 1.1);
    scene.add(warmCandleLight);

    // 3. Stage Pedestal
    const stageGroup = new THREE.Group();
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.5, 0.14, 36),
      new THREE.MeshStandardMaterial({ color: BIRTHDAY_CONFIG.colors.cream, roughness: 0.6 })
    );
    disc.position.y = -0.07;
    stageGroup.add(disc);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.46, 0.022, 12, 48),
      new THREE.MeshStandardMaterial({
        color: BIRTHDAY_CONFIG.colors.warmGold,
        metalness: 0.8,
        roughness: 0.25,
      })
    );
    rim.rotation.x = Math.PI / 2;
    stageGroup.add(rim);
    scene.add(stageGroup);

    // 4. Load Cat & Store All Rig Bones for Procedural Animation
    const catContainer = new THREE.Group();
    scene.add(catContainer);

    const bones = {};
    const restPose = {};
    let mixer = null;
    let clipDuration = 0;
    let cakeAssembly = null;
    let candleFlames = [];
    let giftGroup = null;
    let giftLid = null;
    let giftMessageSprite = null;
    let heartMesh = null;
    let heartParticles = [];
    let wishCuePlayed = false;
    let wiggleCuePlayed = false;
    let blownOutSfxPlayed = false;

    const objLoader = new OBJLoader();
    const setupCatModel = (catModel) => {
      const box = new THREE.Box3().setFromObject(catModel);
      const size = box.getSize(new THREE.Vector3());
      const scaleFactor = 1.55 / (size.y || 1);
      catModel.scale.setScalar(scaleFactor);

      const scaledBox = new THREE.Box3().setFromObject(catModel);
      const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
      catModel.position.set(-scaledCenter.x, -scaledBox.min.y, -scaledCenter.z);

      catContainer.add(catModel);
    };

    if (BIRTHDAY_CONFIG.models.cat.toLowerCase().endsWith(".obj")) {
      const textureLoader = new THREE.TextureLoader();
      const catTexture = textureLoader.load("/models/cat-basecolor.png");
      catTexture.colorSpace = THREE.SRGBColorSpace;
      catTexture.flipY = false;

      const catMat = new THREE.MeshStandardMaterial({
        map: catTexture,
        roughness: 0.72,
        metalness: 0.04,
        side: THREE.DoubleSide,
      });
      objLoader.load(BIRTHDAY_CONFIG.models.cat, (catModel) => {
        catModel.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            obj.material = catMat;
          }
        });
        setupCatModel(catModel);
      });
    } else {
      const gltfLoader = new GLTFLoader();
      gltfLoader.load(BIRTHDAY_CONFIG.models.cat, (gltf) => {
        const catModel = gltf.scene;
        setupCatModel(catModel);

        // Capture all bones and save their rest rotations so we can animate them freely
        catModel.traverse((obj) => {
          if (obj.isBone) {
            bones[obj.name] = obj;
            restPose[obj.name] = obj.rotation.clone();
          }
        });

        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(catModel);
          const clip = gltf.animations[0];
          clipDuration = clip.duration;
          const action = mixer.clipAction(clip);
          action.play();
          action.paused = true;
          mixer.setTime(clipDuration * 0.5);
        }
      });
    }

    objLoader.load(BIRTHDAY_CONFIG.models.cake, (obj) => {
      const decorated = decorateUploadedCake(obj, BIRTHDAY_CONFIG);
      cakeAssembly = decorated.cakeWrapper;
      candleFlames = decorated.flames;
      cakeAssembly.scale.setScalar(BIRTHDAY_CONFIG.cakeAttachment.scale);
      scene.add(cakeAssembly);
    });

    // A little stage-side present; the lid animates on click.
    giftGroup = new THREE.Group();
    giftGroup.position.set(1.02, 0.03, 0.38);
    const giftMat = new THREE.MeshStandardMaterial({ color: BIRTHDAY_CONFIG.colors.blushPink, roughness: 0.34 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: BIRTHDAY_CONFIG.colors.warmGold, metalness: 0.45, roughness: 0.3 });
    const giftBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.34), giftMat);
    giftBase.position.y = 0.18;
    giftBase.castShadow = true;
    giftGroup.add(giftBase);
    const giftRibbonV = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.33, 0.345), ribbonMat);
    giftRibbonV.position.y = 0.18;
    giftGroup.add(giftRibbonV);
    const giftRibbonH = new THREE.Mesh(new THREE.BoxGeometry(0.385, 0.33, 0.065), ribbonMat);
    giftRibbonH.position.y = 0.18;
    giftGroup.add(giftRibbonH);
    giftLid = new THREE.Group();
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.38), giftMat);
    lidMesh.position.y = 0.39;
    lidMesh.castShadow = true;
    giftLid.add(lidMesh);
    const lidRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.385), ribbonMat);
    lidRibbon.position.y = 0.39;
    giftLid.add(lidRibbon);
    giftLid.position.set(0, 0, 0.18);
    giftGroup.add(giftLid);
    scene.add(giftGroup);

    const messageCanvas = document.createElement("canvas");
    messageCanvas.width = 512;
    messageCanvas.height = 256;
    const messageCtx = messageCanvas.getContext("2d");
    messageCtx.fillStyle = "#fff8f0";
    messageCtx.fillRect(0, 0, 512, 256);
    messageCtx.fillStyle = "#b84a62";
    messageCtx.textAlign = "center";
    messageCtx.font = "bold 36px Georgia";
    messageCtx.fillText("A tiny surprise!", 256, 102);
    messageCtx.font = "28px Georgia";
    messageCtx.fillText("Your real gift is a date with me ♥", 256, 158);
    const messageTexture = new THREE.CanvasTexture(messageCanvas);
    messageTexture.colorSpace = THREE.SRGBColorSpace;
    giftMessageSprite = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.37), new THREE.MeshBasicMaterial({ map: messageTexture, transparent: true, side: THREE.DoubleSide }));
    giftMessageSprite.position.set(0, 0.18, 0.02);
    giftMessageSprite.visible = false;
    giftGroup.add(giftMessageSprite);

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.12);
    heartShape.bezierCurveTo(0, 0.25, -0.22, 0.24, -0.22, 0.08);
    heartShape.bezierCurveTo(-0.22, -0.04, -0.08, -0.12, 0, -0.2);
    heartShape.bezierCurveTo(0.08, -0.12, 0.22, -0.04, 0.22, 0.08);
    heartShape.bezierCurveTo(0.22, 0.24, 0, 0.25, 0, 0.12);
    const heartGeometry = new THREE.ExtrudeGeometry(heartShape, { depth: 0.045, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.018, bevelThickness: 0.018 });
    const heartMaterials = [new THREE.MeshStandardMaterial({ color: 0xf2a8bb, roughness: 0.3, metalness: 0.12 }), new THREE.MeshStandardMaterial({ color: 0xe6b86a, metalness: 0.72, roughness: 0.24 })];
    heartMesh = new THREE.InstancedMesh(heartGeometry, heartMaterials, 48);
    heartMesh.visible = false;
    scene.add(heartMesh);
    heartParticles = Array.from({ length: 48 }, () => ({ pos: new THREE.Vector3(), vel: new THREE.Vector3(), rot: new THREE.Euler(), spin: 0, life: 0 }));

    function burstHearts(origin, count = 40) {
      heartMesh.visible = true;
      heartParticles.forEach((p, i) => {
        p.pos.copy(origin);
        p.vel.set((Math.random() - 0.5) * 2.2, 1.1 + Math.random() * 2.1, (Math.random() - 0.5) * 1.5);
        p.rot.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        p.spin = (Math.random() - 0.5) * 3;
        p.life = i < count ? 2.2 + Math.random() * 1.5 : 0;
        heartMesh.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0xe6b86a : 0xf2a8bb));
      });
    }

    const openGift = (prank = false) => {
      if (giftOpened) return;
      setGiftOpened(true);
      setGiftPranked(prank);
      stateRef.current.giftProgress = 0.01;
      giftMessageSprite.visible = true;
      giftMessageSprite.material.map = messageTexture;
      messageCtx.clearRect(0, 0, 512, 256);
      messageCtx.fillStyle = "#fff8f0";
      messageCtx.fillRect(0, 0, 512, 256);
      messageCtx.textAlign = "center";
      if (prank) {
        messageCtx.fillStyle = "#8c3048";
        messageCtx.font = "bold 50px Georgia";
        messageCtx.fillText("PSYCH! 😹", 256, 104);
        messageCtx.font = "28px Georgia";
        messageCtx.fillText("Your real present is a date with me ♥", 256, 162);
        playSound(BIRTHDAY_CONFIG.audio.gift);
      } else {
        messageCtx.fillStyle = "#b84a62";
        messageCtx.font = "bold 40px Georgia";
        messageCtx.fillText("A little promise ♥", 256, 104);
        messageCtx.font = "28px Georgia";
        messageCtx.fillText("One lovely date, planned just for you", 256, 162);
      }
      messageTexture.needsUpdate = true;
      burstHearts(giftGroup.position.clone().add(new THREE.Vector3(0, 0.55, 0.2)), 26);
    };

    // 5. Confetti Particles
    const PARTICLE_COUNT = 80;
    const confettiGeo = new THREE.PlaneGeometry(0.06, 0.06);
    const confettiMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const confettiMesh = new THREE.InstancedMesh(confettiGeo, confettiMat, PARTICLE_COUNT);
    confettiMesh.visible = false;
    scene.add(confettiMesh);

    const dummy = new THREE.Object3D();
    const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const col = new THREE.Color(
        BIRTHDAY_CONFIG.colors.confetti[i % BIRTHDAY_CONFIG.colors.confetti.length]
      );
      confettiMesh.setColorAt(i, col);
      return {
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(),
      };
    });

    // 5b. Floating Golden Fireflies / Night Sparkles
    const FIREFLY_COUNT = 42;
    const fireflyGeo = new THREE.SphereGeometry(0.018, 8, 6);
    const fireflyMat = new THREE.MeshBasicMaterial({
      color: 0xffdf9a,
      transparent: true,
      opacity: 0.45,
    });
    const fireflyMesh = new THREE.InstancedMesh(fireflyGeo, fireflyMat, FIREFLY_COUNT);
    scene.add(fireflyMesh);

    const fireflies = Array.from({ length: FIREFLY_COUNT }, (_, i) => ({
      angle: (i / FIREFLY_COUNT) * Math.PI * 2 + Math.random() * 0.5,
      radius: 0.8 + Math.random() * 1.6,
      baseY: 0.25 + Math.random() * 1.9,
      speed: 0.35 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      scale: 0.5 + Math.random() * 0.9,
    }));

    function burstConfetti(origin) {
      confettiMesh.visible = true;
      particles.forEach((p) => {
        p.pos.copy(origin);
        p.vel.set(
          (Math.random() - 0.5) * 2.8,
          2.0 + Math.random() * 2.2,
          (Math.random() - 0.5) * 2.8
        );
        p.rot.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      });
    }

    // 6. Pointer & Tap Events
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const updatePointer = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      stateRef.current.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      stateRef.current.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e) => updatePointer(e.clientX, e.clientY);

    const onPointerDown = (e) => {
      updatePointer(e.clientX, e.clientY);
      if (stateRef.current.phase === "celebrating") return;

      ndc.set(stateRef.current.pointer.x, stateRef.current.pointer.y);
      raycaster.setFromCamera(ndc, camera);

      const targets = [...(cakeAssembly ? [cakeAssembly] : []), catContainer, ...(giftGroup ? [giftGroup] : [])];
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length === 0) return;

      if (giftGroup && raycaster.intersectObject(giftGroup, true).length > 0) {
        if (giftActionRef.current) giftActionRef.current();
        else openGift(true);
        return;
      }

      if (stateRef.current.phase === "wish") {
        const hitCake = cakeAssembly && raycaster.intersectObject(cakeAssembly, true).length > 0;
        if (hitCake && !stateRef.current.candlesBlown) {
          stateRef.current.candlesBlown = true;
          setCandlesBlown(true);
          burstConfetti(cakeAssembly.position);
          burstHearts(cakeAssembly.position.clone(), 44);
          playSound(BIRTHDAY_CONFIG.audio.wiggle);
          blownOutSfxPlayed = true;
          return;
        }
        // Tapping the cat (or tapping again after blowing candles) gives an excited hop + confetti!
        stateRef.current.petBounce = 1.0;
        burstConfetti(cakeAssembly ? cakeAssembly.position : new THREE.Vector3(0, 0.9, 0.3));
        burstHearts(cakeAssembly ? cakeAssembly.position.clone() : new THREE.Vector3(0, 0.9, 0.3));
        if (!wiggleCuePlayed) { playSound(BIRTHDAY_CONFIG.audio.wiggle); wiggleCuePlayed = true; }
        return;
      }

      stateRef.current.phase = "celebrating";
      stateRef.current.celebrateTimer = 0;
      setUiPhase("celebrating");
      setHasCelebrated(true);
      burstConfetti(cakeAssembly ? cakeAssembly.position : new THREE.Vector3(0, 0.9, 0.3));
      burstHearts(cakeAssembly ? cakeAssembly.position.clone() : new THREE.Vector3(0, 0.9, 0.3));
      if (!wiggleCuePlayed) { playSound(BIRTHDAY_CONFIG.audio.wiggle); wiggleCuePlayed = true; }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", onResize);

    // Helper to smoothly blend bone rotations
    const applyBoneOffset = (name, rx = 0, ry = 0, rz = 0, lerpSpeed = 0.14) => {
      const bone = bones[name];
      const base = restPose[name];
      if (!bone || !base) return;
      bone.rotation.x = THREE.MathUtils.lerp(bone.rotation.x, base.x + rx, lerpSpeed);
      bone.rotation.y = THREE.MathUtils.lerp(bone.rotation.y, base.y + ry, lerpSpeed);
      bone.rotation.z = THREE.MathUtils.lerp(bone.rotation.z, base.z + rz, lerpSpeed);
    };

    // 7. Procedural Bone Animation Loop
    const clock = new THREE.Clock();
    const leftPos = new THREE.Vector3();
    const rightPos = new THREE.Vector3();
    const handMidpoint = new THREE.Vector3();
    let frameId;
    const startEntranceCue = window.setTimeout(() => playSound(BIRTHDAY_CONFIG.audio.entrance), 120);
    const blowCandles = () => {
      const s = stateRef.current;
      if (s.phase !== "wish" || s.candlesBlown) return;
      s.candlesBlown = true;
      setCandlesBlown(true);
      burstConfetti(cakeAssembly ? cakeAssembly.position : new THREE.Vector3(0, 1, 0));
      burstHearts(cakeAssembly ? cakeAssembly.position.clone() : new THREE.Vector3(0, 1, 0), 48);
      playSound(BIRTHDAY_CONFIG.audio.wiggle);
      blownOutSfxPlayed = true;
      setMicStatus("blown");
    };
    stateRef.current.blowCandles = blowCandles;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const s = stateRef.current;
      s.elapsed += dt;

      let catX = 0;
      let catY = 0;
      let catRotY = 0;
      let catRotZ = 0;

      // Target bone offsets (in radians)
      const tVals = tuningRef.current;
      let torsoPitch = 0;
      let torsoRoll = 0;
      let leftArmPitch = 0.55;
      let rightArmPitch = 0.55;
      let leftArmYaw = 0;
      let rightArmYaw = 0;
      let leftArmRoll = 0.18;
      let rightArmRoll = -0.18;
      let headPitch = 0;
      let headYaw = 0;
      let headRoll = 0;
      let tailWag = Math.sin(s.elapsed * 4) * 0.25;
      let leftLegStride = 0;
      let rightLegStride = 0;
      let cakeSwayZ = 0;

      if (s.phase === "entering" && !s.reducedMotion) {
        const { entranceDuration } = BIRTHDAY_CONFIG.timing;
        const t = Math.min(s.elapsed / entranceDuration, 1);
        const easeOut = 1 - Math.pow(1 - t, 3);

        // Excited little hops from the left side of the platform to the center
        catX = THREE.MathUtils.lerp(-0.9, 0, easeOut);
        catY = Math.abs(Math.sin(t * Math.PI * 5)) * 0.11 * (1 - t * 0.35);
        catRotY = THREE.MathUtils.lerp(0.32, 0, easeOut);
        catRotZ = Math.sin(t * Math.PI * 5) * 0.045 * (1 - t);
        torsoRoll = Math.sin(t * Math.PI * 5) * 0.06 * (1 - t);

        if (t >= 1) {
          s.phase = "idle";
          setUiPhase("idle");
        }
      } else if (s.phase === "celebrating" && !s.reducedMotion) {
        s.celebrateTimer += dt;
        const bounce = Math.abs(Math.sin(s.celebrateTimer * 10));
        catY = bounce * 0.16;
        catRotY = Math.sin(s.celebrateTimer * 5) * 0.14;
        catRotZ = Math.sin(s.celebrateTimer * 10) * 0.05;
        torsoRoll = Math.sin(s.celebrateTimer * 10) * 0.08;
        headRoll = Math.sin(s.celebrateTimer * 10) * 0.12;
        headPitch = -0.12;
        tailWag = Math.sin(s.celebrateTimer * 18) * 0.55;
        leftArmPitch = -0.68 + Math.sin(s.celebrateTimer * 10) * 0.12;
        rightArmPitch = -0.68 - Math.sin(s.celebrateTimer * 10) * 0.12;

        if (s.celebrateTimer >= BIRTHDAY_CONFIG.timing.celebrateDuration) {
          s.phase = "wish";
          setUiPhase("wish");
          if (!wishCuePlayed) { playSound(BIRTHDAY_CONFIG.audio.wish); wishCuePlayed = true; }
        }
      } else if (s.phase === "wish") {
        s.wishProgress = Math.min(s.wishProgress + dt * 0.65, 1);
        scene.background.lerpColors(playfulBg, romanticBg, s.wishProgress);
        ambientLight.intensity = THREE.MathUtils.lerp(0.9, 0.35, s.wishProgress);
        keyLight.intensity = THREE.MathUtils.lerp(1.15, 0.25, s.wishProgress);
        warmCandleLight.intensity = THREE.MathUtils.lerp(0.6, 2.5, s.wishProgress);

        if (!s.reducedMotion) {
          if (s.petBounce > 0) {
            s.petBounce = Math.max(0, s.petBounce - dt * 1.4);
            catY = Math.abs(Math.sin(s.petBounce * Math.PI * 3)) * 0.14 * s.petBounce;
            catRotZ = Math.sin(s.petBounce * Math.PI * 3) * 0.06 * s.petBounce;
            catRotY = Math.sin(s.petBounce * Math.PI * 2) * 0.14 * s.petBounce;
          } else {
            catY = Math.abs(Math.sin(s.elapsed * 3.0)) * 0.018;
          }
        }

        torsoPitch = 0.12;
        headRoll = 0.22;
        headPitch = 0.08;
        leftArmPitch = 0.42;
        rightArmPitch = 0.42;
        tailWag = Math.sin(s.elapsed * 2.2) * 0.15;
      } else {
        scene.background.lerp(playfulBg, 0.08);
        ambientLight.intensity = THREE.MathUtils.lerp(ambientLight.intensity, 0.9, 0.08);
        keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, 1.15, 0.08);
        warmCandleLight.intensity = THREE.MathUtils.lerp(warmCandleLight.intensity, 0.6, 0.08);

        if (!s.reducedMotion) {
          // Subtle, excited happy bounce while holding the cake
          catY = Math.abs(Math.sin(s.elapsed * 3.6)) * 0.025;
          catRotZ = Math.sin(s.elapsed * 3.6) * 0.015;
        }
        torsoPitch = 0.08 + Math.sin(s.elapsed * 2.5) * 0.03;
      }

      // Smooth zoom-in during "wish" phase to frame the cat's upper body, face, and cake
      if (s.phase === "wish") {
        const wishCamPos = new THREE.Vector3(0.05, 1.08, 2.25);
        const wishTarget = new THREE.Vector3(0.03, 0.88, 0.45);
        camera.position.lerp(wishCamPos, 0.045);
        controls.target.lerp(wishTarget, 0.045);
        controls.update();
      } else {
        if (s.phase === "entering") {
          camera.position.lerp(new THREE.Vector3(0, 1.45, 3.8), 0.08);
          controls.target.lerp(new THREE.Vector3(0, 0.85, 0), 0.08);
        }
        if (tVals.enableOrbit) {
          controls.enabled = true;
          controls.update();
        } else if (!s.reducedMotion) {
          controls.enabled = false;
          const targetCamX = s.pointer.x * 0.32;
          const targetCamY = 1.45 + s.pointer.y * 0.16;
          camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.05);
          camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.05);
          camera.lookAt(0, 0.85, 0);
        }
      }
      if (!s.reducedMotion && s.phase !== "wish") {
        headYaw = s.pointer.x * 0.25;
        headPitch += -s.pointer.y * 0.15;
      }

      const boneLerp = s.elapsed < 0.12 ? 1.0 : 0.16;

      catContainer.position.set(catX, catY + tVals.catY, 0);
      catContainer.rotation.set(0, catRotY + tVals.catRotY, catRotZ);

      // Apply bone offsets when using a rigged GLB model
      if (Object.keys(bones).length > 0) {
        applyBoneOffset("Kemik1_01", torsoPitch * 0.5, 0, torsoRoll, boneLerp);
        applyBoneOffset("Kemik2_02", torsoPitch * 0.5, 0, torsoRoll * 0.5, boneLerp);
        applyBoneOffset("Kemik3_03", leftArmPitch, leftArmYaw, leftArmRoll, boneLerp);
        applyBoneOffset("Kemik4_04", rightArmPitch, rightArmYaw, rightArmRoll, boneLerp);
        applyBoneOffset("Kemik6_06", headPitch * 0.4, headYaw * 0.4, headRoll * 0.4, boneLerp);
        applyBoneOffset("Kemik7_07", headPitch * 0.6, headYaw * 0.6, headRoll * 0.6, boneLerp);
        applyBoneOffset("Kemik5_05", 0, tailWag, 0, boneLerp);
        applyBoneOffset("Kemik8_08", leftLegStride, 0, 0, boneLerp);
        applyBoneOffset("Kemik9_09", rightLegStride, 0, 0, boneLerp);
      }

      // Position Cake.obj in front of the cat (or between bones if rigged)
      if (cakeAssembly) {
        cakeAssembly.scale.setScalar(tVals.cakeScale);
        if (bones["Kemik3_03"] && bones["Kemik4_04"]) {
          catContainer.updateMatrixWorld(true);
          bones["Kemik3_03"].getWorldPosition(leftPos);
          bones["Kemik4_04"].getWorldPosition(rightPos);
          handMidpoint.addVectors(leftPos, rightPos).multiplyScalar(0.5);
          cakeAssembly.position.set(
            handMidpoint.x + tVals.cakeX,
            handMidpoint.y + tVals.cakeY,
            handMidpoint.z + tVals.cakeZ
          );
        } else {
          cakeAssembly.position.set(
            catContainer.position.x + tVals.cakeX,
            catContainer.position.y + tVals.cakeY,
            catContainer.position.z + tVals.cakeZ
          );
        }
        cakeAssembly.rotation.z = torsoRoll * 0.6 + cakeSwayZ;
      }

      if (giftLid) {
        const target = s.giftProgress > 0 ? Math.min(s.giftProgress + dt * 1.8, 1) : 0;
        s.giftProgress = target;
        giftLid.rotation.x = THREE.MathUtils.lerp(giftLid.rotation.x, -target * 1.25, 0.12);
        if (giftMessageSprite) {
          giftMessageSprite.position.y = 0.18 + (giftOpened ? Math.sin(s.elapsed * 2) * 0.025 : 0);
          giftMessageSprite.lookAt(camera.position);
        }
      }

      // Candle flames visibly react to microphone air bursts before going out.
      if (micRef.current.analyser && s.phase === "wish" && !s.candlesBlown) {
        const samples = new Uint8Array(micRef.current.analyser.fftSize);
        micRef.current.analyser.getByteTimeDomainData(samples);
        let energy = 0;
        for (let i = 0; i < samples.length; i += 2) energy += Math.abs(samples[i] - 128);
        const air = Math.min(energy / (samples.length * 7), 1);
        if (air > 0.035) candleFlames.forEach((flame, i) => { flame.rotation.z = Math.sin(s.elapsed * 35 + i) * air * 0.45; flame.scale.x = 0.75 + air * 0.8; });
        if (air > 0.19) blowCandles();
      }

      // Candle flicker & blow-out when tapped in wish phase
      candleFlames.forEach((flame, idx) => {
        if (s.phase === "wish" && s.candlesBlown) {
          flame.scale.lerp(new THREE.Vector3(0.01, 0.01, 0.01), 0.12);
        } else {
          const boost = s.phase === "celebrating" || s.phase === "wish" ? 1.35 : 1.0;
          const flicker = 0.92 + Math.sin(s.elapsed * 18 + idx * 2) * 0.12;
          flame.scale.set(0.75 * boost, 1.65 * flicker * boost, 0.75 * boost);
        }
      });

      // Update floating golden fireflies
      fireflyMat.opacity = s.phase === "wish" ? 0.85 : 0.35;
      fireflies.forEach((f, i) => {
        const a = f.angle + s.elapsed * 0.12 * f.speed;
        const y = f.baseY + Math.sin(s.elapsed * f.speed + f.phase) * 0.22;
        const pulse = f.scale * (0.75 + 0.35 * Math.sin(s.elapsed * 3.2 + f.phase));
        dummy.position.set(Math.cos(a) * f.radius, y, Math.sin(a) * f.radius);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        fireflyMesh.setMatrixAt(i, dummy.matrix);
      });
      fireflyMesh.instanceMatrix.needsUpdate = true;

      // Confetti update
      if (confettiMesh.visible) {
        particles.forEach((p, i) => {
          p.vel.y -= 4.2 * dt;
          p.pos.addScaledVector(p.vel, dt);
          p.rot.x += 3 * dt;
          p.rot.y += 2 * dt;
          dummy.position.copy(p.pos);
          dummy.rotation.copy(p.rot);
          dummy.updateMatrix();
          confettiMesh.setMatrixAt(i, dummy.matrix);
        });
        confettiMesh.instanceMatrix.needsUpdate = true;
      }

      if (heartMesh.visible) {
        heartParticles.forEach((p, i) => {
          if (p.life <= 0) { dummy.position.set(0, -100, 0); dummy.scale.setScalar(0); }
          else {
            p.life -= dt;
            p.vel.y -= 0.12 * dt;
            p.pos.addScaledVector(p.vel, dt);
            p.rot.z += p.spin * dt;
            dummy.position.copy(p.pos);
            dummy.rotation.copy(p.rot);
            dummy.scale.setScalar(Math.min(1, p.life * 1.2) * 0.48);
          }
          dummy.updateMatrix();
          heartMesh.setMatrixAt(i, dummy.matrix);
        });
        heartMesh.instanceMatrix.needsUpdate = true;
        if (heartParticles.every((p) => p.life <= 0)) heartMesh.visible = false;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      controls.dispose();
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.clearTimeout(startEntranceCue);
      stateRef.current.blowCandles = null;
      if (micRef.current.frame) cancelAnimationFrame(micRef.current.frame);
      micRef.current.stream?.getTracks().forEach((track) => track.stop());
      micRef.current.context?.close().catch(() => {});
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [playSound]);

  const enableMicrophone = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const context = new AudioContext();
      await context.resume();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      micRef.current = { ...micRef.current, stream, context, analyser, source };
      setMicStatus("listening");
    } catch {
      setMicStatus("denied");
    }
  }, []);

  const tapToBlow = useCallback(() => stateRef.current.blowCandles?.(), []);
  useEffect(() => {
    giftActionRef.current = () => {
      if (giftOpened) {
        setGiftOpened(false);
        setGiftPranked(false);
      } else {
        setGiftOpened(true);
        setGiftPranked(true);
        playSound(BIRTHDAY_CONFIG.audio.gift);
        stateRef.current.giftProgress = 0.01;
      }
    };
  }, [giftOpened, playSound]);

  return (
    <div className={`birthday-wrapper ${uiPhase === "wish" ? "is-romantic" : ""}`}>
      <Leva hidden={process.env.NODE_ENV === "production"} />
      <div className="canvas-container" ref={mountRef} />

      <header className="top-bar">
        <h1>
          {BIRTHDAY_CONFIG.headline} <span>{BIRTHDAY_CONFIG.name}</span>
        </h1>
        <button className="replay-btn" onClick={triggerReplay} aria-label="Replay animation">
          ↻ Replay
        </button>
      </header>

      {uiPhase !== "wish" && (
        <div className="bottom-controls">
          <p className="hint-text">
            {hasCelebrated ? "Make a wish…" : "Tap the cat or cake for a surprise"}
          </p>
        </div>
      )}

      {uiPhase === "wish" && !candlesBlown && (
        <div className="wish-actions">
          <button className="wish-btn" onClick={enableMicrophone} disabled={micStatus === "listening"}>
            {micStatus === "listening" ? "Mic on · blow now" : micStatus === "denied" ? "Mic unavailable · tap candles" : "Blow into mic"}
          </button>
          <button className="replay-btn" onClick={tapToBlow}>Tap to blow candles</button>
        </div>
      )}

      {uiPhase === "wish" && !giftOpened && (
        <button className="gift-hint" onClick={() => giftActionRef.current?.()}>Open your tiny gift 🎁</button>
      )}

      {giftOpened && (
        <div className="gift-reveal" role="dialog" aria-modal="true">
          <div className="gift-reveal-card">
            <button className="gift-reveal-close" onClick={() => setGiftOpened(false)} aria-label="Close gift">×</button>
            {giftPranked ? <><p className="romantic-kicker">a tiny birthday prank 😹</p><h2>PSYCH!</h2><p>Your real present is a date planned just for you. I love you ♥</p></> : <><p className="romantic-kicker">a little promise ♥</p><h2>Your surprise</h2><p>{BIRTHDAY_CONFIG.giftMessage}</p></>}
          </div>
        </div>
      )}

      {uiPhase === "wish" && (
        <div className="romantic-card" role="status">
          <p className="romantic-kicker">
            {candlesBlown
              ? "your wish is made ♥ · tap the cat for more confetti"
              : "tap the cake to blow out the candles ✦"}
          </p>
          <h2>{BIRTHDAY_CONFIG.romanticTitle}</h2>
          <p>{BIRTHDAY_CONFIG.romanticMessage}</p>
        </div>
      )}
    </div>
  );
}
