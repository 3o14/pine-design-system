import { globalStyle, style } from "@vanilla-extract/css";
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
} from "@/tokens/themes/gamePixel.css";

const surface = themeContract.color.surface;

// The card root carries the theme class itself, so overrides compound onto `&`.
const gameThemeSelector = themeSelector(gameThemes);
const crayonBeforeSelector = themeSelector(crayonThemes, "&::before");
/**
 * Crayon light. Its `surface.outline` (cream 300) and `backgroundElevated` (white) are nearly
 * white, so a card drawn with them disappears on a light page. The shell takes the neutral
 * border and surface colors instead. Each rule sits after the generic crayon one: both have
 * the same specificity, so the later one wins.
 * Dark mode keeps the surface tokens, which already stand apart from the dark page.
 */
const crayonLightBeforeSelector = themeSelector([crayonThemes[0]], "&::before");
const neutral = themeContract.color.neutral;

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

const crayonBase = createCrayonBaseStyle();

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
		// The pixel frame is drawn PIXEL outside the box, so inset the box by the same amount. Otherwise overflow: hidden parents clip the frame.
		[gameInsetSelector]: { margin: PIXEL },
		// The ::before shell draws the crayon fill and outline, so drop the straight CSS
		// background and border. This must outrank the variants' colors, so it keeps the theme
		// class's specificity.
		[themeSelector(crayonThemes)]: {
			background: "transparent",
			borderColor: "transparent",
		},
		// The rest of the crayon base stays at single-class specificity with `:where()`, so a
		// consumer's `overflow` (for media that follows the radius) in `className` still applies.
		[crayonThemes.map((theme) => `&:where(.${theme})`).join(", ")]: {
			overflow: crayonBase.overflow,
			filter: crayonBase.filter,
			position: crayonBase.position,
			isolation: crayonBase.isolation,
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
					[crayonLightBeforeSelector]: createCrayonBeforeStyle(surface.background, neutral.border),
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
					// White on a light page can't be seen, so light mode fills with the cream surface.
					[crayonLightBeforeSelector]: createCrayonBeforeStyle(neutral.surface, neutral.border, false),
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

// A link in the title is the documented way to make a card open a page. Without this it takes
// the browser's default blue, which fails contrast on dark cards and drops the title's look.
// The underline keeps it recognizable as a link without relying on color.
// `:where()` keeps these as defaults: any class on the consumer's link component wins.
globalStyle(`:where(${title}) a`, {
	color: "inherit",
	textDecorationLine: "underline",
	textDecorationThickness: "1px",
	textUnderlineOffset: "0.2em",
});

globalStyle(`:where(${title}) a:hover`, {
	textDecorationThickness: "2px",
});

globalStyle(`:where(${title}) a:focus-visible`, {
	// currentColor follows the title's text, so the ring shows in every theme and mode.
	outline: "2px solid currentColor",
	outlineOffset: "2px",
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
