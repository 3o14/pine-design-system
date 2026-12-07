import { createTheme, globalFontFace } from "@vanilla-extract/css";
import { semanticTokens } from "../semantic";
import * as foundation from "../foundation";
import { getWeakColor } from "../utils/getWeakColor";
import { toPastel } from "../utils/adaptColor";
import { primaryColorVarRefs } from "../utils/primaryColorVarRefs";
import { darkColors, crayonLightPrimary } from "../colors";

// The relative path is used for the same reason as DungGeunMo in game.css.ts.
// The file is named OnGeulipSeunghun.woff2 (ASCII), but the font-family name stays
// "온글잎-승훈체" so existing consumer apps keep working.
globalFontFace("온글잎-승훈체", {
	src: 'url("./font/OnGeulipSeunghun.woff2") format("woff2")',
	fontWeight: "normal",
	fontStyle: "normal",
	fontDisplay: "swap",
});

const pastelPink = toPastel(foundation.pink);
const pastelGreen = toPastel(foundation.green);
const pastelYellow = toPastel(foundation.yellow);

/**
 * Halfway between cream 500 and 600. The neutral hover state needs a step between them:
 * anything darker than cream 600 drops charcoal text below 4.5:1, so the pressed state
 * is cream 600 and hover sits in the gap.
 */
const creamHover = "#e1dad4";

/** Color tokens for the crayon light theme. Exported so contrast tests can check the values directly */
export const crayonLightColors = {
	primary: primaryColorVarRefs(crayonLightPrimary),
	secondary: {
		surface: pastelPink[500],
		surfaceHover: pastelPink[600],
		surfaceActive: pastelPink[700],
		text: foundation.charcoal[500],
		border: pastelPink[600],
		weak: getWeakColor(pastelPink[500], 25),
		foreground: foundation.pink[800],
	},
	success: {
		surface: pastelGreen[500],
		surfaceHover: pastelGreen[600],
		surfaceActive: pastelGreen[700],
		text: foundation.charcoal[500],
		border: pastelGreen[600],
		weak: getWeakColor(pastelGreen[500], 25),
		foreground: foundation.green[700],
	},
	warning: {
		surface: pastelYellow[500],
		surfaceHover: pastelYellow[600],
		surfaceActive: pastelYellow[700],
		text: foundation.charcoal[500],
		border: pastelYellow[600],
		weak: getWeakColor(pastelYellow[500], 25),
		foreground: foundation.yellow[700],
	},
	danger: {
		surface: foundation.red[400],
		surfaceHover: foundation.red[300],
		surfaceActive: foundation.red[200],
		text: foundation.slate[900],
		border: foundation.red[500],
		weak: getWeakColor(foundation.red[400], 25),
		foreground: foundation.red[700],
	},
	neutral: {
		surface: foundation.cream[500],
		surfaceHover: creamHover,
		surfaceActive: foundation.cream[600],
		text: foundation.charcoal[500],
		border: foundation.cream[600],
		weak: getWeakColor(foundation.cream[500], 25),
		foreground: foundation.charcoal[500],
	},
	surface: {
		background: foundation.cream[50],
		backgroundElevated: foundation.neutral.white,
		outline: foundation.cream[300],
		text: foundation.charcoal[500],
		textMuted: foundation.charcoal[400],
		divider: "rgba(75, 75, 75, 0.08)",
	},
};

