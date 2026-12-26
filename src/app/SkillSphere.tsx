"use client";

import { useEffect, useRef } from "react";

/** Skills placed on a rotating sphere using CSS 3D positions. */
export default function SkillSphere({ skills }: { skills: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sphere = ref.current;
    if (!sphere) return;
    const items = Array.from(sphere.children) as HTMLElement[];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = 0;
    let speed = 0.0035;
    let targetSpeed = speed;
    let frame = 0;
    let visible = true;

    const draw = () => {
      const radiusX = sphere.clientWidth * 0.4;
      const radiusY = sphere.clientHeight * 0.44;
      items.forEach((item, i) => {
        const y = 1 - ((i + 0.5) / items.length) * 2;
        const ring = Math.sqrt(1 - y * y);
        const theta = i * Math.PI * (3 - Math.sqrt(5)) + angle;
        const z = Math.sin(theta) * ring;
        const near = (z + 1) / 2;
        item.style.transform = `translate(-50%, -50%) translate(${Math.cos(theta) * ring * radiusX}px, ${y * radiusY}px) scale(${0.6 + near * 0.55})`;
        item.style.opacity = String(0.18 + near * 0.82);
        item.style.zIndex = String(Math.round(near * 100));
      });
    };
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (!visible || reduced) return;
      speed += (targetSpeed - speed) * 0.04;
      angle += speed;
      draw();
    };
    const steer = (event: PointerEvent) => {
      const rect = sphere.getBoundingClientRect();
      targetSpeed = ((event.clientX - rect.left) / rect.width - 0.5) * 0.02;
    };
    const release = () => {
      targetSpeed = 0.0035;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(sphere);
    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(sphere);
    sphere.addEventListener("pointermove", steer);
    sphere.addEventListener("pointerleave", release);
    draw();
    loop();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      sphere.removeEventListener("pointermove", steer);
      sphere.removeEventListener("pointerleave", release);
    };
  }, [skills]);

  // The full skill list follows the sphere, so screen readers can skip this.
  return (
    <div className="skill-sphere" ref={ref} aria-hidden="true">
      {skills.map((skill) => <span key={skill}>{skill}</span>)}
    </div>
  );
}
