"use client";

import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

let ffmpegInstance: FFmpeg | null = null;
let loadPromise: Promise<FFmpeg> | null = null;

const CORE_VERSION = "0.12.6";
const BASE_URL = `https://unpkg.com/@ffmpeg/core-mt@${CORE_VERSION}/dist/esm`;

export async function getFFmpeg(
  onLog?: (msg: string) => void,
): Promise<FFmpeg> {
  if (ffmpegInstance) return ffmpegInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const ffmpeg = new FFmpeg();
    if (onLog) {
      ffmpeg.on("log", ({ message }) => onLog(message));
    }

    await ffmpeg.load({
      coreURL: await toBlobURL(`${BASE_URL}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(
        `${BASE_URL}/ffmpeg-core.wasm`,
        "application/wasm",
      ),
      workerURL: await toBlobURL(
        `${BASE_URL}/ffmpeg-core.worker.js`,
        "text/javascript",
      ),
    });

    ffmpegInstance = ffmpeg;
    return ffmpeg;
  })();

  return loadPromise;
}

export interface ChromaKeyOptions {
  color: string; // hex like "#00ff00"
  similarity: number; // 0.01 - 1.0
  blend: number; // 0.0 - 1.0 (edge softness)
  quality: "standard" | "high" | "ultra";
  preserveAudio: boolean;
}

export async function processChromaKey(
  file: File,
  options: ChromaKeyOptions,
  onProgress?: (progress: number) => void,
  onLog?: (msg: string) => void,
): Promise<Blob> {
  const ffmpeg = await getFFmpeg(onLog);

  const inputName = "input." + (file.name.split(".").pop() || "mp4");
  const outputName = "output.webm";

  const progressHandler = ({ progress }: { progress: number }) => {
    if (onProgress) onProgress(Math.min(Math.max(progress, 0), 1));
  };
  ffmpeg.on("progress", progressHandler);

  await ffmpeg.writeFile(inputName, await fetchFile(file));

  // quality presets (CRF: lower = higher quality)
  const crf =
    options.quality === "ultra"
      ? "18"
      : options.quality === "high"
        ? "28"
        : "36";
  const bitrate =
    options.quality === "ultra"
      ? "4M"
      : options.quality === "high"
        ? "2M"
        : "1M";

  const hex = options.color.replace("#", "").toLowerCase();
  const colorHex = `0x${hex}`;

  // colorkey filter: color:similarity:blend, then ensure rgba pixel format
  const filterChain = `colorkey=${colorHex}:${options.similarity.toFixed(3)}:${options.blend.toFixed(3)},format=yuva420p`;

  const args = [
    "-i",
    inputName,
    "-vf",
    filterChain,
    "-c:v",
    "libvpx-vp9",
    "-pix_fmt",
    "yuva420p",
    "-b:v",
    bitrate,
    "-crf",
    crf,
    "-auto-alt-ref",
    "0",
    "-row-mt",
    "1",
  ];

  if (options.preserveAudio) {
    args.push("-c:a", "libopus", "-b:a", "128k");
  } else {
    args.push("-an");
  }

  args.push(outputName);

  await ffmpeg.exec(args);

  const data = await ffmpeg.readFile(outputName);
  ffmpeg.off("progress", progressHandler);
  // cleanup
  try {
    await ffmpeg.deleteFile(inputName);
    await ffmpeg.deleteFile(outputName);
  } catch {}

  // data is Uint8Array; copy to a regular ArrayBuffer so Blob is happy
  // across runtimes (SharedArrayBuffer-backed views can't go straight in).
  const view = data as Uint8Array;
  const buffer = new ArrayBuffer(view.byteLength);
  new Uint8Array(buffer).set(view);
  return new Blob([buffer], { type: "video/webm" });
}

// Sample average color from a video frame at given normalized coords
export function sampleColorFromVideo(
  video: HTMLVideoElement,
  xRatio: number,
  yRatio: number,
  sampleSize = 5,
): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0);

  const x = Math.floor(xRatio * canvas.width);
  const y = Math.floor(yRatio * canvas.height);
  const half = Math.floor(sampleSize / 2);
  const sx = Math.max(0, x - half);
  const sy = Math.max(0, y - half);
  const sw = Math.min(sampleSize, canvas.width - sx);
  const sh = Math.min(sampleSize, canvas.height - sy);

  try {
    const data = ctx.getImageData(sx, sy, sw, sh).data;
    let r = 0,
      g = 0,
      b = 0;
    const n = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
    }
    r = Math.round(r / n);
    g = Math.round(g / n);
    b = Math.round(b / n);
    return (
      "#" +
      [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")
    );
  } catch (e) {
    return null;
  }
}
