"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link href="/" className="logo" aria-label="CinemaGhor home">
          <span className="logo-mark">▶</span>
          <span>
            Cinema<b>Ghor</b>
          </span>
        </Link>
        <nav className="nav-links" aria-label="Main menu">
          <Link href="/" className={`nav-link ${pathname === "/" ? "active" : ""}`}>
            Home
          </Link>
          <span className="nav-badge">Free Movies</span>
        </nav>
      </div>
    </header>
  );
}
