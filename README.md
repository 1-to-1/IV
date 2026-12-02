# CMG Assets — IV Substrate Starter Pack

This package is the initial `assets/` layer for the Community Modernization Grid website.

## Directory

- `assets/svg/cmg-substrate.svg` — combined master composition.
- `assets/svg/cmg-shield.svg` — shield and contained Nexus.
- `assets/svg/honeycomb-nexus.svg` — modular honeycomb field.
- `assets/svg/red-fork-sequence.svg` — red fork paths.
- `assets/svg/gold-sight-circuitry.svg` — gold pathways and terminals.
- `assets/svg/oversight-surface.svg` — perimeter reference geometry.
- `assets/css/cmg.css` — base tokens and site styles.
- `assets/css/responsive.css` — responsive adjustments.
- `assets/css/substrate.css` — substrate presentation.
- `assets/css/components.css` — reusable UI components.

## Add to GitHub

Upload or create each file using its full path in the repository. GitHub creates directories when a file is committed. Keep the SVG source files as text; they remain scalable and editable.

## Connect CSS in `index.html`

Place these links in the document `<head>` in this order:

```html
<link rel="stylesheet" href="assets/css/cmg.css">
<link rel="stylesheet" href="assets/css/responsive.css">
<link rel="stylesheet" href="assets/css/substrate.css">
<link rel="stylesheet" href="assets/css/components.css">
```

Display the master SVG once. Do not stack the master with all component SVGs unless you intentionally build a layered composition; that would duplicate geometry.

This is a starter asset implementation, not a live GitHub deployment. Geometry can be refined against the original reference artwork.
