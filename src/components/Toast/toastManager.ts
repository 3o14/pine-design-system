import React from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import type { ColorIntent } from "@/tokens";
import { isRenderable } from "../shared/isRenderable";

export type ToastIntent = ColorIntent;
export type ToastSide = "top" | "right" | "bottom" | "left";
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
	 * `update` with a `timeout` restarts the timer; adding an open id again keeps it. A
	 * promise's loading toast has no timer, so there it waits for the settled state's.
	 * Default: the provider's `timeout`.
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
	/**
	 * Element to show the toast next to, with an arrow pointing at it, instead of in the
	 * stack: for feedback about that element, like "Copied" beside a copy button. Hidden
	 * while the element is scrolled out of view, so keep it mounted while the toast is open.
	 * `null`, or an element no longer in the page, shows the toast in the stack. Adding an
	 * open id with or without an anchor moves its toast there; a pending promise holding
	 * that id no longer settles it.
	 */
	anchor?: Element | null;
	/**
	 * Side of `anchor` the toast shows on. It flips to the other side when there isn't room.
	 * Default: 'top'.
	 */
	side?: ToastSide;
}

/**
 * Options for `update`. `action: null` removes the button, and `timeout` restarts the timer
 * with the new value.
 */
export type ToastUpdateOptions = Omit<ToastOptions, "id" | "action" | "anchor" | "side"> & {
	action?: ToastAction | null;
};

/** Everything `add`, `update`, and the promise states can set. */
type ToastFields = Omit<ToastOptions, "id" | "action"> & { action?: ToastAction | null };

/** Where a toast shows: next to an anchor, or in the stack. */
type ToastPlacement = Pick<ToastOptions, "anchor" | "side">;

/** A promise state: a title, or full options. The toast stays where the promise put it. */
type ToastPromiseState = string | Omit<ToastOptions, "id" | "anchor" | "side">;

export interface ToastPromiseOptions<Value> {
	/**
	 * Id of the toast, for `update` and `close` while the promise is pending. Generated when
	 * omitted. An id that is already open turns that toast into the loading toast, whose
	 * `onClose` and `onRemove` replace the old ones. A later promise with the same id takes
	 * the toast over, and this one no longer settles it; so does `close`.
	 */
	id?: string;
	/** Element to show the toast next to, from loading to settled. See `ToastOptions.anchor`. */
	anchor?: Element | null;
	/** Side of `anchor` the toast shows on. Default: 'top'. */
	side?: ToastSide;
	/** Shown while the promise is pending, with a spinner and no timeout. */
	loading: ToastPromiseState;
	/**
	 * Shown when the promise resolves. Starts from a fresh title, description, intent
	 * ('success'), icon, and action, and keeps the loading toast's variant. Closes after its
	 * own `timeout`, or the provider's; the loading state's doesn't carry over.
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
		...(options.anchor && {
			positionerProps: { anchor: options.anchor, side: options.side ?? "top" },
		}),
		data,
	};
};

const toOptions = (state: ToastPromiseState): Omit<ToastOptions, "id" | "anchor" | "side"> =>
	typeof state === "string" ? { title: state } : state;

const resolveState = <Arg>(
	state: ToastPromiseState | ((arg: Arg) => ToastPromiseState),
	arg: Arg,
) => toOptions(typeof state === "function" ? state(arg) : state);

let lastId = 0;
const generateId = () => `pine-toast-${++lastId}`;

type BaseManager = ReturnType<typeof BaseToast.createToastManager>;

/** One Base UI manager, and the toasts its provider renders. */
interface CoreView {
	base: BaseManager;
	/** The toasts the provider renders, for `close()` and updates of toasts it didn't add. */
	toasts: { current: readonly ToastObject[] };
}

interface ManagerHandle {
	/** The toasts in the stack. */
	stacked: CoreView;
	/** The toasts shown next to an anchor, which Base UI renders in a provider of their own. */
	anchored: CoreView;
	/**
	 * Attaches a provider: runs the calls made before one subscribed, then the rest directly.
	 * `token` identifies the provider instance, whose Base UI state outlives a StrictMode
	 * effect re-run but not a remount.
	 */
	attach: (token: object) => void;
	/** Detaches a provider. Once the last one is gone, calls are queued until one attaches. */
	detach: (token: object) => void;
}

/** Links each manager made by `createToastManager` to its Base UI manager. */
const handles = new WeakMap<ToastManager, ManagerHandle>();

export const getManagerHandle = (manager: ToastManager): ManagerHandle | undefined =>
	handles.get(manager);

/**
 * Drives one Base UI manager: the stack, or the toasts shown next to an anchor.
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
 *
 * `sent` tracks which toasts the Base UI provider holds, from the calls as they reach it.
 * An add is checked against it when it is sent, not when it is made: under StrictMode a
 * provider detaches and attaches again with its toasts intact, so a mount effect that
 * adds a fixed id twice updates the toast rather than adding a duplicate.
 *
 * A toast stays in Base UI's list until its exit animation ends. Adding its id again
 * while it closes would update the leaving toast, so that add waits in `pendingAdds`
 * until the toast is removed. `update` and `close` of that id apply to the waiting add.
 */
const createCore = () => {
	const base = BaseToast.createToastManager();
	const toasts: CoreView["toasts"] = { current: [] };
	const records = new Map<string, ToastData>();
	const closingIds = new Set<string>();
	const sent = new Map<string, "open" | "closing">();
	/**
	 * Adds waiting for their id's toast to be removed, with the order of the call that
	 * made them, so a queued `update` or `close` applies only to an add made before it.
	 */
	const pendingAdds = new Map<
		string,
		{ options: Omit<ToastOptions, "id">; order: number; loading: boolean }
	>();
	/**
	 * The promise each id's toast belongs to, so a promise settles or closes only its own
	 * toast. Another promise or an add that shows a new toast with the id takes it over,
	 * and `close` releases it.
	 */
	const owners = new Map<string, object>();
	let lastOrder = 0;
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
		if (sent.has(id)) sent.set(id, "closing");
		onClose?.();
	};

