import React from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import clsx from "clsx";
import * as styles from "./Tooltip.css";
import { usePortalThemeProps } from "@/providers/usePortalThemeProps";
import type { Side, Align } from "@/utils/position";

export type TooltipSide = Side;
export type TooltipAlign = Align;
/**
 * How screen readers hear the tooltip's content on the trigger: as its accessible name
 * (`label`) or as an extra description read after the name (`description`).
 */
export type TooltipAnnounceAs = "label" | "description";

const TOOLTIP_SIDE_OFFSET = 6;

export interface TooltipProps {
	/**
	 * Content rendered inside the tooltip popup. Accepts any `ReactNode`. Screen readers hear it
	 * on the trigger (see `announceAs`), but touch screens rarely show the popup, so use Tooltip
	 * only for supplementary information and do not rely on it for anything essential (use
	 * `TextField`'s `helperText`/`status` for field hints and validation, and `Dialog` to confirm
	 * destructive actions). Do not place interactive elements (links, buttons) inside the content.
	 */
	content: React.ReactNode;
	/**
	 * How screen readers hear `content` on the trigger. `label` makes it the trigger's accessible
	 * name, for icon-only triggers. `description` reads it after the trigger's own name, for
	 * tooltips that add information. When omitted, Tooltip uses `label` for a trigger with no
	 * text and `description` otherwise. A trigger's own `aria-label` or `aria-labelledby` is
	 * never replaced, and content that repeats the trigger's name is not read again.
	 */
	announceAs?: TooltipAnnounceAs;
	/** Trigger element. Must accept a `ref`, which Tooltip forwards to it. */
	children: React.ReactElement;
	/**
	 * Side of the trigger the tooltip appears on. Automatically flips to the opposite side when
	 * there is not enough space. Default: 'top'.
	 */
	side?: TooltipSide;
	/** Alignment along the chosen side. Default: 'center'. */
	align?: TooltipAlign;
	/**
	 * Whether to render the directional arrow. Not shown in the game theme regardless of this
	 * value, since its pixel-art aesthetic omits directional arrows. Default: true.
	 */
	showArrow?: boolean;
	/** Controlled open state. Use together with `onOpenChange`. */
	open?: boolean;
	/** Initial open state for uncontrolled usage. */
	defaultOpen?: boolean;
	/** Callback fired when the open state changes. Pair with `open` for controlled usage. */
	onOpenChange?: (open: boolean) => void;
	/** Disables the tooltip entirely — it will not render. Default: false. */
	disabled?: boolean;
	className?: string;
}

/** Accessibility-relevant facts about the trigger, read from its props and rendered DOM. */
interface TriggerInfo {
	/** The trigger's own `aria-label` or `aria-labelledby`, which Tooltip must not override. */
	hasOwnLabel: boolean;
	/** The trigger's `aria-label`, to detect content that repeats it. */
	ownAriaLabel: string | undefined;
	/** The trigger's visible text, or `undefined` before it has been read. */
	text: string | undefined;
	/** Whether a descendant names the trigger without text (`aria-label`, `img[alt]`). */
	hasNamedDescendant: boolean;
}

type TriggerProps = {
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-describedby"?: string;
	children?: React.ReactNode;
};

/** The child's text when it is a plain string or number, read before the DOM exists. */
function readStaticText(children: React.ReactNode): string | undefined {
	if (typeof children === "string" || typeof children === "number") {
		return String(children).trim();
	}
	return undefined;
}

function sameText(a: string | undefined, b: string | undefined): boolean {
	return a !== undefined && b !== undefined && a.trim().toLowerCase() === b.trim().toLowerCase();
}

/**
 * Tooltip component that wraps a single trigger element.
 * The `ref` is forwarded to the trigger (child) element, not the Tooltip wrapper.
 */
