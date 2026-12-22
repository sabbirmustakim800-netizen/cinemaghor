"use client";

import { useEffect, useState } from "react";
import AdGate from "./AdGate";
import { AD_TIMINGS, LS_DAILY_KEY } from "@/lib/adConfig";

// প্রতি ২৪ ঘণ্টায় একবার ৩০ সেকেন্ডের ডেইলি অ্যাড দেখায়।
export default function DailyAdRunner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const last = Number(window.localStorage.getItem(LS_DAILY_KEY) || 0);
      if (Date.now() - last >= AD_TIMINGS.dailyEveryMs) {
        const t = window.setTimeout(() => setOpen(true), 500);
        return () => window.clearTimeout(t);
      }
    } catch {
      // localStorage বন্ধ থাকলে ডেইলি অ্যাড দেখাবে না
    }
  }, []);

  if (!open) return null;

  return (
    <AdGate
      kind="daily"
      seconds={AD_TIMINGS.dailySeconds}
      onDone={() => {
        try {
          window.localStorage.setItem(LS_DAILY_KEY, String(Date.now()));
        } catch {
          // ignore
        }
        setOpen(false);
      }}
    />
  );
}
