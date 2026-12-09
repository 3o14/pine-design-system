import { style, keyframes } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";
import { themeContract, type ColorIntent } from "@/tokens";
import {
	basicThemes,
	crayonThemes,
	gameThemes,
	themeSelector,
} from "@/tokens/themes/themeSelector";
import {
	createCrayonBaseStyle,
	createCrayonBeforeBaseStyle,
	createCrayonBeforeStyle,
	createCrayonAfterStyle,
} from "@/tokens/themes/crayonTexture.css";
import { PIXEL } from "@/tokens/themes/gamePixel.css";

/** Number of cells the game theme splits the bar into. Each cell is 10% of the range */
export const GAME_CELL_COUNT = 10;

/**
 * Inline custom property that carries the number of filled game cells. ProgressBar sets it
 * next to the inline width, and the game theme caps the indicator at that many cells.
 */
export const gameCellsProperty = "--pie-progress-cells";

/** Gap between game cells. One pixel step, matching the game pixel frame */
const GAME_CELL_GAP = PIXEL;

/**
 * Distance from one game cell to the next, for a track `trackWidth` wide. Each cell carries
 * the gap after it, so the pitch spans the track plus one gap: the last cell's gap then
 * falls just outside the track, and the cells sit flush with the frame on both ends.
 */
const gameCellPitch = (trackWidth: string) =>
	`((${trackWidth} + ${GAME_CELL_GAP}) / ${GAME_CELL_COUNT})`;

/**
 * Cuts a continuous bar into cells. Each mask tile is one cell pitch wide and leaves its
 * last GAME_CELL_GAP transparent, so cells repeat with a gap between them.
 * Written as longhands: the build adds -webkit- prefixes to mask longhands for older
 * browsers, but not to the `mask` shorthand.
 */
const gameCellMask = (cellWidth: string) =>
	({
		maskImage: `linear-gradient(to right, #000 calc(100% - ${GAME_CELL_GAP}), transparent 0)`,
		maskPosition: "0 0",
		maskSize: `${cellWidth} 100%`,
		maskRepeat: "repeat-x",
	}) as const;

export const root = style({
	display: "flex",
	flexDirection: "column",
	gap: themeContract.spacing.xs,
	width: "100%",
	fontFamily: themeContract.typography.fontFamily.sans,
});

export const header = style({
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	gap: themeContract.spacing.sm,
});

export const label = style({
	fontSize: themeContract.typography.fontSize.small,
	lineHeight: themeContract.typography.lineHeight.small,
	fontWeight: themeContract.typography.fontWeight.medium,
	color: themeContract.color.surface.text,
});

export const value = style({
	fontSize: themeContract.typography.fontSize.small,
	lineHeight: themeContract.typography.lineHeight.small,
	fontWeight: themeContract.typography.fontWeight.medium,
	color: themeContract.color.surface.textMuted,
	fontVariantNumeric: "tabular-nums",
});

/**
 * Game theme empty cells. They are painted on ::before, not on the track, because a mask on
 * the track would also cut away its pixel frame (a box-shadow).
 */
const gameEmptyCells = (color: string) => ({
	content: '""',
	position: "absolute",
	inset: 0,
	backgroundColor: color,
	...gameCellMask(`calc${gameCellPitch("100%")}`),
}) as const;

const trackBase = style({
	position: "relative",
	width: "100%",
	overflow: "hidden",
	backgroundColor: themeContract.color.neutral.weak,
	selectors: {
		// In dark themes neutral.weak is tuned to sit close to black for text-on-weak contrast
		// (Button/Badge), so on this text-free track it nearly disappears into a dark page.
		// Use a regular neutral step, which already stands out from the page. Game dark gets
		// the same step on its empty cells (::before) below, since its track is transparent.
		[themeSelector([basicThemes[1]], "> &", root)]: {
			backgroundColor: themeContract.color.neutral.surfaceActive,
		},
		[themeSelector(gameThemes, "> &", root)]: {
			borderRadius: 0,
			boxShadow: themeContract.shadow.pixelBox,
			margin: themeContract.shadow.pixelBoxMargin,
			// The cells live on ::before and the indicator, so the track itself stays clear.
			backgroundColor: "transparent",
			// Lets the indicator size its cell mask from the track width (cqi).
			containerType: "inline-size",
		},
		// neutral.weak nearly disappears on a white page, which would hide the empty cells.
		[themeSelector([gameThemes[0]], "> &::before", root)]: gameEmptyCells(
			themeContract.color.neutral.border,
		),
		[themeSelector([gameThemes[1]], "> &::before", root)]: gameEmptyCells(
			themeContract.color.neutral.surfaceActive,
		),
		[themeSelector(crayonThemes, "> &", root)]: {
			...createCrayonBaseStyle(),
			overflow: "hidden",
			backgroundColor: "transparent",
		},
		[themeSelector([crayonThemes[0]], "> &::before", root)]: {
			...createCrayonBeforeBaseStyle(),
			...createCrayonBeforeStyle(
				themeContract.color.neutral.weak,
				themeContract.color.neutral.border,
				false
			),
		},
		[themeSelector([crayonThemes[1]], "> &::before", root)]: {
			...createCrayonBeforeBaseStyle(),
			...createCrayonBeforeStyle(
				themeContract.color.neutral.surface,
				themeContract.color.neutral.border,
				false
			),
		},
		[themeSelector(crayonThemes, "> &::after", root)]: {
			...createCrayonAfterStyle(),
		},
	},
});

