"use client";

import { useState } from "react";
import {
  Button,
  ToastProvider,
  useToast,
  type ToastIntent,
  type ToastPosition,
  type ToastVariant,
} from "pine-design-system";

const row = { display: "flex", flexWrap: "wrap", gap: "0.5rem", justifyContent: "center" } as const;

const INTENTS: ToastIntent[] = ["primary", "secondary", "success", "warning", "danger", "neutral"];

const MESSAGES: Record<ToastIntent, [string, string]> = {
  primary: ["New version available", "Reload the page to get the latest features."],
  secondary: ["Draft saved", "We'll keep it for 30 days."],
  success: ["Changes saved", "Your profile is up to date."],
  warning: ["Storage almost full", "You've used 90% of your storage."],
  danger: ["Couldn't save changes", "Check your connection and try again."],
  neutral: ["Link copied", "Paste it anywhere to share this page."],
};

export function ToastDemo() {
  const toast = useToast();
  return (
    <Button
      onClick={() =>
        toast.add({
          intent: "success",
          title: "Changes saved",
          description: "Your profile is up to date.",
        })
      }
    >
      Save changes
    </Button>
  );
}

function IntentButtons({ variant }: { variant: ToastVariant }) {
  const toast = useToast();
  return (
    <div style={row}>
      {INTENTS.map((intent) => (
        <Button
          key={intent}
          size="small"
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
    </div>
  );
}

export function ToastIntentDemo() {
  return <IntentButtons variant="surface" />;
}

export function ToastVariantDemo() {
  return <IntentButtons variant="solid" />;
}

export function ToastActionDemo() {
  const toast = useToast();
  const [archived, setArchived] = useState(0);
  return (
    <div style={{ ...row, alignItems: "center" }}>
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
      <span>Archived: {archived}</span>
    </div>
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function ToastPromiseDemo() {
  const toast = useToast();
  const upload = (shouldFail: boolean) =>
    toast
      .promise(
        wait(2000).then(() => {
          if (shouldFail) throw new Error("The server didn't respond.");
          return "report.pdf";
        }),
        {
          loading: "Uploading",
          success: (file) => ({ title: "Upload complete", description: `${file} is ready.` }),
          error: (error) => ({
            title: "Upload failed",
            description: error instanceof Error ? error.message : undefined,
          }),
        },
      )
      .catch(() => {});

  return (
    <div style={row}>
      <Button onClick={() => upload(false)}>Upload</Button>
      <Button variant="outline" intent="danger" onClick={() => upload(true)}>
        Upload (fails)
      </Button>
    </div>
  );
}

export function ToastAnchorDemo() {
  const toast = useToast();
  return (
    <div style={row}>
      <Button
        variant="outline"
        intent="neutral"
        onClick={(event) =>
          toast.add({
            id: "copy-link",
            intent: "success",
            title: "Copied",
            anchor: event.currentTarget,
            timeout: 1500,
          })
        }
      >
        Copy link
      </Button>
      <Button
        onClick={(event) =>
          void toast.promise(wait(1500), {
            id: "save",
            anchor: event.currentTarget,
            side: "bottom",
            loading: "Saving",
            success: "Saved",
            error: "Couldn't save",
          })
        }
      >
        Save
      </Button>
    </div>
  );
}

const POSITIONS: ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

function PositionButton({ position }: { position: ToastPosition }) {
  const toast = useToast();
  return (
    <Button
      size="small"
      variant="outline"
      intent="neutral"
      onClick={() => toast.add({ title: "Changes saved", description: position, intent: "success" })}
    >
      {position}
    </Button>
  );
}

export function ToastPositionDemo() {
  return (
    <div style={row}>
      {POSITIONS.map((position) => (
        // Each position needs its own provider; the page's provider stacks at bottom-right.
        <ToastProvider key={position} position={position}>
          <PositionButton position={position} />
        </ToastProvider>
      ))}
    </div>
  );
}
