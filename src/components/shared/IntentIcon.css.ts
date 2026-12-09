import { createVar, style } from "@vanilla-extract/css";

/**
 * Fill of the icon's shape (circle or triangle). Set it on an ancestor, such as the
 * component root, for each variant and intent.
 */
export const intentIconShapeColor = createVar();
/** Color of the glyph drawn on the shape (i, check, !, x). Set it like the shape color. */
export const intentIconGlyphColor = createVar();

export const svg = style({
	flexShrink: 0,
	"@media": {
		// Forced colors would paint the shape and glyph the same system color. Set on the
		// icon itself, so it overrides whatever the component root sets.
		"(forced-colors: active)": {
			vars: {
				[intentIconShapeColor]: "CanvasText",
				[intentIconGlyphColor]: "Canvas",
			},
		},
	},
});

// forced-color-adjust is set on the icon's parts only, so a custom icon passed in its place
// keeps the browser's forced colors instead of its own hard-coded ones.
const keepIconColors = {
	"@media": {
		"(forced-colors: active)": { forcedColorAdjust: "none" },
	},
} as const;

export const shape = style({
	fill: intentIconShapeColor,
	...keepIconColors,
});

export const glyph = style({
	fill: "none",
	stroke: intentIconGlyphColor,
	...keepIconColors,
});
