"use client";

import { useRef, useEffect, useCallback } from "react";
import type { Theme } from "@/lib/themes";
import type { CardFields } from "@/lib/canvas-renderer";
import {
  renderPFPFrame,
  renderIDCard,
  downloadCanvas,
  getShareURL,
} from "@/lib/canvas-renderer";

interface PreviewProps {
  image: HTMLImageElement | null;
  fields: CardFields;
  theme: Theme;
  activeTab: "frame" | "card";
}

export default function Preview({
  image,
  fields,
  theme,
  activeTab,
}: PreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Re-render canvas whenever inputs change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    if (activeTab === "frame") {
      renderPFPFrame(image, fields, canvas, theme);
    } else {
      renderIDCard(image, fields, canvas, theme);
    }
  }, [image, fields, theme, activeTab]);

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const filename =
      activeTab === "frame" ? "hh-goa-2026-pfp.png" : "hh-goa-2026-badge.png";
    downloadCanvas(canvas, filename);
  }, [activeTab]);

  const handleShare = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const shareText = "Just got my HH Goa 2026 builder pass! See you there!\n\nGet yours";

    try {
      // Attempt to copy the generated image directly to the user's clipboard
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
      if (blob && navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        alert("✅ Image automatically copied to clipboard!\n\nJust hit Paste (Ctrl+V or Cmd+V) in the X window to attach your badge.");
      }
    } catch (e) {
      console.warn("Clipboard copy failed, continuing without clipboard:", e);
      // Fallback: silently fail and just open X with normal text, user will read the UI hint to download manually.
    }

    const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&hashtags=FrameInGoa`;
    window.open(intentUrl, "_blank", "noopener,noreferrer");
  }, []);

  if (!image) {
    return (
      <div className="preview preview--empty" id="preview-section">
        <div className="preview__placeholder">
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.3"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <p>Upload a photo to see your preview</p>
        </div>
      </div>
    );
  }

  return (
    <div className="preview" id="preview-section">
      <div
        className={`preview__canvas-wrapper ${activeTab === "frame"
            ? "preview__canvas-wrapper--square"
            : "preview__canvas-wrapper--portrait"
          }`}
      >
        <canvas ref={canvasRef} />
      </div>

      <div className="preview__actions">
        <button
          className="btn btn--primary"
          onClick={handleDownload}
          id="btn-download"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download PNG
        </button>

        <button
          className="btn btn--secondary"
          onClick={handleShare}
          id="btn-share"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
          </svg>
          Share to X
        </button>
      </div>

      <p className="preview__share-hint">
        💡 Image is auto-copied on Share! Just press Ctrl+V in X to attach.
      </p>
    </div>
  );
}
