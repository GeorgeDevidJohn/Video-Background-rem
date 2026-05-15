"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const QUOTES = [
  {
    text: "I stopped paying for a desktop keyer for clips this short. ChromaCut handles them in the browser and I can drop the WEBM straight into the timeline.",
    name: "M. Tanaka",
    role: "Motion designer",
  },
  {
    text: "The privacy story is what sold me. None of our footage ever leaves the device. That's a small miracle for a tool that's also actually good.",
    name: "L. Okonkwo",
    role: "Comms lead, NGO",
  },
  {
    text: "Built a transparent intro loop for our docs site in five minutes. The output drops onto a canvas with no fuss.",
    name: "S. Ramírez",
    role: "Front-end engineer",
  },
  {
    text: "Surprisingly fast given it's all wasm. I keyed a 45-second talking head while I made coffee.",
    name: "J. Park",
    role: "Indie filmmaker",
  },
];

export function Testimonials() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".q-card", {
        y: 60,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".q-grid", start: "top 80%" },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-2xl mb-16">
          <div className="text-xs font-mono uppercase tracking-widest text-ink-500 mb-4">
            [05] — Sentiment
          </div>
          <h2 className="font-display text-4xl md:text-5xl tracking-tight text-balance">
            What people say{" "}
            <span className="italic text-accent-rust">about it.</span>
          </h2>
        </div>

        <div className="q-grid grid md:grid-cols-2 gap-4">
          {QUOTES.map((q, i) => (
            <div
              key={i}
              className="q-card relative bg-white border border-ink-200/70 rounded-3xl p-8 hover:border-ink-300 transition"
            >
              <div className="text-6xl font-display text-accent-lime leading-none mb-2">
                &ldquo;
              </div>
              <p className="text-ink-700 leading-relaxed mb-6 text-balance">
                {q.text}
              </p>
              <div className="flex items-center gap-3 pt-4 border-t border-ink-100">
                <div className="w-9 h-9 rounded-full bg-ink-900 text-ink-50 grid place-items-center font-display text-sm">
                  {q.name.split(" ").map((p) => p[0]).join("")}
                </div>
                <div>
                  <div className="text-sm font-medium">{q.name}</div>
                  <div className="text-xs text-ink-500">{q.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
