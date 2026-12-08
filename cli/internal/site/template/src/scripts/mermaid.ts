// Draws the Mermaid diagrams that src/plugins/remark-mermaid.mjs wrapped.
// Mermaid lays out text by measuring it in a browser, so it cannot run at
// build time without a headless browser; it runs here instead. It is bundled
// with the site (no CDN, so the site works offline) and imported only on a
// page that holds a diagram, so other pages load none of it.
//
// Each drawn diagram gets two buttons: Zoom opens it in a full-screen viewer
// that zooms (wheel, pinch, buttons, + - 0 keys) and pans (drag), and Download
// SVG saves it as a standalone file. Zoom stays out of the page itself, where
// a wheel or a pinch must scroll the page. The viewer's pan/zoom library is
// imported only when a viewer opens.

type Mermaid = (typeof import('mermaid'))['default'];
type Look = 'dark' | 'default';

const figures = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('figure.okfw-mermaid')];

const theme = (): Look => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'default');

let mermaidModule: Promise<Mermaid> | undefined;
const loadMermaid = () => (mermaidModule ??= import('mermaid').then((m) => m.default));

// Mermaid renders through shared state and one global configuration, so every
// render, from the page, the viewer or a download, waits for the one before.
let queue: Promise<unknown> = Promise.resolve();
let next = 0;

function render(text: string, look: Look): Promise<string> {
  const job = queue.then(async () => {
    const mermaid = await loadMermaid();
    // strict (Mermaid's default) escapes HTML in labels and turns off click
    // callbacks: concept bodies can come from agents and other producers.
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: look });
    const id = `okfw-mermaid-${next++}`;
    try {
      await mermaid.parse(text);
      return (await mermaid.render(id, text)).svg;
    } catch (err) {
      document.getElementById(`d${id}`)?.remove();
      throw err;
    }
  });
  queue = job.catch(() => undefined);
  return job;
}

function button(label: string, title: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.title = title;
  b.setAttribute('aria-label', title);
  b.addEventListener('click', onClick);
  return b;
}

function div(className: string): HTMLDivElement {
  const d = document.createElement('div');
  d.className = className;
  return d;
}

async function drawAll() {
  for (const fig of figures()) {
    const out = fig.querySelector<HTMLElement>('.okfw-mermaid-diagram');
    const source = fig.querySelector<HTMLDetailsElement>('details.okfw-mermaid-source');
    if (!out) continue;
    try {
      out.innerHTML = await render(fig.dataset.source ?? '', theme());
      out.classList.remove('okfw-mermaid-error');
      fig.classList.add('okfw-mermaid-drawn');
      source?.removeAttribute('open');
      addTools(fig, out);
    } catch (err) {
      // A broken diagram shows why, with its source open: never a blank box.
      out.classList.add('okfw-mermaid-error');
      out.textContent = `This diagram could not be drawn: ${err instanceof Error ? err.message : String(err)}`;
      fig.classList.remove('okfw-mermaid-drawn');
      fig.querySelector('.okfw-mermaid-tools')?.remove();
      source?.setAttribute('open', '');
    }
  }
}

function addTools(fig: HTMLElement, out: HTMLElement) {
  if (fig.querySelector('.okfw-mermaid-tools')) return;
  const tools = div('okfw-mermaid-tools');
  tools.append(
    button('Zoom', 'Open the diagram in a viewer that zooms and pans', () => openViewer(fig)),
    button('Download SVG', 'Download the diagram as an SVG file', () => download(fig)),
  );
  out.after(tools);
  out.addEventListener('click', () => openViewer(fig));
}

// download saves the diagram in Mermaid's light theme, whatever the page
// shows: its text is dark on a transparent background, which reads in any
// image viewer. The SVG goes through the HTML parser and XMLSerializer, so the
// file is well-formed XML even where a label holds HTML such as <br>.
async function download(fig: HTMLElement) {
  try {
    const holder = document.createElement('div');
    holder.innerHTML = await render(fig.dataset.source ?? '', 'default');
    const svg = holder.querySelector('svg');
    if (!svg) return;
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(svg);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
    const page = location.pathname.split('/').filter(Boolean).pop() ?? 'index';
    a.download = `${page}-diagram-${figures().indexOf(fig) + 1}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  } catch {
    // The diagram drew on the page, so it parses; nothing useful to add here.
  }
}

async function openViewer(fig: HTMLElement) {
  const [svg, { default: Panzoom }] = await Promise.all([
    render(fig.dataset.source ?? '', theme()),
    import('@panzoom/panzoom'),
  ]);

  const dialog = document.createElement('dialog');
  dialog.className = 'okfw-mermaid-viewer';
  dialog.setAttribute('aria-label', 'Diagram viewer');
  const bar = div('okfw-mermaid-viewer-bar');
  const stage = div('okfw-mermaid-viewer-stage');
  const canvas = div('okfw-mermaid-viewer-canvas');
  canvas.innerHTML = svg;
  // Fill the stage: the viewBox scales the drawing to fit, sharp at any zoom.
  const el = canvas.querySelector('svg');
  if (el) {
    el.style.maxWidth = 'none';
    el.setAttribute('width', '100%');
    el.setAttribute('height', '100%');
  }
  stage.append(canvas);
  dialog.append(bar, stage);
  document.body.append(dialog);
  dialog.showModal();

  // canvas: true binds the pointer events to the stage, so a drag anywhere
  // in it pans, not only a drag on the drawing.
  const pz = Panzoom(canvas, { canvas: true, minScale: 0.25, maxScale: 12, step: 0.3 });
  const hint = document.createElement('span');
  hint.className = 'okfw-mermaid-viewer-hint';
  hint.textContent = 'Scroll or pinch to zoom, drag to pan';
  bar.append(
    button('+', 'Zoom in', () => pz.zoomIn()),
    button('−', 'Zoom out', () => pz.zoomOut()),
    button('Reset', 'Reset the zoom', () => pz.reset()),
    button('Download SVG', 'Download the diagram as an SVG file', () => download(fig)),
    hint,
    button('Close', 'Close the viewer', () => dialog.close()),
  );
  stage.addEventListener('wheel', pz.zoomWithWheel);
  dialog.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=') pz.zoomIn();
    else if (e.key === '-') pz.zoomOut();
    else if (e.key === '0') pz.reset();
  });
  // A click on the backdrop (outside the dialog box) closes it.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    pz.destroy();
    dialog.remove();
  });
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
