"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ComposeOptions = {
  quote: string;
  durationSec: number; // 10-15s
  fontFamily: string;
  theme: "violet" | "gold" | "emerald" | "rose";
};

const WIDTH = 1080;
const HEIGHT = 1920;

function themeGradient(theme: ComposeOptions["theme"], t: number): [string, string] {
  switch (theme) {
    case "violet":
      return [
        `hsl(${260 + Math.sin(t) * 10} 70% 16%)`,
        `hsl(${310 + Math.cos(t) * 10} 72% 22%)`
      ];
    case "gold":
      return [
        `hsl(${42 + Math.sin(t) * 6} 85% 16%)`,
        `hsl(${18 + Math.cos(t) * 6} 86% 24%)`
      ];
    case "emerald":
      return [
        `hsl(${150 + Math.sin(t) * 8} 60% 14%)`,
        `hsl(${180 + Math.cos(t) * 8} 62% 22%)`
      ];
    case "rose":
      return [
        `hsl(${340 + Math.sin(t) * 8} 70% 14%)`,
        `hsl(${300 + Math.cos(t) * 8} 72% 22%)`
      ];
  }
}

export function VideoComposer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [recording, setRecording] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const [quote, setQuote] = useState<string>(
    "You have the right to work, but never to the fruit of work."
  );
  const [source, setSource] = useState<string>("Bhagavad Gita 2.47");
  const [duration, setDuration] = useState<number>(12);
  const [theme, setTheme] = useState<ComposeOptions["theme"]>("violet");
  const [fontFamily, setFontFamily] = useState<string>("Inter, system-ui, sans-serif");

  const textBlocks = useMemo(() => {
    // Split into lines roughly for vertical rhythm
    const maxLen = 38;
    const words = quote.split(/\s+/);
    const lines: string[] = [];
    let current = "";
    for (const w of words) {
      if ((current + " " + w).trim().length > maxLen) {
        lines.push(current.trim());
        current = w;
      } else {
        current += (current ? " " : "") + w;
      }
    }
    if (current.trim()) lines.push(current.trim());
    return lines.slice(0, 8);
  }, [quote]);

  const drawFrame = useCallback(
    (ctx: CanvasRenderingContext2D, t: number) => {
      // Background animated gradient
      const [c1, c2] = themeGradient(theme, t * 0.5);
      const grd = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
      grd.addColorStop(0, c1);
      grd.addColorStop(1, c2);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Subtle radial glow
      const rad = ctx.createRadialGradient(
        WIDTH * 0.3 + Math.sin(t * 0.3) * 40,
        HEIGHT * 0.35 + Math.cos(t * 0.25) * 30,
        50,
        WIDTH * 0.5,
        HEIGHT * 0.5,
        Math.max(WIDTH, HEIGHT) * 0.8
      );
      rad.addColorStop(0, "rgba(255,255,255,0.06)");
      rad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Ornamental circle
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      const r = 520 + Math.sin(t * 0.7) * 10;
      ctx.beginPath();
      ctx.arc(WIDTH / 2, HEIGHT * 0.38, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Quote text
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 66px ${fontFamily}`;

      const lineHeight = 84;
      const totalHeight = lineHeight * textBlocks.length;
      let y = HEIGHT * 0.38 - totalHeight / 2;
      for (let i = 0; i < textBlocks.length; i++) {
        const line = textBlocks[i];
        // gentle per-line float
        const dy = Math.sin(t * 0.8 + i * 0.6) * 4;
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 24;
        ctx.fillText(line, WIDTH / 2, y + dy);
        y += lineHeight;
      }

      // Source footer
      ctx.font = `600 36px ${fontFamily}`;
      ctx.globalAlpha = 0.9;
      ctx.fillText(`? ${source}`, WIDTH / 2, HEIGHT * 0.72);

      // Subtle top/bottom vignette
      const vg = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      vg.addColorStop(0, "rgba(0,0,0,0.3)");
      vg.addColorStop(0.2, "transparent");
      vg.addColorStop(0.8, "transparent");
      vg.addColorStop(1, "rgba(0,0,0,0.3)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Footer watermark
      ctx.font = `600 28px ${fontFamily}`;
      ctx.globalAlpha = 0.8;
      ctx.textAlign = "left";
      ctx.fillText("@krishna.reels.ai", 36, HEIGHT - 48);
      ctx.restore();
    },
    [fontFamily, source, textBlocks, theme]
  );

  const startRecording = useCallback(async () => {
    setError(null);
    setBlob(null);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const stream = canvas.captureStream(60);

    // Optional gentle ambient tone using WebAudio (no external assets)
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.06; // quiet background

    const osc1 = audioCtx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 174; // Solfeggio-ish calming tone

    const osc2 = audioCtx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = 261.63; // C4

    const gain2 = audioCtx.createGain();
    gain2.gain.value = 0.03;

    osc1.connect(masterGain);
    osc2.connect(gain2).connect(masterGain);
    masterGain.connect(audioCtx.destination);

    // Connect audio to stream via MediaStreamDestination
    const dest = audioCtx.createMediaStreamDestination();
    masterGain.disconnect();
    masterGain.connect(dest);

    const audioTrack = dest.stream.getAudioTracks()[0];
    if (audioTrack) stream.addTrack(audioTrack);

    const recorder = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm"
    });

    const chunks: Blob[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      try {
        const webm = new Blob(chunks, { type: "video/webm" });
        setBlob(webm);
      } catch (e: any) {
        setError(e?.message || "Failed to assemble video");
      } finally {
        osc1.stop();
        osc2.stop();
        audioCtx.close();
        setRecording(false);
        setProgress(1);
      }
    };

    // Kick off drawing loop
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let start: number | null = null;
    let raf = 0;

    const frame = (ts: number) => {
      if (!start) start = ts;
      const elapsed = (ts - start) / 1000;
      const t = elapsed;
      setProgress(Math.min(1, elapsed / duration));
      drawFrame(ctx, t);
      if (elapsed < duration) {
        raf = requestAnimationFrame(frame);
      } else {
        recorder.stop();
        cancelAnimationFrame(raf);
      }
    };

    try {
      osc1.start();
      osc2.start();
      recorder.start(250);
      setRecording(true);
      requestAnimationFrame(frame);
    } catch (e: any) {
      setError(e?.message || "Failed to start recording");
      audioCtx.close();
      setRecording(false);
    }
  }, [drawFrame, duration]);

  const download = useCallback(() => {
    if (!blob) return;
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = `krishna-reel.webm`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [blob]);

  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    drawFrame(ctx, 0);
  }, [drawFrame]);

  return (
    <div className="grid">
      <div className="col-7">
        <div className="card">
          <div className="row">
            <div style={{ flex: 1, minWidth: 260 }}>
              <label className="label">Quote</label>
              <textarea
                className="textarea"
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Enter a short Krishna quote (2-4 lines)"
              />
            </div>
            <div style={{ width: 280 }}>
              <label className="label">Source (optional)</label>
              <input className="input" value={source} onChange={(e) => setSource(e.target.value)} />
              <div style={{ height: 12 }} />
              <label className="label">Duration (sec)</label>
              <input
                className="input"
                type="number"
                min={10}
                max={15}
                value={duration}
                onChange={(e) => setDuration(Math.max(10, Math.min(15, Number(e.target.value) || 12)))}
              />
              <div style={{ height: 12 }} />
              <label className="label">Theme</label>
              <select className="select" value={theme} onChange={(e) => setTheme(e.target.value as any)}>
                <option value="violet">Violet</option>
                <option value="gold">Gold</option>
                <option value="emerald">Emerald</option>
                <option value="rose">Rose</option>
              </select>
              <div style={{ height: 12 }} />
              <label className="label">Font</label>
              <select className="select" value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                <option value="Inter, system-ui, sans-serif">Inter</option>
                <option value="Georgia, serif">Georgia</option>
                <option value="'Times New Roman', Times, serif">Times New Roman</option>
                <option value="'Trebuchet MS', system-ui, sans-serif">Trebuchet MS</option>
              </select>
            </div>
          </div>

          <div className="row" style={{ alignItems: "center", marginTop: 12 }}>
            <button className="button" disabled={recording} onClick={startRecording}>
              {recording ? "Rendering?" : "Generate 1080?1920 Reel (WebM)"}
            </button>
            <button className="button secondary" disabled={!blob} onClick={download}>
              Download
            </button>
            <span className="small">Progress: {(progress * 100).toFixed(0)}%</span>
          </div>
          {error ? <div className="small" style={{ color: "#fca5a5" }}>{error}</div> : null}
        </div>

        <div className="footer">
          Tip: Use 12?14s for best pacing. Export is WebM for cross?browser capture. To post on Instagram, convert to MP4 (H.264/AAC) using desktop FFmpeg or any converter. Optional server posting is available if you configure env vars.
        </div>
      </div>

      <div className="col-5">
        <div className="preview card" style={{ padding: 0 }}>
          <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} style={{ width: "100%", height: "100%" }} />
        </div>
      </div>
    </div>
  );
}
