"use client";

import React, { useEffect, useRef, useState } from "react";

export function ScrollReveal({
  children,
  variant = "up",
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  variant?: "up" | "zoom" | "left" | "right";
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    variant === "zoom"
      ? "translate-y-10 scale-[0.93]"
      : variant === "left"
        ? "-translate-x-10 scale-[0.97]"
        : variant === "right"
          ? "translate-x-10 scale-[0.97]"
          : "translate-y-12 scale-[0.97]";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
        visible
          ? "opacity-100 translate-x-0 translate-y-0 scale-100"
          : `opacity-0 ${hiddenTransform}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function ScrollPerspectiveFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState(1);

  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.min(1, Math.max(0, (vh * 0.92 - rect.top) / (vh * 0.45)));
      setTilt(1 - progress);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const rotateX = (tilt * 10).toFixed(2);
  const scale = (1 - tilt * 0.05).toFixed(4);

  return (
    <div ref={ref} style={{ perspective: "1400px" }}>
      <div
        className="transition-transform duration-150 ease-out will-change-transform"
        style={{
          transform: `rotateX(${rotateX}deg) scale(${scale})`,
          transformOrigin: "center bottom",
        }}
      >
        {children}
      </div>
    </div>
  );
}
