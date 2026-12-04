// Chaos, modernized. https://github.com/bboxy450/bboxs
// CC0. If you reuse this, a credit and a link back are asked for:
// https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md
//
// Draws every <pre class="mermaid"> on the page as an SVG chart.
// The renderer is Pele 1.13.0 (https://pele.run, MIT, by kepano for Obsidian),
// vendored in docs/vendor/pele with five of its diagram types: flowchart,
// mindmap, timeline, quadrant chart and pie. Colours come
// from the .pele rules in style.css, so the charts follow the device theme.
// If a chart fails to draw, its Mermaid source stays on the page as text.

import { register, mount } from './vendor/pele/core.js';
import flowchart from './vendor/pele/diagrams/flowchart.js';
import mindmap from './vendor/pele/diagrams/mindmap.js';
import timeline from './vendor/pele/diagrams/timeline.js';
import quadrant from './vendor/pele/diagrams/quadrantChart.js';
import pie from './vendor/pele/diagrams/pie.js';

// Smooth jumps pass lazy images that resize the page before the jump finishes.
document.documentElement.style.scrollBehavior = 'auto';

register(flowchart, mindmap, timeline, quadrant, pie);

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

// The initial fragment can scroll before the charts take their final height.
const fragmentTarget = document.getElementById(location.hash.slice(1));
if (fragmentTarget) {
  document.fonts.ready.then(() => {
    if (location.hash.slice(1) === fragmentTarget.id) {
      fragmentTarget.scrollIntoView({ behavior: 'instant' });
    }
  });
}
