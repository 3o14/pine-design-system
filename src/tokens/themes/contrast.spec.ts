import { describe, it, expect } from "vitest";
import { basicLightColors, basicDarkColors } from "./basic.css";
import { gameLightColors, gameDarkColors } from "./game.css";
import { crayonLightColors, crayonDarkColors } from "./crayon.css";
import { lightColors, darkColors, type ColorIntent, type ColorScale } from "../colors";

/** WCAG 2.x relative luminance of a #rrggbb color. */
const luminance = (hex: string) => {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrastRatio = (a: string, b: string) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

/**
 * Primary tokens are `var(--pie-primary-*, <default>)` so ThemeProvider can override them.
 * Check the default that applies outside a custom primaryColor.
 */
const resolve = (value: string) => {
	const fallback = value.match(/^var\([^,]+,\s*(#[0-9a-f]{6})\)$/i);
	const hex = fallback ? fallback[1] : value;
	if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Not a #rrggbb color: ${value}`);
	return hex;
};

/** WCAG AA for normal text. Solid buttons, badges, and alerts put body-size text on these. */
const AA = 4.5;

const PALETTES: Record<string, Record<ColorIntent, Pick<ColorScale, "surface" | "surfaceHover" | "surfaceActive" | "text">>> = {
	"basic light": basicLightColors,
	"basic dark": basicDarkColors,
	"game light": gameLightColors,
	"game dark": gameDarkColors,
	"crayon light": crayonLightColors,
	"crayon dark": crayonDarkColors,
	// Public palettes: the primary defaults, and the values docs and appearanceTheme show.
	"default light palette": lightColors.palette,
	"default dark palette": darkColors.palette,
};

const INTENTS: ColorIntent[] = ["primary", "secondary", "success", "warning", "danger", "neutral"];
const STATES = ["surface", "surfaceHover", "surfaceActive"] as const;

describe("intent color token contrast", () => {
	for (const [palette, colors] of Object.entries(PALETTES)) {
		for (const intent of INTENTS) {
			for (const state of STATES) {
				it(`${palette} ${intent}: text on ${state} meets AA (4.5:1)`, () => {
					const tokens = colors[intent];
					expect(
						contrastRatio(resolve(tokens[state]), resolve(tokens.text)),
					).toBeGreaterThanOrEqual(AA);
				});
			}
		}
	}
});
