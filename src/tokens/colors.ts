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

const lightPalette: Record<ColorIntent, ColorScale> = {
	primary: {
		surface: "#7c3aed",
		surfaceHover: "#6d28d9",
		surfaceActive: "#5b21b6",
		text: "#ffffff",
		border: "#6d28d9",
		weak: getWeakColor("#7c3aed", 25),
	},
	secondary: {
		surface: "#475569",
		surfaceHover: "#334155",
		surfaceActive: "#1f2937",
		text: "#ffffff",
		border: "#334155",
		weak: getWeakColor("#475569", 25),
	},
	success: {
		surface: "#15803d",
		surfaceHover: "#166534",
		surfaceActive: "#14532d",
		text: "#ffffff",
		border: "#166534",
		weak: getWeakColor("#15803d", 25),
	},
	warning: {
		surface: "#facc15",
		surfaceHover: "#eab308",
		surfaceActive: "#ca8a04",
		text: "#0f172a",
		border: "#eab308",
		weak: getWeakColor("#facc15", 25),
	},
	danger: {
		surface: "#dc2626",
		surfaceHover: "#b91c1c",
		surfaceActive: "#991b1b",
		text: "#ffffff",
		border: "#b91c1c",
		weak: getWeakColor("#dc2626", 25),
	},
	neutral: {
		surface: "#e2e8f0",
		surfaceHover: "#cbd5f5",
		surfaceActive: "#94a3b8",
		text: "#0f172a",
		border: "#cbd5f5",
		weak: getWeakColor("#e2e8f0", 25),
	},
};

const darkPalette: Record<ColorIntent, ColorScale> = {
	primary: {
		surface: "#a78bfa",
		surfaceHover: "#c4b5fd",
		surfaceActive: "#ddd6fe",
		text: "#0b1120",
		border: "#c4b5fd",
		weak: getWeakColor("#a78bfa", 35, "black"),
	},
	secondary: {
		surface: "#94a3b8",
		surfaceHover: "#cbd5e1",
		surfaceActive: "#e2e8f0",
		text: "#0b1120",
		border: "#cbd5e1",
		weak: getWeakColor("#94a3b8", 35, "black"),
	},
	success: {
		surface: "#22c55e",
		surfaceHover: "#4ade80",
		surfaceActive: "#86efac",
		text: "#0b1120",
		border: "#4ade80",
		weak: getWeakColor("#22c55e", 35, "black"),
	},
	warning: {
		surface: "#fde047",
		surfaceHover: "#facc15",
		surfaceActive: "#eab308",
		text: "#0b1120",
		border: "#facc15",
		weak: getWeakColor("#fde047", 35, "black"),
	},
	danger: {
		surface: "#f87171",
		surfaceHover: "#fca5a5",
		surfaceActive: "#fecaca",
		text: "#0b1120",
		border: "#fca5a5",
		weak: getWeakColor("#f87171", 35, "black"),
	},
	neutral: {
		surface: "#1e293b",
		surfaceHover: "#334155",
		surfaceActive: "#475569",
		text: "#e2e8f0",
		border: "#334155",
		weak: getWeakColor("#1e293b", 35, "black"),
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

export const lightColors: ColorTokens = {
	palette: lightPalette,
	surface: lightSurface,
};

export const darkColors: ColorTokens = {
	palette: darkPalette,
	surface: darkSurface,
};

export const colors = {
	light: lightColors,
	dark: darkColors,
};

export type ColorMode = keyof typeof colors;
