import { style, styleVariants } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";
import { themeContract, type SelectorMap } from "@/tokens";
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
import {
	createPixelCornerFill,
	createPixelFrame,
	pixelRoundedVars,
} from "@/tokens/themes/gamePixel.css";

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
 * Creates crayon theme selectors for input wrapper
 */
const createCrayonInputWrapperSelectors = (borderColor: string): SelectorMap => {
	const selectors: SelectorMap = {};

	selectors[themeSelector(crayonThemes, "> &", container)] = {
		background: "transparent",
		borderColor: "transparent",
		overflow: "visible",
		isolation: "isolate",
	};

	selectors[themeSelector(crayonThemes, "> &::before", container)] = {
		...createCrayonBeforeStyle(
			themeContract.color.surface.background,
			borderColor,
		),
		zIndex: 0,
		transition: "background 0.2s ease-in-out",
	};

	selectors[themeSelector(crayonThemes, "> &::after", container)] = {
		content: '""',
		position: "absolute",
		inset: 0,
		borderRadius: "inherit",
		pointerEvents: "none",
		backgroundImage: `${crayonTextureBackgroundImage}, ${crayonGrainBackgroundImage}`,
		backgroundSize: "auto, 3px 3px",
		mixBlendMode: "overlay",
		opacity: 0.8,
		zIndex: 0,
	};

	return selectors;
};

/**
 * Rounds only the top corners. The bottom corners keep a zero horizontal radius (so they stay square)
 * but share the vertical radius, which makes the browser scale a pill value down to half the height
 * instead of the full height
 */
const createTopRadius = (radius: string) => `${radius} ${radius} 0 0 / ${radius}`;

/**
 * Creates game theme outline selectors for input
 */
const createGameThemeInputSelectors = (borderColor: string): SelectorMap => {
	const selectors: SelectorMap = {};

	selectors[themeSelector(gameThemes, `${inputPath}&`, container)] = {
		border: "1px solid transparent",
		boxShadow: createPixelFrame(borderColor),
		margin: themeContract.shadow.pixelBoxMargin,
		...createPixelCornerFill(borderColor),
	};

	selectors[themeSelector(crayonThemes, `${inputPath}&`, container)] = {
		border: "none",
	};

	return selectors;
};

export const label = recipe({
	base: {
		display: "block",
		marginBottom: "4px",
		fontFamily: themeContract.typography.fontFamily.sans,
		fontWeight: themeContract.typography.fontWeight.medium,
		color: themeContract.color.surface.text,
	},
	variants: {
		size: {
			small: {
				fontSize: themeContract.typography.fontSize.xsmall,
				lineHeight: themeContract.typography.lineHeight.xsmall,
			},
			medium: {
				fontSize: themeContract.typography.fontSize.small,
				lineHeight: themeContract.typography.lineHeight.small,
			},
			large: {
				fontSize: themeContract.typography.fontSize.medium,
				lineHeight: themeContract.typography.lineHeight.medium,
			},
			xlarge: {
				fontSize: themeContract.typography.fontSize.medium,
				lineHeight: themeContract.typography.lineHeight.medium,
			},
		},
	},
	defaultVariants: {
		size: "medium",
	},
});

export const helperText = recipe({
	base: {
		display: "block",
		marginTop: "4px",
		fontFamily: themeContract.typography.fontFamily.sans,
	},
	variants: {
		size: {
			small: {
				fontSize: themeContract.typography.fontSize.xsmall,
				lineHeight: themeContract.typography.lineHeight.xsmall,
			},
			medium: {
				fontSize: themeContract.typography.fontSize.xsmall,
				lineHeight: themeContract.typography.lineHeight.xsmall,
			},
			large: {
				fontSize: themeContract.typography.fontSize.small,
				lineHeight: themeContract.typography.lineHeight.small,
			},
			xlarge: {
				fontSize: themeContract.typography.fontSize.small,
				lineHeight: themeContract.typography.lineHeight.small,
			},
		},
		status: {
			default: {
				color: themeContract.color.surface.textMuted,
			},
			error: {
				color: themeContract.color.danger.foreground,
			},
			success: {
				color: themeContract.color.success.foreground,
			},
		},
	},
	defaultVariants: {
		size: "medium",
		status: "default",
	},
});

export const container = style({
	display: "flex",
	flexDirection: "column",
});

