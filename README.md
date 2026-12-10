
# CRIO code correction bundle

Replace these files in `1-to-1/IV`:

- `assets/js/state.js`
- `assets/js/geometry.js`
- `assets/js/ui.js`
- `assets/js/main.js`

## Corrections

1. Defines the missing `appendEvent` helper. The original disturbance action called this undefined function and failed at runtime.
2. Replaces proximity-derived adjacency with an explicit eight-cell graph. Propagation follows declared connections only.
3. Maps each circumferential AEIOU terminal to its corresponding honeycomb seed cell.
4. Makes sequence number affect traversal order without suppressing valid connections.
5. Preserves multiple unresolved disturbances and overlays the strongest affected-cell magnitude.
6. Makes disturbance status independent of configured connectivity status.
7. Enables verification whenever any proposed record is awaiting verification, not only when the newest open record is proposed.
8. Adds timestamps and unresolved-record references to geometry snapshots.

## Validation boundary

This remains a front-end simulation. The explicit graph is configured topology, not a live connectivity test. Resolution verification remains a simulation and must not be treated as production diagnostic evidence.
