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
 * Game theme: the square never rotates, so it can't spill out of its box as a diamond.
 * Instead the highlighted edge walks around the square in eight steps.
 */
const sides = (top: boolean, right: boolean, bottom: boolean, left: boolean) => ({
	borderTopColor: top ? arcColor : trackColor,
	borderRightColor: right ? arcColor : trackColor,
	borderBottomColor: bottom ? arcColor : trackColor,
	borderLeftColor: left ? arcColor : trackColor,
});

const chase = keyframes({
	"0%, 100%": sides(true, false, false, false),
	"12.5%": sides(true, true, false, false),
	"25%": sides(false, true, false, false),
	"37.5%": sides(false, true, true, false),
	"50%": sides(false, false, true, false),
	"62.5%": sides(false, false, true, true),
	"75%": sides(false, false, false, true),
	"87.5%": sides(true, false, false, true),
});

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
		[gameThemeSelector]: {
			borderRadius: 0,
			animation: `${chase} 0.8s step-end infinite`,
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
				// Repeat the game selector so it outranks the game chase animation above.
				[gameThemeSelector]: {
					animation: reducedMotionAnimation,
				},
			},
		},
	},
});

export const ring = recipe({
	base: ringBase,

	variants: {
		size: {
			small: { width: "16px", height: "16px", vars: { [ringWidth]: "2px" } },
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
