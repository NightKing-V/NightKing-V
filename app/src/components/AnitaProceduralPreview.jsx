import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function ProceduralAnitaCanvas({
  size = 240,
  isThinking = false,
  isSpeaking = false,
  forceWave = false,
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({ isThinking, isSpeaking, forceWave });

  useEffect(() => {
    stateRef.current = { isThinking, isSpeaking, forceWave };
  }, [isThinking, isSpeaking, forceWave]);

  const width = size;
  const height = Math.round(size * 1.45);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animId;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 4.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // --- Studio Cyberpunk Lighting ---
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1a1438, 1.4);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4ea, 1.85);
    keyLight.position.set(2.4, 3.6, 4.2);
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight(0x00ffff, 1.4);
    cyanRim.position.set(-3.2, 2.2, -1.6);
    scene.add(cyanRim);

    const pinkRim = new THREE.DirectionalLight(0xff2a85, 1.2);
    pinkRim.position.set(3.2, 1.2, -2.0);
    scene.add(pinkRim);

    // --- Materials ---
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xffdcc8,
      roughness: 0.55,
      metalness: 0.05,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x1a1836,
      roughness: 0.4,
      metalness: 0.25,
    });
    const jacketMat = new THREE.MeshStandardMaterial({
      color: 0x141a2e,
      roughness: 0.45,
      metalness: 0.35,
    });
    const skirtMat = new THREE.MeshStandardMaterial({
      color: 0x201538,
      roughness: 0.5,
      metalness: 0.25,
    });
    const bootMat = new THREE.MeshStandardMaterial({
      color: 0x0f1220,
      roughness: 0.35,
      metalness: 0.5,
    });
    const cyanGlowMat = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      emissive: 0x00e5ff,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    const pinkGlowMat = new THREE.MeshStandardMaterial({
      color: 0xff2a85,
      emissive: 0xff2a85,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const visorMat = new THREE.MeshPhysicalMaterial({
      color: 0x00ffff,
      emissive: 0x006688,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.48,
      roughness: 0.1,
      metalness: 0.1,
    });
    const eyeDarkMat = new THREE.MeshBasicMaterial({ color: 0x0a0d1a });
    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushMat = new THREE.MeshBasicMaterial({
      color: 0xff6b9d,
      transparent: true,
      opacity: 0.45,
    });

    // --- Character Hierarchy ---
    const root = new THREE.Group();
    scene.add(root);

    const hips = new THREE.Group();
    hips.position.y = -0.25;
    root.add(hips);

    // Torso / Jacket
    const torso = new THREE.Group();
    hips.add(torso);

    const chestMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.2, 0.52, 24),
      jacketMat
    );
    chestMesh.position.y = 0.28;
    torso.add(chestMesh);

    // Glowing chest core
    const coreGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.065, 0),
      cyanGlowMat
    );
    coreGem.position.set(0, 0.34, 0.21);
    torso.add(coreGem);

    // Jacket collar
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.035, 12, 28),
      cyanGlowMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.53;
    torso.add(collar);

    // Skirt & cyber belt
    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.225, 0.235, 0.06, 24),
      pinkGlowMat
    );
    belt.position.y = 0.03;
    hips.add(belt);

    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.34, 0.24, 24),
      skirtMat
    );
    skirt.position.y = -0.09;
    hips.add(skirt);

    // --- Neck & Head ---
    const neck = new THREE.Group();
    neck.position.y = 0.56;
    torso.add(neck);

    const neckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.08, 0.12, 16),
      skinMat
    );
    neckMesh.position.y = 0.04;
    neck.add(neckMesh);

    const head = new THREE.Group();
    head.position.y = 0.36;
    neck.add(head);

    // Cute slightly wide chibi head
    const headMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 32, 32),
      skinMat
    );
    headMesh.scale.set(1.04, 0.98, 0.96);
    head.add(headMesh);

    // Eyes (left & right groups for blinking)
    const makeEye = (x) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(x, -0.02, 0.31);

      const iris = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 16, 16),
        cyanGlowMat
      );
      iris.scale.set(0.85, 1.15, 0.45);
      eyeGroup.add(iris);

      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 14, 14),
        eyeDarkMat
      );
      pupil.scale.set(0.85, 1.1, 0.5);
      pupil.position.z = 0.015;
      eyeGroup.add(pupil);

      const sparkle = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 10, 10),
        eyeWhiteMat
      );
      sparkle.position.set(0.018, 0.028, 0.032);
      eyeGroup.add(sparkle);

      return eyeGroup;
    };

    const leftEye = makeEye(-0.13);
    const rightEye = makeEye(0.13);
    head.add(leftEye, rightEye);

    // Blush cheeks
    const leftBlush = new THREE.Mesh(
      new THREE.CircleGeometry(0.045, 16),
      blushMat
    );
    leftBlush.position.set(-0.2, -0.09, 0.305);
    leftBlush.rotation.y = -0.35;
    const rightBlush = leftBlush.clone();
    rightBlush.position.x = 0.2;
    rightBlush.rotation.y = 0.35;
    head.add(leftBlush, rightBlush);

    // Cute mouth
    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.03, 0.009, 8, 16, Math.PI),
      pinkGlowMat
    );
    mouth.rotation.z = Math.PI;
    mouth.position.set(0, -0.11, 0.335);
    head.add(mouth);

    // Hair Cap + Bangs
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.385, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hairCap.rotation.x = -0.15;
    hairCap.position.y = 0.03;
    head.add(hairCap);

    // Side hair locks
    const makeSideLock = (x) => {
      const lock = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.075, 0.26, 8, 14),
        hairMat
      );
      lock.position.set(x, -0.08, 0.14);
      lock.rotation.z = x > 0 ? -0.14 : 0.14;
      return lock;
    };
    head.add(makeSideLock(-0.31), makeSideLock(0.31));

    // Twin Cyber Ponytails with glowing rings
    const makePonytail = (side) => {
      const group = new THREE.Group();
      group.position.set(side * 0.36, 0.18, -0.08);
      group.rotation.z = side * -0.45;

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.02, 10, 20),
        side < 0 ? cyanGlowMat : pinkGlowMat
      );
      ring.rotation.x = Math.PI / 2;
      group.add(ring);

      const tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.45, 16),
        hairMat
      );
      tail.position.y = -0.22;
      tail.rotation.z = Math.PI;
      group.add(tail);

      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        side < 0 ? cyanGlowMat : pinkGlowMat
      );
      tip.position.y = -0.42;
      group.add(tip);

      return group;
    };
    const leftTail = makePonytail(-1);
    const rightTail = makePonytail(1);
    head.add(leftTail, rightTail);

    // Cyber Headphones + Forehead Visor
    const headband = new THREE.Mesh(
      new THREE.TorusGeometry(0.4, 0.028, 10, 32, Math.PI),
      jacketMat
    );
    headband.position.y = 0.05;
    head.add(headband);

    const makeEarCup = (x, mat) => {
      const cup = new THREE.Group();
      cup.position.set(x, 0.02, 0);
      const outer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.06, 20),
        jacketMat
      );
      outer.rotation.z = Math.PI / 2;
      cup.add(outer);

      const glowRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.015, 10, 24),
        mat
      );
      glowRing.rotation.y = Math.PI / 2;
      glowRing.position.x = x > 0 ? 0.032 : -0.032;
      cup.add(glowRing);
      return cup;
    };
    head.add(makeEarCup(-0.39, cyanGlowMat), makeEarCup(0.39, pinkGlowMat));

    // Translucent forehead cyber visor
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.37, 0.37, 0.11, 28, 1, true, -0.9, 1.8),
      visorMat
    );
    visor.position.set(0, 0.14, 0.04);
    visor.rotation.x = -0.18;
    head.add(visor);

    // --- Articulated Arms ---
    const makeArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.28, 0.46, 0);
      torso.add(shoulder);

      const upper = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.065, 0.18, 8, 14),
        jacketMat
      );
      upper.position.y = -0.12;
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.y = -0.24;
      shoulder.add(elbow);

      const lower = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.055, 0.16, 8, 14),
        jacketMat
      );
      lower.position.y = -0.11;
      elbow.add(lower);

      const cuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.058, 0.012, 8, 16),
        side < 0 ? cyanGlowMat : pinkGlowMat
      );
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.19;
      elbow.add(cuff);

      const hand = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 14, 14),
        skinMat
      );
      hand.position.y = -0.24;
      elbow.add(hand);

      return { shoulder, elbow };
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // --- Legs & Cyber Boots ---
    const makeLeg = (x) => {
      const leg = new THREE.Group();
      leg.position.set(x, -0.16, 0);
      hips.add(leg);

      const thigh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.075, 0.22, 8, 14),
        skinMat
      );
      thigh.position.y = -0.14;
      leg.add(thigh);

      const boot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.105, 0.26, 18),
        bootMat
      );
      boot.position.y = -0.36;
      leg.add(boot);

      const sole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.108, 0.112, 0.035, 18),
        cyanGlowMat
      );
      sole.position.y = -0.49;
      leg.add(sole);

      return leg;
    };

    const leftLeg = makeLeg(-0.12);
    const rightLeg = makeLeg(0.12);

    // --- Pointer Tracking ---
    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // --- Animation Loop ---
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.elapsedTime;
      const {
        isThinking: thinking,
        isSpeaking: speaking,
        forceWave,
      } = stateRef.current;

      // Periodic blink every ~3.8s
      const blinkCycle = t % 3.8;
      const blinkScale =
        blinkCycle > 3.65 ? Math.max(0.08, Math.abs(Math.cos((blinkCycle - 3.65) * 20))) : 1;
      leftEye.scale.y = blinkScale;
      rightEye.scale.y = blinkScale;

      // Periodic auto-wave or forced wave
      const waveCycle = t % 9.0;
      const autoWave = !thinking && !speaking && waveCycle > 1.0 && waveCycle < 3.4;
      const waveEnv = forceWave
        ? 1
        : autoWave
          ? Math.sin(((waveCycle - 1.0) / 2.4) * Math.PI)
          : 0;

      // Floating & speaking bounce
      const baseFloat = Math.sin(t * 2.0) * 0.05;
      const speakBounce = speaking ? Math.abs(Math.sin(t * 8.5)) * 0.05 : 0;
      root.position.y = baseFloat + speakBounce;

      // Smooth pointer look
      const targetRotY = pointer.x * 0.35 + Math.sin(t * 0.8) * 0.08;
      const targetRotX = -pointer.y * 0.1;
      root.rotation.y += (targetRotY - root.rotation.y) * 0.08;
      root.rotation.x += (targetRotX - root.rotation.x) * 0.08;

      // Head & Neck
      const targetHeadZ = thinking
        ? 0.22
        : speaking
          ? Math.sin(t * 4.5) * 0.1
          : waveEnv * -0.15 + Math.sin(t * 1.2) * 0.04;
      const targetHeadX = speaking
        ? Math.sin(t * 8.0) * 0.08
        : -pointer.y * 0.14;
      head.rotation.z += (targetHeadZ - head.rotation.z) * 0.12;
      head.rotation.x += (targetHeadX - head.rotation.x) * 0.12;
      head.rotation.y += (pointer.x * 0.22 - head.rotation.y) * 0.12;

      // Ponytail bounce
      leftTail.rotation.z = 0.45 + Math.sin(t * 2.4) * 0.08;
      rightTail.rotation.z = -0.45 - Math.sin(t * 2.4) * 0.08;

      // Mouth animation when speaking
      mouth.scale.y = speaking ? 1 + Math.abs(Math.sin(t * 12)) * 1.4 : 1;

      // Arms
      if (waveEnv > 0.01) {
        rightArm.shoulder.rotation.z = THREE.MathUtils.lerp(
          rightArm.shoulder.rotation.z,
          2.35 * waveEnv,
          0.16
        );
        rightArm.elbow.rotation.z = THREE.MathUtils.lerp(
          rightArm.elbow.rotation.z,
          (0.45 + Math.sin(t * 9.0) * 0.35) * waveEnv,
          0.2
        );
        leftArm.shoulder.rotation.z = THREE.MathUtils.lerp(
          leftArm.shoulder.rotation.z,
          -0.18,
          0.1
        );
        leftArm.elbow.rotation.z = THREE.MathUtils.lerp(leftArm.elbow.rotation.z, 0, 0.1);
      } else if (thinking) {
        rightArm.shoulder.rotation.z = THREE.MathUtils.lerp(rightArm.shoulder.rotation.z, 0.85, 0.1);
        rightArm.shoulder.rotation.x = THREE.MathUtils.lerp(rightArm.shoulder.rotation.x, -0.7, 0.1);
        rightArm.elbow.rotation.x = THREE.MathUtils.lerp(rightArm.elbow.rotation.x, -1.1, 0.1);
        leftArm.shoulder.rotation.z = THREE.MathUtils.lerp(leftArm.shoulder.rotation.z, -0.18, 0.1);
        leftArm.elbow.rotation.z = THREE.MathUtils.lerp(leftArm.elbow.rotation.z, 0, 0.1);
      } else if (speaking) {
        rightArm.shoulder.rotation.z = THREE.MathUtils.lerp(
          rightArm.shoulder.rotation.z,
          0.35 + Math.sin(t * 5.0) * 0.2,
          0.15
        );
        rightArm.shoulder.rotation.x = THREE.MathUtils.lerp(rightArm.shoulder.rotation.x, -0.35, 0.15);
        rightArm.elbow.rotation.x = THREE.MathUtils.lerp(rightArm.elbow.rotation.x, -0.6, 0.15);
        leftArm.shoulder.rotation.z = THREE.MathUtils.lerp(
          leftArm.shoulder.rotation.z,
          -0.35 + Math.cos(t * 5.0) * 0.2,
          0.15
        );
        leftArm.shoulder.rotation.x = THREE.MathUtils.lerp(leftArm.shoulder.rotation.x, -0.35, 0.15);
        leftArm.elbow.rotation.x = THREE.MathUtils.lerp(leftArm.elbow.rotation.x, -0.6, 0.15);
      } else {
        rightArm.shoulder.rotation.z = THREE.MathUtils.lerp(
          rightArm.shoulder.rotation.z,
          0.16 + Math.sin(t * 2.0) * 0.05,
          0.08
        );
        rightArm.shoulder.rotation.x = THREE.MathUtils.lerp(rightArm.shoulder.rotation.x, 0, 0.08);
        rightArm.elbow.rotation.z = THREE.MathUtils.lerp(rightArm.elbow.rotation.z, 0, 0.08);
        rightArm.elbow.rotation.x = THREE.MathUtils.lerp(rightArm.elbow.rotation.x, -0.12, 0.08);
        leftArm.shoulder.rotation.z = THREE.MathUtils.lerp(
          leftArm.shoulder.rotation.z,
          -0.16 - Math.sin(t * 2.0) * 0.05,
          0.08
        );
        leftArm.shoulder.rotation.x = THREE.MathUtils.lerp(leftArm.shoulder.rotation.x, 0, 0.08);
        leftArm.elbow.rotation.z = THREE.MathUtils.lerp(leftArm.elbow.rotation.z, 0, 0.08);
        leftArm.elbow.rotation.x = THREE.MathUtils.lerp(leftArm.elbow.rotation.x, -0.12, 0.08);
      }

      // Gentle leg sway
      leftLeg.rotation.x = Math.sin(t * 2.0) * 0.04;
      rightLeg.rotation.x = -Math.sin(t * 2.0) * 0.04;

      // Dynamic rim-light feedback
      cyanRim.intensity = thinking ? 0.7 : speaking ? 1.0 : 1.4;
      pinkRim.intensity = speaking ? 2.2 + Math.sin(t * 10) * 0.4 : thinking ? 1.8 : 1.2;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', handlePointerMove);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      scene.clear();
      renderer.dispose();
    };
  }, [width, height]);

  return (
    <div
      ref={mountRef}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    />
  );
}

