import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./Card";
import * as styles from "./Card.css";
import { ThemeProvider } from "@/providers";
import { basicDarkTheme, basicLightTheme, crayonDarkTheme, gameLightTheme } from "@/tokens/themes";

const renderCard = (props: React.ComponentProps<typeof Card> = {}) =>
	render(
		<Card data-testid="card" {...props}>
			<CardHeader>
				<CardTitle>Starter plan</CardTitle>
				<CardDescription>For small teams getting started.</CardDescription>
			</CardHeader>
			<CardContent>Up to 5 projects.</CardContent>
			<CardFooter>
				<button>Choose plan</button>
			</CardFooter>
		</Card>,
	);

describe("Card", () => {
	describe("Rendering", () => {
		it("renders its parts in order", () => {
			renderCard();
			expect(screen.getByTestId("card")).toHaveTextContent(
				"Starter planFor small teams getting started.Up to 5 projects.Choose plan",
			);
		});

		it("renders the title as an h3 heading by default", () => {
			renderCard();
			expect(screen.getByRole("heading", { level: 3, name: "Starter plan" })).toBeInTheDocument();
		});

		it("renders the title at the level given in as", () => {
			render(
				<Card>
					<CardTitle as="h2">Billing</CardTitle>
				</Card>,
			);
			expect(screen.getByRole("heading", { level: 2, name: "Billing" })).toBeInTheDocument();
		});

		it.each(["h2", "h4", "h5", "h6"] as const)("renders the title as %s", (as) => {
			render(
				<Card>
					<CardTitle as={as}>Billing</CardTitle>
				</Card>,
			);
			expect(
				screen.getByRole("heading", { level: Number(as[1]), name: "Billing" }),
			).toBeInTheDocument();
		});

		it("renders the title as plain text with as='div'", () => {
			render(
				<Card>
					<CardTitle as="div">Billing</CardTitle>
				</Card>,
			);
			expect(screen.queryByRole("heading")).not.toBeInTheDocument();
			expect(screen.getByText("Billing").tagName).toBe("DIV");
		});

		it("renders the description as a paragraph", () => {
			renderCard();
			expect(screen.getByText("For small teams getting started.").tagName).toBe("P");
		});

		it("renders any content without the parts", () => {
			render(<Card data-testid="card">Plain content</Card>);
			expect(screen.getByTestId("card")).toHaveTextContent("Plain content");
		});
	});

	describe("Props", () => {
		it("uses the outline variant by default", () => {
			renderCard();
			expect(screen.getByTestId("card")).toHaveClass(styles.root({ variant: "outline" }));
		});

		it.each(["outline", "elevated", "filled"] as const)("applies the %s variant", (variant) => {
			renderCard({ variant });
			expect(screen.getByTestId("card")).toHaveClass(styles.root({ variant }));
		});

		it("passes HTML attributes to the root", () => {
			renderCard({ role: "region", "aria-label": "Starter plan", id: "starter" });
			const card = screen.getByRole("region", { name: "Starter plan" });
			expect(card).toHaveAttribute("id", "starter");
		});

		it("merges className on every part", () => {
			render(
				<Card className="c-root" data-testid="card">
					<CardHeader className="c-header" data-testid="header">
						<CardTitle className="c-title">Title</CardTitle>
						<CardDescription className="c-desc">Description</CardDescription>
					</CardHeader>
					<CardContent className="c-content" data-testid="content">Body</CardContent>
					<CardFooter className="c-footer" data-testid="footer">Footer</CardFooter>
				</Card>,
			);
			expect(screen.getByTestId("card")).toHaveClass("c-root", styles.root({ variant: "outline" }));
			expect(screen.getByTestId("header")).toHaveClass("c-header", styles.header);
			expect(screen.getByRole("heading")).toHaveClass("c-title", styles.title);
			expect(screen.getByText("Description")).toHaveClass("c-desc", styles.description);
			expect(screen.getByTestId("content")).toHaveClass("c-content", styles.content);
			expect(screen.getByTestId("footer")).toHaveClass("c-footer", styles.footer);
		});
	});

	describe("Ref", () => {
		it("forwards refs to each part's element", () => {
			const refs = {
				card: createRef<HTMLDivElement>(),
				header: createRef<HTMLDivElement>(),
				title: createRef<HTMLElement>(),
				description: createRef<HTMLParagraphElement>(),
				content: createRef<HTMLDivElement>(),
				footer: createRef<HTMLDivElement>(),
			};
			render(
				<Card ref={refs.card}>
					<CardHeader ref={refs.header}>
						<CardTitle ref={refs.title}>Title</CardTitle>
						<CardDescription ref={refs.description}>Description</CardDescription>
					</CardHeader>
					<CardContent ref={refs.content}>Body</CardContent>
					<CardFooter ref={refs.footer}>Footer</CardFooter>
				</Card>,
			);
			expect(refs.card.current).toBeInstanceOf(HTMLDivElement);
			expect(refs.header.current).toBeInstanceOf(HTMLDivElement);
			expect(refs.title.current).toBe(screen.getByRole("heading"));
			expect(refs.description.current).toBeInstanceOf(HTMLParagraphElement);
			expect(refs.content.current).toHaveTextContent("Body");
			expect(refs.footer.current).toHaveTextContent("Footer");
		});
	});

	it("forwards the title ref to a div with as='div'", () => {
		const ref = createRef<HTMLElement>();
		render(
			<Card>
				<CardTitle as="div" ref={ref}>Billing</CardTitle>
			</Card>,
		);
		expect(ref.current).toBeInstanceOf(HTMLDivElement);
	});

	describe("Theming", () => {
		it("carries the nearest provider's theme class", () => {
			render(
				<ThemeProvider design="basic" theme="light" syncWithSystem={false}>
					<ThemeProvider design="game" theme="light" syncWithSystem={false}>
						<Card data-testid="card">Game card</Card>
					</ThemeProvider>
				</ThemeProvider>,
			);
			const card = screen.getByTestId("card");
			expect(card).toHaveClass(gameLightTheme);
			expect(card).not.toHaveClass(basicLightTheme);
		});

		it.each([
			["crayon", "dark", crayonDarkTheme],
			["basic", "dark", basicDarkTheme],
		] as const)("carries the %s %s theme class", (design, theme, themeClass) => {
			render(
				<ThemeProvider design={design} theme={theme} syncWithSystem={false}>
					<Card data-testid="card" variant="elevated">Card</Card>
				</ThemeProvider>,
			);
			expect(screen.getByTestId("card")).toHaveClass(themeClass, styles.root({ variant: "elevated" }));
		});
	});
});
