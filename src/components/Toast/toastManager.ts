import React from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import type { ColorIntent } from "@/tokens";
import { isRenderable } from "../shared/isRenderable";

export type ToastIntent = ColorIntent;
export type ToastVariant = "surface" | "solid";
export type ToastPriority = "low" | "high";

export interface ToastAction {
	/** Button text. Name the action itself ("Undo", "Retry"), not "OK". */
	label: string;
	/**
	 * Called when the button is pressed. The toast closes afterwards; call
	 * `event.preventDefault()` to keep it open.
	 */
	onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export interface ToastOptions {
	/**
	 * Id of the toast, for `update` and `close`. `add` generates one when omitted and
	 * returns it either way. Adding an id that is already open updates that toast instead
	 * of showing a second one, so a repeated message such as "You're offline" shows once.
	 * The toast keeps its timer, and the new `onClose` and `onRemove` replace the old ones.
	 * An id whose toast is closing shows a new toast once the old one is gone.
	 */
	id?: string;
	/** Short summary, such as "Changes saved". */
	title?: React.ReactNode;
	/** Supporting text below the title. */
	description?: React.ReactNode;
	/**
	 * Semantic color intent, shown by the icon (and the background on the solid variant).
	 * 'success' for a completed action, 'warning' for something that needs attention,
	 * 'danger' for an error, 'primary' for general information, 'secondary' and 'neutral'
	 * for low-emphasis messages. Default: 'primary'.
	 */
	intent?: ToastIntent;
	/**
	 * Visual emphasis. 'surface' (page background, colored icon) suits most toasts and keeps
	 * a stack calm. 'solid' fills the toast with the intent color; keep it for the rare
	 * message that must stand out. Default: 'surface'.
	 */
	variant?: ToastVariant;
	/**
	 * Icon shown before the text. Defaults to an icon that matches `intent` (a spinner
	 * while a `promise` toast is loading). Pass your own element to replace it, or `false`
	 * to show no icon. Custom icons should be decorative (`aria-hidden`). `update` keeps
	 * the current icon when `icon` is left out, and can't switch back to the default.
	 */
	icon?: React.ReactNode;
	/**
	 * A button below the text, such as "Undo". Anything it does must also be reachable
	 * elsewhere in the page, since the toast can close before the user gets to it.
	 */
	action?: ToastAction;
	/**
	 * Milliseconds before the toast closes on its own. 0 keeps it open until it is
	 * dismissed. The timer pauses while the pointer is over the toasts or focus is in them.
	 * Set when the toast is added; `update` can't change it. Default: the provider's
	 * `timeout`.
	 */
	timeout?: number;
	/**
	 * How screen readers announce the toast. 'high' interrupts the user, 'low' waits until
	 * they are idle. Default: 'high' for 'danger' and 'warning', 'low' for the other intents.
	 * Once set, it stays when `update` changes the intent.
	 */
	priority?: ToastPriority;
	/** Called when the toast starts closing, for any reason. */
	onClose?: () => void;
	/** Called after the toast has closed and its exit animation has finished. */
	onRemove?: () => void;
}

/**
 * Options for `update`. The timeout is set when the toast is added, so it isn't here.
 * `action: null` removes the button.
 */
export type ToastUpdateOptions = Omit<ToastOptions, "id" | "timeout" | "action"> & {
	action?: ToastAction | null;
};

/** Everything `add`, `update`, and the promise states can set. */
type ToastFields = Omit<ToastOptions, "id" | "action"> & { action?: ToastAction | null };

/** A promise state: a title, or full options. */
type ToastPromiseState = string | Omit<ToastOptions, "id">;

export interface ToastPromiseOptions<Value> {
	/** Shown while the promise is pending, with a spinner and no timeout. */
	loading: ToastPromiseState;
	/**
	 * Shown when the promise resolves. Starts from a fresh title, description, intent
	 * ('success'), icon, and action, and keeps the loading toast's variant.
	 */
	success: ToastPromiseState | ((value: Value) => ToastPromiseState);
	/** Shown when the promise rejects. Like `success`, with the 'danger' intent. */
	error: ToastPromiseState | ((error: unknown) => ToastPromiseState);
}

export interface ToastManager {
	/** Shows a toast and returns its id. */
	add: (options: ToastOptions) => string;
	/** Changes an open toast. Fields left out keep their current values. */
	update: (id: string, options: ToastUpdateOptions) => void;
	/** Closes the toast with this id, or every toast when the id is omitted. */
	close: (id?: string) => void;
	/**
	 * Shows a loading toast that turns into a success or error toast when the promise
	 * settles. Returns the given promise unchanged, so it can be awaited or chained; a
	 * rejection is shown in the toast but still reaches the caller.
	 */
	promise: <Value>(promise: Promise<Value>, options: ToastPromiseOptions<Value>) => Promise<Value>;
}

/** Pine's part of each toast, kept in the Base UI toast's `data`. */
export interface ToastData {
	intent: ToastIntent;
	variant: ToastVariant;
	/** `undefined` shows the intent's default icon. */
	icon: React.ReactNode;
	action: ToastAction | undefined;
	loading: boolean;
	/** Whether the caller set `priority`, so an intent change on update keeps it. */
	explicitPriority: boolean;
}

export type ToastObject = BaseToast.Root.ToastObject<ToastData>;

const DEFAULT_DATA: ToastData = {
	intent: "primary",
	variant: "surface",
	icon: undefined,
	action: undefined,
	loading: false,
	explicitPriority: false,
};

/** The data of a toast, or the defaults for one added through Base UI directly. */
export const getToastData = (toast: ToastObject): ToastData => ({
	...DEFAULT_DATA,
	...(toast.data as Partial<ToastData> | undefined),
});

const defaultPriority = (intent: ToastIntent): ToastPriority =>
	intent === "danger" || intent === "warning" ? "high" : "low";

/** Drops undefined fields: Base UI copies every given field onto the toast, clearing it. */
const withoutUndefined = <T extends object>(object: T): Partial<T> =>
	Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined)) as Partial<T>;

