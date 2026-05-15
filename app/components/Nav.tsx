"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled ? "py-3" : "py-6",
      )}
    >
      <div className="mx-auto max-w-7xl px-6">
        <div
          className={cn(
            "flex items-center justify-between transition-all duration-300",
            scrolled
              ? "bg-white/70 backdrop-blur-xl border border-ink-200/60 rounded-full px-5 py-2 shadow-sm"
              : "px-2",
          )}
        >
          <Link href="/" className="flex items-center gap-2">
            <Logo />
            <span className="font-display text-xl tracking-tight">
              ChromaCut<span className="text-accent-rust">.</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm">
            <a href="#features" className="text-ink-600 hover:text-ink-900 transition">
              Features
            </a>
            <a href="#workflow" className="text-ink-600 hover:text-ink-900 transition">
              Workflow
            </a>
            <a href="#studio" className="text-ink-600 hover:text-ink-900 transition">
              Studio
            </a>
            <a href="#faq" className="text-ink-600 hover:text-ink-900 transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a href="#studio" className="btn-primary text-sm py-2 px-4">
              Open studio
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#0c0b08" />
      <circle cx="12" cy="16" r="6" fill="#d4ff3a" />
      <circle cx="20" cy="16" r="6" fill="#d4541e" style={{ mixBlendMode: "multiply" }} />
    </svg>
  );
}
