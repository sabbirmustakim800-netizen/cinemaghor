import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./css/base.css";
import "./css/home.css";
import "./css/watch.css";
import "./css/ads.css";
import "./css/admin.css";
import AdBlockGuard from "@/components/AdBlockGuard";
import AdScripts from "@/components/AdScripts";
import DailyAdRunner from "@/components/DailyAdRunner";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "CinemaGhor — Free Movie Streaming",
  description: "Watch and download new and popular movies online — CinemaGhor.",
};

export const viewport: Viewport = {
  themeColor: "#06070b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AdBlockGuard>
          <AdScripts />
          <DailyAdRunner />
          <Navbar />
          <main>{children}</main>
          <footer className="footer">
            <div className="container">
              © {new Date().getFullYear()} CinemaGhor — Watch every movie free. Ads keep this site running.
            </div>
          </footer>
        </AdBlockGuard>
      </body>
    </html>
  );
}
