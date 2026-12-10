# Community Modernization Grid (CMG) — Implementation v1

Humanitarian Project (+1HP)  
Architectural Substrate · Information Integrity · Connectional System

## Structure

- `index.html` — lightweight semantic page shell and content hierarchy.
- `assets/css/cmg.css` — design tokens, layout, components, and base styles.
- `assets/css/components.css` — architecture cards and the local CRIO visual sequence.
- `assets/css/substrate.css` — Obsidian Shield / substrate presentation.
- `assets/css/responsive.css` — responsive and reduced-motion rules.
- `assets/js/cmg.js` — directory, profile, accordion, character-counter, and CRIO demo behavior.
- `assets/svg/obsidian-shield-construct.svg` — localized Honeycomb Nexus and four-layer substrate illustration.
- `assets/svg/` — shield, substrate, Honeycomb Nexus, Red Fork, Golden Sight, oversight, and AEIOU diagrams.
- `docs/IMPLEMENTATION-STATUS.md` — deployed versus proposed capability register.

## Deploy

Keep the repository paths intact. GitHub Pages can serve the root `index.html` when Pages is configured for the selected branch and root directory.

## Important implementation boundary

This release is a static front-end implementation. Public messaging, private correspondence, email delivery, administrator authentication, Voice Overhead broadcasting, moderation, dashboard synchronization, Discord/Telegram relay, and persistent feed storage are **not connected**. The associated controls are intentionally disabled so the interface does not imply that messages are being delivered or stored.

No raw IP address, inferred identity, or geolocation is collected by this static page.

The Architecture section includes a bounded, local-only CRIO animation. It illustrates six presentation phases, including a recurring honeycomb pulse, and does not check connectivity, measure discrepancies, or perform integrity monitoring. The AEIOU diagram is a proposed geometric representation; alphanumeric mass and its dimensional rules are not implemented as calculations.

The documentation index uses repository-relative paths as document identifiers. The profile identifier remains pending registry assignment, and no biography is published without an approved source.

The public correspondence modules use `1hp.xenograph@proton.me` for composition and `Xenograph.1hp@proton.me` as the destination. The composer uses the visitor's email application and does not send or publish through GitHub Pages. The public feed policy allows message bodies after successful destination receipt. Temporary hot-seat handles and subjects are displayed with each public entry; email addresses and sensitive personal fields must be redacted. Telegram relay, live feed storage, moderation, spam controls, and delivery confirmation require a separately configured backend; no credentials belong in this static site.

## Design notes

- Obsidian foundation: `#090b0d`
- Panel: `#101417`
- Ivory: `#e7e3d8`
- Gold: `#a88a4c`
- Red: `#b94a43`
- Green: `#7fa58a`

The Honeycomb Nexus is localized within the shield rather than repeated as a full-page background.
