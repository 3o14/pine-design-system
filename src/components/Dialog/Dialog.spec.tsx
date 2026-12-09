import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dialog } from "./Dialog";
import * as styles from "./Dialog.css";
import { ThemeProvider } from "@/providers";
import { generateColorScale, PRIMARY_COLOR_CSS_VAR_NAMES } from "@/tokens/utils";
import { crayonLightTheme } from "@/tokens/themes";
import React from "react";

describe("Dialog", () => {
	describe("Theming", () => {
		it("sets the provider's primary color vars on the portaled popup", () => {
			render(
				<ThemeProvider design="basic" syncWithSystem={false} primaryColor="#e11d48">
					<Dialog open={true} onOpenChange={() => {}}>
						<p>Dialog content</p>
					</Dialog>
				</ThemeProvider>
			);

			const themedRoot = screen
				.getByRole("dialog")
				.closest<HTMLElement>(`[style*="${PRIMARY_COLOR_CSS_VAR_NAMES.surface}"]`);
			expect(themedRoot?.style.getPropertyValue(PRIMARY_COLOR_CSS_VAR_NAMES.surface)).toBe(
				generateColorScale("#e11d48", false).surface
			);
		});

		it("puts the nested provider's theme class on the portal its styles are scoped to", () => {
			// The outer provider owns <html>, so a match on <html> can't make this pass.
			render(
				<ThemeProvider design="basic" theme="light" syncWithSystem={false}>
					<ThemeProvider design="crayon" theme="light" syncWithSystem={false}>
						<Dialog open={true} onOpenChange={() => {}}>
							<p>Dialog content</p>
						</Dialog>
					</ThemeProvider>
				</ThemeProvider>
			);

			expect(document.documentElement).not.toHaveClass(crayonLightTheme);
			// Theme overrides are scoped to the portal (portal > dialog), so the dialog's parent
			// must carry both the nearest provider's theme class and the portal marker.
			expect(screen.getByRole("dialog").parentElement).toHaveClass(
				crayonLightTheme,
				styles.portal,
			);
		});
	});

	describe("Rendering", () => {
		it("renders when open", () => {
			render(
				<Dialog open={true} onOpenChange={() => {}}>
					<p>Dialog content</p>
				</Dialog>
			);
			expect(screen.getByRole("dialog")).toBeInTheDocument();
			expect(screen.getByText("Dialog content")).toBeInTheDocument();
		});

		it("does not render when closed", () => {
			render(
				<Dialog open={false} onOpenChange={() => {}}>
					<p>Dialog content</p>
				</Dialog>
			);
			expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		});

		it("renders with title", () => {
			render(
				<Dialog open={true} onOpenChange={() => {}} title="Test Title">
					<p>Content</p>
				</Dialog>
			);
			expect(screen.getByText("Test Title")).toBeInTheDocument();
		});

		it("renders with description", () => {
			render(
				<Dialog
					open={true}
					onOpenChange={() => {}}
					title="Title"
					description="Test Description"
				>
					<p>Content</p>
				</Dialog>
			);
			expect(screen.getByText("Test Description")).toBeInTheDocument();
		});

		it("renders with close button by default", () => {
			render(
				<Dialog open={true} onOpenChange={() => {}}>
					<p>Content</p>
				</Dialog>
			);
			expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
		});

		it("names the close button with closeLabel", () => {
			render(
				<Dialog open={true} onOpenChange={() => {}} closeLabel="Close settings">
					<p>Content</p>
				</Dialog>
			);
			expect(screen.getByRole("button", { name: "Close settings" })).toBeInTheDocument();
		});

		it.each([
			["blank", "  "],
			// A JavaScript caller can pass a non-string.
			["not a string", null as unknown as string],
		])("falls back to the default close label when closeLabel is %s", (_, closeLabel) => {
			render(
				<Dialog open={true} onOpenChange={() => {}} closeLabel={closeLabel}>
					<p>Content</p>
				</Dialog>
			);
			expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
		});

		it("hides close button when showCloseButton is false", () => {
			render(
				<Dialog open={true} onOpenChange={() => {}} showCloseButton={false}>
					<p>Content</p>
				</Dialog>
			);
			expect(within(screen.getByRole("dialog")).queryAllByRole("button")).toHaveLength(0);
		});

		it("applies custom className", () => {
			render(
				<Dialog
					open={true}
					onOpenChange={() => {}}
					className="custom-dialog"
				>
					<p>Content</p>
				</Dialog>
			);
			const dialog = screen.getByRole("dialog");
			expect(dialog).toHaveClass("custom-dialog");
		});
	});

	describe("Actions", () => {
		it("renders action buttons", () => {
			const handleAction1 = vi.fn();
			const handleAction2 = vi.fn();

			render(
				<Dialog
					open={true}
					onOpenChange={() => {}}
					actions={[
						{ label: "Cancel", onClick: handleAction1, variant: "outline" },
						{ label: "Confirm", onClick: handleAction2 },
					]}
				>
					<p>Content</p>
				</Dialog>
			);

			expect(screen.getByText("Cancel")).toBeInTheDocument();
			expect(screen.getByText("Confirm")).toBeInTheDocument();
		});

		it("calls action onClick handlers", async () => {
			const handleAction = vi.fn();
			const user = userEvent.setup();

			render(
				<Dialog
					open={true}
					onOpenChange={() => {}}
					actions={[{ label: "Action", onClick: handleAction }]}
				>
					<p>Content</p>
				</Dialog>
			);

			await user.click(screen.getByText("Action"));
			expect(handleAction).toHaveBeenCalledTimes(1);
		});

		it("disables action buttons when specified", () => {
			render(
				<Dialog
					open={true}
					onOpenChange={() => {}}
					actions={[{ label: "Disabled", onClick: () => {}, disabled: true }]}
				>
					<p>Content</p>
				</Dialog>
			);

			const button = screen.getByRole("button", { name: "Disabled" });
			expect(button).toBeDisabled();
		});

		it("renders custom footer instead of actions", () => {
			render(
				<Dialog
					open={true}
					onOpenChange={() => {}}
					footer={<div>Custom Footer</div>}
				>
					<p>Content</p>
				</Dialog>
			);

			expect(screen.getByText("Custom Footer")).toBeInTheDocument();
		});
	});

	describe("Interactions", () => {
		it("calls onOpenChange when close button is clicked", async () => {
			const handleOpenChange = vi.fn();
			const user = userEvent.setup();

			render(
				<Dialog open={true} onOpenChange={handleOpenChange}>
					<p>Content</p>
				</Dialog>
			);

			await user.click(screen.getByRole("button", { name: "Close" }));

			await waitFor(() => {
				expect(handleOpenChange).toHaveBeenCalledWith(false);
			});
		});

		it("calls onClose when dialog is closed", async () => {
			const handleClose = vi.fn();
			const handleOpenChange = vi.fn();
			const user = userEvent.setup();

			render(
				<Dialog
					open={true}
					onOpenChange={handleOpenChange}
					onClose={handleClose}
				>
					<p>Content</p>
				</Dialog>
			);

			await user.click(screen.getByRole("button", { name: "Close" }));

			await waitFor(() => {
				expect(handleClose).toHaveBeenCalled();
			});
		});

		it("closes on Escape key when closeOnEscape is true", async () => {
			const handleOpenChange = vi.fn();
			const user = userEvent.setup();

			render(
				<Dialog open={true} onOpenChange={handleOpenChange} closeOnEscape={true}>
					<p>Content</p>
				</Dialog>
			);

			await user.keyboard("{Escape}");

			await waitFor(() => {
				expect(handleOpenChange).toHaveBeenCalledWith(false);
			});
		});

		it("ignores Escape when closeOnEscape is false", async () => {
			const handleOpenChange = vi.fn();
			const handleClose = vi.fn();
			const user = userEvent.setup();

			render(
				<Dialog
					open={true}
					onOpenChange={handleOpenChange}
					onClose={handleClose}
					closeOnEscape={false}
				>
					<p>Content</p>
				</Dialog>
			);
			const dialog = screen.getByRole("dialog");
			await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

			await user.keyboard("{Escape}");

			expect(handleOpenChange).not.toHaveBeenCalled();
			expect(handleClose).not.toHaveBeenCalled();
			expect(screen.getByRole("dialog")).toBeInTheDocument();
		});

		it("stays modal when closeOnEscape is false", async () => {
			const user = userEvent.setup();

			render(
				<>
					<button>Outside</button>
					<Dialog
						open={true}
						onOpenChange={() => {}}
						closeOnEscape={false}
						actions={[{ label: "Confirm", onClick: () => {} }]}
					>
						<p>Content</p>
					</Dialog>
				</>
			);
			const dialog = screen.getByRole("dialog");
			await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

			// The page behind is marked inert or hidden, so it can't take focus or be read.
			const outside = screen.getByText("Outside");
			expect(outside.closest("[inert], [aria-hidden='true']")).not.toBeNull();
			// jsdom's Tab passes through the body between guards, which a browser doesn't, so
			// focus is checked only against the page behind.
			for (let i = 0; i < 4; i++) {
				await user.tab();
				expect(document.activeElement).not.toBe(outside);
			}
			expect(screen.queryByRole("button", { name: "Outside" })).toBeNull();
		});

		it("still closes with the close button when closeOnEscape is false", async () => {
			const handleOpenChange = vi.fn();
			const user = userEvent.setup();

			render(
				<Dialog open={true} onOpenChange={handleOpenChange} closeOnEscape={false}>
					<p>Content</p>
				</Dialog>
			);

			await user.click(screen.getByRole("button", { name: "Close" }));

			expect(handleOpenChange).toHaveBeenCalledWith(false);
		});
	});

	describe("Element", () => {
		it("passes other HTML attributes to the dialog element", () => {
			render(
				<Dialog
					open={true}
					onOpenChange={() => {}}
					id="settings"
					aria-label="Settings"
					data-section="account"
				>
					<p>Content</p>
				</Dialog>
			);

			const dialog = screen.getByRole("dialog", { name: "Settings" });
			expect(dialog).toHaveAttribute("id", "settings");
			expect(dialog).toHaveAttribute("data-section", "account");
		});

		it("forwards the ref to the dialog element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<Dialog open={true} onOpenChange={() => {}} ref={ref}>
					<p>Content</p>
				</Dialog>
			);

			expect(ref.current).toBe(screen.getByRole("dialog"));
		});
	});

	describe("Controlled Behavior", () => {
		it("works in controlled mode", async () => {
			const TestComponent = () => {
				const [open, setOpen] = React.useState(false);
				return (
					<>
						<button onClick={() => setOpen(true)}>Open Dialog</button>
						<Dialog open={open} onOpenChange={setOpen}>
							<p>Dialog content</p>
						</Dialog>
					</>
				);
			};

			const user = userEvent.setup();
			render(<TestComponent />);

			expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

			await user.click(screen.getByText("Open Dialog"));

			await waitFor(() => {
				expect(screen.getByRole("dialog")).toBeInTheDocument();
			});
		});
	});

	describe("Accessibility", () => {
		it("has dialog role", () => {
			render(
				<Dialog open={true} onOpenChange={() => {}}>
					<p>Content</p>
				</Dialog>
			);
			expect(screen.getByRole("dialog")).toBeInTheDocument();
		});

		it("has aria-labelledby when title is provided", () => {
			render(
				<Dialog open={true} onOpenChange={() => {}} title="Dialog Title">
					<p>Content</p>
				</Dialog>
			);
			const dialog = screen.getByRole("dialog");
			expect(dialog).toHaveAttribute("aria-labelledby");
		});

		it("has aria-describedby when description is provided", () => {
			render(
				<Dialog
					open={true}
					onOpenChange={() => {}}
					title="Title"
					description="Description"
				>
					<p>Content</p>
				</Dialog>
			);
			const dialog = screen.getByRole("dialog");
			expect(dialog).toHaveAttribute("aria-describedby");
		});

		it("supports dialog interactions", () => {
			render(
				<Dialog open={true} onOpenChange={() => {}}>
					<p>Content</p>
				</Dialog>
			);
			const dialog = screen.getByRole("dialog");
			expect(dialog).toBeInTheDocument();
			expect(dialog).toBeVisible();
		});

		it("traps focus within dialog when open", async () => {
			const user = userEvent.setup();

			render(
				<Dialog
					open={true}
					onOpenChange={() => {}}
					title="Dialog"
					actions={[
						{ label: "Cancel", onClick: () => {} },
						{ label: "Confirm", onClick: () => {} },
					]}
				>
					<p>Content</p>
				</Dialog>
			);

			const cancelButton = screen.getByRole("button", { name: "Cancel" });
			const confirmButton = screen.getByRole("button", { name: "Confirm" });

			// Base UI moves focus into the dialog after it opens, not synchronously.
			const dialog = screen.getByRole("dialog");
			await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

			// Tab through dialog elements
			await user.tab();
			// One of the buttons should have focus
			const hasButtonFocus = cancelButton.matches(':focus') || confirmButton.matches(':focus');
			expect(hasButtonFocus || document.activeElement === cancelButton || document.activeElement === confirmButton).toBe(true);
		});
	});

	describe("Portal", () => {
		it("renders dialog outside of parent DOM hierarchy", () => {
			const { container } = render(
				<div data-testid="parent">
					<Dialog open={true} onOpenChange={() => {}}>
						<p>Content</p>
					</Dialog>
				</div>
			);

			const dialog = screen.getByRole("dialog");
			const parent = container.querySelector('[data-testid="parent"]');

			// Dialog should not be a descendant of parent
			expect(parent).not.toContainElement(dialog);
		});
	});

	describe("Multiple Actions", () => {
		it("renders multiple actions with different variants and intents", () => {
			render(
				<Dialog
					open={true}
					onOpenChange={() => {}}
					actions={[
						{
							label: "Delete",
							onClick: () => {},
							variant: "solid",
							intent: "danger",
						},
						{
							label: "Cancel",
							onClick: () => {},
							variant: "outline",
							intent: "neutral",
						},
						{
							label: "Save",
							onClick: () => {},
							variant: "solid",
							intent: "primary",
						},
					]}
				>
					<p>Content</p>
				</Dialog>
			);

			expect(screen.getByText("Delete")).toBeInTheDocument();
			expect(screen.getByText("Cancel")).toBeInTheDocument();
			expect(screen.getByText("Save")).toBeInTheDocument();
		});
	});
});

