export type Palette = {
  bg: string;
  glass: string;
  glassBorder: string;
  chipBg: string;
  text: string;
  muted: string;
  primary: string;
  accent: string;
  tipDot: string;
  tipIcon: string;
  flagBg: string;
  flagText: string;
  flagTint: string;
  goodBg: string;
  goodText: string;
  paw: string;
};

// Cream, gray and purple on a solid background: soft gray in light, near-black in dark.
const light: Palette = {
  bg: "#ecebf0",
  glass: "rgba(255,255,255,0.55)",
  glassBorder: "rgba(255,255,255,0.9)",
  chipBg: "rgba(255,255,255,0.6)",
  text: "#26213a",
  muted: "#5d576f",
  primary: "#7a67b8",
  accent: "#f4a77a",
  tipDot: "#ece4f8",
  tipIcon: "#5f4ea0",
  flagBg: "#fde3d3",
  flagText: "#9a3f10",
  flagTint: "rgba(244,167,122,0.35)",
  goodBg: "#e3f1d9",
  goodText: "#2f5a1a",
  paw: "#c98b5a",
};

const dark: Palette = {
  bg: "#141318",
  glass: "rgba(40,34,60,0.6)",
  glassBorder: "rgba(255,255,255,0.14)",
  chipBg: "rgba(255,255,255,0.08)",
  text: "#f1eefa",
  muted: "#aaa4bf",
  primary: "#8f7dd0",
  accent: "#f4a77a",
  tipDot: "#352d4d",
  tipIcon: "#c9bdf2",
  flagBg: "#4a2c1c",
  flagText: "#ffb88f",
  flagTint: "rgba(244,167,122,0.25)",
  goodBg: "#24361c",
  goodText: "#b5dd9a",
  paw: "#e0a979",
};

export const COLORS = { light, dark };
