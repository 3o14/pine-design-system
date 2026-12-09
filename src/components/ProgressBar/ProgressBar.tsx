import React from "react";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import clsx from "clsx";
import * as styles from "./ProgressBar.css";
import { lightTheme, type ColorIntent } from "@/tokens";
import { useTheme } from "@/providers";

export type ProgressBarSize = "small" | "medium" | "large";
export type ProgressBarIntent = ColorIntent;

export interface ProgressBarProps
	extends React.HTMLAttributes<HTMLDivElement> {
	/**
	 * Current value. Use a number (determinate) when progress can be measured, such as upload
	 * byte counts or completed steps. Pass `null` for an indeterminate bar when progress cannot
	 * be measured — avoid leaving it indeterminate indefinitely; switch to determinate or a result
	 * state as soon as possible.
	 */
	value?: number | null;
	/** Minimum value. Defaults to 0. */
	min?: number;
	/** Maximum value. Defaults to 100. */
	max?: number;
	/** Height of the bar (small, medium, large). */
	size?: ProgressBarSize;
	/** Color intent (primary, secondary, success, warning, danger, neutral). */
	intent?: ProgressBarIntent;
	/**
	 * Accessible label for the progress bar. Required — the WAI-ARIA `progressbar`
	 * role mandates an accessible name. Also rendered as visible text above the bar.
	 */
	label: string;
	/** Whether to show the formatted value (e.g. "72%") next to the label. */
	showValue?: boolean;
	/**
	 * Custom formatter for the displayed value and `aria-valuetext`.
	 * Receives the current numeric value. When omitted, the value is shown as a whole
	 * percent rounded down (99.6% reads "99%"), so the text never says done before the bar is.
	 */
	formatValue?: (value: number) => string;
}

/** Default value text: a whole percent in the user's locale */
const percentFormat = new Intl.NumberFormat(undefined, {
	style: "percent",
	maximumFractionDigits: 0,
});

/**
 * ProgressBar visualizes the completion status of a task.
 *
 * Built on `@base-ui/react` Progress, which renders `role="progressbar"` with
 * `aria-valuenow`/`aria-valuemin`/`aria-valuemax` wired automatically. When
 * `value` is `null` the bar is indeterminate and `aria-valuenow` is omitted.
 *
 * @param ProgressBarProps
 * @param value - Current value, or `null` for indeterminate
 * @param min - Minimum value (default 0)
 * @param max - Maximum value (default 100)
 * @param size - Bar height (small, medium, large)
 * @param intent - Color intent
 * @param label - Required accessible label, also shown as visible text
 * @param showValue - Whether to display the formatted value
 * @param formatValue - Custom value/aria-valuetext formatter
 */
export const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(
	(
		{
			value = null,
			min = 0,
			max = 100,
			size = "medium",
			intent = "primary",
			label,
			showValue = false,
			formatValue,
			className,
			...rest
		},
		ref,
	) => {
		const themeContext = useTheme();
		const themeClass = themeContext?.themeClass ?? lightTheme;

		const isIndeterminate = value == null;
		const range = max - min;
		const percentage =
			value == null || range <= 0
				? 0
				: Math.min(100, Math.max(0, ((value - min) / range) * 100));
		// Whole cells for the game theme. Rounded down so the bar only looks full when the
		// task is done; the epsilon keeps float error (e.g. 6.999…) from dropping a cell.
		const filledCells = Math.floor(
			(percentage / 100) * styles.GAME_CELL_COUNT + 1e-9,
		);
		// Rounded down for the same reason as the cells, so the text and the bar agree.
		const formatCurrent =
			formatValue ??
			(() => percentFormat.format(Math.floor(percentage + 1e-9) / 100));
		const indicatorStyle = isIndeterminate
			? undefined
			: ({
					width: `${percentage}%`,
					[styles.gameCellsProperty]: filledCells,
				} as React.CSSProperties);

		return (
			<BaseProgress.Root
				ref={ref}
				value={value}
				min={min}
				max={max}
				getAriaValueText={
					// Without formatValue, keep base-ui's own text for the indeterminate state.
					isIndeterminate && !formatValue
						? undefined
						: (_formatted, current) =>
							current == null ? "" : formatCurrent(current)
				}
				className={clsx(themeClass, styles.root, className)}
				{...rest}
			>
				<div className={styles.header}>
					<BaseProgress.Label className={styles.label}>
						{label}
					</BaseProgress.Label>
					{showValue && (
						<BaseProgress.Value className={styles.value}>
							{(formatted, current) =>
								current == null ? formatted : formatCurrent(current)
							}
						</BaseProgress.Value>
					)}
				</div>
				<BaseProgress.Track className={styles.track({ size })}>
					<BaseProgress.Indicator
						className={styles.indicator({ intent })}
						style={indicatorStyle}
					/>
				</BaseProgress.Track>
			</BaseProgress.Root>
		);
	},
);

ProgressBar.displayName = "ProgressBar";
