"use client";

import { useEffect, useRef } from "react";
import type { AdUnit as AdUnitSpec } from "@/lib/adConfig";

declare global {
  interface Window {
    atOptions?: Record<string, unknown>;
  }
}

const IFRAME_SCRIPT_BASE = "https://bicea.org/22/";

// একসাথে একটার পর একটা অ্যাড লোড হবে, যাতে atOptions গুলো মিশে না যায়।
let chain: Promise<void> = Promise.resolve();

export default function AdUnit({ unit, className = "" }: { unit: AdUnitSpec; className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let cancelled = false;
    const added: HTMLElement[] = [];

    const loadScript = (src: string) =>
      new Promise<void>((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const s = document.createElement("script");
        s.src = src;
        s.async = true;
        s.setAttribute("data-cfasync", "false");
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        s.onload = done;
        s.onerror = done;
        window.setTimeout(done, 8000);
        mount.appendChild(s);
        added.push(s);
      });

    chain = chain.then(async () => {
      if (cancelled) return;
      if (unit.kind === "iframe") {
        window.atOptions = {
          key: unit.key,
          format: "iframe",
          height: unit.height,
          width: unit.width,
          params: {},
        };
        await loadScript(`${IFRAME_SCRIPT_BASE}${unit.key}`);
      } else if (unit.kind === "container") {
        const holder = document.createElement("div");
        holder.id = unit.id;
        mount.appendChild(holder);
        added.push(holder);
        await loadScript(unit.url);
      } else {
        await loadScript(unit.url);
      }
    });

    return () => {
      cancelled = true;
      added.forEach((n) => n.remove());
    };
  }, [unit]);

  const box = unit.kind === "script" ? { width: 300, height: 60 } : unit;

  return (
    <div
      ref={mountRef}
      className={`ad-unit ${className}`}
      data-ad-unit={unit.name}
      style={{
        minWidth: Math.min(box.width, 300),
        minHeight: Math.min(box.height, 260),
      }}
    />
  );
}
