/**
 * Hearing Care design tokens
 * Light-neutral + teal accent. Auth uses Instrument Serif for display only.
 */

export const colors = {
  background: "#f8f8f7",
  surface: "#ffffff",
  surfaceMuted: "#f4f4f5",
  border: "#e4e4e7",
  borderStrong: "#d4d4d8",
  text: "#09090b",
  textSecondary: "#52525b",
  textMuted: "#a1a1aa",
  accent: "#0f766e",
  accentHover: "#0d9488",
  accentSubtle: "#f0fdfa",
  danger: "#dc2626",
  dangerHover: "#b91c1c",
  dangerSubtle: "#fef2f2",
  status: {
    pending: { bg: "#fffbeb", text: "#b45309", dot: "#f59e0b" },
    processing: { bg: "#eff6ff", text: "#1d4ed8", dot: "#3b82f6" },
    completed: { bg: "#ecfdf5", text: "#047857", dot: "#10b981" },
    cancelled: { bg: "#fef2f2", text: "#b91c1c", dot: "#ef4444" },
    inStock: { bg: "#ecfdf5", text: "#047857", dot: "#10b981" },
    outOfStock: { bg: "#f4f4f5", text: "#52525b", dot: "#a1a1aa" },
  },
  sidebar: {
    bg: "#09090b",
    text: "#a1a1aa",
    textActive: "#fafafa",
    hover: "rgba(255,255,255,0.06)",
    border: "rgba(255,255,255,0.06)",
  },
  authPanel: "#0c1f1c",
} as const;

export const typography = {
  fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  displayFamily:
    "var(--font-auth-display), ui-serif, Georgia, Cambria, serif",
  size: {
    xs: "11px",
    sm: "13px",
    base: "14px",
    lg: "16px",
    xl: "20px",
    "2xl": "24px",
    "3xl": "30px",
    "4xl": "36px",
  },
  weight: {
    normal: "400",
    medium: "500",
    semibold: "600",
  },
} as const;

export const spacing = {
  unit: 4,
  scale: [8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96] as const,
} as const;

export const radii = {
  sm: "6px",
  md: "8px",
} as const;

export const layout = {
  sidebarWidth: "220px",
  contentMax: "1100px",
  formMax: "720px",
  authMax: "420px",
} as const;

export const motion = {
  fast: "80ms",
  normal: "100ms",
  auth: "640ms",
  ease: "ease",
} as const;