export const containerVariants = styleVariants({
	default: {
		width: "auto",
	},
	fullWidth: {
		width: "100%",
	},
});

const inputWrapperBase = style({
	position: "relative",
	display: "block",
	width: "100%",
});

// The theme class sits on the Field root: root > inputWrapper > input.
const inputPath = `> :where(.${inputWrapperBase}) > `;
const inputGameSelector = themeSelector(gameThemes, `${inputPath}&`, container);

export const inputWrapper = recipe({
	base: inputWrapperBase,

	variants: {
		variant: {
			outline: {},
			filled: {},
		},

		status: {
			default: {},
			error: {},
			success: {},
		},

		rounded: {
			small: {},
			medium: {},
			large: {},
		},
	},

	compoundVariants: [
		{
			variants: { variant: "outline", status: "default" },
			style: {
				selectors: createCrayonInputWrapperSelectors(themeContract.color.surface.outline),
			},
		},
		{
			variants: { variant: "outline", status: "error" },
			style: {
				selectors: createCrayonInputWrapperSelectors(themeContract.color.danger.border),
			},
		},
		{
			variants: { variant: "outline", status: "success" },
			style: {
				selectors: createCrayonInputWrapperSelectors(themeContract.color.success.border),
			},
		},

		{
			variants: { variant: "outline", rounded: "small" },
			style: {
				borderRadius: themeContract.component.input.radius.small,
			},
		},
		{
			variants: { variant: "outline", rounded: "medium" },
			style: {
				borderRadius: themeContract.component.input.radius.medium,
			},
		},
		{
			variants: { variant: "outline", rounded: "large" },
			style: {
				borderRadius: themeContract.component.input.radius.large,
			},
		},

		{
			variants: { variant: "filled", rounded: "small" },
			style: {
				borderRadius: createTopRadius(themeContract.component.input.radius.small),
			},
		},
		{
			variants: { variant: "filled", rounded: "medium" },
			style: {
				borderRadius: createTopRadius(themeContract.component.input.radius.medium),
			},
		},
		{
			variants: { variant: "filled", rounded: "large" },
			style: {
				borderRadius: createTopRadius(themeContract.component.input.radius.large),
			},
		},
	],

	defaultVariants: {
		variant: "outline",
		status: "default",
		rounded: "medium",
	},
});

export const inputBase = style({
	fontFamily: themeContract.typography.fontFamily.sans,
	fontWeight: themeContract.typography.fontWeight.regular,
	color: themeContract.color.surface.text,
	outline: "none",
	transition: "all 0.2s ease-in-out",
	width: "100%",
	boxSizing: "border-box",
	position: "relative",
	":disabled": {
		opacity: 0.5,
		cursor: "not-allowed",
	},
	selectors: {
		[themeSelector(crayonThemes, `${inputPath}&`, container)]: {
			zIndex: 1,
		},
	},
});

