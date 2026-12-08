import { describe, it, expect } from "vitest";
import { getPrimaryColorVars, applyPrimaryColorVars } from "./applyPrimaryColor";
import { PRIMARY_COLOR_CSS_VAR_NAMES } from "./constants";
import { generateColorScale } from "./generateColorScale";

/** A primary scale written before `foreground` existed. */
const legacyScale = {
	surface: "#e11d48",
	surfaceHover: "#be123c",
	surfaceActive: "#9f1239",
	text: "#ffffff",
	border: "#be123c",
	weak: "color-mix(in srgb, #e11d48 25%, white)",
};

describe("getPrimaryColorVars", () => {
	it("maps every state of a full scale, including foreground", () => {
		const scale = generateColorScale("#e11d48");
		const vars = getPrimaryColorVars(scale);

		expect(vars[PRIMARY_COLOR_CSS_VAR_NAMES.surface]).toBe(scale.surface);
		expect(vars[PRIMARY_COLOR_CSS_VAR_NAMES.foreground]).toBe(scale.foreground);
	});

	it("falls back to surface for a scale without foreground", () => {
		const vars = getPrimaryColorVars(legacyScale);

		expect(vars[PRIMARY_COLOR_CSS_VAR_NAMES.foreground]).toBe(legacyScale.surface);
		expect(Object.values(vars)).not.toContain(undefined);
	});
});

describe("applyPrimaryColorVars", () => {
	it("never writes the string 'undefined' for a scale without foreground", () => {
		const root = document.createElement("div");
		applyPrimaryColorVars(legacyScale, root);

		expect(root.style.getPropertyValue(PRIMARY_COLOR_CSS_VAR_NAMES.foreground)).toBe(
			legacyScale.surface
		);
	});
});
