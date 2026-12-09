import { getWeakColor } from "./utils";

export type ColorIntent =
	| "primary"
	| "secondary"
	| "success"
	| "warning"
	| "danger"
	| "neutral";

export type ColorState =
	| "surface"
	| "surfaceHover"
	| "surfaceActive"
	| "text"
	| "border"
	| "weak";

export type ColorScale = Record<ColorState, string>;

/**
 * A color scale with `foreground`: intent-colored text on the page (outline, ghost, and weak
 * variants, selected tabs, status messages, focus rings). It meets 4.5:1 on the page
 * background, the elevated background, and the intent's `weak` background. `surface` is a
 * background color and often can't.
 *
 * Kept separate from `ColorScale` so scales that consumers build without `foreground` still
 * type-check.
 */
export type IntentColorScale = ColorScale & { foreground: string };

export type SurfaceTokenSet = {
	background: string;
	backgroundElevated: string;
	outline: string;
	text: string;
	textMuted: string;
	divider: string;
};

export type ColorTokens = {
	palette: Record<ColorIntent, ColorScale>;
	surface: SurfaceTokenSet;
};

/** `ColorTokens` whose palette carries `foreground` on every intent. */
export type IntentColorTokens = ColorTokens & {
	palette: Record<ColorIntent, IntentColorScale>;
};

const lightPalette: Record<ColorIntent, IntentColorScale> = {
	primary: {
		surface: "#7c3aed",
		surfaceHover: "#6d28d9",
		surfaceActive: "#5b21b6",
		text: "#ffffff",
		border: "#6d28d9",
		weak: getWeakColor("#7c3aed", 25),
		foreground: "#6d28d9",
	},
	secondary: {
		surface: "#475569",
		surfaceHover: "#334155",
		surfaceActive: "#1f2937",
		text: "#ffffff",
		border: "#334155",
		weak: getWeakColor("#475569", 25),
		foreground: "#475569",
	},
	success: {
		surface: "#15803d",
		surfaceHover: "#166534",
		surfaceActive: "#14532d",
		text: "#ffffff",
		border: "#166534",
		weak: getWeakColor("#15803d", 25),
		foreground: "#166534",
	},
	warning: {
		surface: "#facc15",
		surfaceHover: "#eab308",
		surfaceActive: "#ca8a04",
		text: "#0f172a",
		border: "#eab308",
		weak: getWeakColor("#facc15", 25),
		foreground: "#854d0e",
	},
	danger: {
		surface: "#dc2626",
		surfaceHover: "#b91c1c",
		surfaceActive: "#991b1b",
		text: "#ffffff",
		border: "#b91c1c",
		weak: getWeakColor("#dc2626", 25),
		foreground: "#991b1b",
	},
	neutral: {
		surface: "#e2e8f0",
		surfaceHover: "#cbd5f5",
		surfaceActive: "#94a3b8",
		text: "#0f172a",
		border: "#cbd5f5",
		weak: getWeakColor("#e2e8f0", 25),
		foreground: "#64748b",
	},
};

const darkPalette: Record<ColorIntent, IntentColorScale> = {
	primary: {
		surface: "#a78bfa",
		surfaceHover: "#c4b5fd",
		surfaceActive: "#ddd6fe",
		text: "#0b1120",
		border: "#c4b5fd",
		weak: getWeakColor("#a78bfa", 35, "black"),
		foreground: "#c4b5fd",
	},
	secondary: {
		surface: "#94a3b8",
		surfaceHover: "#cbd5e1",
		surfaceActive: "#e2e8f0",
		text: "#0b1120",
		border: "#cbd5e1",
		weak: getWeakColor("#94a3b8", 35, "black"),
		foreground: "#94a3b8",
	},
	success: {
		surface: "#22c55e",
		surfaceHover: "#4ade80",
		surfaceActive: "#86efac",
		text: "#0b1120",
		border: "#4ade80",
		weak: getWeakColor("#22c55e", 35, "black"),
		foreground: "#22c55e",
	},
	warning: {
		surface: "#fde047",
		surfaceHover: "#facc15",
		surfaceActive: "#eab308",
		text: "#0b1120",
		border: "#facc15",
		weak: getWeakColor("#fde047", 35, "black"),
		foreground: "#fde047",
	},
	danger: {
		surface: "#f87171",
		surfaceHover: "#fca5a5",
		surfaceActive: "#fecaca",
		text: "#0b1120",
		border: "#fca5a5",
		weak: getWeakColor("#f87171", 35, "black"),
		foreground: "#fca5a5",
	},
	neutral: {
		surface: "#1e293b",
		surfaceHover: "#334155",
		surfaceActive: "#475569",
		text: "#e2e8f0",
		border: "#334155",
		weak: getWeakColor("#1e293b", 35, "black"),
		foreground: "#94a3b8",
	},
};

const lightSurface: SurfaceTokenSet = {
	background: "#ffffff",
	backgroundElevated: "#f8fafc",
	outline: "#cbd5f5",
	text: "#0f172a",
	textMuted: "#475569",
	divider: "rgba(15, 23, 42, 0.08)",
};

const darkSurface: SurfaceTokenSet = {
	background: "#0b1120",
	backgroundElevated: "#111827",
	outline: "#1e293b",
	text: "#e2e8f0",
	textMuted: "#94a3b8",
	divider: "rgba(148, 163, 184, 0.24)",
};

export const lightColors: IntentColorTokens = {
	palette: lightPalette,
	surface: lightSurface,
};

export const darkColors: IntentColorTokens = {
	palette: darkPalette,
	surface: darkSurface,
};

export const colors = {
	light: lightColors,
	dark: darkColors,
};

export type ColorMode = keyof typeof colors;

/**
 * Default primary scale for the crayon light theme: a pastel violet with dark text, like the
 * theme's other solid intents. The shared light primary (#7c3aed) is too saturated for the
 * pastel palette, and the mid-tone #8b5cf6 reaches only 4.23:1 with white and 4.22:1 with
 * slate-900, so the surface moves lighter instead.
 */
export const crayonLightPrimary: IntentColorScale = {
	surface: "#a78bfa",
	surfaceHover: "#c4b5fd",
	surfaceActive: "#ddd6fe",
	text: "#0f172a",
	border: "#8b5cf6",
	weak: getWeakColor("#a78bfa", 25),
	foreground: "#7c3aed",
};

/**
 * Default primary scale for the game dark theme: a saturated arcade violet with dark text, to
 * match the theme's other vivid solid intents. The shared dark primary (#a78bfa) reads as a
 * pastel next to them. #9466ff keeps 5.02:1 with the dark text; hover and active mix in white
 * (18% and 32%), which only raises the contrast.
 */
export const gameDarkPrimary: IntentColorScale = {
	surface: "#9466ff",
	surfaceHover: "#a782ff",
	surfaceActive: "#b797ff",
	text: "#0b1120",
	border: "#a782ff",
	weak: getWeakColor("#9466ff", 35, "black"),
	foreground: "#a782ff",
};

/**
 * The primary scale a design uses when no custom primary color is set. `ThemeProvider` sets
 * it as the `--pie-primary-*` variables, and the themes use it as their fallback.
 *
 * @param design - The design name ("basic" | "game" | "crayon")
 * @param mode - The color mode
 */
export function getDefaultPrimaryScale(
	design: "basic" | "game" | "crayon",
	mode: ColorMode
): IntentColorScale {
	if (mode === "dark") return design === "game" ? gameDarkPrimary : darkColors.palette.primary;
	return design === "crayon" ? crayonLightPrimary : lightColors.palette.primary;
}