export const input = recipe({
	base: inputBase,

	variants: {
		size: {
			small: {
				padding: `${themeContract.spacing.xs} ${themeContract.spacing.sm}`,
				fontSize: themeContract.typography.fontSize.small,
				lineHeight: themeContract.typography.lineHeight.small,
				selectors: {
					[themeSelector(gameThemes, `${inputPath}&`, container)]: {
						padding: `${themeContract.spacing.xxxs} ${themeContract.spacing.xs}`,
					},
				},
			},
			medium: {
				padding: `${themeContract.spacing.sm} ${themeContract.spacing.md}`,
				fontSize: themeContract.typography.fontSize.medium,
				lineHeight: themeContract.typography.lineHeight.medium,
				selectors: {
					[themeSelector(gameThemes, `${inputPath}&`, container)]: {
						padding: `${themeContract.spacing.xs} ${themeContract.spacing.sm}`,
					},
				},
			},
			large: {
				padding: `${themeContract.spacing.md} ${themeContract.spacing.lg}`,
				fontSize: themeContract.typography.fontSize.large,
				lineHeight: themeContract.typography.lineHeight.large,
				selectors: {
					[themeSelector(gameThemes, `${inputPath}&`, container)]: {
						padding: `${themeContract.spacing.sm} ${themeContract.spacing.md}`,
					},
				},
			},
			xlarge: {
				padding: `${themeContract.spacing.lg} ${themeContract.spacing.xl}`,
				fontSize: themeContract.typography.fontSize.xlarge,
				lineHeight: themeContract.typography.lineHeight.xlarge,
				selectors: {
					[themeSelector(gameThemes, `${inputPath}&`, container)]: {
						padding: `${themeContract.spacing.md} ${themeContract.spacing.lg}`,
					},
				},
			},
		},

		// The game theme steps the outline's pixel frame instead of rounding it
		rounded: {
			small: { selectors: { [inputGameSelector]: pixelRoundedVars.small } },
			medium: { selectors: { [inputGameSelector]: pixelRoundedVars.medium } },
			large: { selectors: { [inputGameSelector]: pixelRoundedVars.large } },
		},

		variant: {
			outline: {
				backgroundColor: "transparent",
			},
			filled: {
				backgroundColor: themeContract.color.surface.backgroundElevated,
			},
		},

		status: {
			default: {},
			error: {},
			success: {},
		},
	},

	compoundVariants: [
		{
			variants: { variant: "outline", status: "default" },
			style: {
				border: `1px solid ${themeContract.color.surface.outline}`,
				":focus": {
					borderColor: themeContract.color.primary.foreground,
					boxShadow: `0 0 0 3px color-mix(in srgb, ${themeContract.color.primary.surface} 12.5%, transparent)`,
				},
				selectors: createGameThemeInputSelectors(themeContract.color.surface.outline),
			},
		},
		{
			variants: { variant: "outline", status: "error" },
			style: {
				border: `1px solid ${themeContract.color.danger.border}`,
				":focus": {
					borderColor: themeContract.color.danger.foreground,
					boxShadow: `0 0 0 3px color-mix(in srgb, ${themeContract.color.danger.surface} 12.5%, transparent)`,
				},
				selectors: createGameThemeInputSelectors(themeContract.color.danger.border),
			},
		},
		{
			variants: { variant: "outline", status: "success" },
			style: {
				border: `1px solid ${themeContract.color.success.border}`,
				":focus": {
					borderColor: themeContract.color.success.foreground,
					boxShadow: `0 0 0 3px color-mix(in srgb, ${themeContract.color.success.surface} 12.5%, transparent)`,
				},
				selectors: createGameThemeInputSelectors(themeContract.color.success.border),
			},
		},

		{
			variants: { variant: "filled", status: "default" },
			style: {
				border: "1px solid transparent",
				borderBottom: `2px solid ${themeContract.color.surface.outline}`,
				":focus": {
					borderBottomColor: themeContract.color.primary.foreground,
					backgroundColor: themeContract.color.surface.background,
				},
			},
		},
		{
			variants: { variant: "filled", status: "error" },
			style: {
				border: "1px solid transparent",
				borderBottom: `2px solid ${themeContract.color.danger.border}`,
				":focus": {
					borderBottomColor: themeContract.color.danger.foreground,
					backgroundColor: themeContract.color.surface.background,
				},
			},
		},
		{
			variants: { variant: "filled", status: "success" },
			style: {
				border: "1px solid transparent",
				borderBottom: `2px solid ${themeContract.color.success.border}`,
				":focus": {
					borderBottomColor: themeContract.color.success.foreground,
					backgroundColor: themeContract.color.surface.background,
				},
			},
		},

		{
			variants: { variant: "outline", rounded: "small" },
			style: {
				borderRadius: themeContract.component.input.radius.small,
			},
		},
		{
			variants: { variant: "outline", rounded: "medium" },
			style: {
				borderRadius: themeContract.component.input.radius.medium,
			},
		},
		{
			variants: { variant: "outline", rounded: "large" },
			style: {
				borderRadius: themeContract.component.input.radius.large,
			},
		},

		{
			variants: { variant: "filled", rounded: "small" },
			style: {
				borderRadius: createTopRadius(themeContract.component.input.radius.small),
			},
		},
		{
			variants: { variant: "filled", rounded: "medium" },
			style: {
				borderRadius: createTopRadius(themeContract.component.input.radius.medium),
			},
		},
		{
			variants: { variant: "filled", rounded: "large" },
			style: {
				borderRadius: createTopRadius(themeContract.component.input.radius.large),
			},
		},
	],

	defaultVariants: {
		size: "medium",
		rounded: "medium",
		variant: "outline",
		status: "default",
	},
});

export const textarea = style({
	resize: "none",
	minHeight: "80px",
	scrollbarWidth: "none",
	"::-webkit-scrollbar": {
		display: "none",
	},
	overflow: "auto",
});
