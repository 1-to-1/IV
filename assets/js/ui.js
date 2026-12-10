import { determinantDefinitions } from "./determinants.js";
import { getOpenDisturbances } from "./state.js";

export function createCRIOView() {
  return {
    nodes: [...document.querySelectorAll(".node")],
    cells: [...document.querySelectorAll(".honey")],
    fork: document.getElementById("redFork"),
    dock: document.getElementById("controlDock"),
    stageState: document.getElementById("stageState"),
    sequenceReadout: document.getElementById("sequenceReadout"),
    selectedName: document.getElementById("selectedName"),
    selectedDetail: document.getElementById("selectedDetail"),
    connectivityValue: document.getElementById("connectivityValue"),
    connectivityBar: document.getElementById("connectivityBar"),
    disturbanceValue: document.getElementById("disturbanceValue"),
    disturbanceDetail: document.getElementById("disturbanceDetail"),
    verifyBtn: document.getElementById("verifyBtn")
  };
}

export function renderSelectedTerminal(view, letter) {
  const definition = determinantDefinitions[letter];
  view.selectedName.textContent = `${letter} · ${definition.name}`;
  view.selectedDetail.textContent = definition.detail;
}

export function renderQualified(view, state) {
  const open = getOpenDisturbances(state);
  view.stageState.textContent = open.length
    ? "● Sequence qualified · disturbance retained"
    : "● Sequence qualified · preview";
  view.stageState.style.color = open.length ? "var(--red-bright)" : "var(--green)";

  // Disturbance state is independent of configured topology/connectivity.
  view.connectivityValue.textContent = `${view.cells.length} cells · configured preview`;
  view.connectivityBar.style.width = view.cells.length ? "100%" : "0%";
  renderDisturbance(view, state);
}

export function renderDisturbance(view, state) {
  const open = getOpenDisturbances(state);
  const latest = open[open.length - 1];
  const pendingVerification = open.some(record => record.status === "proposed");

  if (!latest) {
    view.disturbanceValue.textContent = "No open records";
    view.disturbanceDetail.textContent = state.disturbances.length
      ? `${state.disturbances.length} record(s) closed after simulated verification.`
      : "No simulated discrepancy is active.";
    view.verifyBtn.disabled = !pendingVerification;
    return;
  }

  view.disturbanceValue.textContent =
    `${latest.id} · ${latest.status === "proposed" ? "Proposal pending verification" : "Open / retained"}`;
  view.disturbanceDetail.textContent =
    `Origin: ${latest.origin} · magnitude ${latest.magnitude.toFixed(2)} · ${open.length} unresolved record(s). Terminal activation does not clear this record.`;
  view.verifyBtn.disabled = !pendingVerification;
}

export function renderResolutionPending(view, record) {
  view.stageState.textContent = "● Resolution proposed · verification required";
  view.stageState.style.color = "var(--gold-bright)";
  view.disturbanceValue.textContent = `${record.id} · Proposal pending`;
  view.disturbanceDetail.textContent =
    "The proposal does not establish closure. The originating disturbance and Red Fork pathway remain visible pending the verification simulation.";
  view.verifyBtn.disabled = false;
}

export function renderSequenceReadout(view, state) {
  const open = getOpenDisturbances(state);
  const status = open.length
    ? (open.some(record => record.status === "proposed") ? "VERIFICATION PENDING" : "DISTURBANCE RETAINED")
    : "NO OPEN DISTURBANCE";
  view.sequenceReadout.textContent =
    `SEQUENCE ${String(state.sequence).padStart(3, "0")} · OPEN ${String(open.length).padStart(2, "0")} · ${status}`;
}

export function renderControlDock(view, path, terminal, sequence) {
  view.dock.replaceChildren();
  path.forEach((cellIndex, order) => {
    const unit = document.createElement("span");
    unit.textContent = `${terminal}${String(cellIndex + 1).padStart(2, "0")}`;
    unit.title = `Sequence ${sequence} · Nexus cell ${cellIndex + 1} · order ${order + 1}`;
    unit.style.setProperty("--dock-order", String(order));
    view.dock.append(unit);
  });
  view.dock.dataset.sequence = String(sequence);
  view.dock.setAttribute("aria-label", `Reconstituted control dock for ${terminal}, sequence ${sequence}, ${path.length} Nexus units`);
}
