"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme as useDocsTheme } from "nextra-theme-docs";
import {
  Button,
  Badge,
  Checkbox,
  Dialog,
  Switch,
  TextField,
  Dropdown,
  ProgressBar,
  Spinner,
  Tab,
  Text,
  Tooltip,
  ThemeProvider,
  type Design,
} from "pine-design-system";
import { TokenCloud } from "./TokenCloud";
import { CyclingWord } from "./CyclingWord";

type ThemeMode = "light" | "dark";

const HEADLINE_WORDS = ["components", "primitives", "tokens", "themes"];

const DESIGNS: Design[] = ["basic", "game", "crayon"];

const INSTALL_CMD = "npm install pine-design-system";

const SHOWCASE_DROPDOWN_OPTIONS = [
  { value: "a", label: "Option A" },
  { value: "b", label: "Option B" },
  { value: "c", label: "Option C" },
];

const SHOWCASE_TAB_ITEMS = [
  { value: "one", label: "Overview", content: <p style={{ padding: "12px 0 0", margin: 0, fontSize: "13px" }}>Overview content.</p> },
  { value: "two", label: "Details", content: <p style={{ padding: "12px 0 0", margin: 0, fontSize: "13px" }}>Details content.</p> },
  { value: "three", label: "Settings", content: <p style={{ padding: "12px 0 0", margin: 0, fontSize: "13px" }}>Settings content.</p> },
];

const palette = {
  light: {
    pageBackgroundColor: "#f9fafb",
    cardBackgroundColor: "#ffffff",
    borderColor: "#e5e7eb",
    textColor: "#111827",
    mutedTextColor: "#6b7280",
    subtleTextColor: "#9ca3af",
    codeBackgroundColor: "#f3f4f6",
    codeTextColor: "#1f2937",
    labelTextColor: "#374151",
    featureSectionBackgroundColor: "#ffffff",
  },
  dark: {
    pageBackgroundColor: "#030712",
    cardBackgroundColor: "#030712",
    borderColor: "#1f2937",
    textColor: "#f9fafb",
    mutedTextColor: "#9ca3af",
    subtleTextColor: "#6b7280",
    codeBackgroundColor: "#111827",
    codeTextColor: "#e5e7eb",
    labelTextColor: "#d1d5db",
    featureSectionBackgroundColor: "rgba(17,24,39,0.3)",
  },
};

