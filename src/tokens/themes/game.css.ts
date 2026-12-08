import { createTheme, globalFontFace } from "@vanilla-extract/css";
import { semanticTokens } from "../semantic";
import * as foundation from "../foundation";
import { getWeakColor } from "../utils/getWeakColor";
import { toNeon } from "../utils/adaptColor";
import { primaryColorVarRefs } from "../utils/primaryColorVarRefs";
import { lightColors, gameDarkPrimary } from "../colors";

// The url() must be relative to this CSS file, not a site-root absolute path
// ("/font/..."). The shipped dist/style-game.css has to point at
// dist/font/DungGeunMo.woff2 in the same dist/ directory, and a consumer app's
// site root has no such font, so an absolute path 404s.
//
// This path does not exist relative to this file (the real file is in public/font/).
// That is intentional. When vanilla-extract sees a relative path that resolves
// locally, it force-inlines the file as base64, which is fatal for these fonts
// (especially the 3.4MB crayon font). A string that does not resolve is left
// untouched and copied into the output CSS as is, and it matches the real dist/
// layout exactly (the stylesheet and the font/ folder sit side by side).
globalFontFace("DungGeunMo", {
	src: 'url("./font/DungGeunMo.woff2") format("woff2")',
	fontWeight: "normal",
	fontStyle: "normal",
	fontDisplay: "swap",
});

const neonGreen = toNeon(foundation.green);
const neonBlue = toNeon(foundation.blue);
const neonOrange = toNeon(foundation.orange);

