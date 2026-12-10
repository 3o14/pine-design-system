import { createVar, style } from "@vanilla-extract/css";
import { recipe, type RecipeVariants } from "@vanilla-extract/recipes";
import { themeContract, zIndex, type ColorIntent, type SelectorMap } from "@/tokens";
import {
	crayonThemes,
	gameThemes,
	themeSelector,
} from "@/tokens/themes/themeSelector";
import {
	createCrayonAfterStyle,
	createCrayonBaseStyle,
	createCrayonBeforeBaseStyle,
	createCrayonBeforeStyle,
} from "@/tokens/themes/crayonTexture.css";
import {
	PIXEL,
	createPixelCornerFill,
	createPixelFrameRaised,
	pixelRoundedVars,
} from "@/tokens/themes/gamePixel.css";
import {
	intentIconGlyphColor,
	intentIconShapeColor,
} from "../shared/IntentIcon.css";

/**
 * Marks the toast portal element, which carries the theme class. Theme overrides are
 * scoped to it: portal > viewport > toast in the stack, and portal > viewport > positioner
 * > toast next to an anchor.
 */
export const portal = style({});

/** Space between expanded toasts, and between the viewport and the window edge. */
const gap = createVar();
/** How far each collapsed toast peeks out from behind the one in front of it. */
const peek = createVar();
/** Collapsed toasts shrink by 5% per step back in the stack. */
const scale = createVar();
/** Height every collapsed toast takes, so the stack lines up with the front toast. */
const collapsedHeight = createVar();
/** Moves the toast away from the anchored edge: -1 for a bottom stack, 1 for a top stack. */
const direction = createVar();
/** Color of the description, which is quieter than the title on the surface variant. */
const descriptionColor = createVar();
/** Fill and edge of an anchored toast's arrow, matching the toast's background and border. */
const arrowFill = createVar();
const arrowEdge = createVar();

/** Height of the first text line. The icon and the close button are centered in it. */
const firstLineHeight = `calc(${themeContract.typography.fontSize.medium} * ${themeContract.typography.lineHeight.medium})`;

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

const viewportBase = style({
	vars: {
		[gap]: themeContract.spacing.sm,
	},
	position: "fixed",
	zIndex: zIndex.toast,
	width: `min(360px, calc(100vw - 2 * ${themeContract.spacing.md}))`,
	margin: 0,
	padding: 0,
	outline: "none",
});

export const viewport = recipe({
	base: [
		viewportBase,
		{
			selectors: {
				// The pixel frame sits one step outside the toast and the back plate one more
				// below it, so widen the gap by both to keep the same space between frames.
				[themeSelector(gameThemes, "> &", portal)]: {
					vars: { [gap]: `calc(${themeContract.spacing.sm} + 3 * ${PIXEL})` },
				},
			},
		},
	],
	variants: {
		position: {
			"top-left": { top: themeContract.spacing.md, left: themeContract.spacing.md },
			"top-center": {
				top: themeContract.spacing.md,
				left: "50%",
				transform: "translateX(-50%)",
			},
			"top-right": { top: themeContract.spacing.md, right: themeContract.spacing.md },
			"bottom-left": { bottom: themeContract.spacing.md, left: themeContract.spacing.md },
			"bottom-center": {
				bottom: themeContract.spacing.md,
				left: "50%",
				transform: "translateX(-50%)",
			},
			"bottom-right": {
				bottom: themeContract.spacing.md,
				right: themeContract.spacing.md,
			},
		},
	},
});

export type ToastViewportVariants = NonNullable<RecipeVariants<typeof viewport>>;

// The toast sits in the viewport, which sits in the portal that carries the theme class.
const gameToast = themeSelector(gameThemes, `> :where(.${viewportBase}) > &`, portal);
const crayonToast = (pseudo = "") =>
	themeSelector(crayonThemes, `> :where(.${viewportBase}) > &${pseudo}`, portal);

/**
 * Game theme: a stepped pixel frame with a back plate, drawn with box-shadows instead of
 * the border and the blurred shadow. The plate lifts the toast off the page like a raised
 * button.
 */
