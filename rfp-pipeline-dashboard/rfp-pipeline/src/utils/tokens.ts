// ─── DESIGN TOKENS ─────────────────────────────────────────────────────────
// Exact token set from rfp-discovery-dashboard. DO NOT modify values.
export const T = {
  primary:    "#5929d0",
  primaryLt:  "#7c4de8",
  accent:     "#CF008B",
  teal:       "#01CAB8",
  violet:     "#A855F7",
  blue:       "#6B8EF0",
  bg:         "#F1F5F9",
  surface:    "#ffffff",
  border:     "#E2E8F0",
  text:       "#1E293B",
  textMd:     "#475569",
  textSm:     "#94A3B8",
  success:    "#16A34A",
  warning:    "#E4902E",
  danger:     "#DC2626",
  successBg:  "#DCFCE7",
  warningBg:  "#FEF3C7",
  dangerBg:   "#FEE2E2",
  shadow:     "0 1px 4px rgba(0,0,0,.07), 0 4px 16px rgba(0,0,0,.06)",
  shadowMd:   "0 4px 24px rgba(89,41,208,.10)",
} as const;

// Stage colour map
export const STAGE_COLORS: Record<string, string> = {
  discovery: T.primary,
  analysis:  T.violet,
  decision:  T.warning,
  feedback:  T.teal,
};
