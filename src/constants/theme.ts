export type Palette = {
  bg: string;
  card: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
  ringOuter: string;
  accent: string;
  logoBg: string;
  logoFg: string;
  tipDot: string;
  tipIcon: string;
  buttonBorder: string;
};

const light: Palette = {
  bg: "#fdf1de",
  card: "#fffaf0",
  border: "#f0dcbc",
  text: "#2b2438",
  muted: "#6a6078",
  primary: "#7a67b8",
  ringOuter: "#efe6fa",
  accent: "#f4a77a",
  logoBg: "#fbd2b0",
  logoFg: "#b8561f",
  tipDot: "#ece4f8",
  tipIcon: "#5f4ea0",
  buttonBorder: "#fffaf0",
};

const dark: Palette = {
  bg: "#1c1826",
  card: "#272233",
  border: "#3a3350",
  text: "#f4eefb",
  muted: "#b3a9c4",
  primary: "#7a67b8",
  ringOuter: "#2c2542",
  accent: "#f4a77a",
  logoBg: "#4a3326",
  logoFg: "#f6b98f",
  tipDot: "#352d4d",
  tipIcon: "#c9bdf2",
  buttonBorder: "#1c1826",
};

export const COLORS = { light, dark };