import { determinantDefinitions } from "./determinants.js";

export function createCRIOView() {
  const nodes = [...document.querySelectorAll(".node")];
  const cells = [...document.querySelectorAll(".honey")];
  return {
    nodes,
    cells,
    fork: document.getElementById("redFork"),
    stageState: document.getElementById("stageState"),
    sequenceReadout: document.getElementById("sequenceReadout"),
    selectedName: document.getElementById("selectedName"),
    selectedDetail: document.getElementById("selectedDetail"),
    connectivityValue: document.getElementById("connectivityValue"),
    connectivityBar: document.getElementById("connectivityBar"),
    disturbanceValue: document.getElementById("disturbanceValue"),
    disturbanceDetail: document.getElementById("disturbanceDetail")
  };
}

export function renderSelectedTerminal(view, letter) {
  const definition = determinantDefinitions[letter];
  view.selectedName.textContent = `${letter} · ${definition.name}`;
  view.selectedDetail.textContent = definition.detail;
}

export function renderQualified(view) {
  view.stageState.textContent = "● Qualified correspondence";
  view.stageState.style.color = "var(--green)";
  view.connectivityValue.textContent = "Verified · 5/5";
  view.connectivityBar.style.width = "100%";
  view.disturbanceValue.textContent = "None recorded";
  view.disturbanceDetail.textContent = "No simulated discrepancy is active.";
}

export function renderDisturbance(view, state) {
  view.stageState.textContent = "● Disturbance retained";
  view.stageState.style.color = "var(--red-bright)";
  view.connectivityValue.textContent = "Partial · 3/5";
  view.connectivityBar.style.width = "60%";
  view.disturbanceValue.textContent = "D-001 · Attributed";
  view.disturbanceDetail.textContent =
    `Origin: ${state.selected} · simulated discrepancy magnitude ${state.magnitude.toFixed(2)} · affected Nexus relationships retained for review.`;
}

export function renderResolutionPending(view) {
  view.stageState.textContent = "● Requalification pending";
  view.stageState.style.color = "var(--gold-bright)";
  view.connectivityValue.textContent = "Pending · 3/5";
  view.connectivityBar.style.width = "60%";
  view.disturbanceValue.textContent = "D-001 · Requalification pending";
  view.disturbanceDetail.textContent =
    "A resolution proposal is recorded. The originating disturbance and Red Fork pathway remain visible until an independent verification step confirms closure.";
}

export function renderSequenceReadout(view, state) {
  const status = state.disturbed
    ? (state.resolutionProposed ? "REQUALIFICATION PENDING" : "DISCREPANCY RETAINED")
    : "CONNECTIVITY VERIFIED";
  view.sequenceReadout.textContent =
    `SEQUENCE ${String(state.sequence).padStart(3, "0")} · Δ ${state.magnitude.toFixed(2)} · ${status}`;
}
