"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const FAQ_ITEMS = [
  {
    q: "Where does the video actually go?",
    a: "Nowhere. It stays in your browser tab. We compile FFmpeg to WebAssembly and run it in a worker on your own CPU. There is no upload endpoint, no server-side processing, no temporary cloud storage. The only network traffic is the initial download of the FFmpeg core (about 30MB), which gets cached after the first run.",
  },
  {
    q: "What backgrounds work best?",
    a: "Anything reasonably solid and well-lit. Classic green or blue screens are easiest. Plain white or black walls work if the subject's edges have enough contrast. Highly textured or unevenly-lit backgrounds will struggle — that's a limit of color keying, not this tool specifically.",
  },
  {
    q: "Why does the first render feel slow?",
    a: "First load downloads the FFmpeg core and warms up the WASM runtime. Subsequent runs are noticeably faster. Performance after that mostly depends on your machine — a recent laptop will key a 30-second 1080p clip in under a minute.",
  },
  {
    q: "Can I use the WEBM in Premiere or After Effects?",
    a: "Yes. The output uses VP9 with the yuva420p pixel format, which preserves alpha and is supported by Premiere, After Effects (via the WEBM plugin), DaVinci Resolve, OBS, and any HTML5 video element on the web.",
  },
  {
    q: "What are the real limits?",
    a: "There is no hard file-size or duration cap in the app. Very large or long clips can still hit practical limits: available RAM, how long you are willing to wait, and how hard your CPU has to work because everything runs in the browser.",
  },
  {
    q: "Is the audio preserved?",
    a: "Yes by default. The audio track is re-encoded as Opus inside the WEBM container. You can disable this in the controls if you only want video.",
  },
];

export function FAQ() {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".faq-item", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
        ease: "expo.out",
        scrollTrigger: { trigger: ".faq-list", start: "top 80%" },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section id="faq" ref={ref} className="relative py-24 bg-ink-100/50">
      <div className="mx-auto max-w-4xl px-6">
        <div className="mb-16 text-center">
          <div className="text-xs font-mono uppercase tracking-widest text-ink-500 mb-4">
            [06] — Frequently asked
          </div>
          <h2 className="font-display text-4xl md:text-5xl tracking-tight text-balance">
            Questions, <span className="italic text-accent-rust">answered.</span>
          </h2>
        </div>

        <div className="faq-list space-y-3">
          {FAQ_ITEMS.map((item, i) => (
            <FAQItem
              key={i}
              q={item.q}
              a={item.a}
              isOpen={open === i}
              onToggle={() => setOpen(open === i ? null : i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQItem({
  q,
  a,
  isOpen,
  onToggle,
}: {
  q: string;
  a: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div className="faq-item bg-white border border-ink-200/70 rounded-2xl overflow-hidden hover:border-ink-300 transition">
      <button
        onClick={onToggle}
        className="w-full text-left px-6 py-5 flex items-center justify-between gap-4"
      >
        <span className="font-display text-lg pr-4">{q}</span>
        <Plus
          className={cn(
            "w-5 h-5 shrink-0 transition-transform duration-300",
            isOpen && "rotate-45",
          )}
        />
      </button>
      <div
        ref={contentRef}
        className={cn(
          "grid transition-all duration-300 ease-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="px-6 pb-5 text-ink-600 leading-relaxed">{a}</div>
        </div>
      </div>
    </div>
  );
}
