"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Upload,
  Play,
  Pause,
  Pipette,
  Download,
  RefreshCw,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import {
  processChromaKey,
  sampleColorFromVideo,
  type ChromaKeyOptions,
} from "@/lib/ffmpeg-client";
import { cn, formatBytes, formatDuration } from "@/lib/utils";

type Stage = "idle" | "ready" | "processing" | "done" | "error";

const ACCEPTED_TYPES = ["video/mp4", "video/quicktime", "video/webm"];

export function Studio() {
  const [stage, setStage] = useState<Stage>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const [keyColor, setKeyColor] = useState("#00ff00");
  const [similarity, setSimilarity] = useState(0.25);
  const [blend, setBlend] = useState(0.15);
  const [quality, setQuality] = useState<"standard" | "high" | "ultra">("high");
  const [preserveAudio, setPreserveAudio] = useState(true);
  const [progress, setProgress] = useState(0);
  const [logMessage, setLogMessage] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const outputVideoRef = useRef<HTMLVideoElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cleanup blob URLs
  useEffect(() => {
    return () => {
      if (fileUrl) URL.revokeObjectURL(fileUrl);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validateAndLoad = useCallback((f: File) => {
    setError(null);

    if (!ACCEPTED_TYPES.includes(f.type) && !/\.(mp4|mov|webm)$/i.test(f.name)) {
      setError("Unsupported format. Use MP4, MOV, or WEBM.");
      return;
    }

    const url = URL.createObjectURL(f);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.src = url;
    probe.onloadedmetadata = () => {
      if (fileUrl) URL.revokeObjectURL(fileUrl);
      if (outputUrl) {
        URL.revokeObjectURL(outputUrl);
        setOutputUrl(null);
        setOutputBlob(null);
      }
      setFile(f);
      setFileUrl(url);
      setDuration(probe.duration);
      setStage("ready");
    };
    probe.onerror = () => {
      setError("Couldn't read that file. It might be corrupted.");
      URL.revokeObjectURL(url);
    };
  }, [fileUrl, outputUrl]);

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) validateAndLoad(f);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) validateAndLoad(f);
  };

  // Click-to-sample on video preview
  const onVideoClick = (e: React.MouseEvent<HTMLVideoElement>) => {
    if (!isPicking || !videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const color = sampleColorFromVideo(videoRef.current, x, y);
    if (color) {
      setKeyColor(color);
      setIsPicking(false);
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const runProcess = async () => {
    if (!file) return;
    setStage("processing");
    setProgress(0);
    setError(null);

    try {
      const opts: ChromaKeyOptions = {
        color: keyColor,
        similarity,
        blend,
        quality,
        preserveAudio,
      };
      const blob = await processChromaKey(
        file,
        opts,
        (p) => setProgress(p),
        (msg) => setLogMessage(msg.slice(0, 80)),
      );
      const url = URL.createObjectURL(blob);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputBlob(blob);
      setOutputUrl(url);
      setStage("done");
    } catch (e) {
      console.error(e);
      setError(
        e instanceof Error ? e.message : "Processing failed. Try a smaller clip.",
      );
      setStage("error");
    }
  };

  const reset = () => {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setFile(null);
    setFileUrl(null);
    setOutputUrl(null);
    setOutputBlob(null);
    setStage("idle");
    setError(null);
    setProgress(0);
    setLogMessage("");
  };

  const download = () => {
    if (!outputBlob) return;
    const url = URL.createObjectURL(outputBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (file?.name.replace(/\.[^.]+$/, "") || "chromacut") + "-keyed.webm";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section id="studio" className="relative py-24 bg-ink-50">
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-2xl mb-12">
          <div className="text-xs font-mono uppercase tracking-widest text-ink-500 mb-4">
            [04] — The studio
          </div>
          <h2 className="font-display text-4xl md:text-5xl tracking-tight text-balance">
            Try it now.{" "}
            <span className="italic text-accent-rust">Right here.</span>
          </h2>
          <p className="mt-4 text-ink-600">
            First run downloads ~30MB of FFmpeg core. After that it's cached
            and instant.
          </p>
        </div>

        <div className="bg-white border border-ink-200 rounded-3xl overflow-hidden shadow-sm">
          {stage === "idle" && (
            <DropZone
              onDrop={onDrop}
              onPickFile={onPickFile}
              inputRef={inputRef}
            />
          )}

          {stage !== "idle" && (
            <div className="grid lg:grid-cols-[1.4fr_1fr]">
              {/* Preview pane */}
              <div className="bg-ink-900 p-6 lg:p-8 relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-ink-400 text-xs font-mono">
                    <div className="w-2 h-2 rounded-full bg-accent-lime animate-pulse" />
                    {stage === "done" ? "OUTPUT · TRANSPARENT" : "SOURCE"}
                  </div>
                  <button
                    onClick={reset}
                    className="text-ink-400 hover:text-ink-50 text-xs font-mono flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3 h-3" /> RESET
                  </button>
                </div>

                <div
                  className={cn(
                    "relative rounded-2xl overflow-hidden aspect-video",
                    stage === "done" ? "checkerboard" : "bg-ink-800",
                  )}
                >
                  {fileUrl && stage !== "done" && (
                    // eslint-disable-next-line jsx-a11y/media-has-caption
                    <video
                      ref={videoRef}
                      src={fileUrl}
                      className={cn(
                        "w-full h-full object-contain",
                        isPicking && "cursor-crosshair",
                      )}
                      onClick={onVideoClick}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onEnded={() => setIsPlaying(false)}
                      loop
                      playsInline
                    />
                  )}
                  {outputUrl && stage === "done" && (
                    // eslint-disable-next-line jsx-a11y/media-has-caption
                    <video
                      ref={outputVideoRef}
                      src={outputUrl}
                      className="w-full h-full object-contain"
                      controls
                      autoPlay
                      loop
                      playsInline
                    />
                  )}

                  {stage === "processing" && (
                    <div className="absolute inset-0 bg-ink-900/80 backdrop-blur-sm grid place-items-center">
                      <div className="text-center text-ink-50">
                        <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin text-accent-lime" />
                        <div className="font-display text-2xl mb-2">
                          Encoding...
                        </div>
                        <div className="text-ink-300 text-sm font-mono mb-4">
                          {Math.round(progress * 100)}%
                        </div>
                        <div className="w-64 h-1.5 bg-ink-700 rounded-full overflow-hidden mx-auto">
                          <div
                            className="h-full bg-accent-lime transition-all"
                            style={{ width: `${progress * 100}%` }}
                          />
                        </div>
                        {logMessage && (
                          <div className="mt-4 text-[10px] font-mono text-ink-500 truncate max-w-xs">
                            {logMessage}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Player controls when not done */}
                {stage === "ready" && (
                  <div className="mt-4 flex items-center justify-between text-ink-300">
                    <button
                      onClick={togglePlay}
                      className="flex items-center gap-2 text-sm hover:text-ink-50"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      {isPlaying ? "Pause" : "Play"}
                    </button>
                    <div className="text-xs font-mono text-ink-500">
                      {file?.name} · {formatBytes(file?.size || 0)} ·{" "}
                      {formatDuration(duration)}
                    </div>
                  </div>
                )}

                {stage === "done" && (
                  <div className="mt-4 text-xs font-mono text-ink-400">
                    Output: {outputBlob ? formatBytes(outputBlob.size) : "—"} · WEBM · VP9 · α
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="p-6 lg:p-8 border-t lg:border-t-0 lg:border-l border-ink-200 flex flex-col">
                <div className="flex-1 space-y-6">
                  <div>
                    <Label>Key color</Label>
                    <div className="mt-2 flex items-center gap-3">
                      <button
                        onClick={() => setIsPicking((p) => !p)}
                        disabled={stage !== "ready"}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition disabled:opacity-50",
                          isPicking
                            ? "bg-ink-900 text-ink-50 border-ink-900"
                            : "bg-white border-ink-200 hover:border-ink-300",
                        )}
                      >
                        <Pipette className="w-4 h-4" />
                        {isPicking ? "Click on video" : "Sample"}
                      </button>
                      <div className="relative">
                        <input
                          type="color"
                          value={keyColor}
                          onChange={(e) => setKeyColor(e.target.value)}
                          className="w-10 h-10 rounded-lg cursor-pointer border-2 border-ink-200"
                          aria-label="Pick key color"
                        />
                      </div>
                      <input
                        type="text"
                        value={keyColor.toUpperCase()}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (/^#[0-9a-f]{6}$/i.test(v)) setKeyColor(v.toLowerCase());
                          else if (/^#?[0-9a-f]{0,6}$/i.test(v))
                            setKeyColor(v.startsWith("#") ? v : "#" + v);
                        }}
                        className="font-mono text-sm px-3 py-2 border border-ink-200 rounded-lg w-28 focus:outline-none focus:border-ink-900"
                      />
                    </div>
                    <PresetColors current={keyColor} onPick={setKeyColor} />
                  </div>

                  <Slider
                    label="Similarity"
                    hint="How close to the key color counts"
                    value={similarity}
                    min={0.01}
                    max={1}
                    step={0.01}
                    onChange={setSimilarity}
                  />
                  <Slider
                    label="Edge blend"
                    hint="Softness of the cut"
                    value={blend}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={setBlend}
                  />

                  <div>
                    <Label>Quality</Label>
                    <div className="mt-2 grid grid-cols-3 gap-1.5 p-1 bg-ink-100 rounded-lg">
                      {(["standard", "high", "ultra"] as const).map((q) => (
                        <button
                          key={q}
                          onClick={() => setQuality(q)}
                          className={cn(
                            "py-1.5 text-xs font-medium rounded-md transition capitalize",
                            quality === q
                              ? "bg-white text-ink-900 shadow-sm"
                              : "text-ink-500 hover:text-ink-900",
                          )}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preserveAudio}
                      onChange={(e) => setPreserveAudio(e.target.checked)}
                      className="w-4 h-4 accent-ink-900"
                    />
                    <span className="text-sm text-ink-600">Preserve audio</span>
                  </label>
                </div>

                <div className="mt-6 space-y-2">
                  {stage === "done" ? (
                    <>
                      <button
                        onClick={download}
                        className="btn-accent w-full text-sm"
                      >
                        <Download className="w-4 h-4" /> Download WEBM
                      </button>
                      <button
                        onClick={() => setStage("ready")}
                        className="btn-secondary w-full text-sm"
                      >
                        Re-key with new settings
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={runProcess}
                      disabled={stage !== "ready"}
                      className="btn-primary w-full text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {stage === "processing" ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Processing
                        </>
                      ) : (
                        <>Remove background</>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="px-6 py-3 bg-accent-rust/10 border-t border-accent-rust/20 flex items-center gap-2 text-sm text-accent-rust">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
              <button onClick={() => setError(null)} className="ml-auto">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 text-xs text-ink-500 font-mono">
          MP4 · MOV · WEBM · client-side only
        </div>
      </div>
    </section>
  );
}

function DropZone({
  onDrop,
  onPickFile,
  inputRef,
}: {
  onDrop: (e: React.DragEvent) => void;
  onPickFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [dragging, setDragging] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        setDragging(false);
        onDrop(e);
      }}
      className={cn(
        "p-12 md:p-20 text-center transition-all",
        dragging && "bg-accent-lime/10",
      )}
    >
      <div
        className={cn(
          "border-2 border-dashed rounded-2xl p-12 transition-all",
          dragging ? "border-accent-lime" : "border-ink-200",
        )}
      >
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-ink-900 grid place-items-center text-accent-lime">
          <Upload className="w-7 h-7" />
        </div>
        <h3 className="font-display text-2xl md:text-3xl mb-2">
          Drop a video here
        </h3>
        <p className="text-ink-500 mb-6 text-sm">
          MP4, MOV, or WEBM
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          onChange={onPickFile}
          className="hidden"
        />
        <button
          onClick={() => inputRef.current?.click()}
          className="btn-primary text-sm"
        >
          <Upload className="w-4 h-4" /> Choose a file
        </button>
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-xs font-mono uppercase tracking-widest text-ink-500">
      {children}
    </div>
  );
}

function Slider({
  label,
  hint,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-baseline">
        <Label>{label}</Label>
        <span className="font-mono text-xs text-ink-500">{value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="mt-2"
      />
      {hint && <div className="text-[11px] text-ink-400 mt-1">{hint}</div>}
    </div>
  );
}

function PresetColors({
  current,
  onPick,
}: {
  current: string;
  onPick: (c: string) => void;
}) {
  const presets = [
    { c: "#00ff00", n: "Green" },
    { c: "#0000ff", n: "Blue" },
    { c: "#ffffff", n: "White" },
    { c: "#000000", n: "Black" },
    { c: "#ff00ff", n: "Magenta" },
  ];
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {presets.map((p) => (
        <button
          key={p.c}
          onClick={() => onPick(p.c)}
          title={p.n}
          className={cn(
            "w-7 h-7 rounded-md border-2 transition",
            current.toLowerCase() === p.c
              ? "border-ink-900 scale-110"
              : "border-ink-200 hover:border-ink-300",
          )}
          style={{ backgroundColor: p.c }}
        />
      ))}
    </div>
  );
}
