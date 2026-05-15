# ChromaCut AI

A browser-based chroma key video editor. Drop a video with a solid-color background, pick the color, get a transparent WEBM back. FFmpeg runs entirely client-side via WebAssembly — no servers, no uploads.

## Stack

- **Next.js 15** (App Router, React 19 RC)
- **TypeScript** strict
- **Tailwind CSS** for styling
- **GSAP + ScrollTrigger** for scroll-driven animation
- **@ffmpeg/ffmpeg 0.12** (WASM build, multi-threaded)
- **lucide-react** for icons

## Why client-side?

FFmpeg on Vercel's serverless functions runs into the 250MB bundle ceiling and a tight execution timeout. By running FFmpeg in the browser via WebAssembly, the entire app deploys cleanly as static + edge-rendered Next.js, and user videos never leave the device.

The tradeoff: first load downloads ~30MB of FFmpeg core (cached after), and processing speed depends on the user's machine.

## Required headers

ffmpeg.wasm multi-threaded core needs `SharedArrayBuffer`, which in turn requires these response headers on every page:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

These are configured in `next.config.mjs` and applied automatically.

## Local development

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

> **Note:** If `npm install` is slow on first run, it's pulling React 19 RC and the FFmpeg wasm package. Subsequent installs are cached.

## Build

```bash
npm run build
npm start
```

## Deploy to Vercel

### Option A — GitHub-first (recommended)

1. Create a new repository on GitHub (private or public, your call).
2. From this project directory:

   ```bash
   git init
   git add .
   git commit -m "Initial commit: ChromaCut AI"
   git branch -M main
   git remote add origin git@github.com:YOUR_USERNAME/chromacut-ai.git
   git push -u origin main
   ```

3. Go to <https://vercel.com/new>, import the repo, accept the defaults. Vercel detects Next.js automatically.
4. No environment variables needed.

### Option B — Direct deploy via Vercel CLI

```bash
npm i -g vercel
vercel
```

Follow the prompts. First run links the project; subsequent `vercel --prod` calls deploy.

## Project structure

```
chromacut-ai/
├── app/
│   ├── components/         # Section components
│   │   ├── Nav.tsx
│   │   ├── Hero.tsx
│   │   ├── Features.tsx
│   │   ├── Workflow.tsx
│   │   ├── Studio.tsx      # The actual tool
│   │   ├── Testimonials.tsx
│   │   ├── FAQ.tsx
│   │   └── Footer.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── ffmpeg-client.ts    # ffmpeg.wasm wrapper
│   └── utils.ts
├── next.config.mjs         # COOP/COEP headers
├── tailwind.config.ts
└── package.json
```

## Limits

- Input: MP4, MOV, or WEBM
- Output: WEBM (VP9, yuva420p, with alpha)

There is no enforced max file size or duration in the Studio UI; very large or long clips are limited only by browser memory and how long you are willing to wait for client-side encoding.

## How the chroma key works

The Studio uses FFmpeg's `colorkey` filter:

```
colorkey=0x<HEX>:<similarity>:<blend>,format=yuva420p
```

`colorkey` works in YUV space and produces hard or soft alpha cuts depending on the blend value. The output is encoded with `libvpx-vp9` and `yuva420p` pixel format, which preserves the alpha channel through WEBM playback.

For higher-quality keys against true green-screen footage you'd want `chromakey` + spill suppression. The colorkey choice keeps the UI simple while handling the common case (solid backgrounds, decent lighting) well.

## License

Personal/portfolio project. FFmpeg is LGPL/GPL — see <https://ffmpeg.org/legal.html>.
