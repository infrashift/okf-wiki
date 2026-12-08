// Wraps each ```mermaid fence for src/scripts/mermaid.ts, which draws the
// diagram in the browser. The fence itself stays, inside a <details>, so
// Expressive Code (a rehype plugin, so it runs after this one) still renders
// the source with its copy button:
//
//   <figure class="okfw-mermaid" data-source="…">
//     <div class="okfw-mermaid-diagram"></div>
//     <details class="okfw-mermaid-source" open>
//       <summary>Diagram source</summary>
//       …the fence…
//     </details>
//   </figure>
//
// The <details> starts open, so a page without JavaScript shows the source as
// it did before; the script closes it once the diagram is drawn. The source is
// also kept in data-source, which the script reads and Pagefind does not index.
// The nodes are built with data.hName rather than raw HTML, so hast escapes
// the attribute and no tag is split across markdown nodes.

function wrap(code) {
  return {
    type: 'okfwMermaid',
    data: {
      hName: 'figure',
      hProperties: { className: ['okfw-mermaid'], dataSource: code.value },
    },
    children: [
      {
        type: 'okfwMermaidDiagram',
        data: { hName: 'div', hProperties: { className: ['okfw-mermaid-diagram'] } },
        children: [],
      },
      {
        type: 'okfwMermaidSource',
        data: { hName: 'details', hProperties: { className: ['okfw-mermaid-source'], open: true } },
        children: [
          {
            type: 'okfwMermaidSummary',
            data: { hName: 'summary' },
            children: [{ type: 'text', value: 'Diagram source' }],
          },
          code,
        ],
      },
    ],
  };
}

function visit(node) {
  if (!Array.isArray(node.children)) return;
  node.children = node.children.map((child) => {
    if (child.type === 'code' && child.lang?.toLowerCase() === 'mermaid') {
      return wrap(child);
    }
    visit(child);
    return child;
  });
}

export default function remarkMermaid() {
  return (tree) => visit(tree);
}
