import type { ColorIntent } from "@/tokens";
import * as styles from "./IntentIcon.css";

/**
 * Default icon per intent, shared by Alert and Toast. Each intent has its own shape (info,
 * check, warning triangle, error), so the meaning doesn't rely on color alone.
 *
 * Its colors come from `intentIconShapeColor` and `intentIconGlyphColor` in
 * `IntentIcon.css`, which the component sets on an ancestor for each variant and intent.
 */
export const IntentIcon = ({ intent }: { intent: ColorIntent }) => {
	const glyphProps = {
		className: styles.glyph,
		strokeWidth: 2,
		strokeLinecap: "round",
		strokeLinejoin: "round",
	} as const;
	const svgProps = {
		className: styles.svg,
		width: 20,
		height: 20,
		viewBox: "0 0 20 20",
		"aria-hidden": true,
		focusable: false,
	} as const;

	if (intent === "warning") {
		return (
			<svg {...svgProps}>
				<path
					className={styles.shape}
					d="M8.27 2.99a2 2 0 0 1 3.46 0l6.93 12A2 2 0 0 1 16.93 18H3.07a2 2 0 0 1-1.73-3.01z"
				/>
				<path {...glyphProps} d="M10 7.5v4M10 14.5h.01" />
			</svg>
		);
	}

	return (
		<svg {...svgProps}>
			<circle className={styles.shape} cx="10" cy="10" r="9" />
			{intent === "success" ? (
				<path {...glyphProps} d="M6 10.5l2.5 2.5L14 7.5" />
			) : intent === "danger" ? (
				<path {...glyphProps} d="M7 7l6 6M13 7l-6 6" />
			) : (
				<path {...glyphProps} d="M10 9v5M10 6h.01" />
			)}
		</svg>
	);
};
