import { createCRIOState, qualifyNextSequence, registerDisturbance, proposeResolution, resetCRIOState } from "./state.js";
import { createCRIOView, renderSelectedTerminal, renderQualified, renderDisturbance, renderResolutionPending, renderSequenceReadout } from "./ui.js";
import { setSelectedTerminal, propagateQualifiedSequence, renderDisturbanceGeometry, clearDisturbanceGeometry } from "./geometry.js";

const state = createCRIOState();
const view = createCRIOView();

function selectTerminal(letter) {
  state.selected = letter;
  setSelectedTerminal(view.nodes, letter);
  renderSelectedTerminal(view, letter);
}

function activateTerminal() {
  qualifyNextSequence(state);
  clearDisturbanceGeometry(view.cells, view.fork);
  propagateQualifiedSequence(view.cells, state.sequence);
  renderQualified(view);
  renderSequenceReadout(view, state);
}

function simulateDisturbance() {
  registerDisturbance(state);
  renderDisturbanceGeometry(view.cells, view.fork);
  renderDisturbance(view, state);
  renderSequenceReadout(view, state);
}

function proposeRequalification() {
  if (!state.disturbed) {
    activateTerminal();
    return;
  }
  proposeResolution(state);
  renderResolutionPending(view);
  renderSequenceReadout(view, state);
}

function resetGeometry() {
  resetCRIOState(state);
  clearDisturbanceGeometry(view.cells, view.fork);
  renderQualified(view);
  selectTerminal("A");
  renderSequenceReadout(view, state);
}

view.nodes.forEach(node => {
  const activate = () => selectTerminal(node.dataset.node);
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
document.getElementById("resetBtn").addEventListener("click", resetGeometry);

renderSelectedTerminal(view, state.selected);
renderQualified(view);
renderSequenceReadout(view, state);
