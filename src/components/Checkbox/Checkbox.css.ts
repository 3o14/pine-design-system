import { style, keyframes } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";
import { themeContract, type ColorIntent, type SelectorMap } from "@/tokens";
import {
	crayonThemes,
	gameThemes,
	themeSelector,
} from "@/tokens/themes/themeSelector";
import {
	crayonBumpyShellBefore,
	crayonTextureBackgroundImage,
	crayonGrainBackgroundImage,
} from "@/tokens/themes/crayonTexture.css";

const checkmark = keyframes({
	"0%": {
		strokeDashoffset: 16,
	},
	"100%": {
		strokeDashoffset: 0,
	},
});

/**
 * Creates crayon theme ::before pseudo-element style
 */
const createCrayonBeforeStyle = (
	background: string,
	borderColor: string,
	hasBorder = true,
) => ({
	...crayonBumpyShellBefore,
	background,
	...(hasBorder && { boxShadow: `inset 0 0 0 2px ${borderColor}` }),
});

/**
 * Creates theme-specific selectors for a given checkbox intent
 */
const createThemeSelectors = (intent: ColorIntent): SelectorMap => {
	const color = themeContract.color[intent];
	const selectors: SelectorMap = {};

	// Crayon theme: unchecked - weak background + bumpy border
	selectors[themeSelector(crayonThemes, "> &::before", container)] =
		createCrayonBeforeStyle(color.weak, color.border);

	// Crayon theme: checked - surface fill + bumpy border
	selectors[themeSelector(crayonThemes, "> &[data-checked]::before", container)] = {
		background: color.surface,
		boxShadow: `inset 0 0 0 2px ${color.foreground}`,
	};

	return selectors;
};

export const container = style({
	display: "inline-flex",
	alignItems: "center",
	gap: themeContract.spacing.xs,
	cursor: "pointer",
	userSelect: "none",
	selectors: {
		"&:has(input:disabled)": {
			cursor: "not-allowed",
			opacity: 0.5,
		},
	},
});

export const checkboxRoot = style({
	all: "unset",
});

// The theme class sits on the container label: label > button > indicator > svg.
const checkboxBase = style({
	position: "relative",
	display: "inline-flex",
	alignItems: "center",
	justifyContent: "center",
	flexShrink: 0,
	border: "2px solid",
	borderRadius: themeContract.radius.small,
	transition: "all 0.2s ease-in-out",
	backgroundColor: "transparent",
	boxSizing: "border-box",
	selectors: {
		"&:focus-visible": {
			outline: `2px solid ${themeContract.color.primary.foreground}`,
			outlineOffset: "2px",
		},
		"&:disabled": {
			cursor: "not-allowed",
		},
		[themeSelector(gameThemes, "> &", container)]: {
			boxShadow: themeContract.shadow.pixelBox,
			margin: themeContract.shadow.pixelBoxMargin,
			borderRadius: 0,
		},
		[themeSelector(crayonThemes, "> &", container)]: {
			background: "transparent",
			borderColor: "transparent",
			overflow: "visible",
			isolation: "isolate",
		},
		[themeSelector(crayonThemes, "> &[data-checked]", container)]:
			{
				borderColor: "transparent",
				backgroundColor: "transparent",
			},
		[themeSelector(crayonThemes, "> &:hover:not(:disabled)", container)]:
			{
				borderColor: "transparent",
			},
		[themeSelector(crayonThemes, "> &::before", container)]:
			{
				zIndex: 0,
				transition: "background 0.2s ease-in-out",
			},
		[themeSelector(crayonThemes, "> &::after", container)]: {
			content: '""',
			position: "absolute",
			inset: 0,
			borderRadius: "inherit",
			pointerEvents: "none",
			backgroundImage: `${crayonTextureBackgroundImage}, ${crayonGrainBackgroundImage}`,
			backgroundSize: "auto, 3px 3px",
			mixBlendMode: "overlay",
			opacity: 0.8,
		},
	},
});