	/**
	 * Forgets the toast once it is gone, calls the caller's `onRemove`, then shows a toast
	 * with the same id that was added while this one closed.
	 */
	const removing = (id: string, onRemove: (() => void) | undefined) => () => {
		records.delete(id);
		closingIds.delete(id);
		sent.delete(id);
		onRemove?.();
		// After Base UI has dropped the old toast from its list, which it does by id.
		queueMicrotask(() => {
			const pendingAdd = pendingAdds.get(id);
			pendingAdds.delete(id);
			if (pendingAdd) addToast({ id, ...pendingAdd.options }, pendingAdd.loading);
		});
	};

	/** The add waiting for this id's toast to close, if a call made before `order` made it. */
	const findPendingAdd = (id: string, order: number) => {
		const pendingAdd = pendingAdds.get(id);
		return pendingAdd && pendingAdd.order < order ? pendingAdd : undefined;
	};

	/** Applies an update to an add that waits for its id's toast to close, if there is one. */
	const updatePendingAdd = (id: string, options: ToastUpdateOptions, order: number) => {
		const pendingAdd = findPendingAdd(id, order);
		if (!pendingAdd) return false;
		const { action, ...fields } = options;
		pendingAdd.options = {
			...pendingAdd.options,
			...withoutUndefined(fields),
			...(action === undefined ? {} : { action: action ?? undefined }),
		};
		return true;
	};

	const findData = (id: string) => {
		const record = records.get(id);
		if (record) return record;
		const toast = toasts.current.find((item) => item.id === id);
		return toast ? getToastData(toast) : DEFAULT_DATA;
	};

	/**
	 * Shows a toast, or a promise's loading toast when `loading` is set: that one has a spinner
	 * and no timer, and replaces an open toast with the same id rather than merging into it.
	 * `owner` is the promise that the toast now belongs to, `null` for none; a waiting add
	 * shown again leaves it out, keeping the owner set when the add was made.
	 */
	const addToast = (
		{ id: givenId, ...options }: ToastOptions,
		loading: boolean,
		owner?: object | null,
	): string => {
		// Base UI generates its own id for an empty one, so "" is treated as omitted.
		const id = givenId || generateId();
		if (isServer) return id;
		const order = ++lastOrder;
		if (!isRenderable(options.title) && !isRenderable(options.description)) {
			console.warn(
				"[pine-ui-kit] A toast needs a title or a description, so screen readers can announce it.",
			);
		}
		const claim = () => {
			if (owner) owners.set(id, owner);
			else if (owner === null) owners.delete(id);
		};
		if (closingIds.has(id) || pendingAdds.has(id)) {
			claim();
			pendingAdds.set(id, { options, order, loading });
			return id;
		}
		const baseOptions = {
			...toBaseOptions(options, { ...DEFAULT_DATA, loading }, true),
			...(loading && { type: "loading" as const }),
			onClose: closing(id, options.onClose),
			onRemove: removing(id, options.onRemove),
		};
		// An open id is updated rather than shown twice. Its timeout was set when it was added.
		const isOpen =
			records.has(id) ||
			toasts.current.some((toast) => toast.id === id && toast.transitionStatus !== "ending");
		if (isOpen && !loading) {
			// Merged into the open toast, which a pending promise still settles.
			const { timeout, ...updateOptions } = options;
			manager.update(id, updateOptions);
			return id;
		}
		claim();
		records.set(id, baseOptions.data);
		send(() => {
			const state = sent.get(id);
			if (state === "closing") {
				// An add made after this one may already be waiting; the later one wins.
				const waiting = pendingAdds.get(id);
				if (!waiting || waiting.order < order) pendingAdds.set(id, { options, order, loading });
			} else if (state === "open") {
				// The provider still holds this toast, such as after a StrictMode re-run, or a
				// promise took over its id. A loading toast drops the timer; others keep it.
				const { timeout, ...updateOptions } = baseOptions;
				base.update(id, { title: null, description: null, ...updateOptions });
			} else {
				sent.set(id, "open");
				base.add({ ...baseOptions, id });
			}
		});
		return id;
	};

