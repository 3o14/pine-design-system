import { createTheme } from "@vanilla-extract/css";
import { semanticTokens, basicThemeSemanticTextStyles } from "../semantic";
import * as foundation from "../foundation";
import { getWeakColor } from "../utils/getWeakColor";
import { primaryColorVarRefs } from "../utils/primaryColorVarRefs";
import { lightColors, darkColors } from "../colors";

/** Color tokens for the basic light theme. Exported so contrast tests can check the values directly */
export const basicLightColors = {
	primary: primaryColorVarRefs(lightColors.palette.primary),
	secondary: {
		surface: foundation.slate[500],
		surfaceHover: foundation.slate[600],
		surfaceActive: foundation.slate[700],
		text: foundation.neutral.white,
		border: foundation.slate[600],
		weak: getWeakColor(foundation.slate[500], 25),
		foreground: foundation.slate[600],
	},
	success: {
		surface: foundation.green[700],
		surfaceHover: foundation.green[800],
		surfaceActive: foundation.green[900],
		text: foundation.neutral.white,
		border: foundation.green[800],
		weak: getWeakColor(foundation.green[700], 25),
		foreground: foundation.green[800],
	},
	warning: {
		surface: foundation.yellow[400],
		surfaceHover: foundation.yellow[500],
		surfaceActive: foundation.yellow[600],
		text: foundation.slate[900],
		border: foundation.yellow[500],
		weak: getWeakColor(foundation.yellow[400], 25),
		foreground: foundation.yellow[800],
	},
	danger: {
		surface: foundation.red[600],
		surfaceHover: foundation.red[700],
		surfaceActive: foundation.red[800],
		text: foundation.neutral.white,
		border: foundation.red[700],
		weak: getWeakColor(foundation.red[600], 25),
		foreground: foundation.red[800],
	},
	neutral: {
		surface: foundation.slate[200],
		surfaceHover: foundation.slate[300],
		surfaceActive: foundation.slate[400],
		text: foundation.slate[900],
		border: foundation.slate[300],
		weak: getWeakColor(foundation.slate[200], 25),
		foreground: foundation.slate[500],
	},
	surface: {
		background: foundation.neutral.white,
		backgroundElevated: foundation.slate[50],
		outline: foundation.slate[300],
		text: foundation.slate[900],
		textMuted: foundation.slate[500],
		divider: "rgba(15, 23, 42, 0.08)",
	},
};

export const basicLightTheme = createTheme(semanticTokens, {
	color: basicLightColors,
	spacing: foundation.spacing,
	typography: {
		fontFamily: {
			sans: foundation.fontFamily.sans,
			mono: foundation.fontFamily.mono,
			crayon: foundation.fontFamily.crayon,
		},
		fontSize: basicThemeSemanticTextStyles.fontSize,
		lineHeight: basicThemeSemanticTextStyles.lineHeight,
		fontWeight: {
			regular: String(foundation.fontWeight.regular),
			medium: String(foundation.fontWeight.medium),
			semibold: String(foundation.fontWeight.semibold),
			bold: String(foundation.fontWeight.bold),
		},
	},
	radius: {
		none: foundation.radius.none,
		small: foundation.radius.sm,
		medium: foundation.radius.xl,
		large: foundation.radius.xxl,
		xlarge: foundation.radius.xxxl,
		full: foundation.radius.full,
	},
	shadow: {
		none: foundation.shadow.none,
		xsmall: foundation.shadow.xs,
		small: foundation.shadow.sm,
		medium: foundation.shadow.md,
		large: foundation.shadow.lg,
		xlarge: foundation.shadow.xl,
		pixelBox: "none",
		pixelBoxMargin: "0",
		pixelColor: "transparent",
	},
	component: {
		button: {
			padding: {
				small: `${foundation.spacing.xs} ${foundation.spacing.sm}`,
				medium: `${foundation.spacing.sm} ${foundation.spacing.md}`,
				large: `${foundation.spacing.md} ${foundation.spacing.lg}`,
				xlarge: `${foundation.spacing.lg} ${foundation.spacing.xl}`,
			},
			radius: {
				small: foundation.radius.sm,
				medium: foundation.radius.xl,
				large: foundation.radius.pill,
			},
		},
		card: {
			radius: foundation.radius.xl,
			padding: foundation.spacing.md,
		},
		badge: {
			radius: {
				small: foundation.radius.xs,
				medium: foundation.radius.md,
				large: foundation.radius.pill,
			},
		},
		input: {
			radius: {
				small: foundation.radius.xs,
				medium: foundation.radius.lg,
				large: foundation.radius.pill,
			},
			padding: foundation.spacing.sm,
		},
	},
});

