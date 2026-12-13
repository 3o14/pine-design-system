import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tooltip, TooltipProvider } from "./Tooltip";
import * as styles from "./Tooltip.css";
import { ThemeProvider } from "@/providers";
import { generateColorScale, PRIMARY_COLOR_CSS_VAR_NAMES } from "@/tokens/utils";
import { gameLightTheme } from "@/tokens/themes";

describe("Tooltip", () => {
	describe("Ref", () => {
		it("forwards the ref to the trigger and runs a callback ref's cleanup on unmount", () => {
			const cleanup = vi.fn();
			const refCallback = vi.fn(() => cleanup);
			const { unmount } = render(
				<Tooltip content="Info" ref={refCallback}>
					<span tabIndex={0}>?</span>
				</Tooltip>,
			);

			expect(refCallback).toHaveBeenCalledWith(screen.getByText("?"));
			unmount();
			expect(cleanup).toHaveBeenCalledTimes(1);
		});
	});

	describe("Theming", () => {
		it("sets the provider's primary color vars on the portaled popup", () => {
			render(
				<ThemeProvider design="basic" syncWithSystem={false} primaryColor="#e11d48">
					<Tooltip content="Themed tooltip" open>
						<button>Trigger</button>
					</Tooltip>
				</ThemeProvider>,
			);

			const themedRoot = screen
				.getByRole("tooltip")
				.closest<HTMLElement>(`[style*="${PRIMARY_COLOR_CSS_VAR_NAMES.surface}"]`);
			expect(themedRoot?.style.getPropertyValue(PRIMARY_COLOR_CSS_VAR_NAMES.surface)).toBe(
				generateColorScale("#e11d48", false).surface,
			);
		});

		it("puts the nested provider's theme class on the portal its styles are scoped to", () => {
			// The outer provider owns <html>, so a match on <html> can't make this pass.
			render(
				<ThemeProvider design="basic" theme="light" syncWithSystem={false}>
					<ThemeProvider design="game" theme="light" syncWithSystem={false}>
						<Tooltip content="Game tooltip" open>
							<button>Trigger</button>
						</Tooltip>
					</ThemeProvider>
				</ThemeProvider>,
			);

			expect(document.documentElement).not.toHaveClass(gameLightTheme);
			// Theme overrides are scoped to the portal (portal > positioner > tooltip), so that
			// element must carry both the nearest provider's theme class and the portal marker.
			expect(screen.getByRole("tooltip").parentElement?.parentElement).toHaveClass(
				gameLightTheme,
				styles.portal,
			);
		});
	});

	describe("Rendering", () => {
		it("renders children as trigger", () => {
			render(
				<Tooltip content="Tooltip text">
					<button>Hover me</button>
				</Tooltip>,
			);
			expect(
				screen.getByRole("button", { name: "Hover me" }),
			).toBeInTheDocument();
		});

		it("does not show tooltip content by default", () => {
			render(
				<Tooltip content="Hidden tooltip">
					<button>Trigger</button>
				</Tooltip>,
			);
			expect(screen.queryByText("Hidden tooltip")).not.toBeInTheDocument();
		});

		it("renders ReactNode as content when open", () => {
			render(
				<Tooltip content={<strong>Rich content</strong>} open>
					<button>Trigger</button>
				</Tooltip>,
			);
			expect(screen.getByText("Rich content")).toBeInTheDocument();
		});

		it("applies custom className to popup when open", () => {
			render(
				<Tooltip content="Text" open className="custom-tooltip">
					<button>Trigger</button>
				</Tooltip>,
			);
			// getByText returns the popup div — text is its direct text node child
			expect(screen.getByText("Text")).toHaveClass("custom-tooltip");
		});
	});

	describe("Controlled mode", () => {
		it("shows tooltip when open is true", () => {
			render(
				<Tooltip content="Controlled tooltip" open>
					<button>Trigger</button>
				</Tooltip>,
			);
			expect(screen.getByText("Controlled tooltip")).toBeInTheDocument();
		});

		it("hides tooltip when open is false", () => {
			render(
				<Tooltip content="Not visible" open={false}>
					<button>Trigger</button>
				</Tooltip>,
			);
			expect(screen.queryByText("Not visible")).not.toBeInTheDocument();
		});

		it("shows tooltip with defaultOpen", () => {
			render(
				<Tooltip content="Default open" defaultOpen>
					<button>Trigger</button>
				</Tooltip>,
			);
			expect(screen.getByText("Default open")).toBeInTheDocument();
		});
	});

	describe("Arrow", () => {
		it("renders arrow element by default when open", () => {
			render(
				<Tooltip content="With arrow" open>
					<button>Trigger</button>
				</Tooltip>,
			);
			// Arrow renders as an element child inside the popup div
			const popup = screen.getByText("With arrow");
			expect(popup.children.length).toBeGreaterThanOrEqual(1);
		});

		it("does not render arrow element when showArrow is false", () => {
			render(
				<Tooltip content="No arrow" open showArrow={false}>
					<button>Trigger</button>
				</Tooltip>,
			);
			// No Arrow element child inside the popup
			const popup = screen.getByText("No arrow");
			expect(popup.children.length).toBe(0);
		});
	});

	// Hover tests use real timers + waitFor to avoid fake-timer / userEvent deadlock.
	// base-ui fires tooltip open/close via real setTimeout using its internal defaults.
	describe("Hover behavior", () => {
		it("shows tooltip after hover delay", async () => {
			const user = userEvent.setup();
			render(
				<Tooltip content="Delayed tooltip">
					<button>Hover me</button>
				</Tooltip>,
			);

			await user.hover(screen.getByRole("button"));
			await waitFor(
				() => expect(screen.getByText("Delayed tooltip")).toBeInTheDocument(),
				{ timeout: 1000 },
			);
		});

		it("hides tooltip after mouse leave", async () => {
			const user = userEvent.setup();
			render(
				<Tooltip content="Hover tooltip">
					<button>Hover me</button>
				</Tooltip>,
			);
			const button = screen.getByRole("button");

			await user.hover(button);
			await waitFor(
				() => expect(screen.getByText("Hover tooltip")).toBeInTheDocument(),
				{ timeout: 1000 },
			);

			await user.unhover(button);
			await waitFor(
				() =>
					expect(screen.queryByText("Hover tooltip")).not.toBeInTheDocument(),
				{ timeout: 1000 },
			);
		});

		it("does not show tooltip when disabled", async () => {
			const user = userEvent.setup();
			render(
				<Tooltip content="Should not appear" disabled>
					<button>Hover me</button>
				</Tooltip>,
			);

			await user.hover(screen.getByRole("button"));
			// Wait longer than the tooltip delay to confirm it never appears
			await new Promise((r) => setTimeout(r, 600));
			expect(screen.queryByText("Should not appear")).not.toBeInTheDocument();
		});

		it("calls onOpenChange when tooltip opens", async () => {
			const handleChange = vi.fn();
			const user = userEvent.setup();
			render(
				<Tooltip content="Callback tooltip" onOpenChange={handleChange}>
					<button>Hover me</button>
				</Tooltip>,
			);

			await user.hover(screen.getByRole("button"));
			await waitFor(
				() => expect(handleChange).toHaveBeenCalledWith(true),
				{ timeout: 1000 },
			);
		});
	});

	describe("Accessibility", () => {
		it("trigger is accessible by keyboard focus", async () => {
			const user = userEvent.setup();
			render(
				<Tooltip content="Focus tooltip">
					<button>Focus me</button>
				</Tooltip>,
			);
			await user.tab();
			expect(screen.getByRole("button", { name: "Focus me" })).toHaveFocus();
		});

		it("popup has tooltip role when open", () => {
			render(
				<Tooltip content="Accessible tooltip" open>
					<button>Trigger</button>
				</Tooltip>,
			);
			expect(screen.getByRole("tooltip")).toBeInTheDocument();
		});

		it("shows tooltip on keyboard focus", async () => {
			const user = userEvent.setup();
			render(
				<Tooltip content="Focus tooltip">
					<button>Focus me</button>
				</Tooltip>,
			);
			await user.tab();
			await waitFor(
				() => expect(screen.getByRole("tooltip")).toBeInTheDocument(),
				{ timeout: 1000 },
			);
		});

		it("dismisses tooltip on Escape key", async () => {
			const user = userEvent.setup();
			render(
				<Tooltip content="Escape tooltip">
					<button>Trigger</button>
				</Tooltip>,
			);
			await user.tab();
			await waitFor(
				() => expect(screen.getByRole("tooltip")).toBeInTheDocument(),
				{ timeout: 1000 },
			);
			await user.keyboard("{Escape}");
			await waitFor(
				() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument(),
				{ timeout: 1000 },
			);
		});
	});

	describe("Announcing content on the trigger", () => {
		const BoldIcon = () => <svg aria-hidden="true" data-testid="icon" />;

		it("names an icon-only trigger with string content", async () => {
			render(
				<Tooltip content="Bold">
					<button><BoldIcon /></button>
				</Tooltip>,
			);
			await waitFor(() => expect(screen.getByRole("button")).toHaveAccessibleName("Bold"));
		});

		it("names an icon-only trigger with rich content", async () => {
			render(
				<Tooltip content={<span>Bold <kbd>⌘B</kbd></span>}>
					<button><BoldIcon /></button>
				</Tooltip>,
			);
			await waitFor(() => expect(screen.getByRole("button")).toHaveAccessibleName("Bold ⌘B"));
		});

		it("describes a focused trigger that has its own text instead of renaming it", async () => {
			const user = userEvent.setup();
			render(
				<Tooltip content="Save the document">
					<button>Save</button>
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await user.tab();
			await waitFor(() => expect(button).toHaveAccessibleDescription("Save the document"));
			expect(button).toHaveAccessibleName("Save");
		});

		it("drops the description when the tooltip closes", async () => {
			const user = userEvent.setup();
			render(
				<Tooltip content="Save the document">
					<button>Save</button>
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await user.tab();
			await waitFor(() => expect(button).toHaveAccessibleDescription("Save the document"));
			await user.keyboard("{Escape}");
			await waitFor(() => expect(button).not.toHaveAttribute("aria-describedby"));
		});

		it("never overwrites the trigger's own aria-label", async () => {
			const user = userEvent.setup();
			render(
				<Tooltip content="Bold (⌘B)">
					<button aria-label="Toggle bold"><BoldIcon /></button>
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await user.tab();
			await waitFor(() => expect(button).toHaveAccessibleDescription("Bold (⌘B)"));
			expect(button).toHaveAccessibleName("Toggle bold");
		});

		it("reads label mode content as a description when the trigger is already named", async () => {
			render(
				<Tooltip content="Bold (⌘B)" announceAs="label" open>
					<button aria-label="Toggle bold"><BoldIcon /></button>
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await waitFor(() => expect(button).toHaveAccessibleDescription("Bold (⌘B)"));
			expect(button).toHaveAccessibleName("Toggle bold");
		});

		it("keeps a name from a <label>", async () => {
			render(
				<>
					<label htmlFor="pw">Password</label>
					<Tooltip content="At least 8 characters" open>
						<input id="pw" type="password" />
					</Tooltip>
				</>,
			);
			const input = screen.getByLabelText("Password");
			await waitFor(() => expect(input).toHaveAccessibleDescription("At least 8 characters"));
			expect(input).toHaveAccessibleName("Password");
		});

		it("keeps the alt text of an image trigger", async () => {
			render(
				<Tooltip content="Company home" open>
					<img alt="Acme logo" src="data:," tabIndex={0} />
				</Tooltip>,
			);
			const image = screen.getByRole("img");
			await waitFor(() => expect(image).toHaveAccessibleDescription("Company home"));
			expect(image).toHaveAccessibleName("Acme logo");
		});

		it("keeps an aria-label set inside a wrapper component", async () => {
			const IconButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
				(props, ref) => (
					<button {...props} ref={ref} aria-label="Close">
						<BoldIcon />
					</button>
				),
			);
			render(
				<Tooltip content="Close the panel" open>
					<IconButton />
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await waitFor(() => expect(button).toHaveAccessibleDescription("Close the panel"));
			expect(button).toHaveAccessibleName("Close");
		});

		it("ignores aria-hidden text when deciding whether the trigger has text", async () => {
			render(
				<Tooltip content="Bold">
					<button>
						<BoldIcon />
						<span aria-hidden="true">⌘B</span>
					</button>
				</Tooltip>,
			);
			await waitFor(() => expect(screen.getByRole("button")).toHaveAccessibleName("Bold"));
		});

		it("follows the trigger when its element is replaced", async () => {
			const { rerender } = render(
				<Tooltip content="Save the document">
					<button>Save</button>
				</Tooltip>,
			);
			expect(screen.getByRole("button")).toHaveAccessibleName("Save");
			rerender(
				<Tooltip content="Save the document">
					<a href="#save"><BoldIcon /></a>
				</Tooltip>,
			);
			await waitFor(() => expect(screen.getByRole("link")).toHaveAccessibleName("Save the document"));
		});

		it("follows text that changes inside the trigger", async () => {
			const CopyButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
				(props, ref) => {
					const [copied, setCopied] = React.useState(false);
					return (
						<button {...props} ref={ref} onClick={() => setCopied(true)}>
							{copied ? "Copied" : <BoldIcon />}
						</button>
					);
				},
			);
			const user = userEvent.setup();
			render(
				<Tooltip content="Copy link">
					<CopyButton />
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await waitFor(() => expect(button).toHaveAccessibleName("Copy link"));
			await user.click(button);
			await waitFor(() => expect(button).toHaveAccessibleName("Copied"));
		});

		it("does not read content that repeats the trigger's name", async () => {
			render(
				<>
					<Tooltip content="Bold" open>
						<button aria-label="Bold"><BoldIcon /></button>
					</Tooltip>
					<Tooltip content="Top" open>
						<button>Top</button>
					</Tooltip>
				</>,
			);
			const [labelled, texted] = screen.getAllByRole("button");
			await waitFor(() => expect(labelled).toHaveAccessibleName("Bold"));
			expect(labelled).toHaveAccessibleDescription("");
			expect(texted).toHaveAccessibleName("Top");
			expect(texted).toHaveAccessibleDescription("");
		});

		it("describes the trigger in description mode without naming it twice", async () => {
			render(
				<Tooltip content="Bold" announceAs="description" open>
					<button aria-label="Bold text"><BoldIcon /></button>
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await waitFor(() => expect(button).toHaveAccessibleDescription("Bold"));
			expect(button).toHaveAccessibleName("Bold text");
		});

		it("keeps the trigger's own aria-describedby", async () => {
			render(
				<>
					<span id="hint">Drafts are kept for a week.</span>
					<Tooltip content="Save the document" open>
						<button aria-describedby="hint">Save</button>
					</Tooltip>
				</>,
			);
			await waitFor(() =>
				expect(screen.getByRole("button")).toHaveAccessibleDescription(
					"Drafts are kept for a week. Save the document",
				),
			);
		});

		it("does not describe the trigger while the tooltip is closed", () => {
			render(
				<Tooltip content="Save the document">
					<button>Save</button>
				</Tooltip>,
			);
			expect(screen.getByRole("button")).toHaveAccessibleDescription("");
			// The content stays out of the DOM until the tooltip opens.
			expect(screen.queryByText("Save the document")).not.toBeInTheDocument();
		});

		it("names the trigger even when the tooltip is disabled", async () => {
			render(
				<Tooltip content="Bold" disabled>
					<button><BoldIcon /></button>
				</Tooltip>,
			);
			await waitFor(() => expect(screen.getByRole("button")).toHaveAccessibleName("Bold"));
		});

		it("follows content changes", async () => {
			const { rerender } = render(
				<Tooltip content="Bold">
					<button><BoldIcon /></button>
				</Tooltip>,
			);
			await waitFor(() => expect(screen.getByRole("button")).toHaveAccessibleName("Bold"));
			rerender(
				<Tooltip content="Gras">
					<button><BoldIcon /></button>
				</Tooltip>,
			);
			expect(screen.getByRole("button")).toHaveAccessibleName("Gras");
		});

		it("hides the copy of rich content that labels the trigger, away from its siblings", async () => {
			render(
				<div data-testid="toolbar">
					<Tooltip content={<span>Bold <kbd>⌘B</kbd></span>}>
						<button><BoldIcon /></button>
					</Tooltip>
				</div>,
			);
			await waitFor(() => expect(screen.getByRole("button")).toHaveAccessibleName("Bold ⌘B"));
			expect(screen.getByText("⌘B")).not.toBeVisible();
			// The copy is portaled, so the trigger stays the toolbar's only child.
			expect(screen.getByTestId("toolbar").children).toHaveLength(1);
		});

		it("drops the description when the tooltip is disabled while open and re-enabled", async () => {
			const user = userEvent.setup();
			const { rerender } = render(
				<Tooltip content="Save the document">
					<button>Save</button>
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await user.tab();
			await waitFor(() => expect(button).toHaveAccessibleDescription("Save the document"));
			rerender(
				<Tooltip content="Save the document" disabled>
					<button>Save</button>
				</Tooltip>,
			);
			rerender(
				<Tooltip content="Save the document">
					<button>Save</button>
				</Tooltip>,
			);
			await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
			expect(button).not.toHaveAttribute("aria-describedby");
		});

		it("warns when description mode leaves the trigger without a name", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<Tooltip content="Bold" announceAs="description">
					<button><BoldIcon /></button>
				</Tooltip>,
			);
			await waitFor(() =>
				expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no accessible name")),
			);
			warn.mockRestore();
		});

		it("keeps an aria-label the trigger gets after mount", async () => {
			const { rerender } = render(
				<Tooltip content="Bold">
					<button><BoldIcon /></button>
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await waitFor(() => expect(button).toHaveAccessibleName("Bold"));
			rerender(
				<Tooltip content="Bold">
					<button aria-label="Toggle bold"><BoldIcon /></button>
				</Tooltip>,
			);
			await waitFor(() => expect(button).toHaveAccessibleName("Toggle bold"));
		});

		it("keeps the trigger's aria-label when the content stops repeating it", async () => {
			const { rerender } = render(
				<Tooltip content="Bold">
					<button aria-label="Bold"><BoldIcon /></button>
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await waitFor(() => expect(button).toHaveAccessibleName("Bold"));
			rerender(
				<Tooltip content="Italic">
					<button aria-label="Bold"><BoldIcon /></button>
				</Tooltip>,
			);
			await waitFor(() => expect(button).toHaveAttribute("aria-label", "Bold"));
			expect(button).toHaveAccessibleName("Bold");
		});

		it("keeps the value of an input button as its name", async () => {
			render(
				<Tooltip content="Submit the form" open>
					<input type="submit" value="Send" />
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await waitFor(() => expect(button).toHaveAccessibleDescription("Submit the form"));
			expect(button).toHaveAccessibleName("Send");
		});

		it("keeps the default name of a reset input", async () => {
			render(
				<Tooltip content="Clear every field" open>
					<input type="reset" />
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await waitFor(() => expect(button).toHaveAccessibleDescription("Clear every field"));
			expect(button).not.toHaveAttribute("aria-label");
		});

		it("keeps the alt text of an image input", async () => {
			render(
				<Tooltip content="Search the site" open>
					<input type="image" alt="Search" src="search.png" />
				</Tooltip>,
			);
			const button = screen.getByRole("button");
			await waitFor(() => expect(button).toHaveAccessibleDescription("Search the site"));
			expect(button).toHaveAccessibleName("Search");
		});

		it("does not name the trigger with blank content", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<Tooltip content="   ">
					<button><BoldIcon /></button>
				</Tooltip>,
			);
			await waitFor(() =>
				expect(warn).toHaveBeenCalledWith(expect.stringContaining("has no accessible name")),
			);
			expect(screen.getByRole("button")).not.toHaveAttribute("aria-label");
			warn.mockRestore();
		});

		it("warns when the trigger does not forward its ref", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			const NoRefButton = ({ children }: { children?: React.ReactNode }) => <button>{children}</button>;
			render(
				<Tooltip content="Bold">
					<NoRefButton><BoldIcon /></NoRefButton>
				</Tooltip>,
			);
			await waitFor(() =>
				expect(warn).toHaveBeenCalledWith(expect.stringContaining("forward its ref")),
			);
			warn.mockRestore();
		});

		it("does not warn about the ref when the trigger renders its element a commit later", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			const LateButton = React.forwardRef<HTMLButtonElement, React.ComponentProps<"button">>((props, ref) => {
				const [ready, setReady] = React.useState(false);
				React.useEffect(() => setReady(true), []);
				return ready ? <button {...props} ref={ref} /> : null;
			});
			render(
				<Tooltip content="Bold">
					<LateButton><BoldIcon /></LateButton>
				</Tooltip>,
			);
			await waitFor(() => expect(screen.getByRole("button")).toHaveAccessibleName("Bold"));
			await new Promise((resolve) => setTimeout(resolve, 10));
			expect(warn).not.toHaveBeenCalled();
			warn.mockRestore();
		});

		it("does not warn when the trigger is named", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			render(
				<>
					<Tooltip content="Bold">
						<button><BoldIcon /></button>
					</Tooltip>
					<Tooltip content="Save the document" announceAs="description">
						<button>Save</button>
					</Tooltip>
				</>,
			);
			await waitFor(() => expect(screen.getAllByRole("button")[0]).toHaveAccessibleName("Bold"));
			expect(warn).not.toHaveBeenCalled();
			warn.mockRestore();
		});
	});

	describe("TooltipProvider", () => {
		it("renders children without error", () => {
			render(
				<TooltipProvider>
					<Tooltip content="Provider tooltip">
						<button>Trigger</button>
					</Tooltip>
				</TooltipProvider>,
			);
			expect(screen.getByRole("button", { name: "Trigger" })).toBeInTheDocument();
		});

		it("applies delay to wrapped tooltips", async () => {
			const user = userEvent.setup();
			render(
				<TooltipProvider delay={0} closeDelay={0}>
					<Tooltip content="Provider tooltip">
						<button>Trigger</button>
					</Tooltip>
				</TooltipProvider>,
			);
			await user.hover(screen.getByRole("button"));
			await waitFor(
				() => expect(screen.getByRole("tooltip")).toBeInTheDocument(),
				{ timeout: 100 },
			);
		});

		it("enables instant-open grouping across multiple tooltips", async () => {
			const user = userEvent.setup();
			render(
				<TooltipProvider delay={0} closeDelay={0}>
					<Tooltip content="First tooltip">
						<button>First</button>
					</Tooltip>
					<Tooltip content="Second tooltip">
						<button>Second</button>
					</Tooltip>
				</TooltipProvider>,
			);
			await user.hover(screen.getByRole("button", { name: "First" }));
			await waitFor(
				() => expect(screen.getByText("First tooltip")).toBeInTheDocument(),
				{ timeout: 100 },
			);
			await user.hover(screen.getByRole("button", { name: "Second" }));
			await waitFor(
				() => expect(screen.getByText("Second tooltip")).toBeInTheDocument(),
				{ timeout: 100 },
			);
		});
	});
});
