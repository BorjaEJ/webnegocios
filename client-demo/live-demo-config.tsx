"use client";

import { useEffect } from "react";

type DemoConfig = { sector?: "motor" | "nutrition"; name?: string; accent?: string; booking?: boolean; whatsapp?: boolean; simulator?: boolean };

export function LiveDemoConfig({ sector }: { sector: "motor" | "nutrition" }) {
  useEffect(() => {
    const encodedConfig = new URLSearchParams(window.location.search).get("demo");
    const stored = localStorage.getItem("web-agency-demo-config");
    let config: DemoConfig | null = null;
    try { config = JSON.parse(encodedConfig ?? stored ?? "null") as DemoConfig | null; } catch { config = null; }
    if (!config) return;
    if (config.sector !== sector) return;
    const root = document.querySelector(sector === "motor" ? ".motor-film" : ".nutrition-film") as HTMLElement | null;
    if (root && config.accent) {
      root.dataset.liveTheme = "true";
      root.style.setProperty("--live-accent", config.accent);
      root.style.setProperty("--live-accent-soft", `color-mix(in srgb, ${config.accent}, white 24%)`);
      root.style.setProperty("--live-accent-deep", `color-mix(in srgb, ${config.accent}, black 22%)`);
    }
    document.querySelectorAll<HTMLElement>("[data-business-name]").forEach((el) => { if (config.name) el.textContent = config.name; });
    (["booking", "whatsapp", "simulator"] as const).forEach((module) => {
      document.querySelectorAll<HTMLElement>(`[data-demo-module="${module}"]`).forEach((element) => { element.hidden = config?.[module] === false; });
    });
  }, [sector]);
  return null;
}
