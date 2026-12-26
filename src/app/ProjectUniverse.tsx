"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { createStage } from "./three/stage";

export type UniverseProject = {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string;
};

const palette = ["#b8f77a", "#6ad8ff", "#ffcf6e", "#ff8f87", "#c3a6ff", "#9ef5dd", "#c9cbbd"];

export default function ProjectUniverse({ projects }: { projects: UniverseProject[] }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [language, setLanguage] = useState("All");
  const [selected, setSelected] = useState<UniverseProject | null>(null);
  const filterRef = useRef(language);
  const selectedRef = useRef(selected);

  useEffect(() => {
    filterRef.current = language;
    selectedRef.current = selected;
  }, [language, selected]);

  // Most common languages get their own colour; the rest share the last one.
  const languages = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((p) => counts.set(p.language, (counts.get(p.language) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [projects]);
  const colorOf = useMemo(() => {
    const map = new Map(languages.map(([name], i) => [name, palette[Math.min(i, palette.length - 1)]]));
    return (name: string) => map.get(name) ?? palette[palette.length - 1];
  }, [languages]);

  useEffect(() => {
    const mount = mountRef.current;
    const tip = tipRef.current;
    if (!mount || !tip) return;

    const globe = new THREE.Group();
    const pointer = new THREE.Vector2(9, 9);
    const raycaster = new THREE.Raycaster();
    let hovered: THREE.Mesh | null = null;
    let dragging = false;
    let moved = 0;
    let lastX = 0;
    let lastY = 0;
    let spin = 0;

    const stage = createStage(mount, (_, delta) => {
      const { camera, renderer, reduced } = stage!;
      camera.position.z = camera.aspect < 1 ? 13.5 : 10;
      if (!dragging && !reduced) {
        // Momentum from a flick fades out, then the slow drift takes over.
        globe.rotation.y += spin + (hovered ? 0 : delta * 0.09);
        spin *= Math.exp(-delta * 2.2);
      }
      globe.updateMatrixWorld();
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(nodes)[0];
      hovered = (hit?.object as THREE.Mesh) ?? null;
      renderer.domElement.style.cursor = hovered ? "pointer" : "grab";

      nodes.forEach((node, i) => {
        const project = projects[i];
        const match = filterRef.current === "All" || project.language === filterRef.current;
        const focus = node === hovered || selectedRef.current?.name === project.name;
        const size = focus ? 1.9 : match ? 1 : 0.55;
        node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, size, 10, delta));
        (node.material as THREE.MeshStandardMaterial).opacity = match || focus ? 1 : 0.12;
      });

      if (hovered) {
        const point = hovered.getWorldPosition(new THREE.Vector3()).project(camera);
        tip.textContent = hovered.userData.name;
        tip.style.left = `${((point.x + 1) / 2) * mount.clientWidth}px`;
        tip.style.top = `${((1 - point.y) / 2) * mount.clientHeight}px`;
      }
      tip.style.opacity = hovered ? "1" : "0";
    });
    if (!stage) return;
    const { scene, renderer } = stage;
    renderer.domElement.style.touchAction = "pan-y";
    scene.add(globe);

    const geometry = new THREE.SphereGeometry(0.11, 18, 18);
    const nodes = projects.map((project, i) => {
      // Fibonacci sphere spreads the nodes evenly.
      const y = 1 - ((i + 0.5) / projects.length) * 2;
      const radius = Math.sqrt(1 - y * y);
      const angle = i * Math.PI * (3 - Math.sqrt(5));
      const node = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({
          color: colorOf(project.language),
          emissive: colorOf(project.language),
          emissiveIntensity: 0.35,
          metalness: 0.4,
          roughness: 0.2,
          transparent: true,
        }),
      );
      node.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius).multiplyScalar(3.4);
      node.userData.name = project.name;
      globe.add(node);
      return node;
    });

    const spokes = nodes.flatMap((node) => [new THREE.Vector3(), node.position]);
    globe.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(spokes),
      new THREE.LineBasicMaterial({ color: 0xb8f77a, transparent: true, opacity: 0.07 }),
    ));
    globe.add(new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.75, 1),
      new THREE.MeshBasicMaterial({ color: 0xb8f77a, wireframe: true, transparent: true, opacity: 0.45 }),
    ));

    const locate = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
    };
    const down = (event: PointerEvent) => {
      dragging = true;
      moved = 0;
      lastX = event.clientX;
      lastY = event.clientY;
      locate(event);
    };
    const move = (event: PointerEvent) => {
      locate(event);
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      globe.rotation.y += dx * 0.006;
      spin = stage!.reduced ? 0 : dx * 0.006;
      globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + dy * 0.006, -1, 1);
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const up = (event: PointerEvent) => {
      if (dragging && moved < 8) {
        locate(event);
        raycaster.setFromCamera(pointer, stage.camera);
        const hit = raycaster.intersectObjects(nodes)[0];
        if (hit) setSelected(projects[nodes.indexOf(hit.object as (typeof nodes)[number])]);
      }
      dragging = false;
    };
    const leave = () => {
      dragging = false;
      pointer.set(9, 9);
    };

    const canvas = renderer.domElement;
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);
    stage.start();

    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
      stage.dispose();
    };
  }, [projects, colorOf]);

  const listed = projects.filter((p) => language === "All" || p.language === language);

  return (
    <>
      <div className="universe-filters" role="group" aria-label="Filter by language">
        {[["All", projects.length] as const, ...languages].map(([name, count]) => (
          <button
            type="button"
            key={name}
            aria-pressed={language === name}
            onClick={() => {
              setLanguage(name);
              setSelected(null);
            }}
          >
            {name !== "All" && <span style={{ background: colorOf(name) }} />}
            {name} <em>{count}</em>
          </button>
        ))}
      </div>

      <div className="universe">
        <div className="universe-stage">
          <div className="universe-canvas" ref={mountRef} aria-hidden="true" />
          <div className="universe-tip" ref={tipRef} />
        </div>
        <aside className="universe-panel" aria-live="polite">
          {selected ? (
            <>
              <span className="process-step">{selected.language}</span>
              <h3>{selected.name}</h3>
              <p>{selected.description ?? "No description yet. Open the repository to explore the code."}</p>
              <a href={selected.url} target="_blank" rel="noreferrer">View repository ↗</a>
              {selected.homepage && (
                <a href={selected.homepage} target="_blank" rel="noreferrer">Live demo ↗</a>
              )}
            </>
          ) : (
            <>
              <span className="process-step">Explore</span>
              <h3>{listed.length} projects</h3>
              <p>Drag the sphere to rotate it. Click a dot to see that project.</p>
            </>
          )}
        </aside>
      </div>

      <details className="universe-list">
        <summary>Show all {listed.length} as a list</summary>
        <ul>
          {listed.map((project) => (
            <li key={project.name}>
              <a href={project.url} target="_blank" rel="noreferrer">{project.name}</a>
              <span>{project.language}</span>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