const createGameFrame = (frameColor: string) => ({
	borderColor: "transparent",
	boxShadow: createPixelFrameRaised(frameColor),
	...createPixelCornerFill(frameColor),
});

type ToastStyleVariant = "surface" | "solid";

const INTENTS: ColorIntent[] = [
	"primary",
	"secondary",
	"success",
	"warning",
	"danger",
	"neutral",
];

/**
 * Colors for one variant and intent.
 *
 * On the surface variant only the icon takes the intent color, so a stack of toasts stays
 * calm. `foreground` is the intent color that stays readable on the page background.
 */
const createIntentStyle = (
	variant: ToastStyleVariant,
	intent: ColorIntent,
	crayonToastSelector: (pseudo?: string) => string,
) => {
	const color = themeContract.color[intent];

	if (variant === "solid") {
		return {
			backgroundColor: color.surface,
			borderColor: color.surface,
			color: color.text,
			vars: {
				[descriptionColor]: color.text,
				[arrowFill]: color.surface,
				[arrowEdge]: color.surface,
				// Inverted on the filled background so the icon stays visible.
				[intentIconShapeColor]: color.text,
				[intentIconGlyphColor]: color.surface,
			},
			selectors: {
				[crayonToastSelector("::before")]: createCrayonBeforeStyle(color.surface, color.border),
				// The crayon shell outlines the solid toast in the border color; so does the arrow.
				[crayonToastSelector()]: { vars: { [arrowEdge]: color.border } },
			} satisfies SelectorMap,
		};
	}

	return {
		vars: {
			[intentIconShapeColor]: color.foreground,
			[intentIconGlyphColor]: themeContract.color.surface.background,
		},
	};
};

const rootBase = style({
	vars: {
		[peek]: themeContract.spacing.sm,
		[scale]: "max(0, calc(1 - var(--toast-index) * 0.05))",
		[collapsedHeight]: "var(--toast-frontmost-height, var(--toast-height))",
		[direction]: "-1",
		[descriptionColor]: themeContract.color.surface.textMuted,
	},
	position: "absolute",
	left: 0,
	right: 0,
	boxSizing: "border-box",
	height: collapsedHeight,
	zIndex: "calc(1000 - var(--toast-index))",
	backgroundColor: themeContract.color.surface.background,
	border: `1px solid ${themeContract.color.surface.outline}`,
	borderRadius: themeContract.radius.medium,
	boxShadow: themeContract.shadow.large,
	color: themeContract.color.surface.text,
	fontFamily: themeContract.typography.fontFamily.sans,
	fontSize: themeContract.typography.fontSize.medium,
	lineHeight: themeContract.typography.lineHeight.medium,
	// Collapsed: each toast behind the front one shrinks and peeks out past it.
	transform: [
		"translateX(var(--toast-swipe-movement-x))",
		`translateY(calc(var(--toast-swipe-movement-y) + ${direction} * (var(--toast-index) * ${peek} + (1 - ${scale}) * ${collapsedHeight})))`,
		`scale(${scale})`,
	].join(" "),
	transition: `transform 0.5s ${EASE_OUT}, opacity 0.5s, height 0.15s`,
	selectors: {
		// Expanded (hover or focus): toasts spread out by their real heights.
		"&[data-expanded]": {
			height: "var(--toast-height)",
			transform: `translateX(var(--toast-swipe-movement-x)) translateY(calc(var(--toast-swipe-movement-y) + ${direction} * (var(--toast-offset-y) + var(--toast-index) * ${gap})))`,
		},
		// Text stays selectable, except while a swipe drags the toast.
		"&[data-swiping]": { userSelect: "none" },
		"&[data-starting-style], &[data-ending-style]": {
			opacity: 0,
			transform: `translateY(calc(${direction} * -150%))`,
		},
		// Toasts past the provider's limit stay mounted (and inert) but hidden.
		"&[data-limited]": { opacity: 0 },
		"&[data-ending-style][data-swipe-direction='up']": {
			transform: "translateY(calc(var(--toast-swipe-movement-y) - 150%))",
		},
		"&[data-ending-style][data-swipe-direction='down']": {
			transform: "translateY(calc(var(--toast-swipe-movement-y) + 150%))",
		},
		"&[data-ending-style][data-swipe-direction='left']": {
			transform: "translateX(calc(var(--toast-swipe-movement-x) - 150%))",
		},
		"&[data-ending-style][data-swipe-direction='right']": {
			transform: "translateX(calc(var(--toast-swipe-movement-x) + 150%))",
		},
		// Bridges the gap to the next toast, so the stack stays expanded while the
		// pointer moves between toasts.
		"&::after": {
			content: '""',
			position: "absolute",
			top: "100%",
			left: 0,
			width: "100%",
			height: `calc(${gap} + 1px)`,
		},
		"&:focus-visible": {
			outline: `2px solid ${themeContract.color.primary.foreground}`,
			outlineOffset: "2px",
		},
		[gameToast]: {
			// The front toast's frame and back plate cover two steps of the one behind it.
			vars: {
				...pixelRoundedVars.medium.vars,
				[peek]: `calc(${themeContract.spacing.sm} + 2 * ${PIXEL})`,
			},
			...createGameFrame(themeContract.shadow.pixelColor),
			borderRadius: 0,
		},
		// The ::before shell draws the crayon outline, so drop the straight CSS border.
		[crayonToast()]: {
			...createCrayonBaseStyle(),
			position: "absolute",
			borderColor: "transparent",
			// The bumpy shell is not a rectangle, so a box-shadow would show its corners.
			boxShadow: "none",
		},
		[crayonToast("::before")]: {
			...createCrayonBeforeBaseStyle(),
			...createCrayonBeforeStyle(
				themeContract.color.surface.background,
				themeContract.color.surface.outline,
			),
		},
		// The texture is a later pseudo-element here, since ::after bridges the gap.
	},
	"@media": {
		// Without motion the toasts still fade, but jump to their place instead of sliding.
		"(prefers-reduced-motion: reduce)": {
			transition: "opacity 0.2s, height 0.15s",
		},
	},
});

