import { type IntentColorScale } from "../colors";
import { getWeakColor } from "./getWeakColor";

/** Text colors a generated scale chooses between. */
const LIGHT_TEXT = "#ffffff";
const DARK_TEXT = "#0f172a";

/** WCAG AA for normal text. Solid components put body-size text on the surface. */
const MIN_CONTRAST = 4.5;

/** How far the surface moves per step when it has to be adjusted to reach MIN_CONTRAST. */
const ADJUST_STEP_PERCENT = 2;

/**
 * The page backgrounds `foreground` has to read on, per mode: the darkest light one
 * (slate-50, the elevated background in basic and game) and the lightest dark one
 * (slate-800). Every other theme background contrasts more.
 */
const LIGHT_PAGE_BACKGROUND = "#f8fafc";
const DARK_PAGE_BACKGROUND = "#1e293b";

/**
 * Normalizes a hex color to #RRGGBB.
 */
function normalizeHex(hex: string): string {
	if (hex.length === 4) {
		// #RGB -> #RRGGBB
		return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
	}
	return hex.toLowerCase();
}

/**
 * Extracts the RGB channels (0-255) from a hex color.
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
	const color = normalizeHex(hex).replace("#", "");

	return {
		r: parseInt(color.substring(0, 2), 16),
		g: parseInt(color.substring(2, 4), 16),
		b: parseInt(color.substring(4, 6), 16),
	};
}

/**
 * WCAG 2.x relative luminance (0-1).
 */
function relativeLuminance(hex: string): number {
	const { r, g, b } = hexToRgb(hex);
	const [rs, gs, bs] = [r, g, b].map((value) => {
		const channel = value / 255;
		return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * WCAG 2.x contrast ratio between two hex colors (1-21).
 */
function contrastRatio(a: string, b: string): number {
	const [high, low] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
	return (high + 0.05) / (low + 0.05);
}

/**
 * Converts RGB channels to a hex string.
 */
function rgbToHex(r: number, g: number, b: number): string {
	const clamp = (value: number) => Math.max(0, Math.min(255, Math.round(value)));
	return `#${clamp(r).toString(16).padStart(2, "0")}${clamp(g).toString(16).padStart(2, "0")}${clamp(b).toString(16).padStart(2, "0")}`;
}

/**
 * Darkens a hex color by mixing it toward black.
 */
function darken(hex: string, percent: number): string {
	const { r, g, b } = hexToRgb(hex);
	const factor = 1 - percent / 100;
	return rgbToHex(r * factor, g * factor, b * factor);
}

/**
 * Lightens a hex color by mixing it toward white.
 */
function lighten(hex: string, percent: number): string {
	const { r, g, b } = hexToRgb(hex);
	const factor = percent / 100;
	return rgbToHex(r + (255 - r) * factor, g + (255 - g) * factor, b + (255 - b) * factor);
}

/**
 * Mixes a hex color with white or black, like `color-mix(in srgb, color percent%, target)`.
 */
function mixHex(hex: string, percent: number, target: "white" | "black"): string {
	return target === "white" ? lighten(hex, 100 - percent) : darken(hex, 100 - percent);
}

/**
 * Generates a primary ColorScale from a hex color.
 *
 * Every solid state keeps its text at WCAG AA (4.5:1) or above:
 * - `text` is white or slate-900, whichever contrasts more with the color.
 * - If neither reaches 4.5:1 (mid-tones such as `#8b5cf6`), the surface is darkened (white
 *   text) or lightened (dark text) in small steps until it does, so the result stays as
 *   close to the given color as possible.
 * - Hover and active move away from the text color (darker under white text, lighter under
 *   dark text), so they never contrast less than the surface.
 * - `foreground` is the surface, darkened in light mode or lightened in dark mode until it
 *   reaches 4.5:1 on the page background and on the `weak` background.
 *
 * @param primaryHex - Primary color (hex, e.g. "#7c3aed")
 * @param isDark - Whether the scale is for dark mode. Only changes the `weak` tint, which
 *   mixes toward black in dark mode so it stays dark behind light text. Default: false.
 * @returns The ColorScale
 *
 * @example
 * ```ts
 * generateColorScale("#7c3aed");
 * // { surface: "#7c3aed", surfaceHover: "#7034d5", surfaceActive: "#632ebe",
 * //   text: "#ffffff", border: "#7034d5", weak: "color-mix(...)", foreground: "#7034d5" }
 * ```
 */
export function generateColorScale(primaryHex: string, isDark: boolean = false): IntentColorScale {
	if (!/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(primaryHex)) {
		throw new Error(
			`Invalid hex color format: ${primaryHex}. Expected format: #RRGGBB or #RGB`
		);
	}

	const base = normalizeHex(primaryHex);
	const text =
		contrastRatio(base, LIGHT_TEXT) >= contrastRatio(base, DARK_TEXT) ? LIGHT_TEXT : DARK_TEXT;
	// Moving toward black raises contrast with white text, and toward white with dark text.
	const awayFromText = text === LIGHT_TEXT ? darken : lighten;

	let surface = base;
	for (let percent = ADJUST_STEP_PERCENT; contrastRatio(surface, text) < MIN_CONTRAST; percent += ADJUST_STEP_PERCENT) {
		surface = awayFromText(base, percent);
	}

	const surfaceHover = awayFromText(surface, 10);
	const surfaceActive = awayFromText(surface, 20);

	// Mixing with white in dark mode would make the weak background almost white and break
	// its contrast with light text, so dark mode mixes toward black.
	const weak = isDark ? getWeakColor(surface, 35, "black") : getWeakColor(surface, 25);

	const backgrounds = isDark
		? [DARK_PAGE_BACKGROUND, mixHex(surface, 35, "black")]
		: [LIGHT_PAGE_BACKGROUND, mixHex(surface, 25, "white")];
	const towardReadable = isDark ? lighten : darken;
	const readsOnAll = (color: string) =>
		backgrounds.every((background) => contrastRatio(color, background) >= MIN_CONTRAST);
	let foreground = surface;
	for (let percent = ADJUST_STEP_PERCENT; !readsOnAll(foreground); percent += ADJUST_STEP_PERCENT) {
		foreground = towardReadable(surface, percent);
	}

	return {
		surface,
		surfaceHover,
		surfaceActive,
		text,
		border: surfaceHover,
		weak,
		foreground,
	};
}
