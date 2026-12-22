"use client";

import { useEffect, useRef, useState } from "react";
import AdUnit from "./AdUnit";
import { gateUnits, type AdGateKind } from "@/lib/adConfig";
import { useMediaQuery } from "@/lib/useMediaQuery";

type Props = {
  kind: AdGateKind;
  seconds: number;
  step?: number;
  totalSteps?: number;
  onDone: () => void;
};

const TITLES: Record<AdGateKind, string> = {
  preroll: "ভিডিও শুরু হচ্ছে",
  midroll: "বিরতি",
  daily: "দৈনিক বিজ্ঞাপন",
  download: "ডাউনলোড প্রস্তুত হচ্ছে",
};

const MESSAGES: Record<AdGateKind, string> = {
  preroll: "বিজ্ঞাপন শেষ হলে ভিডিওটি প্লে হবে।",
  midroll: "বিজ্ঞাপন শেষ হলে ভিডিও আবার চলবে।",
  daily: "প্রতিদিন একবার এই বিজ্ঞাপনটি দেখতে হয়। ধন্যবাদ!",
  download: "বিজ্ঞাপন শেষ হলে ডাউনলোডের পরের ধাপে যাবে।",
};

export default function AdGate({ kind, seconds, step = 0, totalSteps, onDone }: Props) {
  const [remaining, setRemaining] = useState(seconds);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const deadlineRef = useRef(Date.now() + seconds * 1000);
  const finishedRef = useRef(false);

  useEffect(() => {
    deadlineRef.current = Date.now() + seconds * 1000;
    setRemaining(seconds);
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) window.clearInterval(id);
    }, 200);
    return () => window.clearInterval(id);
  }, [seconds]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const finish = () => {
    if (remaining > 0 || finishedRef.current) return;
    finishedRef.current = true;
    onDone();
  };

  const units = gateUnits(step, isDesktop);
  const pct = Math.min(100, Math.max(0, ((seconds - remaining) / seconds) * 100));
  const isDownload = kind === "download" && Boolean(totalSteps);

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-label="বিজ্ঞাপন">
      <div className="gate-card">
        <div className="gate-top">
          <span className="ad-badge">
            <span className="dot" />
            বিজ্ঞাপন
          </span>
          <span className="gate-timer">{remaining}s</span>
        </div>

        <h2 className="gate-title">{TITLES[kind]}</h2>

        {isDownload ? (
          <div className="gate-dots" aria-label={`ধাপ ${step + 1} / ${totalSteps}`}>
            {Array.from({ length: totalSteps as number }).map((_, i) => (
              <i key={i} className={i <= step ? "on" : ""} />
            ))}
            <b className="gate-step-text">
              {step + 1}/{totalSteps}
            </b>
          </div>
        ) : null}

        <p className="gate-msg">{MESSAGES[kind]}</p>

        <div className="gate-ads">
          {units.map((u, i) => (
            <AdUnit key={`${step}-${i}-${u.name}`} unit={u} />
          ))}
        </div>

        <div className="gate-progress">
          <span style={{ width: `${pct}%` }} />
        </div>

        <button className="btn btn-primary gate-btn" disabled={remaining > 0} onClick={finish}>
          {remaining > 0
            ? `অপেক্ষা করুন… ${remaining} সেকেন্ড`
            : isDownload
              ? step + 1 < (totalSteps as number)
                ? "পরের ধাপে যান →"
                : "ডাউনলোড শুরু করুন ↓"
              : "চালিয়ে যান →"}
        </button>

        <span className="gate-note">বিজ্ঞাপনের সাপোর্ট ছাড়া এই সাইট চলে না — ধন্যবাদ!</span>
      </div>
    </div>
  );
}
