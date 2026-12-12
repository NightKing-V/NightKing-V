import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // --- Scene Setup ---
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 80;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    containerRef.current.appendChild(renderer.domElement);

    // --- Neutral Bright Glow Texture (tinted via vertexColors) ---
    const createParticleTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.22, 'rgba(255, 255, 255, 0.92)');
        grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.38)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
      }
      return new THREE.CanvasTexture(canvas);
    };

    const particleTexture = createParticleTexture();

    // --- Cyberpunk Neural Palette ---
    const palette = [
      new THREE.Color(0x00ffff), // Neon Cyan
      new THREE.Color(0x38bdf8), // Electric Sky Blue
      new THREE.Color(0xff2a85), // Neon Pink
      new THREE.Color(0xa855f7), // Vivid Purple
      new THREE.Color(0x00ffaa), // Cyber Mint
      new THREE.Color(0xffd166), // Warm Gold Accent
    ];

    // --- Neural Nodes ---
    const particleCount = 210;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const baseColors = [];
    const velocities = [];
    const phases = [];
    const twinkleSpeeds = [];
    const energy = new Float32Array(particleCount); // Firing energy [0..1]

    const minDistance = 26; // Neural link threshold
    const areaSize = 100; // Bounding box

    for (let i = 0; i < particleCount; i++) {
      const x = (Math.random() - 0.5) * areaSize;
      const y = (Math.random() - 0.5) * areaSize;
      const z = (Math.random() - 0.5) * areaSize;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const baseColor = palette[Math.floor(Math.random() * palette.length)].clone();
      baseColors.push(baseColor);
      colors[i * 3] = baseColor.r;
      colors[i * 3 + 1] = baseColor.g;
      colors[i * 3 + 2] = baseColor.b;

      velocities.push({
        x: (Math.random() - 0.5) * 0.045,
        y: (Math.random() - 0.5) * 0.045,
        z: (Math.random() - 0.5) * 0.045,
      });

      phases.push(Math.random() * Math.PI * 2);
      twinkleSpeeds.push(1.0 + Math.random() * 1.8);
      energy[i] = 0;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    );
    particleGeometry.setAttribute(
      'color',
      new THREE.BufferAttribute(colors, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
      size: 4.8,
      map: particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // --- Neural Link Connections ---
    const maxLineSegments = (particleCount * (particleCount - 1)) / 2;
    const lineMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array(maxLineSegments * 6);
    const lineColors = new Float32Array(maxLineSegments * 6);
    lineGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(linePositions, 3)
    );
    lineGeometry.setAttribute(
      'color',
      new THREE.BufferAttribute(lineColors, 3)
    );

    const connectionLines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(connectionLines);

    // --- Traveling Synaptic Signal Pulses (Sparks along neural links) ---
    const maxPulses = 90;
    const pulsePositions = new Float32Array(maxPulses * 3);
    const pulseColors = new Float32Array(maxPulses * 3);
    const pulseGeometry = new THREE.BufferGeometry();
    pulseGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(pulsePositions, 3)
    );
    pulseGeometry.setAttribute(
      'color',
      new THREE.BufferAttribute(pulseColors, 3)
    );

    const pulseMaterial = new THREE.PointsMaterial({
      size: 6.2,
      map: particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const pulsePoints = new THREE.Points(pulseGeometry, pulseMaterial);
    scene.add(pulsePoints);

    // Active synaptic pulses traveling from node `from` to node `to`
    const activePulses = [];
    // Adjacency list rebuilt per frame for connected neighbors
    const neighbors = Array.from({ length: particleCount }, () => []);
    let nextFireTimer = 0.35;

    const fireNeuron = (nodeIdx, depth = 0, inheritedColor = null) => {
      energy[nodeIdx] = 1.0;
      const connected = neighbors[nodeIdx];
      if (!connected || connected.length === 0) return;

      const signalColor = inheritedColor || baseColors[nodeIdx];
      // Send synaptic signals along 1 to 3 connected links
      const branchCount = Math.min(
        connected.length,
        depth === 0 ? 2 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2)
      );

      for (let b = 0; b < branchCount; b++) {
        if (activePulses.length >= maxPulses) break;
        const targetIdx = connected[Math.floor(Math.random() * connected.length)];
        activePulses.push({
          from: nodeIdx,
          to: targetIdx,
          progress: 0,
          speed: 1.4 + Math.random() * 1.1,
          depth,
          color: signalColor,
        });
      }
    };

    // --- Interaction States ---
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollY = 0;

    const handleMouseMove = (e) => {
      mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 40;
      mouse.targetY = -(e.clientY / window.innerHeight - 0.5) * 40;
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);

    // --- Animation Loop ---
    const clock = new THREE.Clock();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const posAttr = particles.geometry.attributes.position;
      const colAttr = particles.geometry.attributes.color;
      const posArray = posAttr.array;
      const colArray = colAttr.array;

      // Inertia for mouse
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // Smooth neural network rotation
      particles.rotation.y = mouse.x * 0.005 + scrollY * 0.0005 + elapsed * 0.012;
      particles.rotation.x = mouse.y * 0.005 + Math.sin(elapsed * 0.1) * 0.025;
      connectionLines.rotation.copy(particles.rotation);
      pulsePoints.rotation.copy(particles.rotation);

      // Clear adjacency lists
      for (let i = 0; i < particleCount; i++) {
        neighbors[i].length = 0;
      }

      let lineIndex = 0;
      let lineColorIndex = 0;
      const linePosArray = connectionLines.geometry.attributes.position.array;
      const lineColArray = connectionLines.geometry.attributes.color.array;
      const halfSize = areaSize / 2;

      // Update Neural Nodes & Links
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;

        // Smooth organic drift
        posArray[i3] += velocities[i].x;
        posArray[i3 + 1] += velocities[i].y;
        posArray[i3 + 2] += velocities[i].z;

        // Boundary checks
        if (Math.abs(posArray[i3]) > halfSize) velocities[i].x *= -1;
        if (Math.abs(posArray[i3 + 1]) > halfSize) velocities[i].y *= -1;
        if (Math.abs(posArray[i3 + 2]) > halfSize) velocities[i].z *= -1;

        // Mouse interaction
        const dx = mouse.x - posArray[i3];
        const dy = mouse.y - posArray[i3 + 1];
        const distToMouse = Math.sqrt(dx * dx + dy * dy);

        if (distToMouse < 22) {
          const force = (22 - distToMouse) * 0.009;
          posArray[i3] -= dx * force;
          posArray[i3 + 1] -= dy * force;
          energy[i] = Math.max(energy[i], (1 - distToMouse / 22) * 0.75);
        }

        // Decay synaptic firing glow
        energy[i] = Math.max(0, energy[i] - delta * 1.35);

        // Bright node color with subtle twinkle + firing flare
        const twinkle = 0.8 + 0.25 * Math.sin(elapsed * twinkleSpeeds[i] + phases[i]);
        const flare = energy[i];
        const base = baseColors[i];

        colArray[i3] = Math.min(1, base.r * twinkle + flare * 0.9);
        colArray[i3 + 1] = Math.min(1, base.g * twinkle + flare * 0.9);
        colArray[i3 + 2] = Math.min(1, base.b * twinkle + flare * 0.9);

        // Build neural links
        for (let j = i + 1; j < particleCount; j++) {
          const j3 = j * 3;
          const dx2 = posArray[i3] - posArray[j3];
          const dy2 = posArray[i3 + 1] - posArray[j3 + 1];
          const dz2 = posArray[i3 + 2] - posArray[j3 + 2];
          const dist = Math.sqrt(dx2 * dx2 + dy2 * dy2 + dz2 * dz2);

          if (dist < minDistance) {
            neighbors[i].push(j);
            neighbors[j].push(i);

            const synapseBoost = 0.7 + (energy[i] + energy[j]) * 0.65;
            const alpha = (1 - dist / minDistance) * synapseBoost;

            // Node 1
            linePosArray[lineIndex++] = posArray[i3];
            linePosArray[lineIndex++] = posArray[i3 + 1];
            linePosArray[lineIndex++] = posArray[i3 + 2];

            lineColArray[lineColorIndex++] = Math.min(1, colArray[i3] * alpha);
            lineColArray[lineColorIndex++] = Math.min(1, colArray[i3 + 1] * alpha);
            lineColArray[lineColorIndex++] = Math.min(1, colArray[i3 + 2] * alpha);

            // Node 2
            linePosArray[lineIndex++] = posArray[j3];
            linePosArray[lineIndex++] = posArray[j3 + 1];
            linePosArray[lineIndex++] = posArray[j3 + 2];

            lineColArray[lineColorIndex++] = Math.min(1, colArray[j3] * alpha);
            lineColArray[lineColorIndex++] = Math.min(1, colArray[j3 + 1] * alpha);
            lineColArray[lineColorIndex++] = Math.min(1, colArray[j3 + 2] * alpha);
          }
        }
      }

      // Spontaneous neural firing
      nextFireTimer -= delta;
      if (nextFireTimer <= 0) {
        const origin = Math.floor(Math.random() * particleCount);
        fireNeuron(origin, 0);
        nextFireTimer = 0.45 + Math.random() * 0.75;
      }

      // Update traveling synaptic pulses along links
      let activePulseCount = 0;
      const pPosArr = pulsePoints.geometry.attributes.position.array;
      const pColArr = pulsePoints.geometry.attributes.color.array;

      for (let p = activePulses.length - 1; p >= 0; p--) {
        const pulse = activePulses[p];
        pulse.progress += pulse.speed * delta;

        if (pulse.progress >= 1) {
          // Arrived at target neuron — light it up and possibly cascade
          energy[pulse.to] = 1.0;
          if (pulse.depth < 2 && Math.random() < 0.6) {
            fireNeuron(pulse.to, pulse.depth + 1, pulse.color);
          }
          activePulses.splice(p, 1);
          continue;
        }

        const f3 = pulse.from * 3;
        const t3 = pulse.to * 3;
        const t = pulse.progress;

        const idx3 = activePulseCount * 3;
        pPosArr[idx3] = posArray[f3] + (posArray[t3] - posArray[f3]) * t;
        pPosArr[idx3 + 1] = posArray[f3 + 1] + (posArray[t3 + 1] - posArray[f3 + 1]) * t;
        pPosArr[idx3 + 2] = posArray[f3 + 2] + (posArray[t3 + 2] - posArray[f3 + 2]) * t;

        // Bright white-tinted signal spark
        pColArr[idx3] = Math.min(1, pulse.color.r * 0.65 + 0.55);
        pColArr[idx3 + 1] = Math.min(1, pulse.color.g * 0.65 + 0.55);
        pColArr[idx3 + 2] = Math.min(1, pulse.color.b * 0.65 + 0.55);

        activePulseCount++;
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      connectionLines.geometry.setDrawRange(0, lineIndex / 3);
      connectionLines.geometry.attributes.position.needsUpdate = true;
      connectionLines.geometry.attributes.color.needsUpdate = true;

      pulsePoints.geometry.setDrawRange(0, activePulseCount);
      pulsePoints.geometry.attributes.position.needsUpdate = true;
      pulsePoints.geometry.attributes.color.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // --- Resize Event ---
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // --- Cleanup ---
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      scene.clear();
      particleGeometry.dispose();
      particleMaterial.dispose();
      particleTexture.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      pulseGeometry.dispose();
      pulseMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    />
  );
}
