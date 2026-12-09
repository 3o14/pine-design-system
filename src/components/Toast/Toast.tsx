import React from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import clsx from "clsx";
import * as styles from "./Toast.css";
import { usePortalThemeProps } from "@/providers/usePortalThemeProps";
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

interface ToastItemProps {
	toast: ToastObject;
	position: ToastPosition;
	closeLabel: string;
}

const ToastItem = ({ toast, position, closeLabel }: ToastItemProps) => {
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

	return (
		<BaseToast.Root
			toast={toast}
			swipeDirection={SWIPE_DIRECTIONS[position]}
			data-intent={intent}
			data-variant={variant}
			{...labelProps}
			className={styles.root({
				intent,
				variant,
				edge: position.startsWith("top") ? "top" : "bottom",
			})}
		>
			<span className={styles.texture} aria-hidden="true" />
			<BaseToast.Content className={styles.content}>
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
		</BaseToast.Root>
	);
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
	const { toasts } = BaseToast.useToastManager();
	const portalThemeProps = usePortalThemeProps();

	// The manager reads the rendered toasts from here, for promise toasts and `close()`.
	useIsomorphicLayoutEffect(() => {
		const handle = getManagerHandle(toastManager);
		if (!handle) return;
		handle.toasts.current = toasts;
		return () => {
			if (handle.toasts.current === toasts) handle.toasts.current = [];
		};
	}, [toastManager, toasts]);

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

export interface ToastProviderProps {
	/** The app, or the part of it that shows toasts. */
	children?: React.ReactNode;
	/** Corner or edge of the window where toasts stack. Default: 'bottom-right'. */
	position?: ToastPosition;
	/**
	 * How many toasts are visible at once. Older toasts past the limit are hidden, but
	 * their timers keep running: they come back when newer ones close only if they haven't
	 * timed out. Give a toast that must be seen `timeout: 0`. Default: 3.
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

	// Runs after `BaseToast.Provider`, a child, has subscribed to the manager in its own
	// effect, so the calls queued until now (such as a toast shown on mount) reach it.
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
			<BaseToast.Provider limit={limit} timeout={timeout} toastManager={handle?.base}>
				{children}
				<ToastViewport
					position={position}
					closeLabel={resolvedCloseLabel}
					toastManager={manager}
					className={className}
					viewportRef={ref}
				/>
			</BaseToast.Provider>
		</ToastManagerContext.Provider>
	);
	},
);

ToastProvider.displayName = "ToastProvider";
