import React from "react";
import clsx from "clsx";
import * as styles from "./Card.css";
import { lightTheme } from "@/tokens";
import { useTheme } from "@/providers";

export type CardVariant = "outline" | "filled";
export type CardTitleElement = "h2" | "h3" | "h4" | "h5" | "h6" | "div";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * Visual style. 'outline' (border) separates the card from the page with the least weight
	 * and suits most cards. 'filled' (tinted background, no border) groups content quietly, for
	 * cards placed inside another container. Default: 'outline'.
	 */
	variant?: CardVariant;
}

/**
 * Card groups related content, such as a summary with its actions, in a bordered or tinted
 * container. Compose it from `CardHeader` (with `CardTitle` and `CardDescription`),
 * `CardContent`, and `CardFooter`, or put any content inside.
 * Card stacks its direct children with a gap, so wrap inline content (text with links or
 * emphasis) in `CardContent` or another element to keep it on one line.
 *
 * Card is a plain `div`. Pass `role`, or render a list of cards inside `ul`/`li`, when the
 * cards need meaning for assistive technology. To make a whole card open a page, put a link
 * in its title instead of a click handler on the card, so it stays reachable by keyboard.
 *
 * @param CardProps
 * @param variant - Visual style: outline, filled (default "outline")
 */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(
	({ variant = "outline", className, ...rest }, ref) => {
		const themeContext = useTheme();
		const themeClass = themeContext?.themeClass ?? lightTheme;

		return (
			<div
				{...rest}
				ref={ref}
				className={clsx(themeClass, styles.root({ variant }), className)}
			/>
		);
	},
);

Card.displayName = "Card";

export type CardHeaderProps = React.HTMLAttributes<HTMLDivElement>;

/** Top of the card. Holds `CardTitle` and `CardDescription`, stacked. */
export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
	({ className, ...rest }, ref) => (
		<div {...rest} ref={ref} className={clsx(styles.header, className)} />
	),
);

CardHeader.displayName = "CardHeader";

export interface CardTitleProps extends React.HTMLAttributes<HTMLElement> {
	/**
	 * Element to render. Pick the heading level that fits the page outline, for example 'h2'
	 * for cards directly under the page's h1. Use 'div' when the title should not be a
	 * heading. Default: 'h3'.
	 */
	as?: CardTitleElement;
}

/** Card's title, rendered as a heading (`h3` by default). */
export const CardTitle = React.forwardRef<HTMLElement, CardTitleProps>(
	// createElement takes the element name as a string, so one HTMLElement ref fits every
	// `as` value; JSX would type the ref by the union of their element types.
	({ as = "h3", className, ...rest }, ref) =>
		React.createElement(as, { ...rest, ref, className: clsx(styles.title, className) }),
);

CardTitle.displayName = "CardTitle";

export type CardDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

/**
 * Short supporting text under the title, in a muted color. It renders a `p`, so pass text and
 * inline elements only; a block element such as a list inside it is invalid HTML.
 */
export const CardDescription = React.forwardRef<HTMLParagraphElement, CardDescriptionProps>(
	({ className, ...rest }, ref) => (
		<p {...rest} ref={ref} className={clsx(styles.description, className)} />
	),
);

CardDescription.displayName = "CardDescription";

export type CardContentProps = React.HTMLAttributes<HTMLDivElement>;

/** Main body of the card. */
export const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
	({ className, ...rest }, ref) => (
		<div {...rest} ref={ref} className={clsx(styles.content, className)} />
	),
);

CardContent.displayName = "CardContent";

export type CardFooterProps = React.HTMLAttributes<HTMLDivElement>;

/** Bottom row of the card, usually actions such as buttons, laid out in a wrapping row. */
export const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
	({ className, ...rest }, ref) => (
		<div {...rest} ref={ref} className={clsx(styles.footer, className)} />
	),
);

CardFooter.displayName = "CardFooter";
