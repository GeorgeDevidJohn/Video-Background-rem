"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    n: "01",
    title: "Drop the source",
    body: "Drag a clip with a solid background into the studio. We validate the format on the spot.",
    art: <DropArt />,
  },
  {
    n: "02",
    title: "Point at the color",
    body: "Click the video preview and we sample the average color from that region. Or paste a hex if you already know it.",
    art: <PickArt />,
  },
  {
    n: "03",
    title: "Dial in the cut",
    body: "Adjust similarity and blend live. The preview re-renders so you see what each frame will look like.",
    art: <TuneArt />,
  },
  {
    n: "04",
    title: "Export with alpha",
    body: "Hit render. FFmpeg encodes a VP9 WEBM with yuva420p so the transparency survives every compositor.",
    art: <ExportArt />,
  },
];

export function Workflow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".wf-step").forEach((step) => {
        gsap.from(step, {
          y: 60,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: step, start: "top 80%" },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section id="workflow" ref={ref} className="relative py-24 bg-ink-100/50">
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-2xl mb-20">
          <div className="text-xs font-mono uppercase tracking-widest text-ink-500 mb-4">
            [03] — Workflow
          </div>
          <h2 className="font-display text-4xl md:text-5xl tracking-tight text-balance">
            Four steps.{" "}
            <span className="italic text-accent-rust">No surprises.</span>
          </h2>
        </div>

        <div className="space-y-24">
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              className={
                "wf-step grid lg:grid-cols-2 gap-12 items-center " +
                (i % 2 === 1 ? "lg:[direction:rtl]" : "")
              }
            >
              <div className="lg:[direction:ltr]">
                <div className="text-xs font-mono uppercase tracking-widest text-ink-400 mb-3">
                  Step {s.n}
                </div>
                <h3 className="font-display text-3xl md:text-4xl mb-4 leading-tight">
                  {s.title}
                </h3>
                <p className="text-ink-600 text-lg leading-relaxed max-w-md">
                  {s.body}
                </p>
              </div>
              <div className="lg:[direction:ltr] aspect-[4/3] rounded-3xl bg-white border border-ink-200 overflow-hidden relative shadow-sm">
                {s.art}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DropArt() {
  return (
    <div className="absolute inset-0 grid place-items-center p-8">
      <div className="border-2 border-dashed border-ink-300 rounded-2xl w-full h-full grid place-items-center bg-ink-50/50">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-ink-900 grid place-items-center text-accent-lime">
            <svg
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M12 4v16m8-8H4" strokeLinecap="round" />
            </svg>
          </div>
          <div className="font-mono text-xs text-ink-500">DROP_VIDEO.MP4</div>
        </div>
      </div>
    </div>
  );
}

function PickArt() {
  return (
    <div className="absolute inset-0 bg-accent-lime grid-bg">
      <svg
        viewBox="0 0 400 300"
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <ellipse cx="200" cy="200" rx="100" ry="80" fill="#39362a" />
        <circle cx="200" cy="120" r="40" fill="#39362a" />
      </svg>
      {/* eyedropper indicator */}
      <div className="absolute top-1/4 right-1/4 w-12 h-12 rounded-full border-4 border-white shadow-xl bg-accent-lime/80 backdrop-blur-sm" />
      <div className="absolute top-1/4 right-1/4 translate-x-14 translate-y-2 bg-ink-900 text-accent-lime font-mono text-xs px-2 py-1 rounded">
        #D4FF3A
      </div>
    </div>
  );
}

function TuneArt() {
  return (
    <div className="absolute inset-0 p-8 flex flex-col gap-4 justify-center bg-white">
      {[
        { l: "SIMILARITY", v: 35 },
        { l: "BLEND", v: 60 },
        { l: "SPILL", v: 20 },
      ].map((s) => (
        <div key={s.l}>
          <div className="flex justify-between mb-1.5 text-[10px] font-mono uppercase tracking-widest text-ink-500">
            <span>{s.l}</span>
            <span>0.{s.v.toString().padStart(2, "0")}</span>
          </div>
          <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-ink-900 rounded-full"
              style={{ width: s.v + "%" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function ExportArt() {
  return (
    <div className="absolute inset-0 checkerboard grid place-items-center p-10">
      <div className="bg-ink-900 text-accent-lime rounded-2xl p-5 font-mono text-xs leading-relaxed shadow-2xl">
        <div className="opacity-60 mb-2">$ encoding ...</div>
        <div>
          <span className="text-ink-400">[</span>
          <span className="bg-accent-lime text-ink-900 px-0.5">
            ████████████
          </span>
          <span className="text-ink-400">────] 67%</span>
        </div>
        <div className="mt-2 opacity-60">vp9 · yuva420p · alpha:on</div>
      </div>
    </div>
  );
}
