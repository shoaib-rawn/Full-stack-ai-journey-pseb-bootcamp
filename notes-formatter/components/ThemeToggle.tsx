"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [night, setNight] = useState(false);
  useEffect(() => {
    setNight(document.documentElement.dataset.theme === "night");
  }, []);

  function toggle() {
    const next = night ? "day" : "night";
    document.documentElement.dataset.theme = next;
    setNight(next === "night");
    try { localStorage.setItem("notionpk-theme", next); } catch { /* The current page still updates. */ }
  }

  return <button type="button" className="note-secondary theme-toggle" aria-label="Night mode"
    aria-pressed={night} onClick={toggle}>
    <span aria-hidden="true">{night ? "☾" : "☀"}</span>
    <span>{night ? "Night" : "Day"}</span>
  </button>;
}
