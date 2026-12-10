import React from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import clsx from "clsx";
import * as styles from "./Toast.css";
import { usePortalThemeProps } from "@/providers/usePortalThemeProps";
import { useTheme } from "@/providers/useTheme";
import { Spinner } from "../Spinner";
import { CloseIcon } from "../shared/CloseIcon";
import { IntentIcon } from "../shared/IntentIcon";
import { isRenderable } from "../shared/isRenderable";
import {
	ToastManagerContext,
	createToastManager,
	getManagerHandle,
	getToastData,
	type ToastManager,
	type ToastObject,
} from "./toastManager";

/** `useLayoutEffect` without React 18's warning during server rendering. */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

export type ToastPosition =
	| "top-left"
	| "top-center"
	| "top-right"
	| "bottom-left"
	| "bottom-center"
	| "bottom-right";

type SwipeDirection = "up" | "down" | "left" | "right";

/** Toasts swipe away toward the nearest screen edges. */
const SWIPE_DIRECTIONS: Record<ToastPosition, SwipeDirection[]> = {
	"top-left": ["up", "left"],
	"top-center": ["up"],
	"top-right": ["up", "right"],
	"bottom-left": ["down", "left"],
	"bottom-center": ["down"],
	"bottom-right": ["down", "right"],
};

const DEFAULT_CLOSE_LABEL = "Dismiss";

/**
 * Placement of an anchored toast, which depends on how far its arrow and frame reach past
 * its box. The styles draw them; these keep the positioner in step.
 * - `sideOffset`: distance from the toast's edge to its anchor.
 * - `arrowPadding`: least distance from the arrow to the toast's edge, so it stays off the
 *   corners.
 * - `collisionPadding`: least distance from the toast's edge to the window's.
 */
const DEFAULT_ANCHORED_PLACEMENT = {
	// The arrow, a 10px square turned 45 degrees, reaches 7px past the edge, and its tip
	// stays 4px clear of the anchor.
	sideOffset: 11,
	arrowPadding: 5,
	collisionPadding: 5,
};

/** Placement in units of the game theme's 4px pixel step. */
const GAME_ANCHORED_PLACEMENT = {
	// The pixel tail's tip reaches 4 steps past the edge and its back plate 5. Game controls
	// draw their frame and back plate up to 2 steps past their own box, so the tip stays 3px
	// clear of the anchor's frame on every side.
	sideOffset: 27,
	// The 1px border, then a frame cell beside each half of the tail (3 steps).
	arrowPadding: 13,
	// The frame and its back plate reach 2 steps past the edge.
	collisionPadding: 13,
};

/** The parts of a toast inside its root, the same in the stack and next to an anchor. */
const useToastParts = (toast: ToastObject, closeLabel: string) => {
	const { close } = BaseToast.useToastManager();
	const { intent, variant, icon, action, loading } = getToastData(toast);
	const descriptionId = React.useId();
	const hasTitle = isRenderable(toast.title);
	const hasDescription = isRenderable(toast.description);
	// Without a title, the description names the toast, so it isn't an unnamed dialog.
	const labelProps =
		!hasTitle && hasDescription
			? { "aria-labelledby": descriptionId, "aria-describedby": undefined }
			: undefined;

	// A custom icon replaces the loading spinner too.
	let iconElement = icon;
	if (icon === undefined) {
		iconElement = loading ? (
			<Spinner size="small" intent={variant === "solid" ? "current" : intent} decorative />
		) : (
			<IntentIcon intent={intent} />
		);
	}

	const handleAction = (event: React.MouseEvent<HTMLButtonElement>) => {
		action?.onClick(event);
		if (!event.defaultPrevented) close(toast.id);
	};

	const rootProps = { toast, "data-intent": intent, "data-variant": variant, ...labelProps };
	const body = (contentClassName: string) => (
		<BaseToast.Content className={contentClassName}>
			{isRenderable(iconElement) && <span className={styles.icon}>{iconElement}</span>}
			<div className={styles.text}>
				{hasTitle && (
					<BaseToast.Title className={styles.title}>{toast.title}</BaseToast.Title>
				)}
				{hasDescription && (
					<BaseToast.Description id={descriptionId} className={styles.description}>
						{toast.description}
					</BaseToast.Description>
				)}
				{action && (
					<BaseToast.Action className={styles.action} onClick={handleAction}>
						{action.label}
					</BaseToast.Action>
				)}
			</div>
			<BaseToast.Close className={styles.closeButton} aria-label={closeLabel}>
				<CloseIcon />
			</BaseToast.Close>
		</BaseToast.Content>
	);
	return { intent, variant, rootProps, body };
};

