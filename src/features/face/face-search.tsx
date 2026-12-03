"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, ScanLine, ShieldCheck, RotateCcw, Info } from "lucide-react";

/**
 * Face Search — a local, privacy-first experience.
 *
 * HONEST SCOPE: this is an in-browser demo of camera capture and on-device
 * image matching. It does NOT run a production face-recognition model and does
 * NOT verify identity. Matching uses a lightweight perceptual signature
 * (brightness/color histogram) computed entirely in the browser. No camera
 * frames, faces, or signatures leave the device.
 */

type RefGallery = { id: string; label: string; sig: number[] };

/** Build a small perceptual signature from image pixels. */
function signatureFromImage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): number[] {
  const buckets = 12;
  const sig: number[] = new Array(buckets).fill(0);
  const data = ctx.getImageData(0, 0, w, h).data;
  const step = Math.max(1, Math.floor(data.length / 4 / 2000));
  let count = 0;
  for (let i = 0; i < data.length; i += 4 * step) {
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2];
    const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    const hue = ((Math.max(r, g, b) - Math.min(r, g, b)) / 255) * 6;
    const bucket = Math.min(buckets - 1, Math.floor(lum * 7 + hue * 2.5));
    sig[bucket] += 1;
    count += 1;
  }
  if (count > 0) for (let i = 0; i < buckets; i++) sig[i] /= count;
  return sig;
}

function similarity(a: number[], b: number[]): number {
  let dot = 0,
    na = 0,
    nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

type Result = { label: string; score: number } | null;

export function FaceSearch() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryRef = useRef<RefGallery[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle",
  );
  const [errorText, setErrorText] = useState("");
  const [captured, setCaptured] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [gallerySize, setGallerySize] = useState(0);

  async function startCamera() {
    setStatus("loading");
    setErrorText("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setStatus("ready");
      // Seed a tiny local reference gallery from synthetic signatures so the
      // match demo is meaningful without any real faces or network calls.
      if (galleryRef.current.length === 0) {
        galleryRef.current = [
          { id: "ref-a", label: "Reference A", sig: syntheticSig(0.35) },
          { id: "ref-b", label: "Reference B", sig: syntheticSig(0.6) },
          { id: "ref-c", label: "Reference C", sig: syntheticSig(0.85) },
        ];
        setGallerySize(galleryRef.current.length);
      }
    } catch {
      setStatus("error");
      setErrorText(
        "Camera access was denied or is unavailable. This demo needs a camera; nothing was captured or stored.",
      );
    }
  }

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus("idle");
    setCaptured(false);
    setResult(null);
  }

  function capture() {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const w = 320,
      h = 240;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    const sig = signatureFromImage(ctx, w, h);
    setCaptured(true);
    setScanning(true);
    setResult(null);
    window.setTimeout(() => {
      let best: Result = null;
      for (const ref of galleryRef.current) {
        const score = similarity(sig, ref.sig);
        if (!best || score > best.score) best = { label: ref.label, score };
      }
      setResult(best);
      setScanning(false);
    }, 900);
  }

  return (
    <div style={{ display: "grid", gap: 18, gridTemplateColumns: "1fr" }}>
      <div className="face-stage">
        {status === "ready" && !captured ? (
          <video ref={videoRef} playsInline muted aria-label="Camera preview" />
        ) : (
          <canvas
            ref={canvasRef}
            style={{
              background:
                "radial-gradient(60% 60% at 50% 45%, #0d2038, #050b16)",
            }}
            aria-label="Captured frame preview"
          />
        )}
        {status === "ready" && !captured && <div className="face-scan-line" />}
        {status === "idle" && (
          <div
            style={{
              textAlign: "center",
              color: "var(--muted)",
              padding: 24,
            }}
          >
            <ScanLine size={34} style={{ opacity: 0.5 }} />
            <p style={{ marginTop: 12, fontSize: 14 }}>
              Camera is off. Start the experience to capture locally.
            </p>
          </div>
        )}
        {status === "loading" && (
          <div
            style={{ color: "var(--muted)", padding: 24, textAlign: "center" }}
          >
            Starting camera…
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {status !== "ready" ? (
          <button
            className="button-pro"
            type="button"
            onClick={startCamera}
            disabled={status === "loading"}
          >
            <Camera size={16} />
            {status === "loading" ? "Starting…" : "Start camera"}
          </button>
        ) : (
          <>
            <button
              className="button-pro"
              type="button"
              onClick={capture}
              disabled={scanning}
            >
              <ScanLine size={16} />
              {scanning
                ? "Scanning…"
                : captured
                  ? "Re-scan"
                  : "Capture & match"}
            </button>
            <button
              className="button-pro ghost"
              type="button"
              onClick={stopCamera}
            >
              <RotateCcw size={15} />
              Stop
            </button>
          </>
        )}
      </div>

      {status === "error" && (
        <div className="notice notice-warning" role="alert">
          <Info size={18} />
          <p>{errorText}</p>
        </div>
      )}

      {result && (
        <div className="face-result">
          <ShieldCheck size={18} color="#37e08a" />
          <div>
            <strong style={{ fontSize: 14.5 }}>
              {result.score >= 0.55
                ? `Best local match: ${result.label}`
                : "No confident local match"}
            </strong>
            <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
              Local on-device signature comparison — not identity verification.
            </div>
          </div>
          <span className="face-score">{Math.round(result.score * 100)}%</span>
        </div>
      )}

      <div
        className="panel"
        style={{ padding: 20, fontSize: 13.5, color: "var(--muted)" }}
      >
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <ShieldCheck size={16} color="#37e08a" />
          <strong style={{ color: "var(--text)" }}>
            Privacy-first: everything stays on your device
          </strong>
        </div>
        <p style={{ marginTop: 10, marginBottom: 0 }}>
          This is a local browser demo of camera capture and on-device image
          matching using a lightweight perceptual signature. It is not a
          production face-recognition or identity system. No frames, faces, or
          signatures are uploaded — the camera stream never leaves this page.
          {gallerySize > 0 &&
            ` ${gallerySize} synthetic local references are used for matching.`}
        </p>
      </div>
    </div>
  );
}

/** Deterministic synthetic signature for the local reference gallery. */
function syntheticSig(seed: number): number[] {
  const buckets = 12;
  const sig: number[] = new Array(buckets).fill(0);
  for (let i = 0; i < buckets; i++) {
    sig[i] = 0.25 + Math.abs(Math.sin((i + 1) * 1.7 + seed * 9.3)) * 0.75;
  }
  const total = sig.reduce((a, b) => a + b, 0) || 1;
  return sig.map((v) => v / total);
}
