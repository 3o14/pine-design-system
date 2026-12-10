import { Activity, StrictMode, createRef, useEffect, type ReactNode } from "react";
import { describe, it, expect, onTestFinished, vi } from "vitest";
import { render, screen, act, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, type ToastProviderProps } from "./Toast";
import { createToastManager, useToast, type ToastManager } from "./toastManager";
import { ThemeProvider } from "@/providers";
import { gameLightTheme } from "@/tokens/themes";

/** Renders a provider and returns the manager that `useToast` gives its children. */
const renderProvider = (
	props: Omit<ToastProviderProps, "children"> = {},
	content: ReactNode = null,
	wrap: (provider: ReactNode) => ReactNode = (provider) => provider,
) => {
	const result: { toast: ToastManager | null } = { toast: null };
	const Capture = () => {
		result.toast = useToast();
		return null;
	};
	const view = render(
		wrap(
			<ToastProvider {...props}>
				<Capture />
				{content}
			</ToastProvider>,
		),
	);
	const toast = () => {
		if (!result.toast) throw new Error("useToast was not called");
		return result.toast;
	};
	return { ...view, toast };
};

const region = () => screen.getByRole("region", { name: "Notifications" });
const inlineRegion = () => screen.getByRole("region", { name: "Inline notifications" });

/**
 * Renders a provider with a copy button to anchor toasts to. jsdom lays nothing out, so the
 * button gets a box in view; otherwise the toast would hide as if it were scrolled away.
 */
const renderWithAnchor = (
	props: Omit<ToastProviderProps, "children"> = {},
	wrap?: (provider: ReactNode) => ReactNode,
) => {
	const view = renderProvider(props, <button type="button">Copy</button>, wrap);
	const anchor = screen.getByRole("button", { name: "Copy" });
	vi.spyOn(anchor, "getBoundingClientRect").mockReturnValue(new DOMRect(400, 300, 40, 24));
	// The window too, which the toast is kept inside.
	const root = document.documentElement;
	Object.defineProperty(root, "clientWidth", { configurable: true, value: 1024 });
	Object.defineProperty(root, "clientHeight", { configurable: true, value: 768 });
	onTestFinished(() => {
		Reflect.deleteProperty(root, "clientWidth");
		Reflect.deleteProperty(root, "clientHeight");
	});
	return { ...view, anchor };
};

/**
 * The toast root holding `text`. High-priority toasts are aria-hidden, since Base UI
 * announces them through a separate live region, so they are found by text.
 */
const toastWith = (text: string) => {
	const toast = within(region())
		.getByText(text)
		.closest<HTMLElement>("[data-intent]");
	if (!toast) throw new Error(`No toast with "${text}"`);
	return toast;
};