/** Color tokens for the basic dark theme. Exported so contrast tests can check the values directly */
export const basicDarkColors = {
	primary: primaryColorVarRefs(darkColors.palette.primary),
	secondary: {
		surface: foundation.slate[400],
		surfaceHover: foundation.slate[300],
		surfaceActive: foundation.slate[200],
		text: foundation.slate[900],
		border: foundation.slate[300],
		weak: getWeakColor(foundation.slate[400], 35, "black"),
		foreground: foundation.slate[400],
	},
	success: {
		surface: foundation.green[500],
		surfaceHover: foundation.green[400],
		surfaceActive: foundation.green[300],
		text: foundation.slate[900],
		border: foundation.green[400],
		weak: getWeakColor(foundation.green[500], 35, "black"),
		foreground: foundation.green[500],
	},
	warning: {
		surface: foundation.yellow[300],
		surfaceHover: foundation.yellow[400],
		surfaceActive: foundation.yellow[500],
		text: foundation.slate[900],
		border: foundation.yellow[400],
		weak: getWeakColor(foundation.yellow[300], 35, "black"),
		foreground: foundation.yellow[300],
	},
	danger: {
		surface: foundation.red[400],
		surfaceHover: foundation.red[300],
		surfaceActive: foundation.red[200],
		text: foundation.slate[900],
		border: foundation.red[300],
		weak: getWeakColor(foundation.red[400], 35, "black"),
		foreground: foundation.red[300],
	},
	neutral: {
		surface: foundation.slate[800],
		surfaceHover: foundation.slate[700],
		surfaceActive: foundation.slate[600],
		text: foundation.slate[200],
		border: foundation.slate[700],
		weak: getWeakColor(foundation.slate[800], 35, "black"),
		foreground: foundation.slate[400],
	},
	surface: {
		background: foundation.slate[900],
		backgroundElevated: foundation.slate[800],
		outline: foundation.slate[800],
		text: foundation.slate[200],
		textMuted: foundation.slate[400],
		divider: "rgba(148, 163, 184, 0.24)",
	},
};

export const basicDarkTheme = createTheme(semanticTokens, {
	color: basicDarkColors,
	spacing: foundation.spacing,
	typography: {
		fontFamily: {
			sans: foundation.fontFamily.sans,
			mono: foundation.fontFamily.mono,
			crayon: foundation.fontFamily.crayon,
		},
		fontSize: basicThemeSemanticTextStyles.fontSize,
		lineHeight: basicThemeSemanticTextStyles.lineHeight,
		fontWeight: {
			regular: String(foundation.fontWeight.regular),
			medium: String(foundation.fontWeight.medium),
			semibold: String(foundation.fontWeight.semibold),
			bold: String(foundation.fontWeight.bold),
		},
	},
	radius: {
		none: foundation.radius.none,
		small: foundation.radius.sm,
		medium: foundation.radius.xl,
		large: foundation.radius.xxl,
		xlarge: foundation.radius.xxxl,
		full: foundation.radius.full,
	},
	shadow: {
		none: foundation.shadow.none,
		xsmall: foundation.shadow.xs,
		small: foundation.shadow.sm,
		medium: foundation.shadow.md,
		large: foundation.shadow.lg,
		xlarge: foundation.shadow.xl,
		pixelBox: "none",
		pixelBoxMargin: "0",
		pixelColor: "transparent",
	},
	component: {
		button: {
			padding: {
				small: `${foundation.spacing.xs} ${foundation.spacing.sm}`,
				medium: `${foundation.spacing.sm} ${foundation.spacing.md}`,
				large: `${foundation.spacing.md} ${foundation.spacing.lg}`,
				xlarge: `${foundation.spacing.lg} ${foundation.spacing.xl}`,
			},
			radius: {
				small: foundation.radius.sm,
				medium: foundation.radius.xl,
				large: foundation.radius.pill,
			},
		},
		card: {
			radius: foundation.radius.xl,
			padding: foundation.spacing.md,
		},
		badge: {
			radius: {
				small: foundation.radius.xs,
				medium: foundation.radius.md,
				large: foundation.radius.pill,
			},
		},
		input: {
			radius: {
				small: foundation.radius.xs,
				medium: foundation.radius.lg,
				large: foundation.radius.pill,
			},
			padding: foundation.spacing.sm,
		},
	},
});
