import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import { basicLightColors, basicDarkColors } from "./basic.css";
import { gameLightColors, gameDarkColors } from "./game.css";
import { crayonLightColors, crayonDarkColors } from "./crayon.css";

/**
 * docs/public/tokens/design-tokens.json is maintained by hand for tools that read tokens as
 * data. Keep its semantic colors identical to the values the themes ship.
 */
const json = JSON.parse(
	readFileSync(resolve(__dirname, "../../../docs/public/tokens/design-tokens.json"), "utf-8"),
);

const THEMES = {
	basic: { light: basicLightColors, dark: basicDarkColors },
	game: { light: gameLightColors, dark: gameDarkColors },
	crayon: { light: crayonLightColors, dark: crayonDarkColors },
} as const;

describe("design-tokens.json", () => {
	for (const [design, modes] of Object.entries(THEMES)) {
		for (const [mode, colors] of Object.entries(modes)) {
			it(`matches the ${design} ${mode} semantic colors`, () => {
				const documented = json.semantic[design].color[mode];
				for (const [group, tokens] of Object.entries(colors)) {
					for (const [state, value] of Object.entries(tokens as Record<string, string>)) {
						expect(documented[group]?.[state]?.$value, `${group}.${state}`).toBe(value);
					}
				}
			});
		}
	}
});
