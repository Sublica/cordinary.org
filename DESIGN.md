---
name: Cordinary
description: A message, an untrusted relay and two endpoints on warm paper and indigo.
colors:
  canvas: "#0f1036"
  surface: "#181a4e"
  surface-strong: "#24266b"
  text: "#fff8ea"
  muted: "#c2bdd3"
  faint: "#a39fbd"
  line: "#2f3172"
  accent: "#9fc0ff"
  accent-strong: "#c7dbff"
  accent-soft: "#1b2866"
  action: "#c5bdff"
  action-ink: "#10142b"
  caution: "#f2d38b"
  light-canvas: "#f8f5eb"
  light-surface: "#f1ede2"
  light-text: "#10181f"
  light-muted: "#444b51"
  light-accent: "#343a90"
typography:
  display:
    fontFamily: "Times New Roman, Times, serif"
    fontSize: "min(19.8cqi, 9rem)"
    fontWeight: 400
    lineHeight: 0.96
    letterSpacing: "-0.06em"
  body:
    fontFamily: "Helvetica Neue, Arial, PingFang SC, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
  data:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  control: "999px"
  panel: "1.25rem"
  inner: "1rem"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-ink}"
    rounded: "{rounded.control}"
    minHeight: "3rem"
---

# Cordinary design system

## Identity

The tab, navigation and agent illustration use the same 40-unit Cordinary
mark as the Valorius AI product page. Its indigo tile has a four-unit inset.
The header uses Bricolage Grotesque for the wordmark. Times sets the main
headings. Body text uses the system sans serif stack.

## Cover

A gold dot crosses the ink panel between two endpoints. The lavender
tower marks the Station. Colored geometric glyphs replace the example
text in transit. These are local illustrations with sample record sizes.
The panel sends no data and performs no protocol operations. The route,
labels and controls resize independently of the drawing. At 740px and
below the panel follows the title, description and links in one column.

## Message journey

One lock travels from the sender to the relay and on to the recipient. A
check returns in the other direction. Each leg highlights its explanation.
The buttons and arrow keys select a stage. The motion controls share one
preference. The sequence stops when hidden, offscreen or paused. Reduced
motion shows a still diagram with selectable stages. Without JavaScript
the three explanations and the link to the concepts guide remain available.

## Navigation and reading

A native menu replaces the wide navigation at 900px. At 600px and below,
the search button opens a full-width search field. The slash shortcut,
keyboard result navigation, live search status and Escape dismissal use
the local search index. Documentation keeps a chapter rail on desktop,
a disclosure on phones and a bounded reading column. Tables scroll within
their own bounds.

## Content

Keep the eight mandatory capabilities, lifecycle and publication states
separate. Link technical claims to the canonical release branch. Use local
assets and keep the light and dark themes, focus states and keyboard
navigation available across all routes.
