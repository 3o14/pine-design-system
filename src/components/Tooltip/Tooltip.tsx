import React from "react";
import ReactDOM from "react-dom";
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
	 * name, for icon-only triggers; on a trigger with visible text it replaces that text as the
	 * name, so voice control users can no longer say what they see. `description` reads it after
	 * the trigger's own name while the tooltip is open. When omitted, Tooltip uses `label` for a
	 * trigger with no text and no name, and `description` otherwise. A name the trigger already
	 * has (`aria-label`, `aria-labelledby`, a `<label>`, `alt`, `title`, an input button's
	 * `value`) is never replaced: in `label` mode the content is read as a description instead.
	 * String content that repeats the trigger's name is not read again. The default is picked
	 * once the trigger has rendered in the browser, so server-rendered HTML has no name until
	 * hydration; set `announceAs="label"` with string content, or an `aria-label`, if it must. Rich content used as a
	 * label is also rendered in a hidden copy, so keep ids and effects out of it.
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
	/**
	 * Disables the tooltip: the popup never opens. The content still names an icon-only trigger.
	 * Default: false.
	 */
	disabled?: boolean;
	className?: string;
}

type TriggerProps = {
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-describedby"?: string;
	children?: React.ReactNode;
};

/** What Tooltip needs to know about the rendered trigger to pick and apply a mode. */
interface TriggerInfo {
	/** Text a screen reader reads from the trigger's content (aria-hidden parts excluded). */
	text: string;
	/**
	 * A name the trigger has without Tooltip: its own `aria-label`/`aria-labelledby`, a
	 * `<label>`, `title`, `alt`, or a named descendant. Empty string when named but the
	 * name's text isn't known (aria-labelledby); undefined when there is none.
	 */
	ownName: string | undefined;
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** Whether an element is left out of the accessibility tree, so its text isn't read. */
function isHiddenFromAT(element: Element): boolean {
	return element.getAttribute("aria-hidden") === "true" || element.hasAttribute("hidden");
}

/** Text of a node as a screen reader reads it from content, skipping hidden subtrees. */
function readableText(node: Node): string {
	if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
	if (node.nodeType !== Node.ELEMENT_NODE || isHiddenFromAT(node as Element)) return "";
	return Array.from(node.childNodes, readableText).join("");
}

/** A name given by a descendant that has no text: `aria-label`, or `alt` on an image. */
function readDescendantName(node: HTMLElement): string | undefined {
	for (const element of node.querySelectorAll('[aria-label]:not([aria-label=""]), img[alt]:not([alt=""])')) {
		if (element.closest('[aria-hidden="true"], [hidden]')) continue;
		return element.getAttribute("aria-label") ?? element.getAttribute("alt") ?? undefined;
	}
	return undefined;
}

/**
 * Reads the trigger's text and its own name from the DOM, so names set inside a wrapper
 * component or by a `<label>` count too. Attributes Tooltip set itself are ignored.
 */
function inspectTrigger(node: HTMLElement, injected: TriggerProps): TriggerInfo {
	const ariaLabel = node.getAttribute("aria-label");
	const labelledBy = node.getAttribute("aria-labelledby");
	const labels = "labels" in node ? (node as HTMLInputElement).labels : null;
	const ownName =
		(ariaLabel && ariaLabel !== injected["aria-label"] ? ariaLabel : undefined) ??
		(labelledBy && labelledBy !== injected["aria-labelledby"] ? "" : undefined) ??
		(labels && labels.length > 0 ? Array.from(labels, (label) => label.textContent ?? "").join(" ") : undefined) ??
		((node instanceof HTMLImageElement || isImageInput(node)) && node.alt ? node.alt : undefined) ??
		readDescendantName(node) ??
		(node.title || undefined);
	return { text: (readInputButtonText(node) ?? readableText(node)).trim(), ownName };
}

function isImageInput(node: HTMLElement): node is HTMLInputElement {
	return node instanceof HTMLInputElement && node.type === "image";
}

/**
 * The text an `<input>` button shows: its `value`, or the browser's default label for a submit,
 * reset, or image input without one. Undefined for any other element.
 */
function readInputButtonText(node: HTMLElement): string | undefined {
	if (!(node instanceof HTMLInputElement)) return undefined;
	switch (node.type) {
		case "button":
			return node.value;
		case "submit":
		case "image":
			return node.value || "Submit";
		case "reset":
			return node.value || "Reset";
		default:
			return undefined;
	}
}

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
	// Kept in state so the DOM inspection below follows the trigger when its element is
	// replaced (a different element type, a key change, or a child that renders late).
	const [triggerNode, setTriggerNode] = React.useState<HTMLElement | null>(null);
	const triggerSeenRef = React.useRef(false);
	// Base UI types the trigger as a button, but `children` can be any element.
	const setTriggerRef = React.useCallback(
		(node: HTMLElement | null) => {
			if (node) triggerSeenRef.current = true;
			setTriggerNode(node);
			const cleanup: unknown = typeof ref === "function" ? ref(node) : undefined;
			if (ref && typeof ref !== "function") ref.current = node;
			if (typeof cleanup !== "function") return;
			// React 19 runs a returned cleanup instead of calling the ref with null, so clear
			// the trigger node here too, then run the consumer's cleanup.
			return () => {
				setTriggerNode(null);
				cleanup();
			};
		},
		[ref],
	);

	// Base UI's Tooltip is visual-only: it leaves the trigger without any reference to the
	// content (mui/base-ui#1420). Tooltip links them here so screen readers hear the content.
	const childProps = children.props as TriggerProps;
	const injectedRef = React.useRef<TriggerProps>({});
	const [domInfo, setDomInfo] = React.useState<TriggerInfo | undefined>(undefined);