	const manager: Omit<ToastManager, "promise"> = {
		add: (options) => addToast(options, false, null),

		update: (id, options) => {
			if (isServer) return;
			const order = ++lastOrder;
			if (updatePendingAdd(id, options, order)) return;
			const baseOptions = toBaseOptions(options, findData(id), false);
			if (records.has(id)) records.set(id, baseOptions.data);
			// Wrapped, so the toast is still forgotten once it is removed.
			const onClose = options.onClose && closing(id, options.onClose);
			const onRemove = options.onRemove && removing(id, options.onRemove);
			send(() => {
				// A queued add may have started waiting since this update was made.
				if (updatePendingAdd(id, options, order)) return;
				base.update(id, { ...baseOptions, ...withoutUndefined({ onClose, onRemove }) });
			});
		},

		close: (id) => {
			if (isServer) return;
			const order = ++lastOrder;
			if (id === undefined) {
				pendingAdds.clear();
				owners.clear();
			} else {
				pendingAdds.delete(id);
				owners.delete(id);
			}
			const ids =
				id === undefined
					? [...records.keys(), ...sent.keys(), ...toasts.current.map((toast) => toast.id)]
					: [id];
			new Set(ids).forEach((toastId) => {
				// Marked now, so an add of this id in the same tick waits for the removal.
				if (records.has(toastId)) closingIds.add(toastId);
				send(() => {
					// A queued add may have started waiting since this close was made.
					if (findPendingAdd(toastId, order)) pendingAdds.delete(toastId);
					// A toast already closing isn't closed again, so its onClose runs once.
					if (sent.get(toastId) === "closing") return;
					if (sent.has(toastId)) sent.set(toastId, "closing");
					base.close(toastId);
				});
			});
		},
	};

	const promiseToast = <Value>(
		promise: Promise<Value>,
		{ id: givenId, loading, success, error }: Omit<ToastPromiseOptions<Value>, "anchor" | "side">,
		placement: ToastPlacement,
	): Promise<Value> => {
		if (isServer) return promise;
		// Added and updated here rather than through Base UI's promise, whose loading toast
		// takes no id: the id is Pine's, so `update` and `close()` reach the toast at once.
		const loadingOptions = toOptions(loading);
		const loadingData: ToastData = {
			...DEFAULT_DATA,
			variant: loadingOptions.variant ?? DEFAULT_DATA.variant,
			loading: true,
		};
		const owner = {};
		const id = addToast({ ...loadingOptions, ...placement, id: givenId }, true, owner);
		const owns = () => owners.get(id) === owner;

		// The settled toast keeps the loading toast's variant, and starts over for the
		// rest. Base UI copies fields left out from the loading toast, so the text is
		// cleared explicitly. An update of a toast already closing is ignored, so a
		// dismissed loading toast stays closed.
		const settle = (state: ToastFields, intent: ToastIntent, type: "success" | "error") => {
			if (!owns()) return;
			// A loading toast still waiting for its id's old toast to close is shown settled.
			const settlePendingAdd = () => {
				const pendingAdd = pendingAdds.get(id);
				if (!pendingAdd?.loading) return false;
				pendingAdd.options = {
					...placement,
					variant: loadingData.variant,
					intent,
					...state,
					action: state.action ?? undefined,
				};
				pendingAdd.loading = false;
				owners.delete(id);
				return true;
			};
			if (settlePendingAdd()) return;
			const options = toBaseOptions(state, { ...loadingData, intent, loading: false }, true);
			if (records.has(id)) records.set(id, options.data);
			send(() => {
				if (!owns()) return;
				// The queued loading add may have started waiting since the promise settled.
				if (settlePendingAdd()) return;
				owners.delete(id);
				// Not once the loading toast is closing or gone, so a dismissed one stays closed.
				if (sent.get(id) !== "open") return;
				base.update(id, {
					title: null,
					description: null,
					...options,
					type,
					// Set even when undefined, so the loading toast's timeout doesn't carry over.
					timeout: state.timeout,
					onClose: closing(id, state.onClose),
					onRemove: removing(id, state.onRemove),
				});
			});
		};
		// A `success` or `error` callback that throws closes the spinner rather than leave it.
		const settleWith = <Arg>(
			state: ToastPromiseState | ((arg: Arg) => ToastPromiseState),
			arg: Arg,
			intent: ToastIntent,
			type: "success" | "error",
		) => {
			let resolved: Omit<ToastOptions, "id">;
			try {
				resolved = resolveState(state, arg);
			} catch (failure) {
				console.error(`[pine-ui-kit] The toast.promise ${type} callback threw.`, failure);
				if (owns()) manager.close(id);
				return;
			}
			settle(resolved, intent, type);
		};
		promise.then(
			(value) => settleWith(success, value, "success", "success"),
			(reason: unknown) => settleWith(error, reason, "danger", "error"),
		);
		return promise;
	};

