"use client";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "pine-design-system";

const row = { display: "flex", flexWrap: "wrap", gap: "1rem", width: "100%" } as const;

export function CardDemo() {
  return (
    <Card style={{ width: "100%", maxWidth: "360px" }}>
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
  );
}

export function CardVariantDemo() {
  return (
    <div style={row}>
      {(["outline", "elevated", "filled"] as const).map((variant) => (
        <Card key={variant} variant={variant} style={{ flex: "1 1 180px" }}>
          <CardHeader>
            <CardTitle>{variant[0].toUpperCase() + variant.slice(1)}</CardTitle>
            <CardDescription>Card with the {variant} variant.</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}

export function CardLinkDemo() {
  return (
    <Card style={{ width: "100%", maxWidth: "360px" }}>
      <CardHeader>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
          <CardTitle>
            <a href="#link">Design system</a>
          </CardTitle>
          <Badge intent="success" variant="weak">Active</Badge>
        </div>
        <CardDescription>Updated 2 hours ago</CardDescription>
      </CardHeader>
    </Card>
  );
}

export function CardListDemo() {
  return (
    <ul
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
        gap: "1rem",
        listStyle: "none",
        padding: 0,
        margin: 0,
        width: "100%",
      }}
    >
      {["Analytics", "Billing", "Members"].map((name) => (
        <li key={name} style={{ display: "flex" }}>
          <Card style={{ flex: 1 }}>
            <CardHeader>
              <CardTitle as="h4">{name}</CardTitle>
              <CardDescription>Manage {name.toLowerCase()} for your workspace.</CardDescription>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ul>
  );
}
