// @vitest-environment node
import { describe, expect, it } from "vitest";
import { generateColorScale } from "./generateColorScale";

function hexToRgb(hex: string): [number, number, number] {
	const normalized = hex.length === 4
		? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
		: hex;
	const value = normalized.replace("#", "");
	return [
		parseInt(value.slice(0, 2), 16),
		parseInt(value.slice(2, 4), 16),
		parseInt(value.slice(4, 6), 16),
	];
}

function mix(
	colorHex: string,
	targetHex: string,
	percent: number
): [number, number, number] {
	const c = hexToRgb(colorHex);
	const t = hexToRgb(targetHex);
	const p = percent / 100;
	return [0, 1, 2].map(
		(i) => c[i] * p + t[i] * (1 - p)
	) as [number, number, number];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
	const [rs, gs, bs] = [r, g, b].map((v) => {
		const channel = v / 255;
		return channel <= 0.03928
			? channel / 12.92
			: Math.pow((channel + 0.055) / 1.055, 2.4);
	});
	return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(
	a: [number, number, number],
	b: [number, number, number]
): number {
	const [l1, l2] = [relativeLuminance(a), relativeLuminance(b)].sort(
		(x, y) => y - x
	);
	return (l1 + 0.05) / (l2 + 0.05);
}

const hexContrast = (a: string, b: string) => contrastRatio(hexToRgb(a), hexToRgb(b));

/**
 * Brand colors across the range: mid-tones that fail 4.5:1 with both white and dark text
 * (#8b5cf6, #ef4444, #3b82f6), pale and dark extremes, and saturated hues.
 */
const SAMPLE_COLORS = [
	"#8b5cf6",
	"#7c3aed",
	"#ef4444",
	"#16a34a",
	"#3b82f6",
	"#06b6d4",
	"#ec4899",
	"#f59e0b",
	"#facc15",
	"#70c3ff",
	"#1e3a8a",
	"#000000",
	"#ffffff",
	"#888",
];

describe("generateColorScale", () => {
	it("mixes weak with white at 25% in light mode", () => {
		const scale = generateColorScale("#7c3aed", false);
		expect(scale.weak).toBe("color-mix(in srgb, #7c3aed 25%, white)");
	});

	it("mixes weak with black at 35% in dark mode", () => {
		const scale = generateColorScale("#a78bfa", true);
		expect(scale.weak).toBe("color-mix(in srgb, #a78bfa 35%, black)");
	});

	it("keeps a color that already meets AA unchanged", () => {
		expect(generateColorScale("#7c3aed").surface).toBe("#7c3aed");
		expect(generateColorScale("#facc15").surface).toBe("#facc15");
	});

	it("darkens a mid-tone just enough for white text to reach AA", () => {
		// #8b5cf6 is 4.23:1 with white and 4.22:1 with slate-900.
		const scale = generateColorScale("#8b5cf6");
		expect(scale.text).toBe("#ffffff");
		expect(scale.surface).not.toBe("#8b5cf6");
		const ratio = hexContrast(scale.surface, scale.text);
		expect(ratio).toBeGreaterThanOrEqual(4.5);
		// One more step lighter would fall below AA: the adjustment stops as soon as it passes.
		expect(ratio).toBeLessThan(5);
	});

	it("uses dark text on pale colors", () => {
		expect(generateColorScale("#facc15").text).toBe("#0f172a");
		expect(generateColorScale("#70c3ff").text).toBe("#0f172a");
	});

	for (const isDark of [false, true]) {
		for (const color of SAMPLE_COLORS) {
			it(`keeps every solid state of ${color} at AA in ${isDark ? "dark" : "light"} mode`, () => {
				const scale = generateColorScale(color, isDark);
				for (const state of ["surface", "surfaceHover", "surfaceActive"] as const) {
					expect(hexContrast(scale[state], scale.text)).toBeGreaterThanOrEqual(4.5);
				}
			});
		}
	}

	it("moves hover and active away from the text color", () => {
		const onWhite = generateColorScale("#1e3a8a", true);
		expect(onWhite.text).toBe("#ffffff");
		expect(hexContrast(onWhite.surfaceHover, "#ffffff")).toBeGreaterThan(
			hexContrast(onWhite.surface, "#ffffff")
		);

		const onDark = generateColorScale("#facc15", false);
		expect(onDark.text).toBe("#0f172a");
		expect(hexContrast(onDark.surfaceActive, "#0f172a")).toBeGreaterThan(
			hexContrast(onDark.surface, "#0f172a")
		);
	});

	it("gives the dark mode weak background at least 3:1 against surface", () => {
		// The weak tint has to stay distinct from the solid surface it is mixed from.
		const samplePrimaryColors = ["#8b5cf6", "#a78bfa", "#70c3ff", "#f87171"];

		for (const primary of samplePrimaryColors) {
			const scale = generateColorScale(primary, true);
			const textRgb = hexToRgb(scale.surface);
			const bgRgb = mix(scale.surface, "#000000", 35);
			const ratio = contrastRatio(textRgb, bgRgb);

			expect(ratio).toBeGreaterThanOrEqual(3);
		}
	});

	// Outline, ghost, and weak variants put `foreground` text on the page and on the weak tint.
	// The light pages are white, slate-50, and cream-50; the dark ones slate-900/800 and
	// charcoal-900/800.
	it.each(SAMPLE_COLORS)("gives %s a light mode foreground that reads on every light page and on weak", (color) => {
		const scale = generateColorScale(color, false);
		const weak = mix(scale.surface, "#ffffff", 25);
		for (const page of ["#ffffff", "#f8fafc", "#fffefb"]) {
			expect(hexContrast(scale.foreground, page)).toBeGreaterThanOrEqual(4.5);
		}
		expect(contrastRatio(hexToRgb(scale.foreground), weak)).toBeGreaterThanOrEqual(4.5);
	});

	it.each(SAMPLE_COLORS)("gives %s a dark mode foreground that reads on every dark page and on weak", (color) => {
		const scale = generateColorScale(color, true);
		const weak = mix(scale.surface, "#000000", 35);
		for (const page of ["#0f172a", "#1e293b", "#0f0f0f", "#1e1e1e"]) {
			expect(hexContrast(scale.foreground, page)).toBeGreaterThanOrEqual(4.5);
		}
		expect(contrastRatio(hexToRgb(scale.foreground), weak)).toBeGreaterThanOrEqual(4.5);
	});

	it("keeps the surface as the foreground when it already reads", () => {
		// #1e3a8a is dark enough for white pages and its own weak tint.
		expect(generateColorScale("#1e3a8a", false).foreground).toBe("#1e3a8a");
	});

	it("rejects a value that is not a hex color", () => {
		expect(() => generateColorScale("purple")).toThrow("Invalid hex color format");
	});
});
