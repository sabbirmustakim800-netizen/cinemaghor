"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link href="/" className="logo" aria-label="সিনেমাঘর হোম">
          <span className="logo-mark">▶</span>
          <span>
            সিনেমা<b>ঘর</b>
          </span>
        </Link>
        <nav className="nav-links" aria-label="মূল মেনু">
          <Link href="/" className={`nav-link ${pathname === "/" ? "active" : ""}`}>
            হোম
          </Link>
          <span className="nav-badge">ফ্রি মুভি</span>
        </nav>
      </div>
    </header>
  );
}
