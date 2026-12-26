"use client";

import { useEffect } from "react";

const CARDS = ".featured-card, .project-card, .recognition-card, .education-item, .profile-photo-frame";

/** Tilts cards toward the mouse. Skipped for touch screens and reduced motion. */
export default function TiltEffect() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let card: HTMLElement | null = null;

    const reset = () => {
      card?.style.removeProperty("transform");
      card = null;
    };
    const move = (event: PointerEvent) => {
      const next = (event.target as Element).closest<HTMLElement>(CARDS);
      if (next !== card) reset();
      if (!next) return;
      card = next;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 9}deg) rotateY(${x * 11}deg) translateY(-4px)`;
      card.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
      card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
    };

    document.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
      reset();
    };
  }, []);

  return null;
}
