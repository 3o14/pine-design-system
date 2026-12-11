"use client";

import { Dropdown } from "pine-design-system";

const dropdownOptions = [
  { value: "a", label: "Option A" },
  { value: "b", label: "Option B" },
  { value: "c", label: "Option C" },
];

export function DropdownDemo() {
  return (
    <Dropdown options={dropdownOptions} placeholder="Select an option" />
  );
}

export function DropdownSizeDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "200px" }}>
      <Dropdown options={dropdownOptions} size="small" placeholder="Small" />
      <Dropdown options={dropdownOptions} size="medium" placeholder="Medium" />
      <Dropdown options={dropdownOptions} size="large" placeholder="Large" />
    </div>
  );
}

export function DropdownRoundedDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "200px" }}>
      <Dropdown options={dropdownOptions} rounded="small" placeholder="Small" />
      <Dropdown options={dropdownOptions} rounded="medium" placeholder="Medium" />
      <Dropdown options={dropdownOptions} rounded="large" placeholder="Large" />
    </div>
  );
}

export function DropdownPlacementDemo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
      <div style={{ width: "160px" }}>
        <Dropdown options={dropdownOptions} side="top" placeholder="Top" />
      </div>
      <div style={{ width: "160px" }}>
        <Dropdown options={dropdownOptions} side="right" align="center" sideOffset={8} placeholder="Right, center" />
      </div>
    </div>
  );
}