export const root = recipe({
	base: rootBase,

	variants: {
		variant: {
			surface: {},
			solid: {},
		},
		intent: {
			primary: {},
			secondary: {},
			success: {},
			warning: {},
			danger: {},
			neutral: {},
		},
		/** Which edge the stack grows from. */
		edge: {
			top: {
				vars: { [direction]: "1" },
				top: 0,
				transformOrigin: "top center",
			},
			bottom: {
				bottom: 0,
				transformOrigin: "bottom center",
			},
		},
	},

	compoundVariants: (["surface", "solid"] as const).flatMap((variant) =>
		INTENTS.map((intent) => ({
			variants: { variant, intent },
			style: createIntentStyle(variant, intent, crayonToast),
		})),
	),

	defaultVariants: {
		variant: "surface",
		intent: "primary",
		edge: "bottom",
	},
});

export type ToastRootVariants = NonNullable<RecipeVariants<typeof root>>;

export const content = style({
	position: "relative",
	zIndex: 1,
	display: "flex",
	alignItems: "flex-start",
	gap: themeContract.spacing.sm,
	boxSizing: "border-box",
	height: "100%",
	padding: themeContract.spacing.md,
	overflow: "hidden",
	transition: "opacity 0.25s",
	selectors: {
		// Content of a collapsed toast behind the front one is hidden, since only its edge shows.
		"&[data-behind]": { opacity: 0 },
		"&[data-expanded]": { opacity: 1 },
	},
});

/** Crayon texture, drawn as its own layer since the toast's ::after bridges the gap. */
export const texture = style({
	display: "none",
	selectors: {
		[themeSelector(
			crayonThemes,
			`> :where(.${viewportBase}) > :where(.${rootBase}) > &`,
			portal,
		)]: {
			...createCrayonAfterStyle(),
			display: "block",
		},
	},
});

