// Draws the Mermaid diagrams that src/plugins/remark-mermaid.mjs wrapped.
// Mermaid lays out text by measuring it in a browser, so it cannot run at
// build time without a headless browser; it runs here instead. It is bundled
// with the site (no CDN, so the site works offline) and imported only on a
// page that holds a diagram, so other pages load none of it.

const figures = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('figure.okfw-mermaid')];

const theme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'default');

let next = 0;

async function drawAll() {
  const all = figures();
  if (all.length === 0) return;
  const { default: mermaid } = await import('mermaid');
  // strict (Mermaid's default) escapes HTML in labels and turns off click
  // callbacks: concept bodies can come from agents and other producers.
  mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: theme() });
  // One at a time: Mermaid renders through shared state.
  for (const fig of all) {
    const out = fig.querySelector<HTMLElement>('.okfw-mermaid-diagram');
    const source = fig.querySelector<HTMLDetailsElement>('details.okfw-mermaid-source');
    const text = fig.dataset.source ?? '';
    if (!out) continue;
    const id = `okfw-mermaid-${next++}`;
    try {
      await mermaid.parse(text);
      const { svg, bindFunctions } = await mermaid.render(id, text);
      out.innerHTML = svg;
      bindFunctions?.(out);
      out.classList.remove('okfw-mermaid-error');
      source?.removeAttribute('open');
    } catch (err) {
      // A broken diagram shows why, with its source open: never a blank box.
      document.getElementById(`d${id}`)?.remove();
      out.classList.add('okfw-mermaid-error');
      out.textContent = `This diagram could not be drawn: ${err instanceof Error ? err.message : String(err)}`;
      source?.setAttribute('open', '');
    }
  }
}

drawAll();

// Starlight's theme switch sets data-theme on <html>; draw again to match.
let drawn = theme();
new MutationObserver(() => {
  if (theme() !== drawn) {
    drawn = theme();
    drawAll();
  }
}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