describe("Toast", () => {
	describe("Rendering", () => {
		it("shows the title and description in the notifications region", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Changes saved", description: "Your profile is up to date." });
			});

			expect(await within(region()).findByText("Changes saved")).toBeInTheDocument();
			expect(within(region()).getByText("Your profile is up to date.")).toBeInTheDocument();
		});

		it("labels the toast with its title and describes it with its description", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Changes saved", description: "Your profile is up to date." });
			});

			const dialog = await screen.findByRole("dialog", { name: "Changes saved" });
			expect(dialog).toHaveAccessibleDescription("Your profile is up to date.");
		});

		it("renders no empty title or description elements", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Copied", description: "" });
			});

			const dialog = await screen.findByRole("dialog", { name: "Copied" });
			expect(dialog.querySelectorAll("h2")).toHaveLength(1);
			expect(dialog.querySelector("p")).toBeNull();
		});

		it("names a toast without a title by its description", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ description: "Link copied" });
			});

			expect(await screen.findByRole("dialog", { name: "Link copied" })).toBeInTheDocument();
		});

		it("shows the intent icon by default", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Saved", intent: "success" });
			});

			const dialog = await screen.findByRole("dialog", { name: "Saved" });
			expect(dialog.querySelector("svg[aria-hidden='true']")).toBeInTheDocument();
		});

		it("shows no icon when icon is false", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Saved", icon: false });
			});

			const dialog = await screen.findByRole("dialog", { name: "Saved" });
			expect(dialog.querySelector("svg:not(button svg)")).toBeNull();
		});

		it("shows a custom icon in place of the default", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Saved", icon: <span data-testid="custom-icon" /> });
			});

			const dialog = await screen.findByRole("dialog", { name: "Saved" });
			expect(within(dialog).getByTestId("custom-icon")).toBeInTheDocument();
			expect(dialog.querySelector("svg:not(button svg)")).toBeNull();
		});

		it("exposes the intent as data-intent", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Saved", intent: "success" });
			});

			expect(await screen.findByRole("dialog", { name: "Saved" })).toHaveAttribute(
				"data-intent",
				"success",
			);
		});

		it("defaults the intent to primary", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Heads up" });
			});

			expect(await screen.findByRole("dialog", { name: "Heads up" })).toHaveAttribute(
				"data-intent",
				"primary",
			);
		});

		it("warns when a toast has neither a title nor a description", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			const { toast } = renderProvider();
			act(() => {
				toast().add({ action: { label: "Undo", onClick: () => {} } });
			});

			expect(warn).toHaveBeenCalledWith(expect.stringContaining("needs a title or a description"));
			warn.mockRestore();
		});

		it("puts className on the element that holds the stack", async () => {
			const { toast } = renderProvider({ className: "below-header" });
			act(() => {
				toast().add({ title: "Saved" });
			});

			await screen.findByRole("dialog", { name: "Saved" });
			expect(region()).toHaveClass("below-header");
		});

		it("forwards the ref to the element that holds the stack", async () => {
			const ref = createRef<HTMLDivElement>();
			render(<ToastProvider ref={ref} />);

			await waitFor(() => expect(ref.current).toBe(region()));
		});

		it("gives the portal the active theme class", async () => {
			const result: { toast: ToastManager | null } = { toast: null };
			const Capture = () => {
				result.toast = useToast();
				return null;
			};
			render(
				<ThemeProvider design="game">
					<ToastProvider>
						<Capture />
					</ToastProvider>
				</ThemeProvider>,
			);
			act(() => {
				result.toast?.add({ title: "Saved" });
			});

			const portal = (await screen.findByRole("region", { name: "Notifications" }))
				.parentElement;
			expect(portal).toHaveClass(String(gameLightTheme));
		});
	});

	describe("Priority", () => {
		it("announces danger and warning toasts with high priority", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Couldn't save", intent: "danger" });
				toast().add({ title: "Storage almost full", intent: "warning" });
			});

			await within(region()).findByText("Couldn't save");
			expect(toastWith("Couldn't save")).toHaveAttribute("role", "alertdialog");
			expect(toastWith("Storage almost full")).toHaveAttribute("role", "alertdialog");
		});

		it("announces other intents with low priority", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Saved", intent: "success" });
			});

			expect(await screen.findByRole("dialog", { name: "Saved" })).toBeInTheDocument();
		});

		it("lets priority override the intent's default", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Couldn't sync", intent: "danger", priority: "low" });
			});

			expect(await screen.findByRole("dialog", { name: "Couldn't sync" })).toBeInTheDocument();
		});
	});

	describe("Keyboard", () => {
		it("moves focus into the toasts with F6", async () => {
			const user = userEvent.setup();
			const result: { toast: ToastManager | null } = { toast: null };
			const Trigger = () => {
				result.toast = useToast();
				return <button type="button">Save</button>;
			};
			render(
				<ToastProvider>
					<Trigger />
				</ToastProvider>,
			);
			act(() => {
				result.toast?.add({ title: "Saved", timeout: 0 });
			});
			await screen.findByRole("dialog", { name: "Saved" });
			const trigger = screen.getByRole("button", { name: "Save" });
			trigger.focus();

			await user.keyboard("{F6}");
			expect(region()).toContainElement(document.activeElement as HTMLElement);
		});
	});

	describe("Closing", () => {
		// Base UI hides the close buttons from screen readers until focus moves into the
		// toasts, so they don't interrupt the announcement. F6 moves focus there.
		it("closes when the close button is pressed", async () => {
			const user = userEvent.setup();
			const onClose = vi.fn();
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Saved", onClose });
			});

			const dialog = await screen.findByRole("dialog", { name: "Saved" });
			await user.keyboard("{F6}");
			await user.click(within(dialog).getByRole("button", { name: "Dismiss" }));

			await waitFor(() => expect(screen.queryByRole("dialog", { name: "Saved" })).toBeNull());
			expect(onClose).toHaveBeenCalledTimes(1);
		});

		it("uses closeLabel as the close button's name", async () => {
			const user = userEvent.setup();
			const { toast } = renderProvider({ closeLabel: "닫기" });
			act(() => {
				toast().add({ title: "Saved" });
			});

			const dialog = await screen.findByRole("dialog", { name: "Saved" });
			await user.keyboard("{F6}");
			expect(within(dialog).getByRole("button", { name: "닫기" })).toBeInTheDocument();
		});

		it("falls back to the default close label when closeLabel is blank", async () => {
			const user = userEvent.setup();
			const { toast } = renderProvider({ closeLabel: "  " });
			act(() => {
				toast().add({ title: "Saved" });
			});

			const dialog = await screen.findByRole("dialog", { name: "Saved" });
			await user.keyboard("{F6}");
			expect(within(dialog).getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
		});

		it("closes one toast by id", async () => {
			const { toast } = renderProvider();
			let firstId = "";
			act(() => {
				firstId = toast().add({ title: "First" });
				toast().add({ title: "Second" });
			});
			await screen.findByRole("dialog", { name: "Second" });

			act(() => toast().close(firstId));

			await waitFor(() => expect(screen.queryByRole("dialog", { name: "First" })).toBeNull());
			expect(screen.getByRole("dialog", { name: "Second" })).toBeInTheDocument();
		});

		it("closes every toast when close is called without an id", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "First" });
				toast().add({ title: "Second" });
			});
			await screen.findByRole("dialog", { name: "Second" });

			act(() => toast().close());

			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0));
		});

		it("closes a promise toast started in the same tick when close is called without an id", async () => {
			const { toast } = renderProvider();
			act(() => {
				void toast().promise(new Promise(() => {}), {
					loading: "Uploading",
					success: "Uploaded",
					error: "Upload failed",
				});
				toast().close();
			});

			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0));
		});

		it("closes toasts added in the same tick when close is called without an id", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "First", timeout: 0 });
				toast().add({ title: "Second", timeout: 0 });
				toast().close();
			});

			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0));
		});

		it("closes on its own after the timeout", async () => {
			const onRemove = vi.fn();
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Saved", timeout: 50, onRemove });
			});
			await screen.findByRole("dialog", { name: "Saved" });

			await waitFor(() => expect(screen.queryByRole("dialog", { name: "Saved" })).toBeNull());
			await waitFor(() => expect(onRemove).toHaveBeenCalledTimes(1));
		});

		it("pauses the timeout while the pointer is over the toasts", async () => {
			const user = userEvent.setup();
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Saved", timeout: 100 });
			});
			const dialog = await screen.findByRole("dialog", { name: "Saved" });

			await user.hover(dialog);
			await new Promise((resolve) => setTimeout(resolve, 300));
			expect(screen.getByRole("dialog", { name: "Saved" })).toBeInTheDocument();

			await user.unhover(dialog);
			await waitFor(() => expect(screen.queryByRole("dialog", { name: "Saved" })).toBeNull());
		});

		it("pauses the timeout while focus is in the toasts", async () => {
			const user = userEvent.setup();
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Saved", timeout: 100 });
			});
			await screen.findByRole("dialog", { name: "Saved" });

			await user.keyboard("{F6}");
			expect(region()).toContainElement(document.activeElement as HTMLElement);
			await new Promise((resolve) => setTimeout(resolve, 300));
			expect(screen.getByRole("dialog", { name: "Saved" })).toBeInTheDocument();
		});

		it("uses the provider's timeout by default", async () => {
			const { toast } = renderProvider({ timeout: 50 });
			act(() => {
				toast().add({ title: "Saved" });
			});
			await screen.findByRole("dialog", { name: "Saved" });

			await waitFor(() => expect(screen.queryByRole("dialog", { name: "Saved" })).toBeNull());
		});
	});

	describe("Action", () => {
		it("calls onClick and closes the toast", async () => {
			const user = userEvent.setup();
			const onClick = vi.fn();
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Message deleted", action: { label: "Undo", onClick } });
			});

			const dialog = await screen.findByRole("dialog", { name: "Message deleted" });
			await user.click(within(dialog).getByRole("button", { name: "Undo" }));

			expect(onClick).toHaveBeenCalledTimes(1);
			await waitFor(() =>
				expect(screen.queryByRole("dialog", { name: "Message deleted" })).toBeNull(),
			);
		});

		it("keeps the toast open when onClick prevents the default", async () => {
			const user = userEvent.setup();
			const { toast } = renderProvider();
			act(() => {
				toast().add({
					title: "Upload failed",
					action: { label: "Retry", onClick: (event) => event.preventDefault() },
				});
			});

			const dialog = await screen.findByRole("dialog", { name: "Upload failed" });
			await user.click(within(dialog).getByRole("button", { name: "Retry" }));

			expect(screen.getByRole("dialog", { name: "Upload failed" })).toBeInTheDocument();
		});
	});

	describe("Update", () => {
		it("restarts the timer with a timeout given to update", async () => {
			const { toast } = renderProvider();
			let id = "";
			act(() => {
				id = toast().add({ title: "Uploading", timeout: 0 });
			});
			await screen.findByRole("dialog", { name: "Uploading" });

			act(() => toast().update(id, { title: "Uploaded", timeout: 100 }));

			await screen.findByRole("dialog", { name: "Uploaded" });
			await waitFor(() => expect(screen.queryByRole("dialog", { name: "Uploaded" })).toBeNull());
		});

		it("changes the given fields and keeps the others", async () => {
			const { toast } = renderProvider();
			let id = "";
			act(() => {
				id = toast().add({
					title: "Uploading",
					description: "photo.png",
					intent: "success",
					variant: "solid",
				});
			});
			await screen.findByRole("dialog", { name: "Uploading" });

			act(() => toast().update(id, { title: "Uploaded" }));

			const dialog = await screen.findByRole("dialog", { name: "Uploaded" });
			expect(dialog).toHaveAccessibleDescription("photo.png");
			expect(dialog).toHaveAttribute("data-intent", "success");
		});

		it("keeps the other fields when updated in the same tick as add", async () => {
			const { toast } = renderProvider();
			act(() => {
				const id = toast().add({ title: "Uploading", intent: "danger", variant: "solid" });
				toast().update(id, { description: "photo.png" });
			});

			await within(region()).findByText("photo.png");
			const updated = toastWith("photo.png");
			expect(updated).toHaveAttribute("data-intent", "danger");
			expect(updated).toHaveAttribute("data-variant", "solid");
		});

		it("removes the action when it is null", async () => {
			const { toast } = renderProvider();
			let id = "";
			act(() => {
				id = toast().add({ title: "Uploading", action: { label: "Cancel", onClick: () => {} } });
			});
			const dialog = await screen.findByRole("dialog", { name: "Uploading" });
			expect(within(dialog).getByRole("button", { name: "Cancel", hidden: true })).toBeInTheDocument();

			act(() => toast().update(id, { title: "Uploaded", action: null }));

			const updated = await screen.findByRole("dialog", { name: "Uploaded" });
			expect(within(updated).queryByRole("button", { name: "Cancel", hidden: true })).toBeNull();
		});

		it("changes the intent and the priority that follows it", async () => {
			const { toast } = renderProvider();
			let id = "";
			act(() => {
				id = toast().add({ title: "Syncing" });
			});
			await screen.findByRole("dialog", { name: "Syncing" });

			act(() => toast().update(id, { title: "Sync failed", intent: "danger" }));

			await within(region()).findByText("Sync failed");
			const updated = toastWith("Sync failed");
			expect(updated).toHaveAttribute("data-intent", "danger");
			expect(updated).toHaveAttribute("role", "alertdialog");
		});

		it("keeps an explicit priority when the intent changes", async () => {
			const { toast } = renderProvider();
			let id = "";
			act(() => {
				id = toast().add({ title: "Syncing", priority: "high" });
			});
			await within(region()).findByText("Syncing");

			act(() => toast().update(id, { title: "Synced", intent: "success" }));

			await within(region()).findByText("Synced");
			expect(toastWith("Synced")).toHaveAttribute("role", "alertdialog");
		});
	});

	describe("Ids", () => {
		it("updates the open toast when an id is added again", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ id: "offline", title: "You're offline", timeout: 0 });
			});
			await within(region()).findByText("You're offline");

			act(() => {
				toast().add({ id: "offline", title: "Still offline", intent: "warning" });
			});

			await within(region()).findByText("Still offline");
			expect(within(region()).queryByText("You're offline")).toBeNull();
			expect(region().querySelectorAll("[data-intent]")).toHaveLength(1);
			expect(toastWith("Still offline")).toHaveAttribute("data-intent", "warning");
		});

		it("shows one toast when an id is added twice in the same tick", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ id: "offline", title: "You're offline" });
				toast().add({ id: "offline", title: "Still offline" });
			});

			await within(region()).findByText("Still offline");
			expect(region().querySelectorAll("[data-intent]")).toHaveLength(1);
		});

		it("shows a new toast when an id is added again while its toast closes", async () => {
			const { toast } = renderProvider({ timeout: 0 });
			act(() => {
				toast().add({ id: "saved", title: "Saved" });
			});
			await within(region()).findByText("Saved");

			act(() => {
				toast().close("saved");
				toast().add({ id: "saved", title: "Saved again" });
			});

			await within(region()).findByText("Saved again");
			// The new toast stays after the closed one is removed.
			await waitFor(() => expect(within(region()).queryByText("Saved")).toBeNull());
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(within(region()).getByText("Saved again")).toBeInTheDocument();
			expect(region().querySelectorAll("[data-intent]")).toHaveLength(1);
		});

		it("applies an update to an add that waits for its id's toast to close", async () => {
			const { toast } = renderProvider({ timeout: 0 });
			act(() => {
				toast().add({ id: "sync", title: "Syncing" });
			});
			await within(region()).findByText("Syncing");

			act(() => {
				toast().close("sync");
				toast().add({ id: "sync", title: "Syncing again", description: "3 files left" });
				toast().update("sync", { title: "Sync failed", intent: "danger" });
			});

			await within(region()).findByText("Sync failed");
			expect(within(region()).queryByText("Syncing again")).toBeNull();
			expect(within(region()).getByText("3 files left")).toBeInTheDocument();
			expect(toastWith("Sync failed")).toHaveAttribute("data-intent", "danger");
		});

		it.each([
			["the id", (toast: ToastManager) => toast.close("offline")],
			["no id", (toast: ToastManager) => toast.close()],
		])("drops an add that waits for its id's toast to close when closed with %s", async (_, close) => {
			const { toast } = renderProvider({ timeout: 0 });
			act(() => {
				toast().add({ id: "offline", title: "You're offline" });
			});
			await within(region()).findByText("You're offline");

			act(() => {
				toast().close("offline");
				toast().add({ id: "offline", title: "Still offline" });
				close(toast());
			});

			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0));
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(screen.queryAllByRole("dialog")).toHaveLength(0);
		});

		it("generates an id for an empty one, so update and close reach the toast", async () => {
			const { toast } = renderProvider();
			let id = "";
			act(() => {
				id = toast().add({ id: "", title: "Uploading" });
			});
			expect(id).not.toBe("");
			await screen.findByRole("dialog", { name: "Uploading" });

			act(() => toast().update(id, { title: "Uploaded" }));

			expect(await screen.findByRole("dialog", { name: "Uploaded" })).toBeInTheDocument();
		});
	});

	describe("Limit", () => {
		it("hides toasts past the limit and shows them again when newer ones close", async () => {
			const { toast } = renderProvider({ limit: 1, timeout: 0 });
			let newer = "";
			act(() => {
				toast().add({ title: "Older" });
				newer = toast().add({ title: "Newer" });
			});
			await within(region()).findByText("Newer");
			expect(toastWith("Older")).toHaveAttribute("data-limited");
			expect(toastWith("Older")).toHaveAttribute("inert");

			act(() => toast().close(newer));

			await waitFor(() => expect(toastWith("Older")).not.toHaveAttribute("data-limited"));
		});
	});

	describe("Promise", () => {
		it("lets update and close reach the loading toast through the given id", async () => {
			const { toast } = renderProvider();
			act(() => {
				void toast().promise(new Promise(() => {}), {
					id: "upload",
					loading: "Uploading",
					success: "Uploaded",
					error: "Upload failed",
				});
				toast().update("upload", { title: "Uploading 2 of 3" });
			});

			expect(await screen.findByRole("dialog", { name: "Uploading 2 of 3" })).toBeInTheDocument();
			act(() => toast().close("upload"));
			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0));
		});

		it("turns an open toast with the given id into the loading toast", async () => {
			const { toast } = renderProvider();
			let resolve: () => void = () => {};
			const pending = new Promise<void>((res) => {
				resolve = res;
			});
			act(() => {
				toast().add({ id: "sync", title: "Ready to sync", intent: "warning", timeout: 0 });
			});
			await within(region()).findByText("Ready to sync");

			act(() => {
				void toast().promise(pending, {
					id: "sync",
					loading: "Syncing",
					success: "Synced",
					error: "Sync failed",
				});
			});

			const loadingToast = await screen.findByRole("dialog", { name: "Syncing" });
			expect(loadingToast).toHaveAttribute("data-intent", "primary");
			expect(region().querySelectorAll("[data-intent]")).toHaveLength(1);
			await act(async () => resolve());
			expect(await screen.findByRole("dialog", { name: "Synced" })).toBeInTheDocument();
			expect(region().querySelectorAll("[data-intent]")).toHaveLength(1);
		});

		it("shows a promise toast after the closing toast with its id is gone", async () => {
			const { toast } = renderProvider({ timeout: 0 });
			act(() => {
				toast().add({ id: "sync", title: "Ready to sync" });
			});
			await screen.findByRole("dialog", { name: "Ready to sync" });

			act(() => {
				toast().close("sync");
				void toast().promise(Promise.resolve(), {
					id: "sync",
					loading: "Syncing",
					success: "Synced",
					error: "Sync failed",
				});
			});

			expect(await screen.findByRole("dialog", { name: "Synced" })).toBeInTheDocument();
			await waitFor(() => expect(screen.queryByText("Ready to sync")).toBeNull());
			expect(region().querySelectorAll("[data-intent]")).toHaveLength(1);
		});

		it("lets only the latest promise with an id settle its toast", async () => {
			const { toast } = renderProvider({ timeout: 0 });
			let resolveFirst: () => void = () => {};
			let rejectSecond: () => void = () => {};
			act(() => {
				void toast().promise(
					new Promise<void>((res) => {
						resolveFirst = res;
					}),
					{ id: "save", loading: "Saving draft", success: "Draft saved", error: "Draft failed" },
				);
				void toast()
					.promise(
						new Promise<void>((_, rej) => {
							rejectSecond = () => rej(new Error("offline"));
						}),
						{ id: "save", loading: "Saving again", success: "Saved again", error: "Save failed" },
					)
					.catch(() => {});
			});
			await screen.findByRole("dialog", { name: "Saving again" });

			await act(async () => resolveFirst());
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(screen.getByRole("dialog", { name: "Saving again" })).toBeInTheDocument();
			expect(screen.queryByText("Draft saved")).toBeNull();

			await act(async () => rejectSecond());
			expect(await within(region()).findByText("Save failed")).toBeInTheDocument();
		});

		it("leaves the newer toast open when an older promise's callback throws", async () => {
			const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
			const { toast } = renderProvider({ timeout: 0 });
			let resolveFirst: () => void = () => {};
			act(() => {
				void toast().promise(
					new Promise<void>((res) => {
						resolveFirst = res;
					}),
					{
						id: "save",
						loading: "Saving draft",
						success: () => {
							throw new Error("bad state");
						},
						error: "Draft failed",
					},
				);
				void toast().promise(new Promise(() => {}), {
					id: "save",
					loading: "Saving again",
					success: "Saved again",
					error: "Save failed",
				});
			});
			await screen.findByRole("dialog", { name: "Saving again" });

			await act(async () => resolveFirst());
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(screen.getByRole("dialog", { name: "Saving again" })).toBeInTheDocument();
			errorSpy.mockRestore();
		});

		it("doesn't settle a new toast with its id once its own was closed", async () => {
			const { toast } = renderProvider({ timeout: 0 });
			let resolve: () => void = () => {};
			act(() => {
				void toast().promise(
					new Promise<void>((res) => {
						resolve = res;
					}),
					{ id: "upload", loading: "Uploading", success: "Uploaded", error: "Upload failed" },
				);
			});
			await screen.findByRole("dialog", { name: "Uploading" });
			act(() => toast().close("upload"));
			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0));
			act(() => {
				toast().add({ id: "upload", title: "Upload queued" });
			});
			await screen.findByRole("dialog", { name: "Upload queued" });

			await act(async () => resolve());
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(screen.getByRole("dialog", { name: "Upload queued" })).toBeInTheDocument();
			expect(screen.queryByText("Uploaded")).toBeNull();
		});

		it("settles a promise toast that waits, while hidden, for the closing toast with its id", async () => {
			const manager = createToastManager();
			const view = (mode: "visible" | "hidden") => (
				<Activity mode={mode}>
					<ToastProvider toastManager={manager} timeout={0} />
				</Activity>
			);
			const { rerender } = render(view("visible"));
			act(() => {
				manager.add({ id: "sync", title: "Ready to sync" });
			});
			await screen.findByRole("dialog", { name: "Ready to sync" });

			rerender(view("hidden"));
			// Queued until the provider attaches again, with the toast it still holds.
			await act(async () => {
				manager.close("sync");
				await manager.promise(Promise.resolve(), {
					id: "sync",
					loading: "Syncing",
					success: "Synced",
					error: "Sync failed",
				});
			});
			rerender(view("visible"));

			expect(await screen.findByRole("dialog", { name: "Synced" })).toBeInTheDocument();
			expect(screen.queryByText("Syncing")).toBeNull();
		});

		it("closes the settled toast after the provider's timeout", async () => {
			const { toast } = renderProvider({ timeout: 100 });
			act(() => {
				void toast().promise(Promise.resolve(), {
					// The loading toast's timeout doesn't carry over to the settled one.
					loading: { title: "Saving", timeout: 0 },
					success: "Saved",
					error: "Couldn't save",
				});
			});

			await screen.findByRole("dialog", { name: "Saved" });
			await waitFor(() => expect(screen.queryByRole("dialog", { name: "Saved" })).toBeNull());
		});

		it("keeps the settled toast open when its state sets timeout 0", async () => {
			const onClose = vi.fn();
			const { toast } = renderProvider({ timeout: 50 });
			act(() => {
				void toast().promise(Promise.resolve(), {
					loading: "Saving",
					success: { title: "Saved", timeout: 0, onClose },
					error: "Couldn't save",
				});
			});

			await screen.findByRole("dialog", { name: "Saved" });
			await new Promise((resolve) => setTimeout(resolve, 150));
			expect(onClose).not.toHaveBeenCalled();
			expect(screen.getByRole("dialog", { name: "Saved" })).toBeInTheDocument();
		});

		it("keeps a loading toast closed when the promise settles after it is removed", async () => {
			const onRemove = vi.fn();
			const { toast } = renderProvider();
			let resolve: () => void = () => {};
			const pending = new Promise<void>((res) => {
				resolve = res;
			});
			act(() => {
				void toast().promise(pending, {
					loading: { title: "Saving", onRemove },
					success: "Saved",
					error: "Couldn't save",
				});
			});
			await screen.findByRole("dialog", { name: "Saving" });

			act(() => toast().close());
			await waitFor(() => expect(onRemove).toHaveBeenCalledTimes(1));
			await act(async () => resolve());

			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(screen.queryAllByRole("dialog")).toHaveLength(0);
		});

		it("keeps a dismissed loading toast closed when the promise settles", async () => {
			const onRemove = vi.fn();
			const { toast } = renderProvider();
			let resolve: () => void = () => {};
			const pending = new Promise<void>((res) => {
				resolve = res;
			});
			act(() => {
				void toast().promise(pending, {
					loading: { title: "Saving", onRemove },
					success: "Saved",
					error: "Couldn't save",
				});
			});
			await screen.findByRole("dialog", { name: "Saving" });

			act(() => toast().close());
			await act(async () => resolve());

			await waitFor(() => expect(onRemove).toHaveBeenCalledTimes(1));
			expect(screen.queryByRole("dialog", { name: "Saved" })).toBeNull();
		});

		it("closes the loading toast, without an error toast, when the success callback throws", async () => {
			const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
			const { toast } = renderProvider();
			act(() => {
				void toast().promise(Promise.resolve({}), {
					loading: "Loading profile",
					success: () => {
						throw new Error("No profile");
					},
					error: "Network error",
				});
			});
			await screen.findByRole("dialog", { name: "Loading profile" });

			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0));
			expect(screen.queryByText("Network error")).toBeNull();
			expect(consoleError).toHaveBeenCalledWith(
				expect.stringContaining("toast.promise success callback"),
				expect.any(Error),
			);
			consoleError.mockRestore();
		});

		it("shows a custom loading icon in place of the spinner", async () => {
			const { toast } = renderProvider();
			act(() => {
				void toast().promise(new Promise(() => {}), {
					loading: { title: "Saving", icon: <span data-testid="saving-icon" /> },
					success: "Saved",
					error: "Couldn't save",
				});
			});

			const dialog = await screen.findByRole("dialog", { name: "Saving" });
			const icon = within(dialog).getByTestId("saving-icon");
			// The icon slot holds only the custom icon, with no spinner beside it.
			expect(icon.parentElement?.children).toHaveLength(1);
		});

		it("shows the loading toast, then the success toast", async () => {
			const { toast } = renderProvider();
			let resolve: (value: string) => void = () => {};
			const pending = new Promise<string>((res) => {
				resolve = res;
			});

			act(() => {
				void toast().promise(pending, {
					loading: "Saving",
					success: (name) => ({ title: `Saved ${name}` }),
					error: "Couldn't save",
				});
			});
			expect(await screen.findByRole("dialog", { name: "Saving" })).toBeInTheDocument();

			await act(async () => resolve("draft"));

			const dialog = await screen.findByRole("dialog", { name: "Saved draft" });
			expect(dialog).toHaveAttribute("data-intent", "success");
		});

		it("shows the error toast when the promise rejects", async () => {
			const { toast } = renderProvider();
			let reject: (reason: Error) => void = () => {};
			const pending = new Promise<string>((_, rej) => {
				reject = rej;
			});

			act(() => {
				toast()
					.promise(pending, {
						loading: "Saving",
						success: "Saved",
						error: (error) => ({
							title: "Couldn't save",
							description: error instanceof Error ? error.message : undefined,
						}),
					})
					.catch(() => {});
			});
			await screen.findByRole("dialog", { name: "Saving" });

			await act(async () => reject(new Error("You're offline.")));

			await within(region()).findByText("Couldn't save");
			const failed = toastWith("Couldn't save");
			expect(failed).toHaveAttribute("data-intent", "danger");
			expect(within(failed).getByText("You're offline.")).toBeInTheDocument();
		});

		it("returns the given promise unchanged", async () => {
			const { toast } = renderProvider();
			const pending = Promise.resolve(42);
			let returned: Promise<number> | undefined;

			act(() => {
				returned = toast().promise(pending, {
					loading: "Loading",
					success: "Done",
					error: "Failed",
				});
			});

			expect(returned).toBe(pending);
			await expect(returned).resolves.toBe(42);
		});

		it("doesn't add an unhandled rejection of its own", async () => {
			const onUnhandled = vi.fn();
			process.on("unhandledRejection", onUnhandled);
			const { toast } = renderProvider();
			const failing = Promise.reject(new Error("offline"));
			failing.catch(() => {});

			act(() => {
				void toast()
					.promise(failing, { loading: "Saving", success: "Saved", error: "Couldn't save" })
					.catch(() => {});
			});
			await within(region()).findByText("Couldn't save");
			await new Promise((resolve) => setTimeout(resolve, 50));

			process.off("unhandledRejection", onUnhandled);
			expect(onUnhandled).not.toHaveBeenCalled();
		});

		it("doesn't carry the loading description over to the settled toast", async () => {
			const { toast } = renderProvider();
			let resolve: () => void = () => {};
			const pending = new Promise<void>((res) => {
				resolve = res;
			});

			act(() => {
				void toast().promise(pending, {
					loading: { title: "Uploading", description: "photo.png" },
					success: "Uploaded",
					error: "Upload failed",
				});
			});
			await screen.findByRole("dialog", { name: "Uploading" });

			await act(async () => resolve());

			const dialog = await screen.findByRole("dialog", { name: "Uploaded" });
			expect(within(dialog).queryByText("photo.png")).toBeNull();
		});

		it("keeps the loading toast's variant on the settled toast", async () => {
			const { toast } = renderProvider();
			act(() => {
				void toast().promise(Promise.resolve(), {
					loading: { title: "Saving", variant: "solid" },
					success: "Saved",
					error: "Couldn't save",
				});
			});

			expect(await screen.findByRole("dialog", { name: "Saved" })).toHaveAttribute(
				"data-variant",
				"solid",
			);
		});
	});

	describe("Anchor", () => {
		it("shows a toast with an anchor next to it, apart from the stack", async () => {
			const { toast, anchor } = renderWithAnchor();
			act(() => {
				toast().add({ title: "Copied", anchor });
			});

			const dialog = await screen.findByRole("dialog", { name: "Copied" });
			expect(inlineRegion()).toContainElement(dialog);
			expect(region()).not.toContainElement(dialog);
			expect(dialog.querySelector("[aria-hidden='true'][data-side='top']")).not.toBeNull();
		});

		it("keeps the game theme's pixel tail and frame farther from the anchor", async () => {
			// The anchor's top is at 300; jsdom gives the toast no height.
			for (const [design, top] of [
				["basic", 300 - 11],
				["game", 300 - 27],
			] as const) {
				const { toast, anchor, unmount } = renderWithAnchor({}, (provider) => (
					<ThemeProvider design={design}>{provider}</ThemeProvider>
				));
				act(() => {
					toast().add({ title: "Copied", anchor });
				});

				const dialog = await screen.findByRole("dialog", { name: "Copied" });
				expect(dialog.parentElement?.style.transform).toBe(`translate(420px, ${top}px)`);
				unmount();
			}
		});

		it("shows the toast on the given side of the anchor", async () => {
			const { toast, anchor } = renderWithAnchor();
			act(() => {
				toast().add({ title: "Copied", anchor, side: "bottom" });
			});

			const dialog = await screen.findByRole("dialog", { name: "Copied" });
			expect(dialog.parentElement).toHaveAttribute("data-side", "bottom");
		});

		it("hides the toast while its anchor is out of view", async () => {
			const { toast, anchor } = renderWithAnchor();
			vi.mocked(anchor.getBoundingClientRect).mockReturnValue(new DOMRect(400, -500, 40, 24));
			act(() => {
				toast().add({ title: "Copied", anchor });
			});

			await waitFor(() =>
				expect(within(inlineRegion()).getByText("Copied").closest("[data-anchor-hidden]")).not.toBeNull(),
			);
			expect(screen.queryByRole("dialog", { name: "Copied" })).toBeNull();
		});

		it("shows every anchored toast, however many there are past the limit", async () => {
			const { toast, anchor } = renderWithAnchor({ limit: 1 });
			act(() => {
				toast().add({ title: "Copied link", anchor });
				toast().add({ title: "Copied code", anchor });
			});

			expect(await screen.findByRole("dialog", { name: "Copied link" })).not.toHaveAttribute(
				"data-limited",
			);
			expect(screen.getByRole("dialog", { name: "Copied code" })).not.toHaveAttribute("data-limited");
		});

		it("shows the toast in the stack when the anchor is null", async () => {
			const { toast } = renderProvider();
			act(() => {
				toast().add({ title: "Copied", anchor: null });
			});

			expect(await within(region()).findByText("Copied")).toBeInTheDocument();
		});

		it("lets update and close reach an anchored toast through its id", async () => {
			const { toast, anchor } = renderWithAnchor();
			let id = "";
			act(() => {
				id = toast().add({ title: "Copying", anchor });
			});
			await screen.findByRole("dialog", { name: "Copying" });

			act(() => toast().update(id, { title: "Copied", intent: "success" }));
			const dialog = await screen.findByRole("dialog", { name: "Copied" });
			expect(dialog).toHaveAttribute("data-intent", "success");
			expect(inlineRegion()).toContainElement(dialog);

			act(() => toast().close(id));
			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0));
		});

		it("shows one anchored toast when its id is added again", async () => {
			const { toast, anchor } = renderWithAnchor();
			act(() => {
				toast().add({ id: "copy", title: "Copied", anchor });
			});
			await screen.findByRole("dialog", { name: "Copied" });

			act(() => {
				toast().add({ id: "copy", title: "Copied again", anchor });
			});

			await screen.findByRole("dialog", { name: "Copied again" });
			expect(screen.getAllByRole("dialog")).toHaveLength(1);
		});

		it.each([
			["from the stack to the anchor", false],
			["from the anchor to the stack", true],
		])("moves an id %s when it is added there", async (_, startAnchored) => {
			const { toast, anchor } = renderWithAnchor({ timeout: 0 });
			act(() => {
				toast().add({ id: "sync", title: "Syncing", anchor: startAnchored ? anchor : undefined });
			});
			await screen.findByRole("dialog", { name: "Syncing" });

			act(() => {
				toast().add({ id: "sync", title: "Synced", anchor: startAnchored ? undefined : anchor });
			});

			const dialog = await screen.findByRole("dialog", { name: "Synced" });
			expect(startAnchored ? region() : inlineRegion()).toContainElement(dialog);
			await waitFor(() => expect(screen.queryByText("Syncing")).toBeNull());
			expect(screen.getAllByRole("dialog")).toHaveLength(1);
		});

		it.each([
			["from the anchor to the stack", true],
			["from the stack to the anchor", false],
		])("updates the moved toast, not the closing one, after an id moves %s", async (_, startAnchored) => {
			const { toast, anchor } = renderWithAnchor({ timeout: 0 });
			act(() => {
				toast().add({ id: "sync", title: "Syncing", anchor: startAnchored ? anchor : undefined });
			});
			await screen.findByRole("dialog", { name: "Syncing" });

			act(() => {
				toast().add({ id: "sync", title: "Still syncing", anchor: startAnchored ? undefined : anchor });
				toast().update("sync", { title: "Synced" });
			});

			const dialog = await screen.findByRole("dialog", { name: "Synced" });
			expect(startAnchored ? region() : inlineRegion()).toContainElement(dialog);
			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(1));
			expect(screen.queryByText("Still syncing")).toBeNull();
		});

		it("shows the toast in the stack when the anchor is no longer in the page", async () => {
			const { toast } = renderProvider();
			const removed = document.createElement("button");
			act(() => {
				toast().add({ title: "Saved", anchor: removed });
			});

			expect(await within(region()).findByText("Saved")).toBeInTheDocument();
		});

		it("moves focus between stacked and anchored toasts with F6", async () => {
			const user = userEvent.setup();
			const { toast, anchor } = renderWithAnchor({ timeout: 0 });
			act(() => {
				toast().add({ title: "Saved" });
				toast().add({ title: "Copied", anchor });
			});
			await screen.findByRole("dialog", { name: "Saved" });
			await screen.findByRole("dialog", { name: "Copied" });

			await user.keyboard("{F6}");
			const first = document.activeElement;
			expect([region(), inlineRegion()]).toContain(first);

			await user.keyboard("{F6}");
			expect(document.activeElement).not.toBe(first);
			expect([region(), inlineRegion()]).toContain(document.activeElement);
		});

		it("closes anchored and stacked toasts together when closed with no id", async () => {
			const { toast, anchor } = renderWithAnchor({ timeout: 0 });
			act(() => {
				toast().add({ title: "Copied", anchor });
				toast().add({ title: "Saved" });
			});
			await screen.findByRole("dialog", { name: "Copied" });
			await screen.findByRole("dialog", { name: "Saved" });

			act(() => toast().close());

			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0));
		});

		it("keeps a promise toast next to its anchor from loading to settled", async () => {
			const { toast, anchor } = renderWithAnchor();
			let resolve: () => void = () => {};
			act(() => {
				void toast().promise(
					new Promise<void>((res) => {
						resolve = res;
					}),
					{ anchor, side: "bottom", loading: "Saving", success: "Saved", error: "Couldn't save" },
				);
			});
			const loadingToast = await screen.findByRole("dialog", { name: "Saving" });
			expect(inlineRegion()).toContainElement(loadingToast);

			await act(async () => resolve());

			const settled = await screen.findByRole("dialog", { name: "Saved" });
			expect(inlineRegion()).toContainElement(settled);
			expect(settled.parentElement).toHaveAttribute("data-side", "bottom");
		});

		it("keeps the anchor of a promise toast that waits for the closing toast with its id", async () => {
			const { toast, anchor } = renderWithAnchor({ timeout: 0 });
			act(() => {
				toast().add({ id: "save", title: "Ready to save", anchor });
			});
			await screen.findByRole("dialog", { name: "Ready to save" });

			act(() => {
				toast().close("save");
				void toast().promise(Promise.resolve(), {
					id: "save",
					anchor,
					side: "bottom",
					loading: "Saving",
					success: "Saved",
					error: "Couldn't save",
				});
			});

			const settled = await screen.findByRole("dialog", { name: "Saved" });
			expect(inlineRegion()).toContainElement(settled);
			expect(settled.parentElement).toHaveAttribute("data-side", "bottom");
		});
	});

	describe("createToastManager", () => {
		it("shows toasts added outside React in the provider", async () => {
			const manager = createToastManager();
			render(<ToastProvider toastManager={manager} />);

			act(() => {
				manager.add({ title: "Session expired", intent: "warning" });
			});

			await within(region()).findByText("Session expired");
			expect(toastWith("Session expired")).toHaveAttribute("data-intent", "warning");
		});

		it("updates and closes every toast from outside React", async () => {
			const manager = createToastManager();
			render(<ToastProvider toastManager={manager} />);

			let id = "";
			act(() => {
				id = manager.add({ title: "Uploading", intent: "success" });
				manager.add({ title: "Other" });
			});
			await screen.findByRole("dialog", { name: "Uploading" });

			act(() => manager.update(id, { title: "Uploaded" }));
			expect(await screen.findByRole("dialog", { name: "Uploaded" })).toHaveAttribute(
				"data-intent",
				"success",
			);

			act(() => manager.close());
			await waitFor(() => expect(screen.queryAllByRole("dialog")).toHaveLength(0));
		});
	});

	describe("Provider", () => {
		it("throws a clear error when useToast is used outside a provider", () => {
			const Outside = () => {
				useToast();
				return null;
			};
			vi.spyOn(console, "error").mockImplementation(() => {});

			expect(() => render(<Outside />)).toThrow(/inside a ToastProvider/);
			vi.mocked(console.error).mockRestore();
		});

		it("doesn't re-render components that only show toasts", async () => {
			const renders = vi.fn();
			const result: { toast: ToastManager | null } = { toast: null };
			const Trigger = () => {
				renders();
				result.toast = useToast();
				return null;
			};
			render(
				<ToastProvider>
					<Trigger />
				</ToastProvider>,
			);
			const rendersBefore = renders.mock.calls.length;

			act(() => {
				result.toast?.add({ title: "Saved" });
			});
			await screen.findByRole("dialog", { name: "Saved" });

			expect(renders).toHaveBeenCalledTimes(rendersBefore);
		});

		it("warns and uses its own manager when toastManager isn't from createToastManager", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			const foreign: ToastManager = {
				add: () => "",
				update: () => {},
				close: () => {},
				promise: (promise) => promise,
			};
			const result: { toast: ToastManager | null } = { toast: null };
			const Capture = () => {
				result.toast = useToast();
				return null;
			};
			render(
				<ToastProvider toastManager={foreign}>
					<Capture />
				</ToastProvider>,
			);

			expect(warn).toHaveBeenCalledWith(expect.stringContaining("createToastManager"));
			act(() => {
				result.toast?.add({ title: "Saved" });
			});
			expect(await screen.findByRole("dialog", { name: "Saved" })).toBeInTheDocument();
			warn.mockRestore();
		});

		it("shows a toast added in a child's mount effect", async () => {
			const OnMount = () => {
				const toast = useToast();
				useEffect(() => {
					toast.add({ title: "Welcome back" });
				}, [toast]);
				return null;
			};
			render(
				<ToastProvider>
					<OnMount />
				</ToastProvider>,
			);

			expect(await screen.findByRole("dialog", { name: "Welcome back" })).toBeInTheDocument();
		});

		it("shows a toast added on mount under StrictMode", async () => {
			const OnMount = () => {
				const toast = useToast();
				useEffect(() => {
					const id = toast.add({ title: "Welcome back" });
					return () => toast.close(id);
				}, [toast]);
				return null;
			};
			render(
				<StrictMode>
					<ToastProvider>
						<OnMount />
					</ToastProvider>
				</StrictMode>,
			);

			expect(await screen.findByRole("dialog", { name: "Welcome back" })).toBeInTheDocument();
			await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1));
		});

		it("shows one toast for a fixed id added on mount under StrictMode", async () => {
			const OnMount = () => {
				const toast = useToast();
				useEffect(() => {
					toast.add({ id: "offline", title: "You're offline", timeout: 0 });
				}, [toast]);
				return null;
			};
			render(
				<StrictMode>
					<ToastProvider>
						<OnMount />
					</ToastProvider>
				</StrictMode>,
			);

			await screen.findByRole("dialog", { name: "You're offline" });
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(screen.getAllByRole("dialog")).toHaveLength(1);
		});

		it("keeps a fixed-id toast that is closed and added again on mount under StrictMode", async () => {
			const OnMount = () => {
				const toast = useToast();
				useEffect(() => {
					toast.add({ id: "offline", title: "You're offline", timeout: 0 });
					return () => toast.close("offline");
				}, [toast]);
				return null;
			};
			render(
				<StrictMode>
					<ToastProvider>
						<OnMount />
					</ToastProvider>
				</StrictMode>,
			);

			await screen.findByRole("dialog", { name: "You're offline" });
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect(screen.getAllByRole("dialog", { name: "You're offline" })).toHaveLength(1);
		});

		it.each([
			[
				"applies an update",
				(manager: ToastManager) => manager.update("offline", { title: "Still offline" }),
				1,
			],
			["applies a close", (manager: ToastManager) => manager.close("offline"), 0],
		])(
			"%s made after a fixed-id add from outside the provider under StrictMode",
			async (_, followUp, expectedCount) => {
				const manager = createToastManager();
				// A sibling's cleanup runs before the provider detaches, unlike a child's.
				const Notifier = () => {
					useEffect(() => {
						manager.add({ id: "offline", title: "You're offline", timeout: 0 });
						followUp(manager);
						return () => manager.close("offline");
					}, []);
					return null;
				};
				render(
					<StrictMode>
						<Notifier />
						<ToastProvider toastManager={manager} />
					</StrictMode>,
				);

				await new Promise((resolve) => setTimeout(resolve, 100));
				expect(screen.queryAllByRole("dialog")).toHaveLength(expectedCount);
				expect(screen.queryByText("You're offline")).toBeNull();
				if (expectedCount) expect(screen.getByText("Still offline")).toBeInTheDocument();
			},
		);

		it("shows the last add of an id closed and added again from outside the provider under StrictMode", async () => {
			const manager = createToastManager();
			const Notifier = () => {
				useEffect(() => {
					manager.add({ id: "status", title: "Connecting", timeout: 0 });
					manager.close("status");
					manager.add({ id: "status", title: "Offline", timeout: 0 });
					return () => manager.close("status");
				}, []);
				return null;
			};
			render(
				<StrictMode>
					<Notifier />
					<ToastProvider toastManager={manager} />
				</StrictMode>,
			);

			expect(await screen.findByRole("dialog", { name: "Offline" })).toBeInTheDocument();
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(screen.getAllByRole("dialog")).toHaveLength(1);
		});

		it("shows the last add of an id when it was closed and added again before the provider mounts", async () => {
			const manager = createToastManager();
			manager.add({ id: "status", title: "Connecting", timeout: 0 });
			manager.close("status");
			manager.update("status", { title: "Reconnecting" });
			manager.add({ id: "status", title: "Offline", timeout: 0 });

			render(<ToastProvider toastManager={manager} />);

			expect(await screen.findByRole("dialog", { name: "Offline" })).toBeInTheDocument();
			await new Promise((resolve) => setTimeout(resolve, 50));
			expect(screen.getAllByRole("dialog")).toHaveLength(1);
		});

		it("shows a fixed-id toast again when the provider remounts", async () => {
			const manager = createToastManager();
			const { rerender } = render(<ToastProvider key="a" toastManager={manager} />);
			act(() => {
				manager.add({ id: "offline", title: "You're offline", timeout: 0 });
			});
			await screen.findByRole("dialog", { name: "You're offline" });

			rerender(<ToastProvider key="b" toastManager={manager} />);
			act(() => {
				manager.add({ id: "offline", title: "Still offline", timeout: 0 });
			});

			expect(await screen.findByRole("dialog", { name: "Still offline" })).toBeInTheDocument();
		});

		it("shows toasts added through a manager before the provider mounts", async () => {
			const manager = createToastManager();
			manager.add({ title: "Session expired" });

			render(<ToastProvider toastManager={manager} />);

			expect(await screen.findByRole("dialog", { name: "Session expired" })).toBeInTheDocument();
		});

		it("keeps showing toasts when one of two providers sharing a manager unmounts", async () => {
			const manager = createToastManager();
			const { rerender } = render(
				<>
					<ToastProvider toastManager={manager} />
					<ToastProvider toastManager={manager} />
				</>,
			);
			rerender(<ToastProvider toastManager={manager} />);

			act(() => {
				manager.add({ title: "Still here" });
			});

			expect(await screen.findByRole("dialog", { name: "Still here" })).toBeInTheDocument();
		});

		it("gives useToast the manager passed to the provider", () => {
			const manager = createToastManager();
			const result: { toast: ToastManager | null } = { toast: null };
			const Capture = () => {
				result.toast = useToast();
				return null;
			};
			render(
				<ToastProvider toastManager={manager}>
					<Capture />
				</ToastProvider>,
			);

			expect(result.toast).toBe(manager);
		});
	});
});