export const icon = style({
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	flexShrink: 0,
	// The width of the default icon, so the text lines up when a promise toast swaps its
	// 16px spinner for the icon. Wider custom icons still get their own width.
	minWidth: "20px",
	height: firstLineHeight,
});

export const text = style({
	display: "flex",
	flexDirection: "column",
	gap: themeContract.spacing.xxs,
	flex: 1,
	// Lets long words wrap instead of pushing the close button out of the toast.
	minWidth: 0,
	overflowWrap: "anywhere",
});

export const title = style({
	margin: 0,
	fontSize: themeContract.typography.fontSize.medium,
	lineHeight: themeContract.typography.lineHeight.medium,
	fontWeight: themeContract.typography.fontWeight.semibold,
});

export const description = style({
	margin: 0,
	color: descriptionColor,
	fontSize: themeContract.typography.fontSize.small,
	lineHeight: themeContract.typography.lineHeight.small,
	fontWeight: themeContract.typography.fontWeight.regular,
});

export const action = style({
	alignSelf: "flex-start",
	marginTop: themeContract.spacing.xs,
	padding: `${themeContract.spacing.xxs} ${themeContract.spacing.sm}`,
	border: "1px solid color-mix(in srgb, currentColor 40%, transparent)",
	borderRadius: themeContract.radius.small,
	background: "transparent",
	color: "inherit",
	font: "inherit",
	fontSize: themeContract.typography.fontSize.small,
	lineHeight: themeContract.typography.lineHeight.small,
	fontWeight: themeContract.typography.fontWeight.semibold,
	cursor: "pointer",
	transition: "background-color 0.15s ease-in-out",
	":hover": {
		backgroundColor: "color-mix(in srgb, currentColor 12%, transparent)",
	},
	":focus-visible": {
		outline: "2px solid currentColor",
		outlineOffset: "1px",
	},
});

export const closeButton = style({
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	flexShrink: 0,
	width: firstLineHeight,
	height: firstLineHeight,
	// Pulls the button into the padding so its icon lines up with the toast's edge.
	marginRight: `calc(-1 * ${themeContract.spacing.xxs})`,
	padding: 0,
	border: "none",
	borderRadius: themeContract.radius.small,
	background: "transparent",
	color: "inherit",
	cursor: "pointer",
	transition: "background-color 0.15s ease-in-out",
	":hover": {
		backgroundColor: "color-mix(in srgb, currentColor 12%, transparent)",
	},
	":focus-visible": {
		outline: "2px solid currentColor",
		outlineOffset: "1px",
	},
});

/** Holds the anchored toasts. Each one is placed by its own positioner. */
export const anchoredViewport = style({
	outline: "none",
});

export const anchoredPositioner = style({
	zIndex: zIndex.toast,
	selectors: {
		// The anchor is scrolled out of view, so the arrow would point at nothing.
		"&[data-anchor-hidden]": { visibility: "hidden" },
	},
});

// The toast sits in its positioner, in the viewport, in the portal that carries the theme.
const anchoredParents = `> :where(.${anchoredViewport}) > :where(.${anchoredPositioner}) >`;
const anchoredPath = `${anchoredParents} &`;
/**
 * Margin of a game anchored toast, which the positioner's 11px adds to. The tail's tip
 * reaches 4 steps past the box, and its back plate one more; game controls draw their own
 * frame and back plate up to 2 steps past theirs. So the tip stays at least 3px clear of
 * the anchor's frame on every side.
 */
const GAME_ANCHORED_MARGIN = `calc(4 * ${PIXEL})`;

const gameAnchoredToast = themeSelector(gameThemes, anchoredPath, portal);
const crayonAnchoredToast = (pseudo = "") =>
	themeSelector(crayonThemes, `${anchoredPath}${pseudo}`, portal);

