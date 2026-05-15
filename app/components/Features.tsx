"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Upload,
  Palette,
  Wand2,
  Download,
  Lock,
  Cpu,
  Sliders,
} from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function Features() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".feat-card", {
        y: 60,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: {
          trigger: ".feat-grid",
          start: "top 75%",
        },
      });
      gsap.from(".feat-eyebrow, .feat-title", {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".feat-header", start: "top 80%" },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section id="features" ref={ref} className="relative py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="feat-header max-w-2xl mb-16">
          <div className="feat-eyebrow text-xs font-mono uppercase tracking-widest text-ink-500 mb-4">
            [02] — Capabilities
          </div>
          <h2 className="feat-title font-display text-4xl md:text-5xl tracking-tight text-balance">
            A small set of tools.{" "}
            <span className="italic text-accent-rust">Done well.</span>
          </h2>
        </div>

        <div className="feat-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Big card */}
          <div className="feat-card lg:col-span-2 lg:row-span-2 bg-ink-900 text-ink-50 rounded-3xl p-8 relative overflow-hidden min-h-[400px] flex flex-col justify-between">
            <div className="absolute -top-20 -right-20 w-72 h-72 bg-accent-lime/20 rounded-full blur-3xl" />
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-accent-lime text-ink-900 grid place-items-center mb-6">
                <Lock className="w-5 h-5" />
              </div>
              <div className="text-xs font-mono uppercase tracking-widest text-ink-300 mb-3">
                01 — Privacy
              </div>
              <h3 className="font-display text-3xl leading-tight mb-4">
                Your footage never leaves the browser tab.
              </h3>
              <p className="text-ink-300 max-w-sm leading-relaxed">
                FFmpeg compiled to WebAssembly runs in a web worker on your own
                machine. There's no upload, no queue, no third party touching
                the file.
              </p>
            </div>
            <div className="relative mt-8 font-mono text-xs text-ink-400 space-y-1">
              <div>$ ffmpeg.wasm v0.12 · loaded</div>
              <div>$ status: local · 0 bytes egressed</div>
            </div>
          </div>

          <Card
            icon={<Upload className="w-5 h-5" />}
            n="02"
            title="Drag, drop, done"
            text="MP4, MOV, or WEBM. Format is validated client-side before a single frame is read."
            tint="lime"
          />

          <Card
            icon={<Palette className="w-5 h-5" />}
            n="03"
            title="Sample any pixel"
            text="Click the video preview to grab the exact color you want gone, or punch in a hex."
            tint="rust"
          />

          <Card
            icon={<Sliders className="w-5 h-5" />}
            n="04"
            title="Tunable edges"
            text="Similarity and blend sliders give fine control over what counts as background and how soft the cut is."
          />

          <Card
            icon={<Cpu className="w-5 h-5" />}
            n="05"
            title="Multi-threaded"
            text="The MT build of ffmpeg-core uses SharedArrayBuffer for real worker parallelism."
            tint="lime"
          />

          {/* Wide card */}
          <div className="feat-card md:col-span-2 lg:col-span-2 bg-accent-lime rounded-3xl p-8 relative overflow-hidden">
            <div className="grid sm:grid-cols-[1fr_auto] items-center gap-6">
              <div>
                <div className="text-xs font-mono uppercase tracking-widest text-ink-700 mb-3">
                  06 — Export
                </div>
                <h3 className="font-display text-2xl leading-tight mb-2">
                  Transparent WEBM, VP9, yuva420p.
                </h3>
                <p className="text-ink-700 text-sm max-w-sm">
                  Drop the result straight into Premiere, After Effects,
                  Resolve, or a browser canvas. Alpha is preserved.
                </p>
              </div>
              <div className="font-mono text-xs bg-ink-900 text-accent-lime rounded-xl p-4 whitespace-pre leading-relaxed">
                {`-c:v libvpx-vp9
-pix_fmt yuva420p
-crf 18 -b:v 4M`}
              </div>
            </div>
          </div>

          <Card
            icon={<Wand2 className="w-5 h-5" />}
            n="07"
            title="Live preview"
            text="A canvas-based preview shows the keyed result on a transparency checkerboard before you commit."
          />

          <Card
            icon={<Download className="w-5 h-5" />}
            n="08"
            title="Quality presets"
            text="Standard, High, Ultra. Pick the tradeoff that suits your shot."
            tint="rust"
          />
        </div>
      </div>
    </section>
  );
}

function Card({
  icon,
  n,
  title,
  text,
  tint,
}: {
  icon: React.ReactNode;
  n: string;
  title: string;
  text: string;
  tint?: "lime" | "rust";
}) {
  return (
    <div className="feat-card bg-white border border-ink-200/70 rounded-3xl p-6 hover:border-ink-300 transition-all hover:-translate-y-1 hover:shadow-lg">
      <div
        className={
          "w-10 h-10 rounded-lg grid place-items-center mb-4 " +
          (tint === "lime"
            ? "bg-accent-lime text-ink-900"
            : tint === "rust"
              ? "bg-accent-rust text-white"
              : "bg-ink-900 text-ink-50")
        }
      >
        {icon}
      </div>
      <div className="text-xs font-mono uppercase tracking-widest text-ink-400 mb-2">
        {n}
      </div>
      <h3 className="font-display text-xl mb-2 leading-tight">{title}</h3>
      <p className="text-sm text-ink-600 leading-relaxed">{text}</p>
    </div>
  );
}