/**
 * Maps Pine options onto Base UI options. `data` is replaced as a whole on update, so it
 * is merged with `prev` here. The priority follows the intent, but on update it is only
 * recomputed when the intent changes and no priority was ever set explicitly.
 */
const toBaseOptions = (options: ToastFields, prev: ToastData, isNew: boolean) => {
	const data: ToastData = {
		intent: options.intent ?? prev.intent,
		variant: options.variant ?? prev.variant,
		icon: options.icon !== undefined ? options.icon : prev.icon,
		action: options.action === null ? undefined : (options.action ?? prev.action),
		loading: prev.loading,
		explicitPriority: options.priority !== undefined || prev.explicitPriority,
	};
	const followsIntent = isNew || (options.intent !== undefined && !prev.explicitPriority);
	const priority = options.priority ?? (followsIntent ? defaultPriority(data.intent) : undefined);

	return {
		...withoutUndefined({
			title: options.title,
			description: options.description,
			timeout: options.timeout,
			priority,
			onClose: options.onClose,
			onRemove: options.onRemove,
		}),
		data,
	};
};

const toOptions = (state: ToastPromiseState): Omit<ToastOptions, "id"> =>
	typeof state === "string" ? { title: state } : state;

const resolveState = <Arg>(
	state: ToastPromiseState | ((arg: Arg) => ToastPromiseState),
	arg: Arg,
) => toOptions(typeof state === "function" ? state(arg) : state);

let lastId = 0;
const generateId = () => `pine-toast-${++lastId}`;

type BaseManager = ReturnType<typeof BaseToast.createToastManager>;

interface ManagerHandle {
	base: BaseManager;
	/** The toasts the provider renders, for promise toasts and `close()`. */
	toasts: { current: readonly ToastObject[] };
	/** Attaches a provider: runs the calls made before one subscribed, then the rest directly. */
	attach: () => void;
	/**
	 * Detaches a provider. Once the last one is gone, its toasts are too, so their records
	 * are dropped, and calls are queued again until a provider attaches.
	 */
	detach: () => void;
}

/** Links each manager made by `createToastManager` to its Base UI manager. */
const handles = new WeakMap<ToastManager, ManagerHandle>();

export const getManagerHandle = (manager: ToastManager): ManagerHandle | undefined =>
	handles.get(manager);

/**
 * Creates a toast manager for showing toasts from outside React components, such as an
 * API client or a store. Pass it to one `ToastProvider`'s `toastManager` prop; its toasts
 * show in that provider, and `useToast` there returns the same manager.
 *
 * Base UI's manager sends each call to the provider that subscribed to it, and drops
 * calls made while none has. Its provider subscribes in an effect, after the effects of
 * its children, so a toast shown on mount would be lost. Calls are queued while no
 * `ToastProvider` is attached, and run when one attaches from an effect that runs after
 * that subscription. Calls made on the server, where no provider ever attaches, are
 * dropped, so a module-level manager doesn't collect them across requests.
 *
 * The data of each toast added here is kept in `records` as soon as it is added, so an
 * `update` or `close()` in the same tick sees it; the rendered toasts lag a commit behind.
 * The rendered toasts also cover promise toasts, whose ids Base UI generates.
 *
 * A toast stays in Base UI's list until its exit animation ends. Adding its id again
 * while it closes would update the leaving toast, so that add waits in `pendingAdds`
 * until the toast is removed.
 */
