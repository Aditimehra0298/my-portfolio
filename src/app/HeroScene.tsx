"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { addStudioReflections } from "./three/stage";

export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.z = 8.5;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    mount.appendChild(renderer.domElement);
    const releaseReflections = addStudioReflections(renderer, scene);

    const stage = new THREE.Group();
    const sculpture = new THREE.Group();
    scene.add(stage, sculpture);

    scene.add(new THREE.AmbientLight(0xbaf8e0, 1.15));
    const keyLight = new THREE.PointLight(0xb6ff89, 42, 18);
    keyLight.position.set(-3.5, 4, 5);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x6ad8ff, 36, 18);
    rimLight.position.set(4, -2, -2);
    scene.add(rimLight);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 96, 96),
      new THREE.MeshPhysicalMaterial({
        color: 0xa9f779,
        metalness: 0.85,
        roughness: 0.14,
        iridescence: 0.6,
        clearcoat: 0.9,
        clearcoatRoughness: 0.16,
        emissive: 0x17381e,
        emissiveIntensity: 0.35,
      }),
    );
    sculpture.add(core);
    const restPositions = Float32Array.from(core.geometry.attributes.position.array);
    // Overlapping waves make the surface ripple like liquid.
    const ripple = (time: number) => {
      const position = core.geometry.attributes.position;
      for (let i = 0; i < position.count; i += 1) {
        const x = restPositions[i * 3];
        const y = restPositions[i * 3 + 1];
        const z = restPositions[i * 3 + 2];
        const swell = 1
          + Math.sin(x * 3 + time * 1.3) * 0.028
          + Math.sin(y * 4 - time * 1.7) * 0.022
          + Math.sin(z * 5 + time * 1.1) * 0.018;
        position.setXYZ(i, x * swell, y * swell, z * swell);
      }
      position.needsUpdate = true;
      core.geometry.computeVertexNormals();
    };

    const wireframe = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.2, 2),
      new THREE.MeshBasicMaterial({
        color: 0xd4ffb4,
        wireframe: true,
        transparent: true,
        opacity: 0.16,
      }),
    );
    sculpture.add(wireframe);

    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0x9ef5dd,
      metalness: 0.8,
      roughness: 0.22,
    });
    const rings = [
      new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.012, 8, 180), ringMaterial),
      new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.009, 8, 180), ringMaterial),
    ];
    rings[0].rotation.set(1.08, 0.22, -0.48);
    rings[1].rotation.set(0.9, -0.42, 0.2);
    sculpture.add(...rings);

    const satelliteMaterial = new THREE.MeshStandardMaterial({
      color: 0xd7ffb9,
      emissive: 0x57854a,
      emissiveIntensity: 0.7,
      metalness: 0.55,
      roughness: 0.25,
    });
    const satellites = [
      new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), satelliteMaterial),
      new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), satelliteMaterial),
      new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), satelliteMaterial),
    ];
    satellites[0].position.set(-1.9, 0.95, 0.4);
    satellites[1].position.set(1.9, -0.72, -0.1);
    satellites[2].position.set(0.85, 1.7, -0.55);
    sculpture.add(...satellites);

    const particleCount = 850;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let index = 0; index < particleCount; index += 1) {
      particlePositions[index * 3] = (Math.random() - 0.5) * 12;
      particlePositions[index * 3 + 1] = (Math.random() - 0.5) * 9;
      particlePositions[index * 3 + 2] = (Math.random() - 0.5) * 5 - 1;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3),
    );
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xc8eec7,
        size: 0.018,
        transparent: true,
        opacity: 0.65,
        sizeAttenuation: true,
      }),
    );
    stage.add(particles);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = new THREE.Vector2();
    let frameId = 0;
    let isVisible = true;
    const clock = new THREE.Clock();

    const resize = () => {
      const { width, height } = mount.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      camera.aspect = width / height;
      camera.position.z = width < 560 ? 9.4 : 8.5;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      if (reducedMotion.matches) renderer.render(scene, camera);
    };

    const onPointerMove = (event: PointerEvent) => {
      const bounds = mount.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    };

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      if (!isVisible || document.hidden || reducedMotion.matches) return;

      const time = clock.getElapsedTime();
      sculpture.rotation.y += (pointer.x * 0.16 - sculpture.rotation.y) * 0.018;
      sculpture.rotation.x += (-pointer.y * 0.12 - sculpture.rotation.x) * 0.018;
      sculpture.rotation.z = Math.sin(time * 0.24) * 0.08;
      sculpture.position.y = Math.sin(time * 0.6) * 0.12;
      ripple(time);
      wireframe.rotation.y = time * 0.08;
      satellites.forEach((satellite, i) => {
        const angle = time * (0.55 - i * 0.12) + i * 2.1;
        const radius = 1.85 + i * 0.22;
        satellite.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * (i === 1 ? -0.45 : 0.45),
          Math.sin(angle) * radius * 0.6,
        );
        satellite.rotation.set(time, time * 1.3, 0);
      });
      rings[0].rotation.z += 0.0015;
      rings[1].rotation.y -= 0.001;
      particles.rotation.y = time * 0.012;
      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    observer.observe(mount);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    mount.addEventListener("pointermove", onPointerMove);
    resize();
    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
      resizeObserver.disconnect();
      mount.removeEventListener("pointermove", onPointerMove);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      releaseReflections();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="scene-canvas" ref={mountRef} aria-hidden="true" />;
}