/** Color tokens for the game light theme. Exported so contrast tests can check the values directly */
export const gameLightColors = {
	primary: primaryColorVarRefs(lightColors.palette.primary),
	secondary: {
		surface: neonBlue[500],
		surfaceHover: neonBlue[600],
		surfaceActive: neonBlue[700],
		text: foundation.slate[900],
		border: neonBlue[600],
		weak: getWeakColor(neonBlue[500], 25),
		foreground: neonBlue[800],
	},
	success: {
		surface: neonGreen[500],
		surfaceHover: neonGreen[600],
		surfaceActive: neonGreen[700],
		text: foundation.slate[900],
		border: neonGreen[600],
		weak: getWeakColor(neonGreen[500], 25),
		foreground: neonGreen[900],
	},
	warning: {
		surface: neonOrange[500],
		surfaceHover: neonOrange[600],
		surfaceActive: neonOrange[700],
		text: foundation.slate[900],
		border: neonOrange[600],
		weak: getWeakColor(neonOrange[500], 25),
		foreground: neonOrange[800],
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

export const gameLightTheme = createTheme(semanticTokens, {
	color: gameLightColors,
	spacing: foundation.spacing,
	typography: {
		fontFamily: {
			sans: foundation.fontFamily.pixel,
			mono: foundation.fontFamily.mono,
			crayon: foundation.fontFamily.crayon,
		},
		fontSize: {
			xsmall: foundation.fontSize.xs,
			small: foundation.fontSize.sm,
			medium: foundation.fontSize.md,
			large: foundation.fontSize.lg,
			xlarge: foundation.fontSize.xl,
			"display-small": foundation.fontSize["2xs"],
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
		small: foundation.radius.none,
		medium: foundation.radius.none,
		large: foundation.radius.none,
		xlarge: foundation.radius.none,
		full: foundation.radius.full,
	},
	shadow: {
		none: foundation.shadow.none,
		xsmall: foundation.shadow.xs,
		small: foundation.shadow.sm,
		medium: foundation.shadow.md,
		large: foundation.shadow.lg,
		xlarge: foundation.shadow.xl,
		pixelBox: `calc(-4px) 0 0 0 black, 4px 0 0 0 black, 0 4px 0 0 black, 0 calc(-4px) 0 0 black`,
		pixelBoxMargin: "0",
		pixelColor: "black",
	},
	component: {
		button: {
			padding: {
				small: `${foundation.spacing.xxxs} ${foundation.spacing.xs}`,
				medium: `${foundation.spacing.xs} ${foundation.spacing.sm}`,
				large: `${foundation.spacing.sm} ${foundation.spacing.md}`,
				xlarge: `${foundation.spacing.md} ${foundation.spacing.lg}`,
			},
			radius: {
				small: foundation.radius.none,
				medium: foundation.radius.none,
				large: foundation.radius.none,
			},
		},
		card: {
			radius: foundation.radius.none,
			padding: foundation.spacing.sm,
		},
		badge: {
			radius: {
				small: foundation.radius.none,
				medium: foundation.radius.none,
				large: foundation.radius.none,
			},
		},
		input: {
			radius: {
				small: foundation.radius.none,
				medium: foundation.radius.none,
				large: foundation.radius.none,
			},
			padding: foundation.spacing.xs,
		},
	},
});

/**
 * Saturated arcade colors for the game dark solid intents. toNeon() lifts lightness, which
 * turns the 400 steps used on dark backgrounds into near-white pastels (#d6eeff, #ffefd6).
 * These stay vivid and keep at least 5.5:1 with the slate-900 text. Hover and active mix in
 * white (18% and 32%), which only raises the contrast.
 */
const arcade = {
	blue: { base: "#1fb8ff", hover: "#47c5ff", active: "#67cfff" },
	green: { base: "#22e06b", hover: "#4ae686", active: "#69ea9a" },
	orange: { base: "#ffb020", hover: "#ffbe48", active: "#ffc967" },
	red: { base: "#ff4d5e", hover: "#ff6d7b", active: "#ff8692" },
};

/** A game dark solid intent: the arcade color as the surface, with dark text */
const arcadeIntent = ({ base, hover, active }: (typeof arcade)[keyof typeof arcade]) => ({
	surface: base,
	surfaceHover: hover,
	surfaceActive: active,
	text: foundation.slate[900],
	border: hover,
	weak: getWeakColor(base, 35, "black"),
	foreground: hover,
});

/** Color tokens for the game dark theme. Exported so contrast tests can check the values directly */
export const gameDarkColors = {
	primary: primaryColorVarRefs(gameDarkPrimary),
	secondary: arcadeIntent(arcade.blue),
	success: arcadeIntent(arcade.green),
	warning: arcadeIntent(arcade.orange),
	danger: arcadeIntent(arcade.red),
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

export const gameDarkTheme = createTheme(semanticTokens, {
	color: gameDarkColors,
	spacing: foundation.spacing,
	typography: {
		fontFamily: {
			sans: foundation.fontFamily.pixel,
			mono: foundation.fontFamily.mono,
			crayon: foundation.fontFamily.crayon,
		},
		fontSize: {
			xsmall: foundation.fontSize.xs,
			small: foundation.fontSize.sm,
			medium: foundation.fontSize.md,
			large: foundation.fontSize.lg,
			xlarge: foundation.fontSize.xl,
			"display-small": foundation.fontSize["2xs"],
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
		small: foundation.radius.none,
		medium: foundation.radius.none,
		large: foundation.radius.none,
		xlarge: foundation.radius.none,
		full: foundation.radius.full,
	},
	shadow: {
		none: foundation.shadow.none,
		xsmall: foundation.shadow.xs,
		small: foundation.shadow.sm,
		medium: foundation.shadow.md,
		large: foundation.shadow.lg,
		xlarge: foundation.shadow.xl,
		pixelBox: `calc(-4px) 0 0 0 ${foundation.neutral.white}, 4px 0 0 0 ${foundation.neutral.white}, 0 4px 0 0 ${foundation.neutral.white}, 0 calc(-4px) 0 0 ${foundation.neutral.white}`,
		pixelBoxMargin: "0",
		pixelColor: foundation.neutral.white,
	},
	component: {
		button: {
			padding: {
				small: `${foundation.spacing.xxxs} ${foundation.spacing.xs}`,
				medium: `${foundation.spacing.xs} ${foundation.spacing.sm}`,
				large: `${foundation.spacing.sm} ${foundation.spacing.md}`,
				xlarge: `${foundation.spacing.md} ${foundation.spacing.lg}`,
			},
			radius: {
				small: foundation.radius.none,
				medium: foundation.radius.none,
				large: foundation.radius.none,
			},
		},
		card: {
			radius: foundation.radius.none,
			padding: foundation.spacing.sm,
		},
		badge: {
			radius: {
				small: foundation.radius.none,
				medium: foundation.radius.none,
				large: foundation.radius.none,
			},
		},
		input: {
			radius: {
				small: foundation.radius.none,
				medium: foundation.radius.none,
				large: foundation.radius.none,
			},
			padding: foundation.spacing.xs,
		},
	},
});
