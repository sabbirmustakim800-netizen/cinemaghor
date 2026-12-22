"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ADSTERRA_PROBE_URL } from "@/lib/adConfig";

type Status = "checking" | "ok" | "blocked";

const GOOGLE_PROBE_URL =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";

async function probe(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6000);
  try {
    await fetch(url, {
      method: "HEAD",
      mode: "no-cors",
      cache: "no-store",
      signal: controller.signal,
    });
    return true;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

async function detectAdBlock(): Promise<boolean> {
  // 1) Bait element — ad blockers hide it
  let baitHidden = false;
  if (document.body) {
    const bait = document.createElement("div");
    bait.className = "adsbox ad-placement ads adsbox pub_300x250";
    bait.style.cssText =
      "position:absolute;left:-9999px;top:-9999px;width:300px;height:250px;";
    bait.innerHTML = "&nbsp;";
    document.body.appendChild(bait);
    await new Promise((r) => window.setTimeout(r, 80));
    const style = window.getComputedStyle(bait);
    baitHidden =
      bait.offsetHeight === 0 ||
      bait.offsetWidth === 0 ||
      style.display === "none" ||
      style.visibility === "hidden";
    bait.remove();
  }

  // 2) Ad server requests — these fail when blocked
  const [googleOk, adsterraOk] = await Promise.all([
    probe(GOOGLE_PROBE_URL),
    probe(ADSTERRA_PROBE_URL),
  ]);

  return baitHidden || !googleOk || !adsterraOk;
}

export default function AdBlockGuard({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    let alive = true;
    let timer: number | undefined;

    const check = async () => {
      const blocked = await detectAdBlock();
      if (!alive) return;
      if (blocked) {
        setStatus("blocked");
        timer = window.setTimeout(check, 3000);
      } else {
        setStatus("ok");
      }
    };

    check();
    return () => {
      alive = false;
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (status === "ok") return <>{children}</>;

  if (status === "checking") {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span>Checking…</span>
      </div>
    );
  }

  return (
    <div className="blocker">
      <div className="blocker-card">
        <div className="blocker-icon">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M5.7 5.7l12.6 12.6" />
          </svg>
        </div>
        <h1>Ad blocker detected</h1>
        <p>
          Ads are needed to run this site. You cannot enter the site while an ad blocker is active.
        </p>
        <ol>
          <li>Turn off the ad blocker in your browser or app.</li>
          <li>Allow this site in the blocker&apos;s list.</li>
          <li>Then wait below — the page will check again by itself.</li>
        </ol>
        <div className="blocker-status">
          <span className="spinner" />
          Checking again…
        </div>
      </div>
    </div>
  );
}
