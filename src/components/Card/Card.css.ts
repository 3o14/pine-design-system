import { style } from "@vanilla-extract/css";
import { recipe, type RecipeVariants } from "@vanilla-extract/recipes";
import { themeContract, type SelectorMap } from "@/tokens";
import { crayonThemes, gameThemes, themeSelector } from "@/tokens/themes/themeSelector";
import {
	createCrayonAfterStyle,
	createCrayonBaseStyle,
	createCrayonBeforeStyle,
} from "@/tokens/themes/crayonTexture.css";
import {
	PIXEL,
	createPixelCornerFill,
	createPixelFrame,
	createPixelFrameRaised,
} from "@/tokens/themes/gamePixel.css";

const surface = themeContract.color.surface;

// The card root carries the theme class itself, so overrides compound onto `&`.
const gameThemeSelector = themeSelector(gameThemes);
const crayonBeforeSelector = themeSelector(crayonThemes, "&::before");

/**
 * The game frame's inset, at single-class specificity. `themeSelector` compounds the theme
 * class onto the root (two classes), which would beat a margin passed in `className`.
 * `:where()` adds no specificity, so a consumer's margin still wins in the game theme.
 */
const gameInsetSelector = gameThemes.map((theme) => `&:where(.${theme})`).join(", ");

/** Game theme: a stepped pixel frame drawn with box-shadows instead of the border. */
const createGameFrame = (boxShadow: string, cornerColor: string) => ({
	borderColor: "transparent",
	boxShadow,
	...createPixelCornerFill(cornerColor),
});

const rootBase = style({
	display: "flex",
	flexDirection: "column",
	gap: themeContract.component.card.padding,
	boxSizing: "border-box",
	padding: themeContract.component.card.padding,
	border: "1px solid transparent",
	borderRadius: themeContract.component.card.radius,
	color: surface.text,
	fontFamily: themeContract.typography.fontFamily.sans,
	fontSize: themeContract.typography.fontSize.medium,
	lineHeight: themeContract.typography.lineHeight.medium,
	// Long words wrap instead of widening the card.
	overflowWrap: "anywhere",
	position: "relative",
	selectors: {
		// The pixel frame is drawn PIXEL outside the box (two steps when raised), so inset the
		// box by the same amount. Otherwise overflow: hidden parents clip the frame.
		[gameInsetSelector]: { margin: PIXEL },
		// The ::before shell draws the crayon outline, so drop the straight CSS border.
		[themeSelector(crayonThemes)]: {
			...createCrayonBaseStyle(),
			borderColor: "transparent",
		},
		// Both pseudo-elements sit below the content. The root isolates its stacking
		// context, so z-index -1 keeps them above the page and lets children of any kind
		// (not only Card's parts) paint on top without positioning them.
		[crayonBeforeSelector]: { zIndex: -1 },
		[themeSelector(crayonThemes, "&::after")]: { ...createCrayonAfterStyle(), zIndex: -1 },
	},
});

export const root = recipe({
	base: rootBase,

	variants: {
		variant: {
			outline: {
				backgroundColor: surface.background,
				borderColor: surface.outline,
				selectors: {
					[gameThemeSelector]: createGameFrame(
						createPixelFrame(themeContract.shadow.pixelColor),
						themeContract.shadow.pixelColor,
					),
					[crayonBeforeSelector]: createCrayonBeforeStyle(surface.background, surface.outline),
				} satisfies SelectorMap,
			},
			elevated: {
				backgroundColor: surface.background,
				boxShadow: themeContract.shadow.medium,
				selectors: {
					// The back plate stands in for the drop shadow, one step down and right.
					[gameThemeSelector]: createGameFrame(
						createPixelFrameRaised(themeContract.shadow.pixelColor),
						themeContract.shadow.pixelColor,
					),
					// The back plate reaches one more step past the frame on the right and bottom.
					[gameInsetSelector]: {
						marginRight: `calc(2 * ${PIXEL})`,
						marginBottom: `calc(2 * ${PIXEL})`,
					},
					[crayonBeforeSelector]: createCrayonBeforeStyle(surface.background, surface.outline, false),
				} satisfies SelectorMap,
			},
			filled: {
				backgroundColor: surface.backgroundElevated,
				selectors: {
					// The frame takes the fill color, so only the stepped corners show.
					[gameThemeSelector]: createGameFrame(
						createPixelFrame(surface.backgroundElevated),
						surface.backgroundElevated,
					),
					[crayonBeforeSelector]: createCrayonBeforeStyle(
						surface.backgroundElevated,
						surface.outline,
						false,
					),
				} satisfies SelectorMap,
			},
		},
	},

	defaultVariants: {
		variant: "outline",
	},
});

export type CardRootVariants = RecipeVariants<typeof root>;

export const header = style({
	display: "flex",
	flexDirection: "column",
	gap: themeContract.spacing.xxs,
});

export const title = style({
	margin: 0,
	fontSize: themeContract.typography.fontSize.large,
	lineHeight: themeContract.typography.lineHeight.large,
	fontWeight: themeContract.typography.fontWeight.semibold,
});

export const description = style({
	margin: 0,
	color: surface.textMuted,
});

export const content = style({});

export const footer = style({
	display: "flex",
	flexWrap: "wrap",
	alignItems: "center",
	gap: themeContract.spacing.xs,
});
