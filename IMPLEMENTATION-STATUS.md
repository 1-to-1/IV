# CMG Implementation Status — v1

## Implemented in this static release

- Institutional identity and page hierarchy.
- Responsive directory with Mission, Initiatives, Efforts, and Operational navigation.
- Profile expansion with repository documentation link and source-verification notice.
- Four-layer substrate presentation.
- Localized Honeycomb Nexus SVG contained by the Obsidian Shield.
- Mission, initiative, effort, and four operational branch content.
- Project-supplied symbolic notation register.
- Epistemic category definitions.
- Public/private communication interface previews and Voice Overhead status.
- Accessibility basics: skip link, semantic landmarks, focus visibility, reduced-motion handling, and responsive navigation.

## Not yet operational

- Public message submission and approved-response feed.
- Administrator moderation and authentication.
- Pseudonymous message identifiers.
- Discord or Telegram relay.
- Voice Overhead broadcast service.
- Private message delivery and receiving.
- Email replies.
- Dashboard / World Chat synchronization.
- Document database, biography, and identification source retrieval.
- Server-side privacy, retention, correction, and deletion controls.

## Verification requirements before enabling services

1. Select and configure a backend and database.
2. Define administrator authentication and authorization.
3. Establish abuse prevention, rate limits, and moderation workflow.
4. Define message retention and deletion policy.
5. Implement server-side email delivery with validated sender handling.
6. Implement rotating keyed pseudonymous identifiers if needed; do not expose raw IP addresses.
7. Add service health checks and clear operational status.
8. Test accessibility, mobile layout, and cross-browser behavior.
9. Verify all repository document and SVG source links before presenting them as authoritative.