export const checkbox = recipe({
	base: checkboxBase,

	variants: {
		size: {
			small: {
				width: "16px",
				height: "16px",
			},
			medium: {
				width: "20px",
				height: "20px",
			},
			large: {
				width: "24px",
				height: "24px",
			},
			xlarge: {
				width: "28px",
				height: "28px",
			},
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

	compoundVariants: [
		{
			variants: { intent: "primary" },
			style: {
				borderColor: themeContract.color.surface.outline,
				selectors: {
					"&:hover:not(:disabled)": {
						borderColor: themeContract.color.primary.foreground,
					},
					"&[data-checked]": {
						borderColor: themeContract.color.primary.foreground,
						color: themeContract.color.primary.text,
						backgroundColor: themeContract.color.primary.surface,
					},
					...createThemeSelectors("primary"),
				},
			},
		},
		{
			variants: { intent: "secondary" },
			style: {
				borderColor: themeContract.color.surface.outline,
				selectors: {
					"&:hover:not(:disabled)": {
						borderColor: themeContract.color.secondary.foreground,
					},
					"&[data-checked]": {
						borderColor: themeContract.color.secondary.foreground,
						color: themeContract.color.secondary.text,
						backgroundColor: themeContract.color.secondary.surface,
					},
					...createThemeSelectors("secondary"),
				},
			},
		},
		{
			variants: { intent: "success" },
			style: {
				borderColor: themeContract.color.surface.outline,
				selectors: {
					"&:hover:not(:disabled)": {
						borderColor: themeContract.color.success.foreground,
					},
					"&[data-checked]": {
						borderColor: themeContract.color.success.foreground,
						color: themeContract.color.success.text,
						backgroundColor: themeContract.color.success.surface,
					},
					...createThemeSelectors("success"),
				},
			},
		},
		{
			variants: { intent: "warning" },
			style: {
				borderColor: themeContract.color.surface.outline,
				selectors: {
					"&:hover:not(:disabled)": {
						borderColor: themeContract.color.warning.foreground,
					},
					"&[data-checked]": {
						borderColor: themeContract.color.warning.foreground,
						color: themeContract.color.warning.text,
						backgroundColor: themeContract.color.warning.surface,
					},
					...createThemeSelectors("warning"),
				},
			},
		},
		{
			variants: { intent: "danger" },
			style: {
				borderColor: themeContract.color.surface.outline,
				selectors: {
					"&:hover:not(:disabled)": {
						borderColor: themeContract.color.danger.foreground,
					},
					"&[data-checked]": {
						borderColor: themeContract.color.danger.foreground,
						color: themeContract.color.danger.text,
						backgroundColor: themeContract.color.danger.surface,
					},
					...createThemeSelectors("danger"),
				},
			},
		},
		{
			variants: { intent: "neutral" },
			style: {
				borderColor: themeContract.color.surface.outline,
				selectors: {
					"&:hover:not(:disabled)": {
						borderColor: themeContract.color.neutral.foreground,
					},
					"&[data-checked]": {
						borderColor: themeContract.color.neutral.foreground,
						color: themeContract.color.neutral.text,
						backgroundColor: themeContract.color.neutral.surface,
					},
					...createThemeSelectors("neutral"),
				},
			},
		},
	],

	defaultVariants: {
		size: "medium",
		intent: "primary",
	},
});

export const indicatorContainer = style({
	display: "none",
	width: "100%",
	height: "100%",
	alignItems: "center",
	justifyContent: "center",
	selectors: {
		"&[data-checked]": {
			display: "flex",
		},
	},
});

export const checkmarkIcon = style({
	width: "100%",
	height: "100%",
	// Inherits the intent's `text` color, which the checked box sets: it meets 4.5:1 on the
	// intent's surface, where a fixed white doesn't (warning yellow, the crayon pastels).
	color: "inherit",
	animation: `${checkmark} 0.2s ease-in-out`,
	selectors: {
		[themeSelector(
			crayonThemes,
			`> :where(.${checkboxRoot}) > :where(.${indicatorContainer}) > &`,
			container,
		)]: {
			filter: "none",
			position: "relative",
			zIndex: 1,
		},
	},
});
