"use strict";
/* Self-contained Lucide path set. Not wired in by default (Font Awesome is loaded from CDN); call renderLucideIcons() to swap icons offline. */
/* Self-contained Lucide path set. Legacy class names are treated as semantic icon keys. */
const LUCIDE_SYMBOLS={
  "shapes":'<rect x="3" y="3" width="7" height="7" rx="1.5"/><circle cx="16.5" cy="6.5" r="3.5"/><path d="m6.5 14 4 7h-8zM14 14h7v7h-7z"/>',
  "hard-drive":'<path d="M4 5.5h16v13H4zM4 14h16"/><circle cx="17" cy="16.3" r=".7"/>',
  "earth-americas":'<circle cx="12" cy="12" r="9"/><path d="M3.5 9h5l2-3 4 1 1 3 4 1M7 15l3-1 3 2v5M15 12l3 3-1 3"/>',
  "pen-nib":'<path d="m4 20 3.2-8.8L16 2.5l5.5 5.5-8.7 8.8zM7.2 11.2l5.6 5.6M4 20l5-2"/><circle cx="13" cy="11" r="1.4"/>',
  "diagram-project":'<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="15" y="15" width="6" height="5" rx="1"/><path d="M9 6.5h5a3 3 0 0 1 3 3V15M7 9v6a3 3 0 0 0 3 3h5"/>',
  "rotate-left":'<path d="M4 8V3m0 5h5M4.5 8A8 8 0 1 1 5 17"/>',"rotate-right":'<path d="M20 8V3m0 5h-5M19.5 8A8 8 0 1 0 19 17"/>',
  "box-archive":'<path d="M3 5h18v4H3zM5 9h14v11H5zM9 13h6"/>',"gear":'<circle cx="12" cy="12" r="3"/><path d="M19 13.5v-3l-2-.7-.8-1.8.9-2-2.2-2.1-1.9.9-1.9-.8-.7-2H8l-.7 2-1.9.8-1.9-.9L1.4 6l.9 2-.8 1.8-2 .7v3l2 .7.8 1.8-.9 2 2.1 2.1 1.9-.9 1.9.8.7 2h3l.7-2 1.9-.8 1.9.9 2.1-2.1-.9-2 .8-1.8z" transform="scale(.8) translate(3 3)"/>',
  "trash-can":'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  "utensils":'<path d="M7 3v7M4 3v5a3 3 0 0 0 6 0V3M7 10v11M15 3v18M15 3c4 2 5 6 5 9h-5"/>',
  "network-wired":'<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/>',
  "arrow-pointer":'<path d="m5 3 13 10-7 1-3 6z"/>',"user":'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  "flag":'<path d="M5 21V4m0 1h12l-2 4 2 4H5"/>',"shield-halved":'<path d="M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6zM12 3v18"/>',
  "location-dot":'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  "cube":'<path d="m12 2 9 5-9 5-9-5zM3 7v10l9 5 9-5V7M12 12v10"/>',"note-sticky":'<path d="M5 3h14v13l-5 5H5zM14 21v-5h5M8 8h8M8 12h6"/>',
  "circle-nodes":'<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="m6.5 6.5 3.3 3.3m4.4 0 3.3-3.3m-3.3 7.7 3.3 3.3"/>',
  "lightbulb":'<path d="M9 18h6M10 22h4M8 15a7 7 0 1 1 8 0c-1 1-1 2-1 3H9c0-1 0-2-1-3z"/>',"palette":'<path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 0-4h-1a2 2 0 0 1-2-2c0-1.1.9-2 2-2h4a4 4 0 0 0 4-4c0-3.5-4-6-9-6z"/><circle cx="7" cy="10" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
  "link":'<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',"link-slash":'<path d="m3 3 18 18M10 13a5 5 0 0 0 5 1M14 11a5 5 0 0 0-5-1M16 5a5 5 0 0 1 3 8M8 19a5 5 0 0 1-3-8"/>',
  "copy":'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  "xmark":'<path d="m6 6 12 12M18 6 6 18"/>',"minus":'<path d="M5 12h14"/>',"plus":'<path d="M12 5v14M5 12h14"/>',
  "expand":'<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',"check":'<path d="m5 12 4 4L19 6"/>',
  "play":'<path d="m7 4 13 8-13 8z"/>',"pause":'<path d="M8 5v14M16 5v14"/>',"arrows-left-right":'<path d="M4 8h16m0 0-3-3m3 3-3 3M20 16H4m0 0 3-3m-3 3 3 3"/>',
  "camera":'<path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/>',"crosshairs":'<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  "sliders":'<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',
  "object-group":'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M2 8V2h6M16 2h6v6M22 16v6h-6M8 22H2v-6"/>',
  "hand-pointer":'<path d="M9 11V5a2 2 0 0 1 4 0v5-2a2 2 0 0 1 4 0v3-1a2 2 0 0 1 4 0v5c0 4-3 7-7 7h-1c-3 0-5-2-7-5l-2-3a2 2 0 0 1 3-2z"/>',
  "circle-info":'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  "circle-check":'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  "circle-exclamation":'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 17h.01"/>',
  "skull":'<path d="M5 18v-2a8 8 0 1 1 14 0v2l-2 1v2H7v-2z"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M12 15v2M9 21v-2M15 21v-2"/>',
  "table-cells":'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  "wand-magic-sparkles":'<path d="m4 20 11-11 3 3L7 23zM14 3l1-2 1 2 2 1-2 1-1 2-1-2-2-1zM19 14l.8-1.5.8 1.5 1.4.8-1.4.7-.8 1.5-.8-1.5-1.5-.7z"/>',
  "compress-alt":'<path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"/>',
  "arrow-up-right-from-square":'<path d="M13 5h6v6M19 5l-9 9M11 7H5v12h12v-6"/>',
  "image":'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.5-4.5L9 18"/>'
};
function renderLucideIcon(i){if(!i||i.tagName!=="I")return;const cls=[...i.classList].find(x=>x.startsWith("fa-")&&x!=="fa-solid"&&x!=="fa-spinner");const name=(cls||"fa-circle-nodes").slice(3);if(i.dataset.lucide===name)return;i.dataset.lucide=name;i.innerHTML=`<svg class="lucide-icon lucide-${name}" viewBox="0 0 24 24" aria-hidden="true">${LUCIDE_SYMBOLS[name]||LUCIDE_SYMBOLS["circle-nodes"]}</svg>`;}
function renderLucideIcons(root=document){root.querySelectorAll?.("i[class*='fa-']").forEach(renderLucideIcon);}
