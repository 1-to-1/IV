export function createCRIOState() {
  return {
    selected: "A",
    sequence: 0,
    disturbed: false,
    resolutionProposed: false,
    magnitude: 0
  };
}

export function qualifyNextSequence(state) {
  state.sequence += 1;
  state.disturbed = false;
  state.resolutionProposed = false;
  state.magnitude = 0;
  return state;
}

export function registerDisturbance(state, magnitude = 0.68) {
  state.sequence += 1;
  state.disturbed = true;
  state.resolutionProposed = false;
  state.magnitude = magnitude;
  return state;
}

export function proposeResolution(state, residualMagnitude = 0.12) {
  if (!state.disturbed) return state;
  state.resolutionProposed = true;
  state.magnitude = residualMagnitude;
  return state;
}

export function resetCRIOState(state) {
  Object.assign(state, {
    selected: "A",
    sequence: 0,
    disturbed: false,
    resolutionProposed: false,
    magnitude: 0
  });
  return state;
}