interface ToastItemProps {
	toast: ToastObject;
	position: ToastPosition;
	closeLabel: string;
}

const ToastItem = ({ toast, position, closeLabel }: ToastItemProps) => {
	const { intent, variant, rootProps, body } = useToastParts(toast, closeLabel);
	return (
		<BaseToast.Root
			{...rootProps}
			swipeDirection={SWIPE_DIRECTIONS[position]}
			className={styles.root({
				intent,
				variant,
				edge: position.startsWith("top") ? "top" : "bottom",
			})}
		>
			<span className={styles.texture} aria-hidden="true" />
			{body(styles.content)}
		</BaseToast.Root>
	);
};

interface AnchoredToastItemProps {
	toast: ToastObject;
	closeLabel: string;
}

/** A toast next to its anchor, with an arrow pointing at it. It doesn't swipe away. */
const AnchoredToastItem = ({ toast, closeLabel }: AnchoredToastItemProps) => {
	const { intent, variant, rootProps, body } = useToastParts(toast, closeLabel);
	// The same provider whose theme class the portal carries.
	const placement =
		useTheme()?.design === "game" ? GAME_ANCHORED_PLACEMENT : DEFAULT_ANCHORED_PLACEMENT;
	return (
		<BaseToast.Positioner
			toast={toast}
			{...placement}
			className={styles.anchoredPositioner}
		>
			<BaseToast.Root
				{...rootProps}
				swipeDirection={[]}
				className={styles.anchoredRoot({ intent, variant })}
			>
				<BaseToast.Arrow className={styles.arrow} />
				<span className={styles.anchoredTexture} aria-hidden="true" />
				{body(styles.anchoredContent)}
			</BaseToast.Root>
		</BaseToast.Positioner>
	);
};

/** Keeps the manager's copy of the toasts a provider renders up to date. */
const useRenderedToasts = (view: { current: readonly ToastObject[] } | undefined) => {
	const { toasts } = BaseToast.useToastManager();
	// The manager reads the rendered toasts from here, for promise toasts and `close()`.
	useIsomorphicLayoutEffect(() => {
		if (!view) return;
		view.current = toasts;
		return () => {
			if (view.current === toasts) view.current = [];
		};
	}, [view, toasts]);
	return toasts;
};

interface ToastViewportProps {
	position: ToastPosition;
	closeLabel: string;
	toastManager: ToastManager;
	className: string | undefined;
	viewportRef: React.ForwardedRef<HTMLDivElement>;
}

const ToastViewport = ({
	position,
	closeLabel,
	toastManager,
	className,
	viewportRef,
}: ToastViewportProps) => {
	const toasts = useRenderedToasts(getManagerHandle(toastManager)?.stacked.toasts);
	const portalThemeProps = usePortalThemeProps();

	return (
		<BaseToast.Portal
			{...portalThemeProps}
			className={clsx(portalThemeProps.className, styles.portal)}
		>
			<BaseToast.Viewport
				ref={viewportRef}
				className={clsx(styles.viewport({ position }), className)}
			>
				{toasts.map((toast) => (
					<ToastItem key={toast.id} toast={toast} position={position} closeLabel={closeLabel} />
				))}
			</BaseToast.Viewport>
		</BaseToast.Portal>
	);
};

interface AnchoredToastViewportProps {
	closeLabel: string;
	toastManager: ToastManager;
}

const AnchoredToastViewport = ({ closeLabel, toastManager }: AnchoredToastViewportProps) => {
	const toasts = useRenderedToasts(getManagerHandle(toastManager)?.anchored.toasts);
	const portalThemeProps = usePortalThemeProps();

	return (
		<BaseToast.Portal
			{...portalThemeProps}
			className={clsx(portalThemeProps.className, styles.portal)}
		>
			{/* Named apart from the stack's "Notifications", since landmarks need distinct names. */}
			<BaseToast.Viewport aria-label="Inline notifications" className={styles.anchoredViewport}>
				{toasts.map((toast) => (
					<AnchoredToastItem key={toast.id} toast={toast} closeLabel={closeLabel} />
				))}
			</BaseToast.Viewport>
		</BaseToast.Portal>
	);
};

