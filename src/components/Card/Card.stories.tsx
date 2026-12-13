import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../Button";
import { Badge } from "../Badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./Card";

const VARIANTS = ["outline", "filled"] as const;

const meta = {
	title: "Layout/Card",
	component: Card,
	parameters: {
		layout: "padded",
	},
	tags: ["autodocs"],
	args: {
		variant: "outline",
	},
	argTypes: {
		variant: {
			control: "select",
			options: VARIANTS,
			description: "Visual style: border (outline) or tinted background (filled)",
			table: {
				type: { summary: "CardVariant" },
				defaultValue: { summary: "outline" },
			},
		},
	},
	render: (args) => (
		<Card {...args} style={{ maxWidth: "360px" }}>
			<CardHeader>
				<CardTitle>Starter plan</CardTitle>
				<CardDescription>For small teams getting started.</CardDescription>
			</CardHeader>
			<CardContent>Up to 5 projects, 10 GB of storage, and email support.</CardContent>
			<CardFooter>
				<Button>Choose plan</Button>
				<Button variant="ghost" intent="neutral">Compare plans</Button>
			</CardFooter>
		</Card>
	),
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
	render: (args) => (
		<div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
			{VARIANTS.map((variant) => (
				<Card {...args} key={variant} variant={variant} style={{ width: "240px" }}>
					<CardHeader>
						<CardTitle>{variant[0].toUpperCase() + variant.slice(1)}</CardTitle>
						<CardDescription>Card with the {variant} variant.</CardDescription>
					</CardHeader>
				</Card>
			))}
		</div>
	),
};

export const HeaderOnly: Story = {
	render: (args) => (
		<Card {...args} style={{ maxWidth: "360px" }}>
			<CardHeader>
				<CardTitle>No projects yet</CardTitle>
				<CardDescription>Create a project to see it here.</CardDescription>
			</CardHeader>
		</Card>
	),
};

export const WithLinkTitle: Story = {
	render: (args) => (
		<Card {...args} style={{ maxWidth: "360px" }}>
			<CardHeader>
				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
					<CardTitle>
						<a href="#design-system">Design system</a>
					</CardTitle>
					<Badge intent="success" variant="weak">Active</Badge>
				</div>
				<CardDescription>Updated 2 hours ago</CardDescription>
			</CardHeader>
		</Card>
	),
};

export const Grid: Story = {
	render: (args) => (
		// role="list" keeps list semantics in Safari, which drops them with list-style: none.
		<ul
			role="list"
			style={{
				display: "grid",
				gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
				gap: "1rem",
				listStyle: "none",
				padding: 0,
				margin: 0,
			}}
		>
			{["Analytics", "Billing", "Members", "Settings"].map((name) => (
				<li key={name} style={{ display: "flex" }}>
					<Card {...args} style={{ flex: 1 }}>
						<CardHeader>
							<CardTitle>{name}</CardTitle>
							<CardDescription>Manage {name.toLowerCase()} for your workspace.</CardDescription>
						</CardHeader>
					</Card>
				</li>
			))}
		</ul>
	),
};

export const NarrowContainer: Story = {
	render: (args) => (
		<div style={{ width: "240px", overflow: "hidden", outline: "1px dashed currentColor" }}>
			<Card {...args}>
				<CardHeader>
					<CardTitle>Fits its container</CardTitle>
					<CardDescription>No overflow in any design, including the game frame.</CardDescription>
				</CardHeader>
			</Card>
		</div>
	),
};

export const LongContent: Story = {
	render: (args) => (
		<Card {...args} style={{ maxWidth: "320px" }}>
			<CardHeader>
				<CardTitle>https://api.example.com/v1/organizations/pine-design-system/environments/production</CardTitle>
				<CardDescription>Long words wrap instead of widening the card.</CardDescription>
			</CardHeader>
		</Card>
	),
};
