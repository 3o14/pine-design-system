// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { createToastManager, getManagerHandle } from "./toastManager";

describe("createToastManager on the server", () => {
	it("returns ids and the given promise without holding any calls", () => {
		const manager = createToastManager();
		const pending = Promise.resolve("done");

		expect(manager.add({ title: "Saved" })).toMatch(/^pine-toast-/);
		expect(manager.add({ id: "offline", title: "You're offline" })).toBe("offline");
		expect(() => manager.update("offline", { title: "Still offline" })).not.toThrow();
		expect(() => manager.close()).not.toThrow();
		expect(manager.promise(pending, { loading: "Saving", success: "Saved", error: "Failed" })).toBe(
			pending,
		);
		expect(manager.add({ title: "Copied", anchor: {} as Element })).toMatch(/^pine-toast-/);

		// Nothing was queued: attaching sends no calls to Base UI.
		const handle = getManagerHandle(manager);
		if (!handle) throw new Error("No handle");
		const spies = [handle.stacked.base, handle.anchored.base].flatMap((base) =>
			(["add", "update", "close", "promise"] as const).map((method) => vi.spyOn(base, method)),
		);
		handle.attach({});
		spies.forEach((spy) => expect(spy).not.toHaveBeenCalled());
	});
});