export const Tooltip = React.forwardRef<HTMLElement, TooltipProps>(({
	content,
	announceAs,
	children,
	side = "top",
	align = "center",
	showArrow = true,
	open,
	defaultOpen,
	onOpenChange,
	disabled = false,
	className,
}, ref) => {
	const portalThemeProps = usePortalThemeProps();
	const triggerNodeRef = React.useRef<HTMLElement | null>(null);
	// Base UI types the trigger as a button, but `children` can be any element.
	const setTriggerRef = React.useCallback(
		(node: HTMLElement | null) => {
			triggerNodeRef.current = node;
			// The callback's cleanup is returned, so React 19 runs it on unmount.
			if (typeof ref === "function") return ref(node);
			if (ref) ref.current = node;
		},
		[ref],
	);

	// Base UI's Tooltip is visual-only: it leaves the trigger without any reference to the
	// content (mui/base-ui#1420). Tooltip links them here so screen readers hear the content.
	const childProps = children.props as TriggerProps;
	const ownAriaLabel = childProps["aria-label"];
	const hasOwnLabel = Boolean(ownAriaLabel || childProps["aria-labelledby"]);
	const [domInfo, setDomInfo] = React.useState<
		Pick<TriggerInfo, "text" | "hasNamedDescendant"> | undefined
	>(undefined);
	const trigger: TriggerInfo = {
		hasOwnLabel,
		ownAriaLabel,
		text: domInfo?.text ?? readStaticText(childProps.children),
		hasNamedDescendant: domInfo?.hasNamedDescendant ?? false,
	};

	// The trigger's text is only known once it renders, so read it whenever the trigger element
	// changes. The hidden label copy is a sibling, not a child, so it never shows up in this text.
	React.useEffect(() => {
		const node = triggerNodeRef.current;
		if (!node) return;
		const text = (node.textContent ?? "").trim();
		const hasNamedDescendant = node.querySelector('[aria-label], img[alt]:not([alt=""])') !== null;
		setDomInfo((prev) =>
			prev && prev.text === text && prev.hasNamedDescendant === hasNamedDescendant
				? prev
				: { text, hasNamedDescendant },
		);
	}, [children]);

	const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen ?? false);
	const isOpen = !disabled && (open ?? uncontrolledOpen);
	const handleOpenChange = (nextOpen: boolean) => {
		setUncontrolledOpen(nextOpen);
		onOpenChange?.(nextOpen);
	};

	const popupId = React.useId();
	const labelId = React.useId();
	const contentText = typeof content === "string" ? content : undefined;
	const hasContent = content !== null && content !== undefined && content !== false && content !== "";
	const triggerHasName = trigger.hasOwnLabel || Boolean(trigger.text) || trigger.hasNamedDescendant;
	const mode: TooltipAnnounceAs =
		announceAs ??
		(trigger.text === "" && !trigger.hasNamedDescendant && !trigger.hasOwnLabel ? "label" : "description");
	// Content that repeats the trigger's name (an `aria-label` that mirrors the tooltip, as Base
	// UI recommends, or a button whose text is the tooltip) would be read twice.
	const repeatsName = sameText(contentText, trigger.ownAriaLabel) || sameText(contentText, trigger.text);

	const ariaProps: TriggerProps = {};
	// A name must exist while the tooltip is closed, so rich content used as a label gets a
	// hidden copy to point at. String content goes straight into `aria-label` instead.
	let renderHiddenLabel = false;
	if (hasContent && !repeatsName) {
		if (mode === "label" && !trigger.hasOwnLabel) {
			if (contentText !== undefined) {
				ariaProps["aria-label"] = contentText;
			} else {
				ariaProps["aria-labelledby"] = labelId;
				renderHiddenLabel = true;
			}
		} else if (mode === "description" && isOpen) {
			// The popup opens on focus, so the description is in place when a screen reader
			// moves to the trigger. Pointing at the popup itself keeps the content in the DOM
			// only once, as it was before. Any description the trigger already has comes first.
			ariaProps["aria-describedby"] = [childProps["aria-describedby"], popupId].filter(Boolean).join(" ");
		}
	}

	const leavesTriggerUnnamed = mode === "description" && domInfo !== undefined && !triggerHasName;
	React.useEffect(() => {
		if (!leavesTriggerUnnamed) return;
		console.warn(
			'[pine-ui-kit] Tooltip with announceAs="description" wraps a trigger that has no accessible name, ' +
				'so screen readers announce it as an unnamed control. Give the trigger an aria-label, or use ' +
				'announceAs="label" to name it with the tooltip content.',
		);
	}, [leavesTriggerUnnamed]);

	return (
		<BaseTooltip.Root
			open={open}
			defaultOpen={defaultOpen}
			onOpenChange={handleOpenChange}
			disabled={disabled}
		>
			{/* Base UI lets the render element's own props win, so the ARIA props go on the element
			    itself; that is how a trigger's own aria-describedby is kept alongside the popup's. */}
			<BaseTooltip.Trigger render={React.cloneElement(children, ariaProps)} ref={setTriggerRef} />
			{/* `hidden` keeps it out of layout and the reading order; aria references still read it. */}
			{renderHiddenLabel && (
				<span id={labelId} hidden>
					{content}
				</span>
			)}
			<BaseTooltip.Portal
				{...portalThemeProps}
				className={clsx(portalThemeProps.className, styles.portal)}
			>
				<BaseTooltip.Positioner side={side} align={align} sideOffset={TOOLTIP_SIDE_OFFSET} className={styles.positioner}>
					<BaseTooltip.Popup
						id={popupId}
						role="tooltip"
						className={clsx(styles.popup, className)}
					>
						{content}
						{showArrow && <BaseTooltip.Arrow className={styles.arrow} />}
					</BaseTooltip.Popup>
				</BaseTooltip.Positioner>
			</BaseTooltip.Portal>
		</BaseTooltip.Root>
	);
});

Tooltip.displayName = "Tooltip";

export interface TooltipProviderProps {
	/** One or more `Tooltip` components that should share a single hover-delay timer. */
	children: React.ReactNode;
	/** Hover-open delay in ms for all wrapped tooltips. */
	delay?: number;
	/** Close delay in ms after the cursor leaves, for all wrapped tooltips. */
	closeDelay?: number;
}

/**
 * Shared provider for multiple tooltips — enables instant-open grouping behavior.
 * Wrap a region or the whole app when multiple Tooltip instances should feel connected.
 * Configure delay and closeDelay here to apply consistent timing across all tooltips.
 */
export const TooltipProvider = ({ children, delay, closeDelay }: TooltipProviderProps) => (
	<BaseTooltip.Provider delay={delay} closeDelay={closeDelay}>
		{children}
	</BaseTooltip.Provider>
);
