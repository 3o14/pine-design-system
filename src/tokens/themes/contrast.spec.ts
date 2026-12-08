import { describe, it, expect } from "vitest";
import { basicLightColors, basicDarkColors } from "./basic.css";
import { gameLightColors, gameDarkColors } from "./game.css";
import { crayonLightColors, crayonDarkColors } from "./crayon.css";
import {
	lightColors,
	darkColors,
	crayonLightPrimary,
	gameDarkPrimary,
	type ColorIntent,
	type ColorScale,
	type IntentColorScale,
	type SurfaceTokenSet,
} from "../colors";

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

/** Resolves `color-mix(in srgb, <hex> <n>%, white|black)`, the form getWeakColor() returns. */
const resolveMix = (value: string) => {
	// Primary tokens wrap the mix in `var(--pie-primary-weak, <mix>)`: check the fallback.
	const unwrapped = value.match(/^var\(--[\w-]+,\s*(color-mix\(.+\))\)$/)?.[1] ?? value;
	const mix = unwrapped.match(/^color-mix\(in srgb, (.+) (\d+)%, (white|black)\)$/);
	if (!mix) return resolve(unwrapped);
	const [, color, percent, target] = mix;
	const share = Number(percent) / 100;
	const base = target === "white" ? 255 : 0;
	const hex = resolve(color);
	const channels = [1, 3, 5].map((i) =>
		Math.round(parseInt(hex.slice(i, i + 2), 16) * share + base * (1 - share)),
	);
	return `#${channels.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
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

/**
 * `foreground` is intent-colored text on the page (outline, ghost, and weak variants, selected
 * tabs, status messages), so it has to read on both page backgrounds and the weak tint.
 */
const PAGES: Record<string, { intents: Record<ColorIntent, Pick<IntentColorScale, "weak" | "foreground">>; surface: Pick<SurfaceTokenSet, "background" | "backgroundElevated"> }> = {
	"basic light": { intents: basicLightColors, surface: basicLightColors.surface },
	"basic dark": { intents: basicDarkColors, surface: basicDarkColors.surface },
	"game light": { intents: gameLightColors, surface: gameLightColors.surface },
	"game dark": { intents: gameDarkColors, surface: gameDarkColors.surface },
	"crayon light": { intents: crayonLightColors, surface: crayonLightColors.surface },
	"crayon dark": { intents: crayonDarkColors, surface: crayonDarkColors.surface },
	"default light palette": { intents: lightColors.palette, surface: lightColors.surface },
	"default dark palette": { intents: darkColors.palette, surface: darkColors.surface },
};

describe("intent foreground token contrast", () => {
	for (const [palette, { intents, surface }] of Object.entries(PAGES)) {
		for (const intent of INTENTS) {
			const backgrounds = {
				background: surface.background,
				backgroundElevated: surface.backgroundElevated,
				weak: intents[intent].weak,
			};
			for (const [name, background] of Object.entries(backgrounds)) {
				it(`${palette} ${intent}: foreground on ${name} meets AA (4.5:1)`, () => {
					expect(
						contrastRatio(resolve(intents[intent].foreground), resolveMix(background)),
					).toBeGreaterThanOrEqual(AA);
				});
			}
		}
	}

	it("crayon light uses its own pastel primary", () => {
		expect(resolve(crayonLightColors.primary.surface)).toBe(crayonLightPrimary.surface);
	});

	it("game dark uses its own arcade violet primary", () => {
		expect(resolve(gameDarkColors.primary.surface)).toBe(gameDarkPrimary.surface);
	});
});