export const createToastManager = (): ToastManager => {
	const base = BaseToast.createToastManager();
	const toasts: ManagerHandle["toasts"] = { current: [] };
	const records = new Map<string, ToastData>();
	const closingIds = new Set<string>();
	const pendingAdds = new Map<string, () => void>();
	let queue: Array<() => void> | null = [];
	const isServer = typeof window === "undefined";

	/** Runs a call on the Base UI manager now, or once the provider attaches. */
	const send = (call: () => void) => {
		if (isServer) return;
		if (queue) queue.push(call);
		else call();
	};

	/** Marks the toast as closing, then calls the caller's `onClose`. */
	const closing = (id: string, onClose: (() => void) | undefined) => () => {
		closingIds.add(id);
		onClose?.();
	};

	/**
	 * Forgets the toast once it is gone, calls the caller's `onRemove`, then shows a toast
	 * with the same id that was added while this one closed.
	 */
	const removing = (id: string, onRemove: (() => void) | undefined) => () => {
		records.delete(id);
		closingIds.delete(id);
		onRemove?.();
		const pendingAdd = pendingAdds.get(id);
		pendingAdds.delete(id);
		pendingAdd?.();
	};

	const findData = (id: string) => {
		const record = records.get(id);
		if (record) return record;
		const toast = toasts.current.find((item) => item.id === id);
		return toast ? getToastData(toast) : DEFAULT_DATA;
	};

	const manager: ToastManager = {
		add: ({ id: givenId, ...options }) => {
			// Base UI generates its own id for an empty one, so "" is treated as omitted.
			const id = givenId || generateId();
			if (isServer) return id;
			if (!isRenderable(options.title) && !isRenderable(options.description)) {
				console.warn(
					"[pine-ui-kit] A toast needs a title or a description, so screen readers can announce it.",
				);
			}
			if (closingIds.has(id)) {
				pendingAdds.set(id, () => manager.add({ id, ...options }));
				return id;
			}
			// An open id is updated rather than shown twice. Its timeout was set when it was added.
			const isOpen =
				records.has(id) ||
				toasts.current.some((toast) => toast.id === id && toast.transitionStatus !== "ending");
			if (isOpen) {
				const { timeout, ...updateOptions } = options;
				manager.update(id, updateOptions);
				return id;
			}
			const baseOptions = toBaseOptions(options, DEFAULT_DATA, true);
			records.set(id, baseOptions.data);
			send(() =>
				base.add({
					...baseOptions,
					id,
					onClose: closing(id, options.onClose),
					onRemove: removing(id, options.onRemove),
				}),
			);
			return id;
		},

		update: (id, options) => {
			const baseOptions = toBaseOptions(options, findData(id), false);
			const tracked = records.has(id);
			if (tracked) records.set(id, baseOptions.data);
			const onClose = tracked && options.onClose ? closing(id, options.onClose) : options.onClose;
			const onRemove = tracked && options.onRemove ? removing(id, options.onRemove) : options.onRemove;
			send(() => base.update(id, { ...baseOptions, ...withoutUndefined({ onClose, onRemove }) }));
		},

		close: (id) => {
			const ids =
				id === undefined ? [...records.keys(), ...toasts.current.map((toast) => toast.id)] : [id];
			new Set(ids).forEach((toastId) => {
				// Marked now, so an add of this id in the same tick waits for the removal.
				if (records.has(toastId)) closingIds.add(toastId);
				send(() => base.close(toastId));
			});
		},

		promise: (promise, { loading, success, error }) => {
			const loadingOptions = toOptions(loading);
			const loadingData: ToastData = {
				...DEFAULT_DATA,
				variant: loadingOptions.variant ?? DEFAULT_DATA.variant,
				loading: true,
			};
			// The settled toast keeps the loading toast's variant, and starts over for the
			// rest. Base UI copies fields left out from the loading toast, so the text is
			// cleared explicitly.
			const settled = (state: ToastFields, intent: ToastIntent) => ({
				title: null,
				description: null,
				...toBaseOptions(state, { ...loadingData, intent, loading: false }, true),
			});

			send(() => {
				base
					.promise(promise, {
						loading: toBaseOptions(loadingOptions, loadingData, true),
						success: (value) => settled(resolveState(success, value), "success"),
						error: (reason) => settled(resolveState(error, reason), "danger"),
					})
					// The error toast already shows the rejection; the caller handles it on `promise`.
					.catch(() => {});
			});
			return promise;
		},
	};

	// Counted, so one of several providers unmounting doesn't cut off the others.
	let attached = 0;
	handles.set(manager, {
		base,
		toasts,
		attach: () => {
			attached += 1;
			if (attached > 1) return;
			const pending = queue ?? [];
			queue = null;
			pending.forEach((call) => call());
		},
		detach: () => {
			attached -= 1;
			if (attached > 0) return;
			queue = [];
			records.clear();
			closingIds.clear();
			// The closing toasts are gone with the provider, so their waiting adds are queued
			// for the next one.
			const waiting = [...pendingAdds.values()];
			pendingAdds.clear();
			waiting.forEach((add) => add());
		},
	});
	return manager;
};

/**
 * Holds the provider's manager. It never changes while the provider is mounted, so
 * components that only show toasts don't re-render when toasts come and go.
 */
export const ToastManagerContext = React.createContext<ToastManager | null>(null);

/**
 * Returns the toast manager of the nearest `ToastProvider`, for showing toasts from a
 * component.
 */
export const useToast = (): ToastManager => {
	const manager = React.useContext(ToastManagerContext);
	if (!manager) {
		throw new Error("[pine-ui-kit] useToast must be used inside a ToastProvider.");
	}
	return manager;
};
