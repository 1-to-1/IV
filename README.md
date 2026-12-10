# CMG / CRIO Modular Preview

A modular front-end implementation of the Community Modernization Grid (CMG) CRIO geometric preview.

## Run locally

Open `index.html` in a modern browser. Because the JavaScript uses ES modules, some browsers require a local static server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Structure

```text
cmg-modular/
├── index.html
└── assets/
    ├── css/
    │   └── cmg.css
    └── js/
        ├── determinants.js
        ├── geometry.js
        ├── main.js
        ├── state.js
        └── ui.js
```

## Module responsibilities

- `determinants.js` — AEIOU determinant labels and descriptions.
- `state.js` — CRIO sequence, disturbance, resolution-proposal, and reset state.
- `geometry.js` — honeycomb activation and Red Fork geometry state.
- `ui.js` — DOM references and status/readout rendering.
- `main.js` — event wiring and orchestration.
- `cmg.css` — visual system and responsive layout.

## Scope and limitations

This is a front-end interaction prototype. Connectivity, discrepancy magnitude, and resolution are simulated. It does not perform physical hardware diagnostics, persistent archival, or backend validation.
