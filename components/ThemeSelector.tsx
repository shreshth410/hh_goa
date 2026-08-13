"use client";

import { themes, type Theme } from "@/lib/themes";

interface ThemeSelectorProps {
  activeTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

export default function ThemeSelector({
  activeTheme,
  onThemeChange,
}: ThemeSelectorProps) {
  return (
    <div className="theme-selector" id="theme-selector">
      <label className="theme-selector__label">Theme</label>
      <div className="theme-selector__row">
        {themes.map((t) => (
          <button
            key={t.id}
            className={`theme-swatch ${
              activeTheme.id === t.id ? "theme-swatch--active" : ""
            }`}
            onClick={() => onThemeChange(t)}
            title={t.name}
            aria-label={`Select ${t.name} theme`}
            id={`theme-${t.id}`}
            style={{
              background: t.gradientCSS,
            }}
          >
            {activeTheme.id === t.id && (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </button>
        ))}
      </div>
      <span className="theme-selector__name">{activeTheme.name}</span>
    </div>
  );
}
