export interface Theme {
  id: string;
  name: string;
  primary: string;
  accent: string;
  background: string;
  surface: string;
  surfaceLight: string;
  text: string;
  textMuted: string;
  gradientCSS: string;
}

export const themes: Theme[] = [
  {
    id: "midnight-ocean",
    name: "Midnight Ocean",
    primary: "#00e5ff",
    accent: "#ffd700",
    background: "#0a0e1a",
    surface: "#111827",
    surfaceLight: "#1e293b",
    text: "#f0f6fc",
    textMuted: "#8b9dc3",
    gradientCSS: "linear-gradient(135deg, #00e5ff, #ffd700)",
  },
  {
    id: "sunset-beach",
    name: "Sunset Beach",
    primary: "#ff6b6b",
    accent: "#feca57",
    background: "#1a0a0e",
    surface: "#27111b",
    surfaceLight: "#3b1e2b",
    text: "#fcf0f2",
    textMuted: "#c38b97",
    gradientCSS: "linear-gradient(135deg, #ff6b6b, #feca57)",
  },
  {
    id: "neon-jungle",
    name: "Neon Jungle",
    primary: "#00ff87",
    accent: "#7c3aed",
    background: "#0a1a0e",
    surface: "#11271b",
    surfaceLight: "#1e3b28",
    text: "#f0fcf4",
    textMuted: "#8bc3a0",
    gradientCSS: "linear-gradient(135deg, #00ff87, #7c3aed)",
  },
  {
    id: "monochrome",
    name: "Monochrome",
    primary: "#ffffff",
    accent: "#888888",
    background: "#111111",
    surface: "#1a1a1a",
    surfaceLight: "#2a2a2a",
    text: "#f5f5f5",
    textMuted: "#999999",
    gradientCSS: "linear-gradient(135deg, #ffffff, #888888)",
  },
  {
    id: "tropical-storm",
    name: "Tropical Storm",
    primary: "#38bdf8",
    accent: "#f472b6",
    background: "#0c0a1a",
    surface: "#161327",
    surfaceLight: "#221e3b",
    text: "#f0f0fc",
    textMuted: "#8b8bc3",
    gradientCSS: "linear-gradient(135deg, #38bdf8, #f472b6)",
  },
];

export const defaultTheme = themes[0];
