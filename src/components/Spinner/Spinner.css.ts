import { style, keyframes, createVar } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";
import { themeContract } from "@/tokens";
import {
	crayonThemes,
	gameThemes,
	themeSelector,
} from "@/tokens/themes/themeSelector";
import {
	crayonBumpyShellBefore,
	crayonGrainBackgroundImage,
	crayonTextureBackgroundImage,
} from "@/tokens/themes/crayonTexture.css";
import {
	RING_CELLS,
	arcCells,
	arcKeyframes,
	cellMask,
	ditherCells,
} from "./pixelRing";

/** Intent color of the arc, set per variant. */
const intentColor = createVar();
/** Color actually painted on the moving arc: the intent color, or a system color in forced colors. */
const arcColor = createVar();
/** Color of the track (the rest of the ring). */
const trackColor = createVar();
/** Ring thickness, set per size; the crayon texture overlay is masked to it. */
const ringWidth = createVar();

const spin = keyframes({
	from: { transform: "rotate(0deg)" },
	to: { transform: "rotate(360deg)" },
});

/**
 * Game theme: a pixel ring (see pixelRing.ts). The arc never rotates; it moves one ring
 * cell per frame. One cell is the ring width, which each size already sets.
 */
const walkArc = keyframes(arcKeyframes(ringWidth));

/** Reduced motion: no rotation or travel, only a slow fade that still signals activity. */
const pulse = keyframes({
	"0%, 100%": { opacity: 1 },
	"50%": { opacity: 0.4 },
});

const reducedMotionAnimation = `${pulse} 2s ease-in-out infinite`;

export const root = style({
	display: "inline-flex",
	alignItems: "center",
	justifyContent: "center",
	flexShrink: 0,
	verticalAlign: "middle",
	// Contains the absolutely positioned visually hidden label.
	position: "relative",
});

/** Matches a ring whose own Spinner root carries a game theme class (root > ring). */
const gameThemeSelector = themeSelector(gameThemes, "> &", root);
/** Matches a ring whose own Spinner root carries a crayon theme class (root > ring). */
const crayonThemeSelector = themeSelector(crayonThemes, "> &", root);

const ringBase = style({
	vars: {
		// The track uses neutral.border; neutral.weak/surface disappear into light and dark
		// backgrounds on a thin ring, while the border token stands out in every theme.
		[trackColor]: themeContract.color.neutral.border,
		[arcColor]: intentColor,
	},
	display: "block",
	boxSizing: "border-box",
	borderStyle: "solid",
	borderRadius: "50%",
	borderWidth: ringWidth,
	borderColor: trackColor,
	borderTopColor: arcColor,
	animation: `${spin} 0.8s linear infinite`,
	selectors: {
		// The ring is drawn by two masked layers, so the border and rotation are dropped.
		[gameThemeSelector]: {
			position: "relative",
			borderStyle: "none",
			animation: "none",
		},
		// Track: a dithered ring. Small replaces it with a solid one (see the size variants).
		[themeSelector(gameThemes, "> &::before", root)]: {
			content: '""',
			position: "absolute",
			inset: 0,
			backgroundColor: trackColor,
			...cellMask(ditherCells(), ringWidth),
		},
		// Arc: ARC_LENGTH cell layers that the keyframes move around the ring.
		[themeSelector(gameThemes, "> &::after", root)]: {
			content: '""',
			position: "absolute",
			inset: 0,
			backgroundColor: arcColor,
			...cellMask(arcCells(0), ringWidth),
			animation: `${walkArc} 1s step-end infinite`,
		},
		// Crayon theme: a hand-drawn, slightly lopsided ring with the shared bumpy edge.
		[crayonThemeSelector]: {
			position: "relative",
			isolation: "isolate",
			borderRadius: "52% 48% 50% 46% / 46% 52% 48% 54%",
			filter: crayonBumpyShellBefore.filter,
		},
		// Paper fiber and wax grain over the stroke only. The overlay covers the ring's
		// border box, and the mask cuts out the content box so the center stays clear.
		[themeSelector(crayonThemes, "> &::after", root)]: {
			content: '""',
			position: "absolute",
			inset: `calc(-1 * ${ringWidth})`,
			padding: ringWidth,
			borderRadius: "inherit",
			pointerEvents: "none",
			backgroundImage: `${crayonTextureBackgroundImage}, ${crayonGrainBackgroundImage}`,
			backgroundSize: "auto, 3px 3px",
			mixBlendMode: "overlay",
			opacity: 0.8,
			mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
			maskComposite: "exclude",
		},
	},
	"@media": {
		// Forced colors paint every border side the same system color, which hides the arc
		// and makes the spinner look static. Use two distinct system colors instead.
		"(forced-colors: active)": {
			vars: {
				[trackColor]: "GrayText",
				[arcColor]: "CanvasText",
			},
			forcedColorAdjust: "none",
		},
		"(prefers-reduced-motion: reduce)": {
			animation: reducedMotionAnimation,
			selectors: {
				// Repeat the game selector so it outranks the game animation reset above.
				[gameThemeSelector]: {
					animation: reducedMotionAnimation,
				},
				// The arc holds its first frame; the pulse alone signals activity.
				[themeSelector(gameThemes, "> &::after", root)]: {
					animation: "none",
				},
			},
		},
	},
});

export const ring = recipe({
	base: ringBase,

	variants: {
		size: {
			small: {
				width: "16px",
				height: "16px",
				vars: { [ringWidth]: "2px" },
				selectors: {
					// At 2px cells the dither reads as noise, so small uses a solid track.
					[themeSelector(gameThemes, "> &::before", root)]: cellMask(
						RING_CELLS,
						ringWidth,
					),
				},
			},
			medium: { width: "24px", height: "24px", vars: { [ringWidth]: "3px" } },
			large: { width: "32px", height: "32px", vars: { [ringWidth]: "4px" } },
		},
		intent: {
			primary: { vars: { [intentColor]: themeContract.color.primary.surface } },
			secondary: { vars: { [intentColor]: themeContract.color.secondary.surface } },
			success: { vars: { [intentColor]: themeContract.color.success.surface } },
			warning: { vars: { [intentColor]: themeContract.color.warning.surface } },
			danger: { vars: { [intentColor]: themeContract.color.danger.surface } },
			// neutral.surface is nearly the track color and hides the arc, so use textMuted.
			neutral: { vars: { [intentColor]: themeContract.color.surface.textMuted } },
			// Follows the parent's text color so the arc contrasts with any filled surface,
			// such as a solid button; the track is the same color faded.
			current: {
				vars: {
					[intentColor]: "currentColor",
					[trackColor]: "color-mix(in srgb, currentColor 30%, transparent)",
				},
				"@supports": {
					// Without color-mix the track would fall back to currentColor and hide the
					// arc, so drop the track and let the arc alone show the motion.
					"not (color: color-mix(in srgb, red, red))": {
						vars: { [trackColor]: "transparent" },
					},
				},
			},
		},
	},

	defaultVariants: {
		size: "medium",
		intent: "primary",
	},
});

// Text that is hidden on screen but read by screen readers.
export const visuallyHidden = style({
	position: "absolute",
	width: "1px",
	height: "1px",
	padding: 0,
	margin: "-1px",
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	border: 0,
});
