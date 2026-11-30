// Thelema, decoded. https://github.com/bboxy450/bboxs
// CC0. If you reuse this, a credit and a link back are asked for:
// https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md
//
// Draws every <pre class="mermaid"> on the page as an SVG flowchart.
// The renderer is Pele 1.13.0 (https://pele.run, MIT, by kepano for Obsidian),
// vendored in docs/vendor/pele with only its flowchart module. Colours come
// from the .pele rules in style.css, so the charts follow the device theme.
// If a chart fails to draw, its Mermaid source stays on the page as text.

import { register, mount } from './vendor/pele/core.js';
import flowchart from './vendor/pele/diagrams/flowchart.js';

register(flowchart);

for (const pre of document.querySelectorAll('pre.mermaid')) {
  const figure = document.createElement('figure');
  figure.className = 'chart';
  let failed = false;
  try {
    mount(figure, pre.textContent, { zoom: false, onError: () => { failed = true; } });
  } catch {
    failed = true;
  }
  if (!failed) pre.replaceWith(figure);
}
