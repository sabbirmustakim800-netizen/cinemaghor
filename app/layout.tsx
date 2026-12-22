import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./css/base.css";
import "./css/home.css";
import "./css/watch.css";
import "./css/ads.css";
import AdBlockGuard from "@/components/AdBlockGuard";
import AdScripts from "@/components/AdScripts";
import DailyAdRunner from "@/components/DailyAdRunner";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "সিনেমাঘর — ফ্রি মুভি স্ট্রিমিং",
  description: "নতুন ও জনপ্রিয় মুভি অনলাইনে দেখুন ও ডাউনলোড করুন — সিনেমাঘর।",
};

export const viewport: Viewport = {
  themeColor: "#06070b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap"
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
              © {new Date().getFullYear()} সিনেমাঘর — সব মুভি ফ্রিতে দেখুন। বিজ্ঞাপনের সাপোর্টে সাইটটি চলে।
            </div>
          </footer>
        </AdBlockGuard>
      </body>
    </html>
  );
}