export const crayonLightTheme = createTheme(semanticTokens, {
	color: crayonLightColors,
	spacing: foundation.spacing,
	typography: {
		fontFamily: {
			sans: foundation.fontFamily.crayon,
			mono: foundation.fontFamily.mono,
			crayon: foundation.fontFamily.crayon,
		},
		fontSize: {
			xsmall: foundation.fontSize.xs,
			small: foundation.fontSize.sm,
			medium: foundation.fontSize.md,
			large: foundation.fontSize.lg,
			xlarge: foundation.fontSize.xl,
			"display-small": foundation.fontSize["2xl"],
			"display-medium": foundation.fontSize["3xl"],
			"display-large": foundation.fontSize["4xl"],
		},
		lineHeight: {
			xsmall: String(foundation.lineHeight.snug),
			small: String(foundation.lineHeight.normal),
			medium: String(foundation.lineHeight.normal),
			large: String(foundation.lineHeight.relaxed),
			xlarge: String(foundation.lineHeight.relaxed),
			"display-small": String(foundation.lineHeight.tight),
			"display-medium": String(foundation.lineHeight.tight),
			"display-large": String(foundation.lineHeight.tight),
		},
		fontWeight: {
			regular: String(foundation.fontWeight.regular),
			medium: String(foundation.fontWeight.medium),
			semibold: String(foundation.fontWeight.semibold),
			bold: String(foundation.fontWeight.bold),
		},
	},
	radius: {
		none: foundation.radius.none,
		small: foundation.radius.lg,
		medium: foundation.radius.xxl,
		large: foundation.radius.xxxl,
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
				small: foundation.radius.md,
				medium: foundation.radius.xl,
				large: foundation.radius.pill,
			},
		},
		card: {
			radius: foundation.radius.xxxl,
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

/** Color tokens for the crayon dark theme. Exported so contrast tests can check the values directly */
export const crayonDarkColors = {
	primary: primaryColorVarRefs(darkColors.palette.primary),
	secondary: {
		surface: pastelPink[400],
		surfaceHover: pastelPink[500],
		surfaceActive: pastelPink[600],
		text: foundation.charcoal[500],
		border: pastelPink[500],
		weak: getWeakColor(pastelPink[400], 35, "black"),
		foreground: pastelPink[400],
	},
	success: {
		surface: pastelGreen[400],
		surfaceHover: pastelGreen[500],
		surfaceActive: pastelGreen[600],
		text: foundation.charcoal[500],
		border: pastelGreen[500],
		weak: getWeakColor(pastelGreen[400], 35, "black"),
		foreground: pastelGreen[400],
	},
	warning: {
		surface: pastelYellow[400],
		surfaceHover: pastelYellow[500],
		surfaceActive: pastelYellow[600],
		text: foundation.charcoal[500],
		border: pastelYellow[500],
		weak: getWeakColor(pastelYellow[400], 35, "black"),
		foreground: pastelYellow[400],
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
		surface: foundation.charcoal[500],
		surfaceHover: foundation.charcoal[600],
		surfaceActive: foundation.charcoal[700],
		text: foundation.cream[500],
		border: foundation.charcoal[600],
		weak: getWeakColor(foundation.charcoal[500], 35, "black"),
		foreground: foundation.charcoal[400],
	},
	surface: {
		background: foundation.charcoal[900],
		backgroundElevated: foundation.charcoal[800],
		outline: foundation.charcoal[700],
		text: foundation.cream[500],
		textMuted: foundation.charcoal[400],
		divider: "rgba(250, 243, 236, 0.24)",
	},
};

export const crayonDarkTheme = createTheme(semanticTokens, {
	color: crayonDarkColors,
	spacing: foundation.spacing,
	typography: {
		fontFamily: {
			sans: foundation.fontFamily.crayon,
			mono: foundation.fontFamily.mono,
			crayon: foundation.fontFamily.crayon,
		},
		fontSize: {
			xsmall: foundation.fontSize.xs,
			small: foundation.fontSize.sm,
			medium: foundation.fontSize.md,
			large: foundation.fontSize.lg,
			xlarge: foundation.fontSize.xl,
			"display-small": foundation.fontSize["2xl"],
			"display-medium": foundation.fontSize["3xl"],
			"display-large": foundation.fontSize["4xl"],
		},
		lineHeight: {
			xsmall: String(foundation.lineHeight.snug),
			small: String(foundation.lineHeight.normal),
			medium: String(foundation.lineHeight.normal),
			large: String(foundation.lineHeight.relaxed),
			xlarge: String(foundation.lineHeight.relaxed),
			"display-small": String(foundation.lineHeight.tight),
			"display-medium": String(foundation.lineHeight.tight),
			"display-large": String(foundation.lineHeight.tight),
		},
		fontWeight: {
			regular: String(foundation.fontWeight.regular),
			medium: String(foundation.fontWeight.medium),
			semibold: String(foundation.fontWeight.semibold),
			bold: String(foundation.fontWeight.bold),
		},
	},
	radius: {
		none: foundation.radius.none,
		small: foundation.radius.lg,
		medium: foundation.radius.xxl,
		large: foundation.radius.xxxl,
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
				small: foundation.radius.md,
				medium: foundation.radius.xl,
				large: foundation.radius.pill,
			},
		},
		card: {
			radius: foundation.radius.xxxl,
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
