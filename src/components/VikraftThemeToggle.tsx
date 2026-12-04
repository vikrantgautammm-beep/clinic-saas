"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type VikraftTheme = "dark" | "light";

export function VikraftThemeToggle() {
  const [theme, setTheme] = useState<VikraftTheme>("dark");

  useEffect(() => {
    const saved =
      (typeof window !== "undefined" &&
        (localStorage.getItem("vikraft_theme") as VikraftTheme | null)) ||
      "dark";
    const resolved: VikraftTheme = saved === "light" ? "light" : "dark";
    setTheme(resolved);
    document.documentElement.dataset.vikraftTheme = resolved;

    const onSync = () => {
      const current =
        document.documentElement.dataset.vikraftTheme === "light" ? "light" : "dark";
      setTheme(current);
    };
    window.addEventListener("vikraft-theme-change", onSync);
    return () => window.removeEventListener("vikraft-theme-change", onSync);
  }, []);

  function toggle() {
    const next: VikraftTheme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.vikraftTheme = next;
    try {
      localStorage.setItem("vikraft_theme", next);
    } catch {}
    window.dispatchEvent(new Event("vikraft-theme-change"));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#171821] px-2.5 text-xs font-bold text-[#9CA3AF] transition hover:border-[#7C3AED] hover:text-white sm:px-3"
    >
      {theme === "dark" ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[#FF7A3D]" />
          <span className="hidden md:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[#7C3AED]" />
          <span className="hidden md:inline">Dark</span>
        </>
      )}
    </button>
  );
}
