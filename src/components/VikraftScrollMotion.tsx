"use client";

import React, { useEffect, useRef, useState } from "react";

export function ScrollProgressBar() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setPct(0);
        return;
      }
      setPct(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent"
    >
      <div
        className="h-full origin-left bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#FF7A3D] transition-[width] duration-75"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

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
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    variant === "zoom"
      ? "translate-y-8 scale-[0.96]"
      : variant === "left"
        ? "-translate-x-8"
        : variant === "right"
          ? "translate-x-8"
          : "translate-y-9";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        visible
          ? "opacity-100 translate-x-0 translate-y-0 scale-100 blur-0"
          : `opacity-0 ${hiddenTransform} blur-[3px]`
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
  const [tilt, setTilt] = useState(1); // 1 = tilted, 0 = flat facing user

  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Smoothly unfold from tilted (at bottom of viewport) to flat (at center/top)
      const progress = Math.min(1, Math.max(0, (vh * 0.9 - rect.top) / (vh * 0.45)));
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

  const rotateX = (tilt * 9).toFixed(2);
  const scale = (1 - tilt * 0.045).toFixed(4);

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
