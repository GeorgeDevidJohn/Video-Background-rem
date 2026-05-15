import { Github, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-ink-900 text-ink-300 relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent-lime/10 rounded-full blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-6 py-20">
        <div className="grid md:grid-cols-[2fr_1fr_1fr_1fr] gap-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <rect width="32" height="32" rx="8" fill="#f8f7f4" />
                <circle cx="12" cy="16" r="6" fill="#d4ff3a" />
                <circle
                  cx="20"
                  cy="16"
                  r="6"
                  fill="#d4541e"
                  style={{ mixBlendMode: "multiply" }}
                />
              </svg>
              <span className="font-display text-xl text-ink-50">
                ChromaCut<span className="text-accent-rust">.</span>
              </span>
            </div>
            <p className="text-sm text-ink-400 max-w-sm leading-relaxed">
              Browser-based chroma keying. FFmpeg compiled to WebAssembly. No
              servers, no uploads, no fuss.
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href="#"
                className="w-9 h-9 rounded-full border border-ink-700 grid place-items-center hover:bg-ink-800 transition"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-full border border-ink-700 grid place-items-center hover:bg-ink-800 transition"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          <FCol
            title="Product"
            items={[
              ["Features", "#features"],
              ["Workflow", "#workflow"],
              ["Studio", "#studio"],
            ]}
          />
          <FCol
            title="Resources"
            items={[
              ["FAQ", "#faq"],
              ["FFmpeg docs", "https://ffmpeg.org/documentation.html"],
              ["WebM specs", "https://www.webmproject.org/"],
            ]}
          />
          <FCol
            title="Legal"
            items={[
              ["Privacy", "#"],
              ["Terms", "#"],
              ["Open source", "#"],
            ]}
          />
        </div>

        <div className="mt-16 pt-6 border-t border-ink-800 flex flex-col md:flex-row gap-3 justify-between text-xs text-ink-500 font-mono">
          <div>© 2026 ChromaCut. Built with WebAssembly and patience.</div>
          <div>v0.1 · self-hosted on Vercel</div>
        </div>
      </div>
    </footer>
  );
}

function FCol({
  title,
  items,
}: {
  title: string;
  items: [string, string][];
}) {
  return (
    <div>
      <div className="text-xs font-mono uppercase tracking-widest text-ink-500 mb-4">
        {title}
      </div>
      <ul className="space-y-2.5 text-sm">
        {items.map(([label, href]) => (
          <li key={label}>
            <a href={href} className="text-ink-300 hover:text-ink-50 transition">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
