"use client";

import { TextField } from "pine-design-system";

export function TextFieldDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "240px" }}>
      <TextField label="Name" placeholder="Enter your name" />
      <TextField label="Email" placeholder="you@example.com" helperText="We'll never share your email." />
    </div>
  );
}

export function TextFieldVariantDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "240px" }}>
      <TextField label="Outline" variant="outline" placeholder="Outline style" />
      <TextField label="Filled" variant="filled" placeholder="Filled style" />
    </div>
  );
}

export function TextFieldStatusDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "240px" }}>
      <TextField label="Default" status="default" placeholder="Default" />
      <TextField label="Error" status="error" helperText="This field is required." placeholder="Error" />
      <TextField label="Success" status="success" helperText="Looks good!" placeholder="Success" defaultValue="john@doe.com" />
    </div>
  );
}

export function TextFieldSizeDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "240px" }}>
      <TextField label="Small" size="small" placeholder="Small" />
      <TextField label="Medium" size="medium" placeholder="Medium" />
      <TextField label="Large" size="large" placeholder="Large" />
      <TextField label="XLarge" size="xlarge" placeholder="XLarge" />
    </div>
  );
}

export function TextFieldRoundedDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "240px" }}>
      <TextField label="Small" rounded="small" placeholder="Small" />
      <TextField label="Medium" rounded="medium" placeholder="Medium" />
      <TextField label="Large" rounded="large" placeholder="Large" />
    </div>
  );
}

export function TextFieldMultilineDemo() {
  return (
    <div style={{ width: "300px" }}>
      <TextField label="Bio" multiline rows={4} placeholder="Tell us about yourself…" />
    </div>
  );
}
