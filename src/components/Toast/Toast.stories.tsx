import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../Button";
import { ToastProvider, type ToastPosition, type ToastProviderProps } from "./Toast";
import {
	createToastManager,
	useToast,
	type ToastIntent,
	type ToastSide,
	type ToastVariant,
} from "./toastManager";

const INTENTS = ["primary", "secondary", "success", "warning", "danger", "neutral"] as const;
const POSITIONS = [
	"top-left",
	"top-center",
	"top-right",
	"bottom-left",
	"bottom-center",
	"bottom-right",
] as const satisfies readonly ToastPosition[];

const MESSAGES: Record<ToastIntent, [string, string]> = {
	primary: ["New version available", "Reload the page to get the latest features."],
	secondary: ["Draft saved", "We'll keep it for 30 days."],
	success: ["Changes saved", "Your profile is up to date."],
	warning: ["Storage almost full", "You've used 90% of your storage."],
	danger: ["Couldn't save changes", "Check your connection and try again."],
	neutral: ["Link copied", "Paste it anywhere to share this page."],
};

const Row = ({ children }: { children: React.ReactNode }) => (
	<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{children}</div>
);

/** Story args: the provider's props plus the options of the toast the button shows. */
type ToastStoryArgs = Omit<ToastProviderProps, "children" | "toastManager"> & {
	intent: ToastIntent;
	variant: ToastVariant;
	title: string;
	description: string;
};

const meta = {
	title: "Feedback/Toast",
	component: ToastProvider,
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Add `ToastProvider` once near the root of the app, inside `ThemeProvider`, and show toasts with `useToast()`. Use `createToastManager()` to show toasts from outside React.",
			},
		},
	},
	tags: ["autodocs"],
	args: {
		position: "bottom-right",
		limit: 3,
		timeout: 5000,
		closeLabel: "Dismiss",
		intent: "success",
		variant: "surface",
		title: "Changes saved",
		description: "Your profile is up to date.",
	},
	argTypes: {
		position: {
			control: "select",
			options: POSITIONS,
			description: "Corner or edge of the window where toasts stack",
			table: { type: { summary: "ToastPosition" }, defaultValue: { summary: "bottom-right" } },
		},
		limit: {
			control: { type: "number", min: 1 },
			description: "How many toasts are visible at once",
			table: { type: { summary: "number" }, defaultValue: { summary: "3" } },
		},
		timeout: {
			control: { type: "number", min: 0, step: 1000 },
			description: "Milliseconds before a toast closes on its own; 0 keeps it open",
			table: { type: { summary: "number" }, defaultValue: { summary: "5000" } },
		},
		closeLabel: {
			control: "text",
			description: "Accessible name of each toast's close button",
			table: { type: { summary: "string" }, defaultValue: { summary: "Dismiss" } },
		},
		intent: {
			control: "select",
			options: INTENTS,
			description:
				"Toast option. Semantic color intent; 'danger' and 'warning' are announced with high priority.",
			table: { category: "Toast options", type: { summary: "ToastIntent" }, defaultValue: { summary: "primary" } },
		},
		variant: {
			control: "select",
			options: ["surface", "solid"],
			description: "Toast option. Page background with a colored icon (surface), or filled (solid)",
			table: { category: "Toast options", type: { summary: "ToastVariant" }, defaultValue: { summary: "surface" } },
		},
		title: {
			control: "text",
			description: "Toast option. Short summary",
			table: { category: "Toast options", type: { summary: "ReactNode" } },
		},
		description: {
			control: "text",
			description: "Toast option. Supporting text below the title",
			table: { category: "Toast options", type: { summary: "ReactNode" } },
		},
	},
	render: ({ intent, variant, title, description, ...props }) => (
		<ToastProvider {...props}>
			<ShowButton options={{ intent, variant, title, description }} />
		</ToastProvider>
	),
} satisfies Meta<ToastStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The provider's props from the story args, without the toast options. */
const providerProps = ({
	intent: _intent,
	variant: _variant,
	title: _title,
	description: _description,
	...props
}: ToastStoryArgs): Omit<ToastProviderProps, "children"> => props;

const ShowButton = ({
	options,
	label = "Show toast",
}: {
	options: Parameters<ReturnType<typeof useToast>["add"]>[0];
	label?: string;
}) => {
	const toast = useToast();
	return <Button onClick={() => toast.add(options)}>{label}</Button>;
};

export const Default: Story = {};

const IntentButtons = ({ variant }: { variant: ToastVariant }) => {
	const toast = useToast();
	return (
		<Row>
			{INTENTS.map((intent) => (
				<Button
					key={intent}
					variant="outline"
					intent={intent}
					onClick={() =>
						toast.add({
							intent,
							variant,
							title: MESSAGES[intent][0],
							description: MESSAGES[intent][1],
						})
					}
				>
					{intent}
				</Button>
			))}
		</Row>
	);
};

/** Each intent has its own icon shape, so the meaning doesn't rely on color alone. */
export const Intents: Story = {
	render: (args) => (
		<ToastProvider {...providerProps(args)}>
			<IntentButtons variant="surface" />
		</ToastProvider>
	),
};

