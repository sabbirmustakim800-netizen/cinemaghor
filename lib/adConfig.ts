// সব অ্যাড সেটিং এক জায়গায়। দরকার হলে এখানে সময় বদলান।

export type AdGateKind = "preroll" | "midroll" | "daily" | "download";

export const AD_TIMINGS = {
  // ভিডিও শুরুর আগে প্রি-রোল
  prerollSeconds: 30,
  // প্রতি ২০ মিনিট ভিডিও চালানোর পর মিড-রোল
  midrollEverySeconds: 20 * 60,
  midrollSeconds: 30,
  // প্রতি ২৪ ঘণ্টায় একবার ডেইলি অ্যাড
  dailyEveryMs: 24 * 60 * 60 * 1000,
  dailySeconds: 30,
  // ডাউনলোডের আগে ৩টি অ্যাড (মোট ১ মিনিট)
  downloadSteps: 3,
  downloadSeconds: 20,
} as const;

export const LS_DAILY_KEY = "cg_daily_ad_at";

// Popunder / স্ক্রিপ্ট অ্যাড (পেজ লোডে একবার)
export const POPUNDER_SCRIPTS = [
  "https://afders.org/1/4234360a68bcb12830ec70db5cfea0d0",
];

// ডিরেক্ট লিংক — ডাউনলোড ক্লিকে নতুন ট্যাবে খোলে
export const DIRECT_LINK = "https://arwf.org/4/3c427011782e658bf0e84a01a56c9e93";
export const OPEN_DIRECT_LINK_ON_DOWNLOAD = true;

export const ADSTERRA_PROBE_URL = "https://bicea.org/14/a1b42c885c45f33ae8e320a8defcbf4a";

export type AdUnit =
  | { kind: "iframe"; key: string; width: number; height: number; name: string }
  | { kind: "container"; url: string; id: string; width: number; height: number; name: string }
  | { kind: "script"; url: string; name: string };

export const UNITS = {
  banner728: {
    kind: "iframe",
    key: "231216d10888990d8e9796425823705c",
    width: 728,
    height: 90,
    name: "728x90",
  },
  banner300: {
    kind: "iframe",
    key: "99d0c126c86c08eec5f6b115f15e7b9e",
    width: 300,
    height: 250,
    name: "300x250",
  },
  banner320: {
    kind: "iframe",
    key: "af0caccd5487054dc7c24bde795b06fc",
    width: 320,
    height: 50,
    name: "320x50",
  },
  banner468: {
    kind: "iframe",
    key: "d4a3735913505d7fd30295e8ff6cbde1",
    width: 468,
    height: 60,
    name: "468x60",
  },
  banner160x600: {
    kind: "iframe",
    key: "145c41e61ff7fe24040ac507ce0ed70d",
    width: 160,
    height: 600,
    name: "160x600",
  },
  banner160x300: {
    kind: "iframe",
    key: "3f09a262dcfb21d3c3de462481a8ece2",
    width: 160,
    height: 300,
    name: "160x300",
  },
  container: {
    kind: "container",
    url: "https://bicea.org/21/96c1f90896ed86d6f4c509c475886eb7",
    id: "container-96c1f90896ed86d6f4c509c475886eb7",
    width: 300,
    height: 250,
    name: "container",
  },
  script: {
    kind: "script",
    url: "https://bicea.org/14/a1b42c885c45f33ae8e320a8defcbf4a",
    name: "script",
  },
} as const satisfies Record<string, AdUnit>;

// একটি অ্যাড গেটে কোন কোন ব্যানার দেখাবে (ধাপ অনুযায়ী ঘুরবে)
export function gateUnits(step: number, isDesktop: boolean): AdUnit[] {
  const desktopSets: AdUnit[][] = [
    [UNITS.banner728, UNITS.banner300],
    [UNITS.banner300, UNITS.banner468],
    [UNITS.banner728, UNITS.banner300],
  ];
  const mobileSets: AdUnit[][] = [
    [UNITS.banner320, UNITS.banner300],
    [UNITS.banner300, UNITS.banner320],
  ];
  const sets = isDesktop ? desktopSets : mobileSets;
  return sets[Math.abs(step) % sets.length];
}
