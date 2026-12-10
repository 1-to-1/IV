# CMG / CRIO v0.2 implementation

## Apply

Replace these files in the repository:

- `assets/js/state.js`
- `assets/js/geometry.js`
- `assets/js/ui.js`
- `assets/js/main.js`

Then apply the two HTML substitutions and CSS append described in `integration-patch.txt`.

Run locally with:

```bash
python -m http.server 8000
```

## State integrity changes

- Terminal selection does not qualify a sequence.
- Sequence qualification does not clear unresolved disturbances.
- Every disturbance gets a distinct in-session identifier and retains its origin and magnitude.
- Resolution proposal is separate from verification.
- A disturbance closes only after the separate verification action.
- Disturbance geometry remains visible during subsequent terminal activations.
- Control-dock units are generated from the current propagation path.

## Important scope boundary

This remains a browser-only simulation. Event history and geometry history are in memory and are lost on reload. The independent-review action is a simulated role, not authenticated identity separation. No backend, durable audit ledger, physical diagnostic input, or server-side validation is included.