/** Fills the toast with the intent color. Keep it for the rare message that must stand out. */
export const Solid: Story = {
	render: (args) => (
		<ToastProvider {...providerProps(args)}>
			<IntentButtons variant="solid" />
		</ToastProvider>
	),
};

const UndoDemo = () => {
	const toast = useToast();
	const [archived, setArchived] = React.useState(0);
	return (
		<Row>
			<Button
				onClick={() => {
					setArchived((count) => count + 1);
					toast.add({
						title: "Conversation archived",
						action: { label: "Undo", onClick: () => setArchived((count) => count - 1) },
					});
				}}
			>
				Archive
			</Button>
			<span style={{ alignSelf: "center" }}>Archived: {archived}</span>
		</Row>
	);
};

/**
 * The action closes the toast after it runs. The toast may close before the user reaches
 * it, so make the same action available elsewhere too.
 */
export const WithAction: Story = {
	render: (args) => (
		<ToastProvider {...providerProps(args)}>
			<UndoDemo />
		</ToastProvider>
	),
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const PromiseDemo = () => {
	const toast = useToast();
	const run = (shouldFail: boolean) =>
		toast
			.promise(
				wait(2000).then(() => {
					if (shouldFail) throw new Error("The server didn't respond.");
					return "report.pdf";
				}),
				{
					loading: { title: "Uploading", description: "This takes a few seconds." },
					success: (file) => ({ title: "Upload complete", description: `${file} is ready.` }),
					error: (error) => ({
						title: "Upload failed",
						description: error instanceof Error ? error.message : undefined,
					}),
				},
			)
			.catch(() => {});

	return (
		<Row>
			<Button onClick={() => run(false)}>Upload</Button>
			<Button variant="outline" intent="danger" onClick={() => run(true)}>
				Upload (fails)
			</Button>
		</Row>
	);
};

/** A spinner toast that turns into a success or error toast when the promise settles. */
export const PromiseToast: Story = {
	name: "Promise",
	render: (args) => (
		<ToastProvider {...providerProps(args)}>
			<PromiseDemo />
		</ToastProvider>
	),
};

const PositionButtons = ({ onPick }: { onPick: (position: ToastPosition) => void }) => {
	const toast = useToast();
	return (
		<Row>
			{POSITIONS.map((item) => (
				<Button
					key={item}
					variant="outline"
					onClick={() => {
						onPick(item);
						toast.add({ title: "Changes saved", description: `Shown at ${item}.`, intent: "success" });
					}}
				>
					{item}
				</Button>
			))}
		</Row>
	);
};

/** Each button moves the stack to its position and shows a toast there. */
const PositionPicker = (props: Omit<ToastProviderProps, "children">) => {
	const [current, setCurrent] = React.useState<ToastPosition>(props.position ?? "bottom-right");
	return (
		<ToastProvider {...props} position={current}>
			<PositionButtons onPick={setCurrent} />
		</ToastProvider>
	);
};

/** Toasts stack at the chosen corner and swipe away toward the nearest edges. */
export const Positions: Story = {
	render: (args) => <PositionPicker {...providerProps(args)} />,
};

const SIDES = ["top", "right", "bottom", "left"] as const satisfies readonly ToastSide[];

const AnchoredDemo = ({ intent, variant }: { intent: ToastIntent; variant: ToastVariant }) => {
	const toast = useToast();
	return (
		// Room around each button for its toast, on whichever side it shows.
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				alignItems: "flex-start",
				gap: "96px",
				padding: "64px 176px",
			}}
		>
			{SIDES.map((side) => (
				<Button
					key={side}
					variant="outline"
					onClick={(event) =>
						toast.add({
							// One toast per button, however often it is pressed.
							id: `copy-${side}`,
							title: "Copied",
							intent,
							variant,
							anchor: event.currentTarget,
							side,
							timeout: 1500,
						})
					}
				>
					Copy ({side})
				</Button>
			))}
			<Button
				onClick={(event) =>
					void toast.promise(wait(1500), {
						id: "save",
						anchor: event.currentTarget,
						side: "bottom",
						loading: { title: "Saving", variant },
						success: "Saved",
						error: "Couldn't save",
					})
				}
			>
				Save
			</Button>
		</div>
	);
};

/**
 * A toast next to the element it is about, like "Copied" beside a copy button, with an
 * arrow pointing at it. It flips to the other side when there isn't room.
 */
export const Anchored: Story = {
	render: (args) => (
		<ToastProvider {...providerProps(args)}>
			<AnchoredDemo intent={args.intent} variant={args.variant} />
		</ToastProvider>
	),
};

const externalManager = createToastManager();

/** A manager from `createToastManager` shows toasts from code outside React, such as an API client. */
export const OutsideReact: Story = {
	render: (args) => (
		<ToastProvider {...providerProps(args)} toastManager={externalManager}>
			<Button
				onClick={() =>
					externalManager.add({
						intent: "warning",
						title: "Session expiring",
						description: "You'll be signed out in 5 minutes.",
					})
				}
			>
				Call from outside React
			</Button>
		</ToastProvider>
	),
};