const anchoredRootBase = style({
	vars: {
		[descriptionColor]: themeContract.color.surface.textMuted,
		[arrowFill]: themeContract.color.surface.background,
		[arrowEdge]: themeContract.color.surface.outline,
	},
	position: "relative",
	boxSizing: "border-box",
	width: "max-content",
	maxWidth: `min(320px, calc(100vw - 2 * ${themeContract.spacing.md}))`,
	backgroundColor: themeContract.color.surface.background,
	border: `1px solid ${themeContract.color.surface.outline}`,
	borderRadius: themeContract.radius.medium,
	boxShadow: themeContract.shadow.medium,
	color: themeContract.color.surface.text,
	fontFamily: themeContract.typography.fontFamily.sans,
	fontSize: themeContract.typography.fontSize.medium,
	lineHeight: themeContract.typography.lineHeight.medium,
	// Grows out of the arrow, which points at the anchor.
	transformOrigin: "var(--transform-origin)",
	transition: "opacity 150ms ease, transform 150ms ease",
	selectors: {
		"&[data-starting-style], &[data-ending-style]": {
			opacity: 0,
			transform: "scale(0.95)",
		},
		"&:focus-visible": {
			outline: `2px solid ${themeContract.color.primary.foreground}`,
			outlineOffset: "2px",
		},
		[gameAnchoredToast]: {
			vars: pixelRoundedVars.medium.vars,
			...createGameFrame(themeContract.shadow.pixelColor),
			borderRadius: 0,
			// Keeps the frame, its back plate, and the pixel tail off the anchor.
			margin: GAME_ANCHORED_MARGIN,
		},
		[crayonAnchoredToast()]: {
			...createCrayonBaseStyle(),
			position: "relative",
			borderColor: "transparent",
			boxShadow: "none",
		},
		[crayonAnchoredToast("::before")]: {
			...createCrayonBeforeBaseStyle(),
			...createCrayonBeforeStyle(
				themeContract.color.surface.background,
				themeContract.color.surface.outline,
			),
		},
	},
	"@media": {
		"(prefers-reduced-motion: reduce)": {
			transition: "opacity 150ms ease",
		},
	},
});

/** A toast next to its anchor: as wide as its content, with an arrow pointing at the anchor. */
export const anchoredRoot = recipe({
	base: anchoredRootBase,
	variants: {
		variant: {
			surface: {},
			solid: {},
		},
		intent: {
			primary: {},
			secondary: {},
			success: {},
			warning: {},
			danger: {},
			neutral: {},
		},
	},
	compoundVariants: (["surface", "solid"] as const).flatMap((variant) =>
		INTENTS.map((intent) => ({
			variants: { variant, intent },
			style: createIntentStyle(variant, intent, crayonAnchoredToast),
		})),
	),
	defaultVariants: {
		variant: "surface",
		intent: "primary",
	},
});

export type ToastAnchoredRootVariants = NonNullable<RecipeVariants<typeof anchoredRoot>>;

export const anchoredContent = style({
	position: "relative",
	zIndex: 1,
	display: "flex",
	alignItems: "flex-start",
	gap: themeContract.spacing.sm,
	padding: `${themeContract.spacing.sm} ${themeContract.spacing.md}`,
});

/** Crayon texture of an anchored toast, drawn above the shell like the stack's. */
export const anchoredTexture = style({
	display: "none",
	selectors: {
		[themeSelector(
			crayonThemes,
			`${anchoredParents} :where(.${anchoredRootBase}) > &`,
			portal,
		)]: {
			...createCrayonAfterStyle(),
			display: "block",
		},
	},
});

const gameArrowPath = `${anchoredParents} :where(.${anchoredRootBase}) > &`;
const gameArrow = themeSelector(gameThemes, gameArrowPath, portal);
const gameArrowSide = (side: "top" | "right" | "bottom" | "left") =>
	themeSelector(gameThemes, `${gameArrowPath}[data-side='${side}']`, portal);

/**
 * Game theme tail: a stepped triangle of pixel cells instead of the turned square, whose
 * diagonal edges don't fit the pixel frame. The arrow element is the cell where the tail
 * meets the frame, and box-shadows paint the other cells, given as [column, row] steps
 * from it: `fill` in the toast's background, opening the frame, and `edge` in the frame
 * color. Tails on the bottom and right edges also carry the back plate, one step
 * down-right, as the frame does; on the top and left edges the tail hides it.
 */
