"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ArrowRight, Sparkles } from "lucide-react";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from(".hero-eyebrow", { y: 20, opacity: 0, duration: 0.8 })
        .from(
          ".hero-line",
          { y: 60, opacity: 0, duration: 1.1, stagger: 0.08 },
          "-=0.6",
        )
        .from(".hero-sub", { y: 20, opacity: 0, duration: 0.8 }, "-=0.6")
        .from(
          ".hero-cta > *",
          { y: 20, opacity: 0, duration: 0.6, stagger: 0.08 },
          "-=0.4",
        )
        .from(
          ".hero-marquee",
          { y: 30, opacity: 0, duration: 0.8 },
          "-=0.4",
        )
        .from(".hero-art", { scale: 0.9, opacity: 0, duration: 1.2 }, "<");

      // floating blobs
      gsap.to(".blob-1", {
        x: 30,
        y: -20,
        duration: 6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
      gsap.to(".blob-2", {
        x: -25,
        y: 25,
        duration: 7,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
      gsap.to(".blob-3", {
        x: 15,
        y: 30,
        duration: 5,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    }, ref);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative pt-32 pb-20 overflow-hidden">
      {/* blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="blob-1 absolute top-20 -left-20 w-96 h-96 bg-accent-lime/40 rounded-full blur-3xl" />
        <div className="blob-2 absolute top-40 -right-10 w-80 h-80 bg-accent-rust/20 rounded-full blur-3xl" />
        <div className="blob-3 absolute bottom-0 left-1/3 w-72 h-72 bg-accent-cobalt/15 rounded-full blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
          {/* Left: copy */}
          <div>
            <div className="hero-eyebrow inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ink-900 text-ink-50 text-xs font-mono tracking-wider mb-8">
              <Sparkles className="w-3.5 h-3.5 text-accent-lime" />
              <span>RUNS ENTIRELY IN YOUR BROWSER</span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-tight text-balance">
              <span className="hero-line block">Strip a video's</span>
              <span className="hero-line block italic text-accent-rust">background</span>
              <span className="hero-line block">
                in <span className="bg-ink-900 text-accent-lime px-3 rounded-2xl">one click.</span>
              </span>
            </h1>

            <p className="hero-sub mt-8 text-lg text-ink-600 max-w-xl leading-relaxed">
              Drop a video. Pick the color you want gone. Get a transparent WEBM
              back, ready to drop into any compositor. FFmpeg runs locally via
              WebAssembly — nothing leaves your machine.
            </p>

            <div className="hero-cta mt-10 flex flex-wrap items-center gap-4">
              <a href="#studio" className="btn-accent">
                Try the studio <ArrowRight className="w-4 h-4" />
              </a>
              <a href="#workflow" className="btn-secondary">
                See how it works
              </a>
            </div>

            <div className="hero-marquee mt-12 grid grid-cols-3 gap-6 max-w-md">
              <Stat label="Privacy" value="100%" hint="No uploads" />
              <Stat label="Formats" value="MP4·MOV·WEBM" hint="In" />
              <Stat label="Output" value="WEBM α" hint="Transparent" />
            </div>
          </div>

          {/* Right: art */}
          <div className="hero-art relative">
            <HeroArt />
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div>
      <div className="text-xs font-mono uppercase tracking-wider text-ink-400">{label}</div>
      <div className="font-display text-2xl text-ink-900 mt-1">{value}</div>
      <div className="text-xs text-ink-500">{hint}</div>
    </div>
  );
}

function HeroArt() {
  return (
    <div className="relative aspect-square max-w-xl mx-auto">
      {/* Layered frames showing the keying process */}
      <div className="absolute inset-0 rotate-6 rounded-3xl bg-gradient-to-br from-accent-lime/80 to-accent-lime overflow-hidden shadow-2xl">
        <div className="absolute inset-0 grain-bg opacity-30" />
        <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 text-ink-900 font-mono text-xs">
          <div className="w-2 h-2 rounded-full bg-ink-900" />
          INPUT.MP4
        </div>
      </div>

      <div className="absolute inset-0 translate-x-8 translate-y-8 rotate-[-3deg] rounded-3xl bg-white border border-ink-200 overflow-hidden shadow-2xl checkerboard">
        {/* Subject silhouette */}
        <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full">
          <defs>
            <linearGradient id="subj" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#39362a" />
              <stop offset="100%" stopColor="#0c0b08" />
            </linearGradient>
          </defs>
          {/* head */}
          <circle cx="200" cy="140" r="55" fill="url(#subj)" />
          {/* body */}
          <path
            d="M 110 360 Q 110 230 200 220 Q 290 230 290 360 Z"
            fill="url(#subj)"
          />
          {/* highlight */}
          <circle cx="220" cy="125" r="10" fill="#d4ff3a" opacity="0.7" />
        </svg>

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-accent-rust" />
            <span className="w-2.5 h-2.5 rounded-full bg-accent-lime" />
            <span className="w-2.5 h-2.5 rounded-full bg-ink-300" />
          </div>
          <div className="font-mono text-[10px] text-ink-500">OUTPUT.WEBM · α</div>
        </div>
      </div>

      {/* Floating control card */}
      <div className="absolute -bottom-4 -left-4 bg-white border border-ink-200 rounded-2xl p-4 shadow-xl w-56 animate-float-slow">
        <div className="text-[10px] font-mono uppercase tracking-wider text-ink-400 mb-2">
          Key color
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent-lime border-2 border-ink-100" />
          <div>
            <div className="font-mono text-sm">#D4FF3A</div>
            <div className="text-[10px] text-ink-500">similarity 0.18</div>
          </div>
        </div>
      </div>
    </div>
  );
}