export default function AnitaProceduralPreview() {
  const [mode, setMode] = useState('idle');

  return (
    <section
      style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '6rem 1.5rem 3rem',
        gap: '1.5rem',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ color: 'var(--neon-cyan)', marginBottom: '0.4rem' }}>
          ANITA // PURE THREE.JS PREVIEW
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Zero .glb download (~15 KB procedural Three.js code) — sandboxed preview
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '2.5rem',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <ProceduralAnitaCanvas
            size={240}
            isThinking={mode === 'thinking'}
            isSpeaking={mode === 'talking'}
            forceWave={mode === 'wave'}
          />
          <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '0.4rem' }}>
            Large Preview (240px)
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <ProceduralAnitaCanvas
            size={118}
            isThinking={mode === 'thinking'}
            isSpeaking={mode === 'talking'}
            forceWave={mode === 'wave'}
          />
          <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '0.4rem' }}>
            Launcher Size (118px)
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {['idle', 'wave', 'thinking', 'talking'].map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              padding: '0.5rem 1.1rem',
              borderRadius: '999px',
              border: `1px solid ${mode === m ? 'var(--neon-pink)' : 'var(--neon-cyan)'}`,
              background: mode === m ? 'rgba(255, 42, 133, 0.2)' : 'rgba(0, 255, 255, 0.08)',
              color: '#fff',
              cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              textTransform: 'uppercase',
            }}
          >
            {m}
          </button>
        ))}
      </div>

      <a
        href="#/"
        style={{
          color: 'var(--neon-cyan)',
          fontSize: '0.85rem',
          textDecoration: 'underline',
        }}
      >
        ← Back to Portfolio
      </a>
    </section>
  );
}
