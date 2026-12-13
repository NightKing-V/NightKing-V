import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const DEFAULT_GLB_URL = '/models/anita/girl_professional_opt.glb';

export default function AnitaAvatar({
  size = 118,
  variant = 'portrait',
  isThinking = false,
  isSpeaking = false,
  emote = null,
  modelUrl = DEFAULT_GLB_URL,
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({ isThinking, isSpeaking });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    stateRef.current = { isThinking, isSpeaking };
  }, [isThinking, isSpeaking]);

  const isFullBody = variant === 'fullbody';
  const width = size;
  const height = isFullBody ? Math.round(size * 1.55) : size;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let destroyed = false;
    let animId;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      isFullBody ? 32 : 28,
      width / height,
      0.1,
      100
    );
    camera.position.set(0, isFullBody ? 0.78 : 0.85, isFullBody ? 4.35 : 1.7);
    camera.lookAt(0, isFullBody ? -0.02 : 0.65, 0);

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
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1e1b4b, 1.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5eb, 1.8);
    keyLight.position.set(2.2, 3.2, 4.0);
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight(0x00ffff, 1.3);
    cyanRim.position.set(-3.0, 2.0, -1.5);
    scene.add(cyanRim);

    const pinkRim = new THREE.DirectionalLight(0xff2a85, 1.15);
    pinkRim.position.set(3.0, 1.2, -2.0);
    scene.add(pinkRim);

    const root = new THREE.Group();
    scene.add(root);

    let mixer = null;
    const actions = {};
    let activeAction = null;
    let activeName = null;
    let isWavingOnce = false;
    let lastWaveTime = 0;

    const switchAction = (name, { fade = 0.35, once = false } = {}) => {
      const next = actions[name];
      if (!next || next === activeAction) return;

      next.reset();
      if (once) {
        next.setLoop(THREE.LoopOnce, 1);
        next.clampWhenFinished = true;
      } else {
        next.setLoop(THREE.LoopRepeat, Infinity);
        next.clampWhenFinished = false;
      }
      next.enabled = true;
      next.setEffectiveTimeScale(0.6);
      next.setEffectiveWeight(1);
      next.fadeIn(fade).play();

      if (activeAction) {
        activeAction.fadeOut(fade);
      }
      activeAction = next;
      activeName = name;
    };

    // --- Load GLB Model ---
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      modelUrl,
      (gltf) => {
        if (destroyed) return;
        const model = gltf.scene;

        // Auto-center and normalize height to ~2.1 units
        const box = new THREE.Box3().setFromObject(model);
        const boxSize = new THREE.Vector3();
        const boxCenter = new THREE.Vector3();
        box.getSize(boxSize);
        box.getCenter(boxCenter);

        const maxDim = Math.max(boxSize.y, boxSize.x, boxSize.z) || 1;
        const targetScale = 2.15 / maxDim;
        model.scale.setScalar(targetScale);

        model.position.x = -boxCenter.x * targetScale;
        model.position.y = -boxCenter.y * targetScale - (isFullBody ? 0.04 : 0);
        model.position.z = -boxCenter.z * targetScale;

        root.add(model);

        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach((clip) => {
            actions[clip.name.toLowerCase()] = mixer.clipAction(clip);
          });

          mixer.addEventListener('finished', (e) => {
            if (e.action === actions.wave) {
              isWavingOnce = false;
              const { isThinking: thinking, isSpeaking: speaking } = stateRef.current;
              const fallback = thinking
                ? 'thinking'
                : speaking
                  ? 'talking'
                  : 'idle';
              if (actions[fallback]) {
                switchAction(fallback, { fade: 0.4 });
              }
            }
          });

          // Greet with a cute wave on load if available, else start in Idle
          if (actions.wave) {
            isWavingOnce = true;
            switchAction('wave', { fade: 0.25, once: true });
          } else if (actions.idle) {
            switchAction('idle', { fade: 0.25 });
          } else {
            const firstClip = gltf.animations[0].name.toLowerCase();
            switchAction(firstClip, { fade: 0.25 });
          }
        }

        setLoaded(true);
      },
      undefined,
      (err) => {
        console.error('Failed to load Anita GLB model:', err);
      }
    );

    // --- Pointer Tracking (close range around avatar; ignore when far) ---
    const pointer = { x: 0, y: 0, active: false };
    const followRadius = 280;
    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > followRadius) {
        pointer.x = 0;
        pointer.y = 0;
        pointer.active = false;
        return;
      }

      // Smooth fade-out near the edge of the follow radius
      const edgeFade = 1 - Math.pow(dist / followRadius, 2);
      pointer.x = (dx / followRadius) * (0.4 + 0.6 * edgeFade);
      pointer.y = (-dy / followRadius) * (0.4 + 0.6 * edgeFade);
      pointer.active = true;
    };
    const handlePointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
      pointer.active = false;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    // --- Animation Loop ---
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const { isThinking: thinking, isSpeaking: speaking } = stateRef.current;

      if (mixer) {
        mixer.update(delta);

        // State-driven Mixamo clip crossfading
        if (thinking && actions.thinking) {
          isWavingOnce = false;
          if (activeName !== 'thinking') switchAction('thinking', { fade: 0.35 });
        } else if (speaking && actions.talking) {
          isWavingOnce = false;
          if (activeName !== 'talking') switchAction('talking', { fade: 0.3 });
        } else if (!isWavingOnce) {
          // Occasional cute wave every ~14s while idle
          if (actions.wave && t - lastWaveTime > 14) {
            lastWaveTime = t;
            isWavingOnce = true;
            switchAction('wave', { fade: 0.35, once: true });
          } else if (actions.idle && activeName !== 'idle') {
            switchAction('idle', { fade: 0.4 });
          }
        }
      }

      // Turn towards mouse cursor; glide back smoothly to front when out of range
      const targetRotY = pointer.x * 0.65;
      const targetRotX = -pointer.y * 0.15;
      const dampSpeed = pointer.active ? 7.0 : 2.4;
      const alpha = 1 - Math.exp(-dampSpeed * delta);
      root.rotation.y += (targetRotY - root.rotation.y) * alpha;
      root.rotation.x += (targetRotX - root.rotation.x) * alpha;

      // Dynamic rim-light accent feedback
      cyanRim.intensity = thinking ? 0.7 : speaking ? 1.0 : 1.35;
      pinkRim.intensity = speaking ? 2.1 + Math.sin(t * 10) * 0.4 : thinking ? 1.8 : 1.15;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      destroyed = true;
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      scene.clear();
      renderer.dispose();
    };
  }, [width, height, isFullBody, modelUrl]);

  const accent = isThinking
    ? 'var(--neon-purple)'
    : isSpeaking
      ? 'var(--neon-pink)'
      : 'var(--neon-cyan)';

  return (
    <div
      style={{
        width: `${width}px`,
        height: `${height}px`,
        position: 'relative',
        borderRadius: isFullBody ? '18px' : '50%',
        overflow: isFullBody ? 'visible' : 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      {/* Holographic Pedestal Glow Under Feet */}
      {isFullBody && (
        <div
          className="anita-pedestal-ring"
          style={{
            position: 'absolute',
            bottom: '6px',
            left: '50%',
            width: '72%',
            height: '18px',
            borderRadius: '50%',
            border: `1.5px solid ${accent}`,
            background:
              'radial-gradient(ellipse at center, rgba(0, 255, 255, 0.28) 0%, transparent 72%)',
            boxShadow: `0 0 18px ${accent}`,
            transform: 'translateX(-50%)',
            zIndex: 1,
          }}
        />
      )}

      {/* Three.js GLB Canvas */}
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          zIndex: 3,
          opacity: loaded ? 1 : 0,
          transition: 'opacity 0.35s ease',
        }}
      />
    </div>
  );
}

const avatarAnimCSS = `
@keyframes anitaPedestalPulse {
  0%, 100% { opacity: 0.65; transform: translateX(-50%) scaleX(1); }
  50% { opacity: 1; transform: translateX(-50%) scaleX(1.08); }
}
.anita-pedestal-ring {
  animation: anitaPedestalPulse 2.6s ease-in-out infinite;
}
`;
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.appendChild(document.createTextNode(avatarAnimCSS));
  document.head.appendChild(style);
}