export interface ToastProviderProps {
	/** The app, or the part of it that shows toasts. */
	children?: React.ReactNode;
	/** Corner or edge of the window where toasts stack. Default: 'bottom-right'. */
	position?: ToastPosition;
	/**
	 * How many stacked toasts are visible at once; toasts next to an anchor aren't counted.
	 * Older toasts past the limit are hidden, but their timers keep running: they come back
	 * when newer ones close only if they haven't timed out. Give a toast that must be seen
	 * `timeout: 0`. Default: 3.
	 */
	limit?: number;
	/**
	 * Milliseconds before a toast closes on its own, unless it sets its own `timeout`. 0
	 * keeps toasts open until they are dismissed. Default: 5000.
	 */
	timeout?: number;
	/**
	 * A manager from `createToastManager`, for showing toasts from outside React. Toasts
	 * added through it show in this provider, and `useToast` inside returns it. Give each
	 * manager to one provider.
	 */
	toastManager?: ToastManager;
	/** Accessible name of each toast's close button. A blank value falls back to the default. Default: 'Dismiss'. */
	closeLabel?: string;
	/**
	 * Class for the element that holds the stack, for example to move it clear of a fixed
	 * header or bottom navigation.
	 */
	className?: string;
}

/**
 * Shows toasts: brief messages about something the app did, like "Changes saved", that
 * appear in a corner of the window and close on their own. Add it once near the root of
 * the app, inside `ThemeProvider` so toasts follow its theme, and show toasts with
 * `useToast()`.
 *
 * Use Alert instead for a message about part of the page that should stay visible, and
 * Dialog when the user must respond before they can continue.
 *
 * Toasts are announced to screen readers, and F6 moves focus to them. The ref and
 * `className` go to the element that holds the stack.
 */
export const ToastProvider = React.forwardRef<HTMLDivElement, ToastProviderProps>(
	(
		{
			children,
			position = "bottom-right",
			limit = 3,
			timeout = 5000,
			toastManager,
			closeLabel = DEFAULT_CLOSE_LABEL,
			className,
		},
		ref,
	) => {
	const resolvedCloseLabel =
		typeof closeLabel === "string" && closeLabel.trim() ? closeLabel : DEFAULT_CLOSE_LABEL;

	// Without a manager from the caller, the provider makes its own, so `useToast` and
	// `createToastManager` share one code path.
	const [ownManager] = React.useState(createToastManager);
	const isKnownManager = toastManager !== undefined && getManagerHandle(toastManager) !== undefined;
	const manager = isKnownManager ? toastManager : ownManager;
	const handle = getManagerHandle(manager);
	// Identifies this provider's Base UI state, which a StrictMode effect re-run keeps.
	const [providerToken] = React.useState(() => ({}));

	// Runs after the `BaseToast.Provider`s, children, have subscribed to their managers in
	// their own effects, so the calls queued until now (such as a toast shown on mount)
	// reach them.
	React.useEffect(() => {
		if (!handle) return;
		handle.attach(providerToken);
		return () => handle.detach(providerToken);
	}, [handle, providerToken]);

	React.useEffect(() => {
		if (toastManager !== undefined && !isKnownManager) {
			console.warn(
				"[pine-ui-kit] ToastProvider's toastManager must come from createToastManager(). It is ignored.",
			);
		}
	}, [toastManager, isKnownManager]);

	return (
		<ToastManagerContext.Provider value={manager}>
			<BaseToast.Provider limit={limit} timeout={timeout} toastManager={handle?.stacked.base}>
				{children}
				<ToastViewport
					position={position}
					closeLabel={resolvedCloseLabel}
					toastManager={manager}
					className={className}
					viewportRef={ref}
				/>
			</BaseToast.Provider>
			{/*
			 * Base UI lays out a provider's toasts as one stack, so anchored ones get their own.
			 * Each shows at its own anchor, so none is hidden for being past the stack's limit.
			 */}
			<BaseToast.Provider
				limit={Number.MAX_SAFE_INTEGER}
				timeout={timeout}
				toastManager={handle?.anchored.base}
			>
				<AnchoredToastViewport closeLabel={resolvedCloseLabel} toastManager={manager} />
			</BaseToast.Provider>
		</ToastManagerContext.Provider>
	);
	},
);

ToastProvider.displayName = "ToastProvider";
