"use client";

import { useEffect } from "react";
import { POPUNDER_SCRIPTS } from "@/lib/adConfig";

// Popunder / গ্লোবাল অ্যাড স্ক্রিপ্টগুলো পেজে একবার লোড করে।
export default function AdScripts() {
  useEffect(() => {
    const added: HTMLScriptElement[] = [];

    POPUNDER_SCRIPTS.forEach((src) => {
      // একই স্ক্রিপ্ট যেন দুইবার না ঢোকে
      if (document.querySelector(`script[data-cg-popunder="${src}"]`)) return;
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.setAttribute("data-cfasync", "false");
      s.setAttribute("data-cg-popunder", src);
      document.body.appendChild(s);
      added.push(s);
    });

    return () => {
      added.forEach((s) => s.remove());
    };
  }, []);

  return null;
}