	// The trigger's text and name are only known once it renders, and can change inside the
	// child (an icon swapped for "Copied", translated text) without this component
	// re-rendering, so read them on mount and whenever the trigger's subtree changes.
	useIsomorphicLayoutEffect(() => {
		const node = triggerNode;
		if (!node) return;
		const update = () => {
			const next = inspectTrigger(node, injectedRef.current);
			setDomInfo((prev) =>
				prev && prev.text === next.text && prev.ownName === next.ownName ? prev : next,
			);
		};
		update();
		const observer = new MutationObserver(update);
		observer.observe(node, {
			subtree: true,
			childList: true,
			characterData: true,
			attributes: true,
			attributeFilter: ["aria-label", "aria-labelledby", "aria-hidden", "hidden", "alt", "title", "value", "type"],
		});
		return () => observer.disconnect();
	}, [triggerNode]);

	const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen ?? false);
	// A disabled tooltip closes; drop the open state so it doesn't come back when re-enabled.
	if (disabled && uncontrolledOpen) setUncontrolledOpen(false);
	const isOpen = !disabled && (open ?? uncontrolledOpen);
	const handleOpenChange = (nextOpen: boolean) => {
		setUncontrolledOpen(nextOpen);
		onOpenChange?.(nextOpen);
	};

	const popupId = React.useId();
	const labelId = React.useId();
	// The child's own name props are read on every render, ahead of the DOM. Once Tooltip has set
	// `aria-label` on the element, a label the child adds later doesn't change the DOM (the
	// injected one still wins), so the observer alone would never see it.
	const childOwnName = childProps["aria-label"] || (childProps["aria-labelledby"] ? "" : undefined);
	const trigger: TriggerInfo = {
		text: domInfo?.text ?? readStaticText(childProps.children) ?? "",
		ownName: childOwnName ?? domInfo?.ownName,
	};
	const hasOwnName = trigger.ownName !== undefined;
	const contentText = typeof content === "string" ? content : undefined;
	const hasContent =
		typeof content === "string" ? content.trim() !== "" : content != null && typeof content !== "boolean";
	// Before the DOM is read, a trigger whose children aren't plain text is unknown; the
	// description mode it falls back to changes nothing until the tooltip opens.
	const textKnown = domInfo !== undefined || readStaticText(childProps.children) !== undefined;
	const autoMode: TooltipAnnounceAs = textKnown && trigger.text === "" && !hasOwnName ? "label" : "description";
	// An explicit label never replaces a name the trigger already has; it is read as a
	// description instead, so the content is still heard.
	const mode: TooltipAnnounceAs = announceAs === "label" && hasOwnName ? "description" : (announceAs ?? autoMode);
	// String content that repeats the trigger's name (an `aria-label` that mirrors the tooltip,
	// as Base UI recommends, or a button whose text is the tooltip) would be read twice.
	const repeatsName = sameText(contentText, trigger.ownName) || sameText(contentText, trigger.text);

	const ariaProps: TriggerProps = {};
	// A name must exist while the tooltip is closed, so rich content used as a label gets a
	// hidden copy to point at. String content goes straight into `aria-label` instead.
	let renderHiddenLabel = false;
	if (hasContent && !repeatsName) {
		if (mode === "label") {
			if (contentText !== undefined) {
				ariaProps["aria-label"] = contentText;
			} else if (domInfo !== undefined && triggerNode) {
				ariaProps["aria-labelledby"] = labelId;
				renderHiddenLabel = true;
			}
		} else if (isOpen) {
			// Read only while open: the popup opens on keyboard focus, and pointing at the popup
			// keeps the content in the DOM only once. The trigger's own description comes first.
			ariaProps["aria-describedby"] = [childProps["aria-describedby"], popupId].filter(Boolean).join(" ");
		}
	}
	injectedRef.current = ariaProps;

	const namesTrigger = ariaProps["aria-label"] !== undefined || ariaProps["aria-labelledby"] !== undefined;
	const leavesTriggerUnnamed = domInfo !== undefined && !hasOwnName && trigger.text === "" && !namesTrigger;
	React.useEffect(() => {
		if (!leavesTriggerUnnamed) return;
		console.warn(
			"[pine-ui-kit] Tooltip wraps a trigger that has no accessible name, and its content doesn't " +
				"name it, so screen readers announce an unnamed control. Give the trigger an aria-label, or " +
				'give the Tooltip text content with announceAs="label" (or leave announceAs unset).',
		);
	}, [leavesTriggerUnnamed]);

	// Without a ref to the trigger, Tooltip can't read it, so an icon-only trigger stays unnamed.
	// Checked after a task rather than on mount, so a child that renders its element from its own
	// effect (one commit later) isn't reported.
	React.useEffect(() => {
		const timer = setTimeout(() => {
			if (triggerSeenRef.current) return;
			console.warn(
				"[pine-ui-kit] Tooltip's trigger did not receive a ref, so Tooltip can't tell whether it has a " +
					"name and can't name it with the content. The trigger must forward its ref to a DOM element. " +
					"If it renders its element later on purpose, render the Tooltip once it does.",
			);
		});
		return () => clearTimeout(timer);
	}, []);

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
			{/* Portaled so it never sits next to the trigger, where it would shift sibling selectors
			    or nest invalidly. `hidden` plus display: none keeps it out of view and the reading
			    order even under author CSS; aria-labelledby still reads it. */}
			{renderHiddenLabel &&
				triggerNode &&
				ReactDOM.createPortal(
					<span id={labelId} hidden style={{ display: "none" }}>
						{content}
					</span>,
					// The trigger's own document, so the reference resolves inside iframes too.
					triggerNode.ownerDocument.body,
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