const createPixelTail = (fill: [number, number][], edge: [number, number][]) =>
	[
		...fill.map((cell) => [cell, arrowFill] as const),
		...edge.map((cell) => [cell, themeContract.shadow.pixelColor] as const),
	]
		.map(([[x, y], color]) => `calc(${x} * ${PIXEL}) calc(${y} * ${PIXEL}) 0 0 ${color}`)
		.join(", ");

/**
 * A square turned 45 degrees, half inside the toast. Base UI centers it along the edge;
 * the offset from the edge and the two outer borders depend on the side.
 */
export const arrow = style({
	boxSizing: "border-box",
	width: "10px",
	height: "10px",
	backgroundColor: arrowFill,
	transform: "rotate(45deg)",
	selectors: {
		"&[data-side='top']": {
			bottom: "-5px",
			borderRight: `1px solid ${arrowEdge}`,
			borderBottom: `1px solid ${arrowEdge}`,
		},
		"&[data-side='bottom']": {
			top: "-5px",
			borderTop: `1px solid ${arrowEdge}`,
			borderLeft: `1px solid ${arrowEdge}`,
		},
		"&[data-side='left']": {
			right: "-5px",
			borderTop: `1px solid ${arrowEdge}`,
			borderRight: `1px solid ${arrowEdge}`,
		},
		"&[data-side='right']": {
			left: "-5px",
			borderBottom: `1px solid ${arrowEdge}`,
			borderLeft: `1px solid ${arrowEdge}`,
		},
		[gameArrow]: {
			width: PIXEL,
			height: PIXEL,
			border: "none",
			transform: "none",
		},
		// Each tail sits on the frame, one step outside the box and its 1px border. Base UI
		// places the arrow from the positioner's edge, which the margin moves the toast off,
		// so the tail moves back by the margin and the border to point at the anchor.
		[gameArrowSide("top")]: {
			bottom: `calc(-${PIXEL} - 1px)`,
			translate: `calc(-1 * ${GAME_ANCHORED_MARGIN} - 1px) 0`,
			boxShadow: createPixelTail(
				[[-2, 0], [-1, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]],
				[
					[-2, 1], [2, 1], [-1, 2], [1, 2], [0, 3],
					// Back plate
					[3, 1], [2, 2], [3, 2], [1, 3], [2, 3], [1, 4],
				],
			),
		},
		[gameArrowSide("bottom")]: {
			top: `calc(-${PIXEL} - 1px)`,
			translate: `calc(-1 * ${GAME_ANCHORED_MARGIN} - 1px) 0`,
			boxShadow: createPixelTail(
				[[-2, 0], [-1, 0], [1, 0], [2, 0], [-1, -1], [0, -1], [1, -1], [0, -2]],
				[[-2, -1], [2, -1], [-1, -2], [1, -2], [0, -3]],
			),
		},
		[gameArrowSide("left")]: {
			right: `calc(-${PIXEL} - 1px)`,
			translate: `0 calc(-1 * ${GAME_ANCHORED_MARGIN} - 1px)`,
			boxShadow: createPixelTail(
				[[0, -2], [0, -1], [0, 1], [0, 2], [1, -1], [1, 0], [1, 1], [2, 0]],
				[
					[1, -2], [1, 2], [2, -1], [2, 1], [3, 0],
					// Back plate
					[1, 3], [2, 2], [2, 3], [3, 1], [3, 2], [4, 1],
				],
			),
		},
		[gameArrowSide("right")]: {
			left: `calc(-${PIXEL} - 1px)`,
			translate: `0 calc(-1 * ${GAME_ANCHORED_MARGIN} - 1px)`,
			boxShadow: createPixelTail(
				[[0, -2], [0, -1], [0, 1], [0, 2], [-1, -1], [-1, 0], [-1, 1], [-2, 0]],
				[[-1, -2], [-1, 2], [-2, -1], [-2, 1], [-3, 0]],
			),
		},
	},
});