	// Counted, so one of several providers unmounting doesn't cut off the others.
	let attached = 0;
	// The provider that detached last, whose toasts are still held if it attaches again.
	let detachedToken: object | null = null;
	return {
		manager,
		promise: promiseToast,
		base,
		toasts,
		/** Whether this core has a toast with the id: shown, closing, waiting, or queued. */
		holds: (id: string) =>
			records.has(id) ||
			sent.has(id) ||
			pendingAdds.has(id) ||
			toasts.current.some((toast) => toast.id === id),
		/**
		 * Whether the id's toast here is open or waiting to show, rather than closing: of two
		 * cores holding an id, the one that `update` should reach.
		 */
		isLive: (id: string) =>
			pendingAdds.has(id) ||
			(!closingIds.has(id) &&
				sent.get(id) !== "closing" &&
				(records.has(id) ||
					sent.get(id) === "open" ||
					toasts.current.some((toast) => toast.id === id && toast.transitionStatus !== "ending"))),
		attach: (token: object) => {
			attached += 1;
			if (attached > 1) return;
			if (token !== detachedToken) {
				// A new provider starts with no toasts. Adds that waited for a toast of the old
				// one to close are queued for it.
				sent.clear();
				const waiting = [...pendingAdds];
				pendingAdds.clear();
				waiting.forEach(([id, { options, loading }]) => addToast({ id, ...options }, loading));
			}
			const pending = queue ?? [];
			queue = null;
			pending.forEach((call) => call());
		},
		detach: (token: object) => {
			attached -= 1;
			if (attached > 0) return;
			detachedToken = token;
			queue = [];
			// Fresh data for adds made while detached; whether the provider still holds a
			// toast is checked against `sent` when they are sent.
			records.clear();
			closingIds.clear();
		},
	};
};

/**
 * Creates a toast manager for showing toasts from outside React components, such as an
 * API client or a store. Pass it to one `ToastProvider`'s `toastManager` prop; its toasts
 * show in that provider, and `useToast` there returns the same manager.
 *
 * Toasts with an `anchor` go to a Base UI manager of their own, since Base UI lays out
 * every toast of a provider as one stack. An id lives in one of the two at a time: adding
 * it to the other closes it where it was.
 */
export const createToastManager = (): ToastManager => {
	const stacked = createCore();
	const anchored = createCore();
	// An anchor already removed from the page has nowhere to show the toast.
	const coreFor = (anchor: Element | null | undefined) =>
		anchor && anchor.isConnected !== false ? anchored : stacked;
	/** The core whose toast `update` reaches: the open one, after a move left one closing. */
	const coreOf = (id: string) => {
		if (anchored.isLive(id)) return anchored;
		if (stacked.isLive(id)) return stacked;
		return anchored.holds(id) ? anchored : stacked;
	};
	/** Closes the id in the other core, so the toast moves rather than shows twice. */
	const moveTo = (core: typeof stacked, id: string | undefined) => {
		const other = core === anchored ? stacked : anchored;
		if (id && other.holds(id)) other.manager.close(id);
	};

	const manager: ToastManager = {
		add: ({ anchor, side, ...options }) => {
			const core = coreFor(anchor);
			moveTo(core, options.id);
			return core.manager.add(core === anchored ? { ...options, anchor, side } : options);
		},
		update: (id, options) => coreOf(id).manager.update(id, options),
		close: (id) => {
			stacked.manager.close(id);
			anchored.manager.close(id);
		},
		promise: (promise, { anchor, side, ...options }) => {
			const core = coreFor(anchor);
			moveTo(core, options.id);
			return core.promise(promise, options, core === anchored ? { anchor, side } : {});
		},
	};

	handles.set(manager, {
		stacked: { base: stacked.base, toasts: stacked.toasts },
		anchored: { base: anchored.base, toasts: anchored.toasts },
		attach: (token) => {
			stacked.attach(token);
			anchored.attach(token);
		},
		detach: (token) => {
			stacked.detach(token);
			anchored.detach(token);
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
