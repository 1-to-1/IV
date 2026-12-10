import {
  createCRIOState, selectTerminal, qualifyNextSequence, registerDisturbance,
  proposeResolution, verifyResolution, resetCRIOState, recordGeometry
} from "./state.js";
import {
  createCRIOView, renderSelectedTerminal, renderQualified,
  renderResolutionPending, renderSequenceReadout, renderControlDock
} from "./ui.js";
import {
  setSelectedTerminal, propagateQualifiedSequence, syncDisturbanceGeometry,
  clearDisturbanceGeometry
} from "./geometry.js";

const state = createCRIOState();
const view = createCRIOView();

function select(letter) {
  selectTerminal(state, letter);
  setSelectedTerminal(view.nodes, letter);
  renderSelectedTerminal(view, letter);
}

function activateTerminal() {
  qualifyNextSequence(state);
  const path = propagateQualifiedSequence(view.cells, state.sequence, state.selected);
  recordGeometry(state, path, state.selected);
  syncDisturbanceGeometry(view.cells, view.fork, state.disturbances);
  renderControlDock(view, path, state.selected, state.sequence);
  renderQualified(view, state);
  renderSequenceReadout(view, state);
}

function simulateDisturbance() {
  registerDisturbance(state);
  syncDisturbanceGeometry(view.cells, view.fork, state.disturbances);
  renderQualified(view, state);
  renderSequenceReadout(view, state);
}

function proposeRequalification() {
  const record = proposeResolution(state);
  if (!record) {
    view.stageState.textContent = "● No open discrepancy to propose against";
    return;
  }
  renderResolutionPending(view, record);
  renderSequenceReadout(view, state);
}

function verifyRequalification() {
  const record = verifyResolution(state);
  if (!record) return;
  syncDisturbanceGeometry(view.cells, view.fork, state.disturbances);
  renderQualified(view, state);
  renderSequenceReadout(view, state);
}

function resetGeometry() {
  resetCRIOState(state);
  clearDisturbanceGeometry(view.cells, view.fork);
  view.dock.replaceChildren();
  view.dock.dataset.sequence = "0";
  view.dock.setAttribute("aria-label", "Emergent control dock; no sequence recorded");
  select("A");
  renderQualified(view, state);
  renderSequenceReadout(view, state);
}

view.nodes.forEach(node => {
  const activate = () => select(node.dataset.node);
  node.addEventListener("click", activate);
  node.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activate();
    }
  });
});

document.getElementById("activateBtn").addEventListener("click", activateTerminal);
document.getElementById("disturbBtn").addEventListener("click", simulateDisturbance);
document.getElementById("resolveBtn").addEventListener("click", proposeRequalification);
view.verifyBtn.addEventListener("click", verifyRequalification);
document.getElementById("resetBtn").addEventListener("click", resetGeometry);

select("A");
renderQualified(view, state);
renderSequenceReadout(view, state);