export function LandingPage() {
  const [copied, setCopied] = useState(false);
  const [showcaseDesign, setShowcaseDesign] = useState<Design>("basic");
  const [showcaseDialogOpen, setShowcaseDialogOpen] = useState(false);
  const { resolvedTheme } = useDocsTheme();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const themeMode: ThemeMode = mounted && resolvedTheme === "dark" ? "dark" : "light";
  const themeColors = palette[themeMode];

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(INSTALL_CMD).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, []);

  return (
    <ThemeProvider
      design="basic"
      theme={themeMode}
      syncWithSystem={false}
      style={{ display: "contents" }}
    >
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: themeColors.pageBackgroundColor,
        color: themeColors.textColor,
      }}
    >
      {/* Header */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          padding: scrolled ? "12px 16px" : "0",
          transition: "padding 0.25s ease",
        }}
      >
        <header
          style={{
            maxWidth: scrolled ? "1160px" : "100%",
            margin: scrolled ? "0 auto" : "0",
            borderRadius: scrolled ? "10px" : "0",
            border: scrolled ? `1px solid ${themeColors.borderColor}` : "none",
            borderBottom: scrolled ? undefined : `1px solid ${themeColors.borderColor}`,
            boxShadow: scrolled ? "0 8px 30px rgba(0,0,0,0.12)" : "none",
            padding: "16px 80px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: scrolled
              ? themeMode === "dark" ? "rgba(3,7,18,0.72)" : "rgba(255,255,255,0.72)"
              : themeColors.cardBackgroundColor,
            backdropFilter: scrolled ? "blur(12px)" : "none",
            WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
            transition: "max-width 0.25s ease, border-radius 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease",
          }}
        >
          <strong style={{ fontSize: "18px", fontWeight: 600 }}>Pine Design System</strong>
          <nav style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <Link
              href="/introduction"
              style={{
                fontSize: "14px",
                fontWeight: 500,
                color: themeColors.mutedTextColor,
                textDecoration: "none",
              }}
            >
              Docs
            </Link>
            <Link
              href="/changelog"
              style={{
                fontSize: "14px",
                fontWeight: 500,
                color: themeColors.mutedTextColor,
                textDecoration: "none",
              }}
            >
              Changelog
            </Link>
            <a
              href="https://github.com/3o14/pine-design-system"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: "14px",
                fontWeight: 500,
                color: themeColors.mutedTextColor,
                textDecoration: "none",
              }}
            >
              GitHub
            </a>
          </nav>
        </header>
      </div>

      {/* Hero */}
      <main
        style={{
          flex: 1,
          minHeight: "88vh",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          padding: "120px 80px",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            top: "-10%",
            left: "50%",
            width: "60%",
            aspectRatio: "1",
            transform: "translateX(-50%)",
            pointerEvents: "none",
            zIndex: 0,
            background:
              themeMode === "dark"
                ? "radial-gradient(circle, rgba(168,85,247,0.16) 0%, rgba(168,85,247,0.05) 35%, transparent 70%)"
                : "radial-gradient(circle, rgba(168,85,247,0.08) 0%, rgba(168,85,247,0.02) 35%, transparent 70%)",
          }}
        />
        <div
          aria-hidden
          className="opacity-20 md:opacity-100"
          style={{
            position: "absolute",
            top: "50%",
            right: "-150px",
            height: "165vh",
            aspectRatio: "1",
            transform: "translateY(-50%)",
            pointerEvents: "none",
            zIndex: 0,
            maskImage: "radial-gradient(circle, black 45%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(circle, black 45%, transparent 75%)",
            opacity: 0.55,
          }}
        >
          <TokenCloud mode={themeMode} />
        </div>
        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            textAlign: "left",
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              color: themeColors.subtleTextColor,
              marginBottom: "20px",
            }}
          >
            <span style={{ width: "20px", height: "1px", backgroundColor: themeColors.subtleTextColor }} />
            Design tokens for React
          </span>
          <h1
            style={{
              fontSize: "clamp(48px, 9vw, 108px)",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              maxWidth: "820px",
              marginBottom: "16px",
              lineHeight: 1.04,
              color: themeColors.textColor,
            }}
          >
            Token-driven
            <br />
            <span style={{ position: "relative", display: "inline-block" }}>
              <CyclingWord words={HEADLINE_WORDS} />
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: "-0.08em",
                  height: "6px",
                  borderRadius: "999px",
                  backgroundColor: themeColors.borderColor,
                }}
              />
            </span>
          </h1>
          <p
            style={{
              fontSize: "clamp(15px, 1.4vw, 17px)",
              color: themeColors.mutedTextColor,
              maxWidth: "520px",
              marginBottom: "40px",
              lineHeight: 1.7,
            }}
          >
            Pine Design System is a React UI library that lets you switch between{" "}
            <strong>basic</strong>, <strong>game</strong>, and <strong>crayon</strong> looks in a
            single codebase. Built on Base UI for accessibility, with light and dark mode support.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: "16px",
            }}
          >
            <Button
              variant="solid"
              intent="primary"
              size="medium"
              onClick={() => router.push("/get-started")}
            >
              Get Started
            </Button>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                borderRadius: "8px",
                border: `1px solid ${themeColors.borderColor}`,
                backgroundColor: themeColors.codeBackgroundColor,
                padding: "10px 16px",
                fontFamily: "monospace",
                fontSize: "14px",
                gap: "8px",
              }}
            >
              <span style={{ color: themeColors.subtleTextColor, userSelect: "none" }}>$</span>
              <span style={{ color: themeColors.codeTextColor }}>{INSTALL_CMD}</span>
              <button
                type="button"
                onClick={handleCopy}
                style={{
                  marginLeft: "4px",
                  padding: "4px",
                  borderRadius: "4px",
                  border: "none",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                  color: themeColors.mutedTextColor,
                  display: "flex",
                  alignItems: "center",
                }}
                aria-label="Copy command"
              >
                {copied ? (
                  <span style={{ fontSize: "12px", fontWeight: 500 }}>Copied!</span>
                ) : (
                  <CopyIcon />
                )}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Components showcase */}
      <section style={{ padding: "64px 24px", borderTop: `1px solid ${themeColors.borderColor}` }}>
        <div style={{ maxWidth: "960px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px", color: themeColors.textColor }}>
            Components
          </h2>
          <p style={{ color: themeColors.mutedTextColor, marginBottom: "32px", maxWidth: "600px", lineHeight: 1.6 }}>
            Toggle the design to see every component update instantly — same code, different{" "}
            <code
              style={{
                borderRadius: "4px",
                backgroundColor: themeColors.codeBackgroundColor,
                padding: "2px 6px",
                fontSize: "14px",
              }}
            >
              design
            </code>{" "}
            prop.
          </p>

          {/* Design toggle */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "24px" }}>
          <div
            style={{
              display: "inline-flex",
              padding: "4px",
              borderRadius: "10px",
              backgroundColor: themeMode === "dark" ? "#1f2937" : "#f3f4f6",
              gap: "2px",
            }}
          >
            {DESIGNS.map((d) => {
              const isActive = showcaseDesign === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setShowcaseDesign(d)}
                  style={{
                    padding: "6px 20px",
                    borderRadius: "7px",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: 500,
                    transition: "all 0.15s",
                    backgroundColor: isActive
                      ? themeMode === "dark" ? "#374151" : "#ffffff"
                      : "transparent",
                    color: isActive
                      ? themeColors.textColor
                      : themeColors.mutedTextColor,
                    boxShadow: isActive
                      ? "0 1px 3px rgba(0,0,0,0.12)"
                      : "none",
                  }}
                >
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              );
            })}
          </div>
          </div>

          {/* Component grid */}
          <ThemeProvider
            design={showcaseDesign}
            theme={themeMode}
            syncWithSystem={false}
            style={{ background: "transparent" }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "16px",
              }}
            >
              <ShowcaseCard title="Button" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                  <Button variant="solid" intent="primary" size="small">Primary</Button>
                  <Button variant="outline" intent="secondary" size="small">Secondary</Button>
                  <Button variant="ghost" intent="neutral" size="small">Ghost</Button>
                </div>
              </ShowcaseCard>

              <ShowcaseCard title="Badge" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                  <Badge intent="primary">Primary</Badge>
                  <Badge intent="success" showDot>Active</Badge>
                  <Badge intent="warning" variant="subtle">Warning</Badge>
                  <Badge intent="danger" variant="outline">Danger</Badge>
                </div>
              </ShowcaseCard>

              <ShowcaseCard title="Checkbox" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
                  <Checkbox defaultChecked label="Checked" />
                  <Checkbox label="Unchecked" />
                  <Checkbox defaultChecked intent="success" label="Success" />
                </div>
              </ShowcaseCard>

              <ShowcaseCard title="Switch" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
                  <Switch defaultChecked label="Enabled" />
                  <Switch defaultChecked intent="success" label="Success" />
                  <Switch label="Disabled" disabled />
                </div>
              </ShowcaseCard>

              <ShowcaseCard title="TextField" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ width: "100%" }}>
                  <TextField label="Name" placeholder="Enter your name" />
                </div>
              </ShowcaseCard>

              <ShowcaseCard title="Tab" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ width: "100%" }}>
                  <Tab tabs={SHOWCASE_TAB_ITEMS} />
                </div>
              </ShowcaseCard>

              <ShowcaseCard title="Text" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <Text as="p" size="large" weight="bold">Large Bold</Text>
                  <Text as="p" size="medium">Medium Regular</Text>
                  <Text as="p" size="small" intent="neutral">Small Neutral</Text>
                </div>
              </ShowcaseCard>

              <ShowcaseCard title="ProgressBar" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%" }}>
                  <ProgressBar value={72} label="Uploading" showValue />
                  <ProgressBar value={null} label="Loading…" />
                </div>
              </ShowcaseCard>

              <ShowcaseCard title="Spinner" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                  <Spinner size="small" decorative />
                  <Spinner size="medium" intent="success" decorative />
                  <Spinner size="large" intent="danger" decorative />
                </div>
              </ShowcaseCard>

              <ShowcaseCard title="Tooltip" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                  <Tooltip content="Save the document" side="top">
                    <Button intent="neutral" size="small">Hover me</Button>
                  </Tooltip>
                </div>
              </ShowcaseCard>

              <ShowcaseCard title="Dialog" themeColors={themeColors} themeMode={themeMode}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                  <Button intent="primary" size="small" onClick={() => setShowcaseDialogOpen(true)}>
                    Open dialog
                  </Button>
                  <Dialog
                    open={showcaseDialogOpen}
                    onOpenChange={setShowcaseDialogOpen}
                    title="Dialog title"
                    description="A short description for the dialog."
                    size="small"
                    actions={[
                      { label: "Cancel", variant: "weak", intent: "neutral", onClick: () => setShowcaseDialogOpen(false) },
                      { label: "Confirm", variant: "solid", intent: "primary", onClick: () => setShowcaseDialogOpen(false) },
                    ]}
                  >
                    <p>Dialog body content.</p>
                  </Dialog>
                </div>
              </ShowcaseCard>
            </div>
          </ThemeProvider>
        </div>
      </section>

      {/* Feature cards */}
      <section
        style={{
          padding: "64px 24px",
          borderTop: `1px solid ${themeColors.borderColor}`,
          backgroundColor: themeColors.featureSectionBackgroundColor,
        }}
      >
        <div
          style={{
            maxWidth: "960px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "32px",
          }}
        >
          <div>
            <h3 style={{ fontWeight: 600, fontSize: "18px", marginBottom: "8px", color: themeColors.textColor }}>
              Token-based theming
            </h3>
            <p style={{ fontSize: "14px", color: themeColors.mutedTextColor, lineHeight: 1.6 }}>
              Vanilla Extract token contracts keep color, spacing, and typography in one place,
              resolved per theme.
            </p>
          </div>
          <div>
            <h3 style={{ fontWeight: 600, fontSize: "18px", marginBottom: "8px", color: themeColors.textColor }}>
              Built on Base UI
            </h3>
            <p style={{ fontSize: "14px", color: themeColors.mutedTextColor, lineHeight: 1.6 }}>
              Headless primitives for keyboard and screen reader accessibility with consistent
              behavior.
            </p>
          </div>
          <div>
            <h3 style={{ fontWeight: 600, fontSize: "18px", marginBottom: "8px", color: themeColors.textColor }}>
              Light and dark
            </h3>
            <p style={{ fontSize: "14px", color: themeColors.mutedTextColor, lineHeight: 1.6 }}>
              Sync the theme prop with system preferences so every design supports light and dark
              mode.
            </p>
          </div>
        </div>
      </section>

      <footer
        style={{
          borderTop: `1px solid ${themeColors.borderColor}`,
          padding: "24px",
          textAlign: "center",
          fontSize: "14px",
          color: themeColors.subtleTextColor,
        }}
      >
        <Link href="/get-started" style={{ color: "inherit" }}>
          Get Started
        </Link>
        {" · "}
        <a
          href="https://github.com/3o14/pine-design-system"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "inherit" }}
        >
          GitHub
        </a>
      </footer>
    </div>
    </ThemeProvider>
  );
}

function ShowcaseCard({
  title,
  themeColors,
  themeMode,
  children,
}: {
  title: string;
  themeColors: typeof palette.light;
  themeMode: ThemeMode;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        borderRadius: "10px",
        border: `1px solid ${themeColors.borderColor}`,
        backgroundColor: themeColors.cardBackgroundColor,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "8px 14px",
          borderBottom: `1px solid ${themeColors.borderColor}`,
          backgroundColor: themeMode === "dark" ? "#111827" : "#f9fafb",
        }}
      >
        <span
          style={{
            fontSize: "11px",
            fontWeight: 600,
            color: themeColors.subtleTextColor,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
          }}
        >
          {title}
        </span>
      </div>
      <div style={{ padding: "16px", minHeight: "72px", display: "flex", alignItems: "center" }}>
        {children}
      </div>
    </div>
  );
}

function CopyIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}
