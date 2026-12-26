"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createStage } from "./three/stage";

/** A 3D world behind the whole page. Scrolling moves the camera through it. */
export default function SiteBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const pointer = new THREE.Vector2();
    const shapes: THREE.LineSegments[] = [];
    const depth = 90;

    const stage = createStage(mount, (time) => {
      const { camera, reduced } = stage!;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const progress = reduced || range <= 0 ? 0 : window.scrollY / range;
      camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.04;
      camera.position.y += (-pointer.y * 0.8 - camera.position.y) * 0.04;
      camera.position.z = 8 - progress * (depth - 20);
      shapes.forEach((shape, i) => {
        shape.rotation.set(time * 0.12 + i, time * 0.16 + i * 0.5, 0);
      });
    });
    if (!stage) return;
    const { scene, reduced } = stage;
    scene.fog = new THREE.Fog(0x10120f, 10, 36);

    const geometries = [
      new THREE.IcosahedronGeometry(1),
      new THREE.OctahedronGeometry(1),
      new THREE.BoxGeometry(1.3, 1.3, 1.3),
      new THREE.TorusGeometry(0.9, 0.25, 8, 20),
    ].map((geometry) => new THREE.EdgesGeometry(geometry));

    for (let i = 0; i < 34; i += 1) {
      const shape = new THREE.LineSegments(
        geometries[i % geometries.length],
        new THREE.LineBasicMaterial({
          color: i % 3 === 0 ? 0x6ad8ff : 0xb8f77a,
          transparent: true,
          opacity: 0.22,
        }),
      );
      // Keep shapes toward the edges so text stays easy to read.
      const side = i % 2 === 0 ? 1 : -1;
      shape.position.set(side * (5 + Math.random() * 6), (Math.random() - 0.5) * 11, -(i / 34) * depth);
      shape.scale.setScalar(0.4 + Math.random() * 0.8);
      shapes.push(shape);
      scene.add(shape);
    }

    const dots = new Float32Array(1500 * 3);
    for (let i = 0; i < dots.length; i += 3) {
      dots.set([(Math.random() - 0.5) * 34, (Math.random() - 0.5) * 22, 8 - Math.random() * (depth + 20)], i);
    }
    const dotGeometry = new THREE.BufferGeometry();
    dotGeometry.setAttribute("position", new THREE.BufferAttribute(dots, 3));
    scene.add(new THREE.Points(
      dotGeometry,
      new THREE.PointsMaterial({ color: 0xd7ffb9, size: 0.045, transparent: true, opacity: 0.55 }),
    ));

    const move = (event: PointerEvent) => {
      if (reduced) return;
      pointer.set(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", move);
    stage.start();

    return () => {
      window.removeEventListener("pointermove", move);
      stage.dispose();
    };
  }, []);

  return <div className="site-background" ref={mountRef} aria-hidden="true" />;
}
