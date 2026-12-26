"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createStage } from "./three/stage";

const stages = [
  {
    title: "Understand",
    heading: "I start with the requirement",
    text: "I gather what the client needs, clarify the technical questions and agree on what has to be delivered.",
    output: "Requirements · priorities · scope",
  },
  {
    title: "Design",
    heading: "I turn it into a plan",
    text: "Needs become technical specifications, application workflows and a delivery plan, covering backend services, data and integrations.",
    output: "Specifications · workflows · architecture",
  },
  {
    title: "Build",
    heading: "I connect the intelligence",
    text: "I work with engineering teams on AI and LLM integrations, REST APIs, automation and full-stack delivery.",
    output: "Models · APIs · automation",
  },
  {
    title: "Ship",
    heading: "I see it through release",
    text: "I track implementation, testing and release readiness, and follow technical issues until they are resolved.",
    output: "Testing · release · demos",
  },
  {
    title: "Improve",
    heading: "I keep it maintainable",
    text: "Stakeholder feedback and maintainability shape what happens next, and the loop begins again.",
    output: "Feedback · fixes · iteration",
  },
];

const GAP = 9;

export default function HowIWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const range = rect.height - window.innerHeight;
      const progress = Math.min(Math.max(-rect.top / range, 0), 1);
      progressRef.current = progress;
      setActive(Math.round(progress * (stages.length - 1)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const animated: ((time: number) => void)[] = [];
    let current = progressRef.current * (stages.length - 1);
    const stage = createStage(mount, (time, delta) => {
      const target = progressRef.current * (stages.length - 1);
      current += (target - current) * Math.min(delta * 5, 1);
      const { camera } = stage!;
      const x = current * GAP;
      // On wide screens the text card sits on the left, so shift the scene right.
      const wide = camera.aspect > 1.1;
      const shift = wide ? -2.4 : 0;
      const distance = wide ? 9.5 : camera.aspect < 0.7 ? 14 : 12;
      camera.position.set(x + shift, 1.8, distance);
      camera.lookAt(x + shift, wide ? 0 : -1.4, 0);
      animated.forEach((update) => update(time));
    });
    if (!stage) return;
    const { scene } = stage;

    scene.add(new THREE.AmbientLight(0xcfeede, 1.4));
    const sun = new THREE.DirectionalLight(0xe6ffd0, 2.2);
    sun.position.set(4, 8, 6);
    scene.add(sun);

    const solid = (color: number) =>
      new THREE.MeshStandardMaterial({ color, metalness: 0.45, roughness: 0.3 });
    const glow = (color: number) =>
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6 });
    const line = (points: THREE.Vector3[], opacity = 0.35) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({ color: 0xb8f77a, transparent: true, opacity }),
      );
    const outline = (geometry: THREE.BufferGeometry) =>
      new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry),
        new THREE.LineBasicMaterial({ color: 0xd4ffb4, transparent: true, opacity: 0.55 }),
      );

    const stations = stages.map((_, index) => {
      const group = new THREE.Group();
      group.position.x = index * GAP;
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(2.5, 2.7, 0.18, 6),
        solid(0x222a1d),
      );
      base.position.y = -2;
      group.add(base, outline(base.geometry).translateY(-2));
      scene.add(group);
      return group;
    });

    // 1. Understand: requirement notes gathering around a question.
    const notes = Array.from({ length: 9 }, (_, i) => {
      const note = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.6, 0.05),
        solid(i % 3 === 0 ? 0xb8f77a : 0x9ef5dd),
      );
      stations[0].add(note);
      return note;
    });
    const question = new THREE.Mesh(new THREE.OctahedronGeometry(0.6), glow(0xb8f77a));
    stations[0].add(question);
    animated.push((time) => {
      question.rotation.y = time * 0.7;
      notes.forEach((note, i) => {
        const angle = (i / notes.length) * Math.PI * 2 + time * 0.25;
        note.position.set(Math.cos(angle) * 1.9, Math.sin(angle * 3) * 0.6, Math.sin(angle) * 1.9);
        note.rotation.y = -angle + Math.PI / 2;
      });
    });

    // 2. Design: an architecture blueprint of connected blocks.
    const blueprint = new THREE.Group();
    const blocks: [number, number, number][] = [
      [0, 1.4, 0], [-1.5, 0, 0.4], [0, 0, -0.6], [1.5, 0, 0.4], [-0.8, -1.3, 0], [0.8, -1.3, 0],
    ];
    blocks.forEach(([x, y, z], i) => {
      const geometry = new THREE.BoxGeometry(0.85, 0.55, 0.55);
      const block = new THREE.Mesh(geometry, solid(i === 0 ? 0xb8f77a : 0x35503a));
      block.position.set(x, y, z);
      const edges = outline(geometry);
      edges.position.copy(block.position);
      blueprint.add(block, edges);
    });
    [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [2, 5], [3, 5]].forEach(([a, b]) => {
      blueprint.add(line([new THREE.Vector3(...blocks[a]), new THREE.Vector3(...blocks[b])], 0.6));
    });
    stations[1].add(blueprint);
    animated.push((time) => {
      blueprint.rotation.y = Math.sin(time * 0.4) * 0.5;
    });

    // 3. Build: a small neural network with signals passing through it.
    const layers = [3, 5, 5, 2].map((count, layer) =>
      Array.from({ length: count }, (_, i) => {
        const position = new THREE.Vector3(
          (layer - 1.5) * 1.25,
          (i - (count - 1) / 2) * 0.7,
          Math.sin(i + layer) * 0.4,
        );
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 20), glow(0x9ef5dd));
        node.position.copy(position);
        stations[2].add(node);
        return position;
      }),
    );
    const paths: [THREE.Vector3, THREE.Vector3][] = [];
    layers.slice(1).forEach((layer, l) => {
      layers[l].forEach((from) => layer.forEach((to) => {
        stations[2].add(line([from, to], 0.16));
        paths.push([from, to]);
      }));
    });
    const signals = Array.from({ length: 18 }, () => {
      const signal = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), glow(0xf4ffd9));
      stations[2].add(signal);
      return signal;
    });
    animated.push((time) => {
      signals.forEach((signal, i) => {
        const t = time * 0.8 + i * 0.37;
        const [from, to] = paths[(i * 11 + Math.floor(t) * 7) % paths.length];
        signal.position.lerpVectors(from, to, t % 1);
      });
    });

    // 4. Ship: a build passing through release gates.
    const gates = [-1.4, 0, 1.4].map((x) => {
      const gate = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.07, 12, 60), solid(0x6c9a78));
      gate.position.x = x;
      gate.rotation.y = Math.PI / 2.6;
      stations[3].add(gate);
      return gate;
    });
    const parcel = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.65), glow(0xb8f77a));
    stations[3].add(parcel);
    animated.push((time) => {
      parcel.position.x = ((time * 0.9 + 1.4) % 4.4) - 2.2;
      parcel.rotation.set(time, time * 0.7, 0);
      gates.forEach((gate) => {
        const passed = parcel.position.x > gate.position.x;
        gate.material.color.setHex(passed ? 0xb8f77a : 0x4d6b55);
      });
    });

    // 5. Improve: a continuous loop.
    const loop = new THREE.Mesh(new THREE.TorusKnotGeometry(1.15, 0.22, 180, 20, 2, 3), solid(0x9ef5dd));
    stations[4].add(loop);
    animated.push((time) => {
      loop.rotation.set(time * 0.25, time * 0.4, 0);
    });

    // The path that links the stages, with a marker travelling along it.
    scene.add(line(
      [new THREE.Vector3(-4, -1.85, 0), new THREE.Vector3((stages.length - 1) * GAP + 4, -1.85, 0)],
      0.5,
    ));
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), glow(0xb8f77a));
    scene.add(marker);
    animated.push(() => {
      marker.position.set(current * GAP, -1.75, 2.4);
    });

    stage.start();
    return () => stage.dispose();
  }, []);

  const goTo = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const range = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (index / (stages.length - 1)) * range });
  };

  return (
    <section className="process" id="process" ref={sectionRef} aria-labelledby="process-title">
      <div className="process-sticky">
        <div className="process-canvas" ref={mountRef} aria-hidden="true" />
        <div className="process-head">
          <p className="eyebrow">From idea to release</p>
          <h2 id="process-title">How I work<span className="heading-period">.</span></h2>
        </div>
        <div className="process-cards">
          {stages.map((item, index) => (
            <article
              key={item.title}
              className={index === active ? "process-card is-active" : "process-card"}
            >
              <span className="process-step">0{index + 1} / 0{stages.length}</span>
              <h3>{item.heading}</h3>
              <p>{item.text}</p>
              <small>{item.output}</small>
            </article>
          ))}
        </div>
        <div className="process-nav">
          {stages.map((item, index) => (
            <button
              type="button"
              key={item.title}
              onClick={() => goTo(index)}
              aria-current={index === active ? "step" : undefined}
            >
              {item.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