export const track = recipe({
	base: trackBase,

	variants: {
		size: {
			small: { height: "4px", borderRadius: "2px" },
			medium: { height: "8px", borderRadius: "4px" },
			large: { height: "12px", borderRadius: "6px" },
		},
	},

	defaultVariants: {
		size: "medium",
	},
});

const indeterminateSlide = keyframes({
	"0%": { left: "-40%" },
	"100%": { left: "100%" },
});

/** Cells lit at once in the game indeterminate animation */
const GAME_INDETERMINATE_CELLS = 3;
/** Cell pitch measured against the track, for the indicator's offsets and widths */
const indicatorCellPitch = gameCellPitch("100%");

/**
 * Game indeterminate: a group of lit cells walks in from the left and out on the right.
 * Paired with steps(), every frame moves the group by exactly one cell.
 */
const gameIndeterminateWalk = keyframes({
	"0%": { left: `calc(-${GAME_INDETERMINATE_CELLS} * ${indicatorCellPitch})` },
	"100%": { left: `calc(${GAME_CELL_COUNT} * ${indicatorCellPitch})` },
});
/** One frame per cell position, from fully outside on the left to the last cell */
const gameIndeterminateSteps = GAME_CELL_COUNT + GAME_INDETERMINATE_CELLS;

/** Path from the root, which carries the theme class, to the indicator inside the track. */
const indicatorPath = `> :where(.${trackBase}) > &`;

/** Reduced motion: a static, half-faded full bar that still reads as "in progress" */
const reducedMotionIndeterminate = {
	animation: "none",
	width: "100%",
	opacity: 0.5,
} as const;

const indicatorBase = style({
	position: "absolute",
	insetBlock: 0,
	left: 0,
	height: "100%",
	borderRadius: "inherit",
	transition: "width 0.3s ease",
	selectors: {
		"&[data-indeterminate]": {
			width: "40%",
			animation: `${indeterminateSlide} 1.2s ease-in-out infinite`,
		},
		[themeSelector(gameThemes, indicatorPath, root)]: {
			borderRadius: 0,
			// Cells switch on at once; a growing width would slide through the gaps.
			transition: "none",
			// Caps the inline width at the last whole cell, so a partly filled cell never shows.
			maxWidth: `calc(var(${gameCellsProperty}) * ${indicatorCellPitch})`,
			// Sized from the track (100cqi), so the cells line up with the empty cells behind.
			// Percentages in max-width, width and left also resolve against the track.
			...gameCellMask(`calc${gameCellPitch("100cqi")}`),
		},
		[themeSelector(gameThemes, `${indicatorPath}[data-indeterminate]`, root)]: {
			width: `calc(${GAME_INDETERMINATE_CELLS} * ${indicatorCellPitch})`,
			animation: `${gameIndeterminateWalk} ${gameIndeterminateSteps * 100}ms steps(${gameIndeterminateSteps}, jump-end) infinite`,
		},
		[themeSelector(crayonThemes, indicatorPath, root)]: {
			...createCrayonBaseStyle(),
			backgroundColor: "transparent",
		},
		[themeSelector(crayonThemes, `${indicatorPath}::before`, root)]: {
			...createCrayonBeforeBaseStyle(),
		},
	},
	"@media": {
		"(prefers-reduced-motion: reduce)": {
			selectors: {
				"&[data-indeterminate]": reducedMotionIndeterminate,
				// Repeat the game selector so it outranks the game walk animation above.
				[themeSelector(gameThemes, `${indicatorPath}[data-indeterminate]`, root)]:
					reducedMotionIndeterminate,
			},
		},
	},
});

/**
 * Builds the crayon ::before fill selectors for a given intent.
 */
const crayonFill = (intent: ColorIntent) => {
	const color = themeContract.color[intent];
	return {
		[themeSelector(crayonThemes, `${indicatorPath}::before`, root)]:
			createCrayonBeforeStyle(color.surface, color.border, false),
	};
};

export const indicator = recipe({
	base: indicatorBase,

	variants: {
		intent: {
			primary: {
				backgroundColor: themeContract.color.primary.surface,
				selectors: crayonFill("primary"),
			},
			secondary: {
				backgroundColor: themeContract.color.secondary.surface,
				selectors: crayonFill("secondary"),
			},
			success: {
				backgroundColor: themeContract.color.success.surface,
				selectors: crayonFill("success"),
			},
			warning: {
				backgroundColor: themeContract.color.warning.surface,
				selectors: crayonFill("warning"),
			},
			danger: {
				backgroundColor: themeContract.color.danger.surface,
				selectors: crayonFill("danger"),
			},
			neutral: {
				backgroundColor: themeContract.color.neutral.surface,
				selectors: {
					...crayonFill("neutral"),
					// neutral.surface is lighter than the empty cells in game light and darker
					// in game dark, so filled cells would read as empty. Use textMuted, as Spinner does.
					[themeSelector(gameThemes, indicatorPath, root)]: {
						backgroundColor: themeContract.color.surface.textMuted,
					},
				},
			},
		},
	},

	defaultVariants: {
		intent: "primary",
	},
});
