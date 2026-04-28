'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Props {
  className?: string;
  compact?: boolean;
}

export function AtelierConstellation({ className = '', compact = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.15, compact ? 8.4 : 8);

    const root = new THREE.Group();
    scene.add(root);

    const cyan = new THREE.Color('#9eefff');
    const pearl = new THREE.Color('#f8f2e8');
    const brass = new THREE.Color('#c4a66f');

    const torsoProfile = [
      new THREE.Vector2(0.22, -1.85),
      new THREE.Vector2(0.56, -1.35),
      new THREE.Vector2(0.8, -0.2),
      new THREE.Vector2(1.02, 1.08),
      new THREE.Vector2(0.46, 1.68),
      new THREE.Vector2(0.17, 1.78)
    ];
    const torsoGeometry = new THREE.LatheGeometry(torsoProfile, 72);
    const torsoMaterial = new THREE.MeshBasicMaterial({
      color: pearl,
      transparent: true,
      opacity: compact ? 0.055 : 0.075,
      wireframe: true,
      depthWrite: false
    });
    const torso = new THREE.Mesh(torsoGeometry, torsoMaterial);
    torso.scale.set(0.9, 1.02, 0.54);
    root.add(torso);

    const lineMaterial = new THREE.LineBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: compact ? 0.42 : 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const brassMaterial = new THREE.LineBasicMaterial({
      color: brass,
      transparent: true,
      opacity: compact ? 0.32 : 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const bodyLines = new THREE.Group();
    root.add(bodyLines);

    const addLine = (points: THREE.Vector3[], material = lineMaterial) => {
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, material);
      bodyLines.add(line);
      return geometry;
    };

    const geometries: THREE.BufferGeometry[] = [torsoGeometry];
    const materials: THREE.Material[] = [torsoMaterial, lineMaterial, brassMaterial];

    const addTrackedLine = (points: THREE.Vector3[], material = lineMaterial) => {
      const geometry = addLine(points, material);
      geometries.push(geometry);
    };

    for (let y = -1.35; y <= 1.35; y += 0.45) {
      const width = 1.05 - Math.abs(y) * 0.18;
      addTrackedLine([
        new THREE.Vector3(-width, y, 0.03),
        new THREE.Vector3(width, y, 0.03)
      ]);
    }

    [-0.72, 0, 0.72].forEach((x) => {
      addTrackedLine([
        new THREE.Vector3(x, -1.55, 0.04),
        new THREE.Vector3(x * 0.55, 1.5, 0.04)
      ]);
    });

    addTrackedLine(
      [
        new THREE.Vector3(-1.02, 1.08, 0.05),
        new THREE.Vector3(-0.45, 0.2, 0.05),
        new THREE.Vector3(0, -0.3, 0.05),
        new THREE.Vector3(0.45, 0.2, 0.05),
        new THREE.Vector3(1.02, 1.08, 0.05)
      ],
      brassMaterial
    );

    const ringMaterial = new THREE.LineBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: compact ? 0.24 : 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    materials.push(ringMaterial);

    for (let i = 0; i < 3; i += 1) {
      const curvePoints: THREE.Vector3[] = [];
      const rx = 1.4 + i * 0.38;
      const ry = 2.0 + i * 0.2;
      const z = -0.06 - i * 0.18;
      for (let step = 0; step <= 128; step += 1) {
        const a = (step / 128) * Math.PI * 2;
        curvePoints.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a) * ry, z));
      }
      addTrackedLine(curvePoints, ringMaterial);
    }

    const pointCount = compact ? 210 : 360;
    const positions = new Float32Array(pointCount * 3);
    for (let i = 0; i < pointCount; i += 1) {
      const t = i * 12.9898;
      const a = (Math.sin(t) * 43758.5453) % 1;
      const b = (Math.sin(t + 78.233) * 24634.6345) % 1;
      const c = (Math.sin(t + 15.741) * 19341.224) % 1;
      const angle = Math.abs(a) * Math.PI * 2;
      const radius = 0.55 + Math.abs(b) * 1.85;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.abs(c) - 0.5) * 4.25;
      positions[i * 3 + 2] = Math.sin(angle) * radius * 0.35 - 0.45;
    }
    const pointGeometry = new THREE.BufferGeometry();
    pointGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pointMaterial = new THREE.PointsMaterial({
      color: cyan,
      size: compact ? 0.026 : 0.032,
      transparent: true,
      opacity: compact ? 0.48 : 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    materials.push(pointMaterial);
    geometries.push(pointGeometry);
    const points = new THREE.Points(pointGeometry, pointMaterial);
    root.add(points);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    let scrollRatio = 0;
    const onScroll = () => {
      scrollRatio = window.scrollY / Math.max(window.innerHeight, 1);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const startedAt = performance.now();
    let frame = 0;
    let raf = 0;
    const animate = () => {
      const elapsed = (performance.now() - startedAt) / 1000;
      root.rotation.y = -0.24 + Math.sin(elapsed * 0.22) * 0.08 + scrollRatio * 0.12;
      root.rotation.x = 0.1 + Math.sin(elapsed * 0.17) * 0.035;
      root.rotation.z = Math.sin(elapsed * 0.11) * 0.025;
      points.rotation.y = elapsed * 0.06;
      bodyLines.rotation.y = Math.sin(elapsed * 0.18) * 0.035;
      pointMaterial.opacity = (compact ? 0.42 : 0.56) + Math.sin(elapsed * 1.5) * 0.06;
      lineMaterial.opacity = (compact ? 0.36 : 0.48) + Math.sin(elapsed * 1.1) * 0.05;
      torsoMaterial.opacity = (compact ? 0.052 : 0.068) + Math.sin(elapsed * 0.9) * 0.01;

      renderer.render(scene, camera);
      frame += 1;
      if (frame < Number.MAX_SAFE_INTEGER) {
        raf = window.requestAnimationFrame(animate);
      }
    };
    animate();

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      ro.disconnect();
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
    };
  }, [compact]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      data-landing-canvas="true"
      aria-hidden="true"
    />
  );
}
