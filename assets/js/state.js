const TERMINALS = new Set(["A", "E", "I", "O", "U"]);

export function createCRIOState() {
  return {
    selected: "A",
    sequence: 0,
    disturbances: [],
    events: [],
    geometryHistory: [],
    nextDisturbance: 1
  };
}

export function selectTerminal(state, letter) {
  if (!TERMINALS.has(letter)) throw new Error(`Unknown CRIO terminal: ${letter}`);
  state.selected = letter;
  state.events.push({ type: "terminal-selected", terminal: letter, sequence: state.sequence });
  return state;
}

export function qualifyNextSequence(state) {
  state.sequence += 1;
  state.events.push({
    type: "sequence-qualified",
    sequence: state.sequence,
    terminal: state.selected,
    unresolvedDisturbanceCount: getOpenDisturbances(state).length
  });
  // Qualification never closes, overwrites, or hides an unresolved disturbance.
  return state;
}


export function registerDisturbance(
  state,
  magnitude = 0.68
) {
  const safeMagnitude = Math.max(
    0,
    Math.min(1, Number(magnitude) || 0)
  );

  const record = {
    id: `D-${String(state.nextDisturbance++).padStart(3, "0")}`,
    origin: state.selected,
    sequence: state.sequence,
    magnitude: safeMagnitude,
    status: "open",
    proposal: null,
    verification: null
  };

  state.disturbances.push(record);

  appendEvent(state, "disturbance-registered", {
    disturbanceId: record.id,
    origin: record.origin,
    magnitude: record.magnitude
  });

  return record;

}

export function proposeResolution(state, disturbanceId = getOpenDisturbances(state)[0]?.id) {
  const record = state.disturbances.find(item => item.id === disturbanceId);
  if (!record || record.status !== "open") return null;
  record.status = "proposed";
  record.proposal = {
    sequence: state.sequence,
    note: "Simulated corrective action proposed; closure not established."
  };
  state.events.push({ type: "resolution-proposed", disturbanceId: record.id, sequence: state.sequence });
  return record;
}

export function verifyResolution(state, disturbanceId = state.disturbances.find(item => item.status === "proposed")?.id) {
  const record = state.disturbances.find(item => item.id === disturbanceId);
  if (!record || record.status !== "proposed") return null;
  record.verification = {
    sequence: state.sequence,
    verifier: "independent-review-simulation",
    result: "passed"
  };
  record.status = "closed";
  state.events.push({ type: "resolution-verified", disturbanceId: record.id, sequence: state.sequence });
  return record;
}

export function getOpenDisturbances(state) {
  return state.disturbances.filter(record => record.status !== "closed");
}

export function recordGeometry(state, cells, terminal) {
  const snapshot = {
    sequence: state.sequence,
    terminal,
    cells: [...cells],
    unresolvedDisturbances: getOpenDisturbances(state).map(record => record.id)
  };
  state.geometryHistory.push(snapshot);
  state.events.push({ type: "geometry-reconstituted", sequence: state.sequence, terminal, cells: [...cells] });
  return snapshot;
}

export function resetCRIOState(state) {
  Object.assign(state, createCRIOState());
  return state;
}
