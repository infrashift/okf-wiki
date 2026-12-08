---
x-okfw-id: "01a256b7-2979-74e2-9cbb-cf2b63c6be83"
title: "ADR-0027: The okfw site draws Mermaid diagrams in the browser"
type: "ADR"
tags:
  - "adr"
  - "site"
x-okfw-created: "2026-12-08T11:32:54-06:00"
x-okfw-timestamp: "2026-12-08T11:32:54-06:00"
description: "okfw site draws Mermaid code blocks as diagrams in the browser, with the source one click away, because each build-time renderer needs a headless browser."
---

# ADR-0027: The okfw site draws Mermaid diagrams in the browser

**Status:** Accepted
**Date:** 2026-12-08

## Context
Concepts hold Mermaid diagrams in `mermaid` code blocks. `okfw site` showed each one as highlighted source, so a reader saw the definition and not the diagram. Readers want the diagram, with the source available when they ask for it.

The official `mermaid` package draws a diagram only in a browser, because it measures text to lay out the diagram. Each build-time renderer (`rehype-mermaid`, `@mermaid-js/mermaid-cli`, `mermaid-isomorphic`) drives a headless Chromium through Playwright or Puppeteer.

## Decision
- The browser draws the diagrams. The site bundles `mermaid` (pinned in the template's `bun.lock`), so the site works offline and loads nothing from a CDN.
- A remark plugin (`template/src/plugins/remark-mermaid.mjs`) wraps each `mermaid` block in a `figure`. The figure keeps the source in `data-source`, and keeps the code block in a `details` element, which Expressive Code renders with its copy button.
- The `details` element starts open. Without JavaScript, the page shows the source as before. The script closes it after it draws the diagram.
- `src/scripts/mermaid.ts` imports `mermaid` only on a page with a diagram. It uses `securityLevel: 'strict'`, because agents and other producers write concept bodies. It follows the light or dark theme of the site, and draws again when the theme changes.
- A diagram that does not parse shows the error from Mermaid and keeps its source open.
- Each drawn diagram has a **Zoom** button and a **Download SVG** button. Zoom opens a full-screen viewer that zooms (wheel, pinch, buttons, keys) and pans (drag) with `@panzoom/panzoom`, which loads only when the viewer opens. The page itself does not zoom, because there a wheel or a pinch must scroll the page.
- Download SVG saves the diagram in the light theme of Mermaid, because dark text on a transparent background is clear in each image viewer. The script serializes it with `XMLSerializer`, so the file is well-formed XML.
- The Go generator does not change. It changes only link destinations in a body.

## Consequences
- A diagram in a concept or in an `index.md` listing shows as a diagram.
- The Mermaid chunks add about 5 MB to `_astro/` in the built site. A page without a diagram loads only a loader of about 4 KB.
- The first build after this change downloads `mermaid` and its dependencies.
- `TestBuildWithRealBun` checks the wrapper in the built HTML. No test runs the browser part.
- A graph view ([ISSUE-004](/issues/issue-004-okfw-site-has-no-graph-view--01a208a24184.md)) can use the same script.

## Alternatives considered
- **Draw at build time with a headless Chromium.** Rejected: it adds a browser download of about 150 MB and a second runtime. [ADR-0017](/decisions/adr-0017-okfw-site-needs-bun-and-only-okfw-site-runs-it--01a208a24130.md) makes bun the only dependency of `okfw site`, with a preflight check.
- **Load Mermaid from a CDN.** Rejected: the site must work offline, and a CDN script is code that the `bun.lock` does not pin.
- **Rewrite the blocks in the Go generator.** Rejected: the generator promises to change only link destinations, and the template owns how a page looks.
