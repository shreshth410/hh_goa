"use client";

import { useState, useCallback, useMemo } from "react";
import ImageUploader from "@/components/ImageUploader";
import CardForm from "@/components/CardForm";
import ThemeSelector from "@/components/ThemeSelector";
import Preview from "@/components/Preview";
import { defaultTheme, type Theme } from "@/lib/themes";
import { toTitleCase } from "@/lib/format";
import { loadAndProcessImage } from "@/lib/canvas-renderer";

type Tab = "frame" | "card";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("frame");
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [title, setTitle] = useState("");
  const [skills, setSkills] = useState<string[]>([]);

  const handleImageLoaded = useCallback(async (file: File) => {
    try {
      const img = await loadAndProcessImage(file);
      setImage(img);
      setPreviewSrc(img.src);
    } catch (err) {
      console.error("Failed to load image:", err);
    }
  }, []);

  // Apply Title Case formatting for canvas
  const fields = useMemo(
    () => ({
      name,
      tagline,
      title: title ? toTitleCase(title) : "",
      skills,
    }),
    [name, tagline, title, skills]
  );

  // Apply theme CSS variables
  const themeStyle = useMemo(
    () =>
      ({
        "--theme-primary": theme.primary,
        "--theme-accent": theme.accent,
        "--theme-bg": theme.background,
        "--theme-surface": theme.surface,
        "--theme-surface-light": theme.surfaceLight,
        "--theme-text": theme.text,
        "--theme-text-muted": theme.textMuted,
        "--theme-gradient": theme.gradientCSS,
      }) as React.CSSProperties,
    [theme]
  );

  return (
    <div className="app" style={themeStyle}>
      {/* Hero */}
      <header className="hero" id="hero">
        <div className="hero__glow" />
        <h1 className="hero__title">
          <span className="hero__title-gradient">HH GOA</span> 2026
        </h1>
        <p className="hero__subtitle">
          Create your branded profile frame or builder ID card
        </p>
      </header>

      <main className="main-content">
        {/* Tab Switcher */}
        <div className="tabs" id="tab-switcher">
          <button
            className={`tab ${activeTab === "frame" ? "tab--active" : ""}`}
            onClick={() => setActiveTab("frame")}
            id="tab-frame"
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
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="12" cy="12" r="4" />
            </svg>
            PFP Frame
          </button>
          <button
            className={`tab ${activeTab === "card" ? "tab--active" : ""}`}
            onClick={() => setActiveTab("card")}
            id="tab-card"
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
              <rect x="2" y="5" width="20" height="14" rx="2" ry="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
            Builder ID Card
          </button>
        </div>

        <div className="layout-grid">
          {/* Left Column: Controls */}
          <div className="controls-column">
            <ThemeSelector activeTheme={theme} onThemeChange={setTheme} />

            <ImageUploader
              onImageLoaded={handleImageLoaded}
              preview={previewSrc}
            />

            <CardForm
              activeTab={activeTab}
              name={name}
              tagline={tagline}
              title={title}
              skills={skills}
              onNameChange={setName}
              onTaglineChange={setTagline}
              onTitleChange={setTitle}
              onSkillsChange={setSkills}
            />
          </div>

          {/* Right Column: Preview */}
          <div className="preview-column">
            <Preview
              image={image}
              fields={fields}
              theme={theme}
              activeTab={activeTab}
            />
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>
          Made for <strong>HH Goa 2026</strong> · No data stored · Everything
          runs in your browser
        </p>
      </footer>
    </div>
  );
}
