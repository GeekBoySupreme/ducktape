# Ducktape · Local Edition

A local-first worldbuilding notebook: write prose in a block editor, **Munch** it into a spatial graph of characters, places, factions, events and props, then expand or illustrate any node with AI. Everything is stored in the browser (IndexedDB + localStorage); AI calls go to OpenRouter with your own key.

Open `index.html` directly in a browser — no build step, no server.

## Layout

```
index.html            markup + ordered <link>/<script> tags
assets/               logo.svg (duck on washi tape), welcome-art.svg
css/
  tokens.css          design tokens (base set + material overrides)
  base.css            reset and shared primitives
  topbar.css          top bar, logo, segmented control
  editor.css          block editor, AI blocks, world index, slash menu, format bar
  canvas.css          canvas, scraps, sprites, edges, minimap, zoom
  panels.css          toolbox, action bar, inventory, reference images
  modals.css          modal shell, fields, toasts, hold-to-confirm dialog
  welcome.css         welcome tour modal
  material.css        tactile material layer — loaded last so it wins
js/
  core/               constants, icons, utils, markdown, storage (LS/DB), state (App, undo, save), ai (OpenRouter)
  ui/                 feedback (toast, pending, holdToConfirm), modal (openModal/closeModal), views, settings, welcome
  canvas/             viewport, render, selection, sprite, interaction, actions
  features/           portals, ai-actions (Tell Me More), paint, inventory, refs, munch
  editor/             blocks, ai-blocks, world-index, slash, format-bar, keys
  app.js              global shortcuts, boot, loadWorld
ducktape-migrate.js   optional drop-in widget for moving data between storage backends
```

Scripts are classic (non-module) scripts sharing one global scope, so the app keeps working over `file://`. Load order in `index.html` matters: each file may call functions from any file at runtime, but top-level `const`s are only referenced by files loaded after them.

## Conventions

- Destructive actions go through `holdToConfirm({icon,title,sub,label,onConfirm})` in `js/ui/feedback.js`.
- Dialogs go through `openModal(html, wire)` in `js/ui/modal.js`; Escape and scrim clicks close them.
- The welcome tour shows once per `WELCOME_VERSION` (`js/ui/welcome.js`). Bump it to re-show after a release; clicking the duck logo reopens it any time.
