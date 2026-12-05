"use client";

import { useEffect, useState } from "react";

export function ThemeToggle({ tone = "sheet" }: { tone?: "sheet" | "bar" }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("plainreport-theme", next ? "dark" : "light");
    } catch {
      // Storage can be blocked. The class still updates this view.
    }
    setDark(next);
  }

  return (
    <button
      className={
        tone === "bar"
          ? "btn btn-small border border-[#e7eef5] bg-transparent text-[#e7eef5]"
          : "btn btn-ghost btn-small"
      }
      type="button"
      onClick={toggle}
      aria-pressed={dark}
    >
      {dark ? "Day lamp" : "Night lamp"}
    </button>
  );
}
