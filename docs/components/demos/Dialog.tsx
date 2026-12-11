"use client";

import { useState } from "react";
import { Button, Dialog } from "pine-design-system";
import type { DialogProps, DialogSize } from "pine-design-system";

type DialogRounded = NonNullable<DialogProps["rounded"]>;

export function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button intent="primary" onClick={() => setOpen(true)}>
        Open Dialog
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Dialog title"
        description="Dialog description text."
        size="small"
        actions={[
          { label: "Cancel", variant: "weak", intent: "neutral", onClick: () => setOpen(false) },
          { label: "Confirm", variant: "solid", intent: "primary", onClick: () => setOpen(false) },
        ]}
      >
        <p>Dialog body content.</p>
      </Dialog>
    </>
  );
}

const SIZES: DialogSize[] = ["small", "medium", "large", "xlarge", "full"];

export function DialogSizeDemo() {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<DialogSize>("small");
  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
        {SIZES.map((s) => (
          <Button
            key={s}
            variant={size === s ? "solid" : "outline"}
            intent="primary"
            size="small"
            onClick={() => {
              setSize(s);
              setOpen(true);
            }}
          >
            {s}
          </Button>
        ))}
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={`Size: ${size}`}
        description={`A dialog with size="${size}".`}
        size={size}
        actions={[{ label: "Close", variant: "solid", intent: "primary", onClick: () => setOpen(false) }]}
      >
        <p>Dialog body content.</p>
      </Dialog>
    </>
  );
}

const ROUNDED: DialogRounded[] = ["small", "medium", "large"];

export function DialogRoundedDemo() {
  const [open, setOpen] = useState(false);
  const [rounded, setRounded] = useState<DialogRounded>("medium");
  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
        {ROUNDED.map((r) => (
          <Button
            key={r}
            variant={rounded === r ? "solid" : "outline"}
            intent="primary"
            size="small"
            onClick={() => {
              setRounded(r);
              setOpen(true);
            }}
          >
            {r}
          </Button>
        ))}
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={`Rounded: ${rounded}`}
        description={`A dialog with rounded="${rounded}".`}
        size="small"
        rounded={rounded}
        actions={[{ label: "Close", variant: "solid", intent: "primary", onClick: () => setOpen(false) }]}
      >
        <p>Dialog body content.</p>
      </Dialog>
    </>
  );
}
