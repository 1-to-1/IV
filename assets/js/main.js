
/* =========================================================
   CMG / CRIO MAIN CONTROLLER
   Runtime orchestration and user interaction.
   ========================================================= */

import {
  NODE_LAYOUT,
  EDGES,
  TERMINAL_MAP,
  validateGeometry,
  createTerminalSequence
} from "./geometry.js";

import {
  createCRIOState,
  appendEvent,
  selectTerminal,
  startSequence,
  completeSequence,
  recordDisturbance,
  setEvaluation,
  evaluateState,
  createReconstruction,
  resetSequence
} from "./state.js";

import {
  createCRIOView,
  renderBaseGeometry,
  renderTerminal,
  renderSequence,
  renderDock,
  renderOversight,
  renderRipple
} from "./ui.js";

/* =========================================================
   RUNTIME INITIALIZATION
   ========================================================= */

const state = createCRIOState();
const view = createCRIOView();

const CONFIG = Object.freeze({
  version: "CRIO v0.5",
  animationInterval: 320,
  maximumSequenceSteps: 100
});

let activationToken = 0;

const delay = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

/* =========================================================
   EVENT AND DISPLAY UTILITIES
   ========================================================= */

function refresh() {
  renderOversight(view, state);
}

function recordFailure(eventType, error, details = {}) {
  appendEvent(state, eventType, {
    message: error?.message || String(error),
    ...details
  });

  refresh();
}

function getEvaluationInput(dimension) {
  const statusElement = document.querySelector(
    `[data-dimension="${dimension}"]`
  );

  const evidenceElement = document.querySelector(
    `[data-evidence="${dimension}"]`
  );

  if (!statusElement || !evidenceElement) {
    throw new Error(
      `Evaluation controls missing for ${dimension}.`
    );
  }

  return {
    status: statusElement.value,
    evidence: evidenceElement.value.trim()
  };
}

/* =========================================================
   TERMINAL SELECTION
   ========================================================= */

function select(letter) {
  if (state.running) {
    return;
  }

  try {
    selectTerminal(state, letter);
    renderTerminal(view, letter);
    refresh();
  } catch (error) {
    recordFailure("TERMINAL_SELECTION_FAILED", error, {
      requestedTerminal: letter
    });
  }
}

/* =========================================================
   GEOMETRY VALIDATION
   ========================================================= */

function validateRuntimeGeometry() {
  const result = validateGeometry();

  appendEvent(state, "GEOMETRY_VALIDATION", {
    valid: result.valid,
    errors: result.errors,
    geometry: result.geometry
  });

  if (!result.valid) {
    throw new Error(
      `Geometry validation failed: ${result.errors.join("; ")}`
    );
  }

  return result;
}

/* =========================================================
   TERMINAL SEQUENCE EXECUTION
   ========================================================= */

async function activateTerminal() {
  if (state.running) {
    return;
  }

  const token = ++activationToken;

  try {
    const geometry = validateRuntimeGeometry();

    const sequence = createTerminalSequence(
      state.selected
    );

    if (!sequence.complete) {
      throw new Error(
        "Terminal traversal did not reach every permitted node."
      );
    }

    if (
      sequence.order.length > CONFIG.maximumSequenceSteps
    ) {
      throw new Error("Sequence exceeds maximum permitted steps.");
    }

    appendEvent(state, "TERMINAL_SEQUENCE_PREPARED", {
      terminal: state.selected,
      sequenceId: sequence.sequenceId,
      order: sequence.order,
      edges: sequence.edges,
      geometryValid: geometry.valid
    });

    startSequence(state, sequence);

    refresh();

    /* -----------------------------------------------
       Progressive honeycomb traversal
       ----------------------------------------------- */

    for (
      let index = 1;
      index <= sequence.order.length;
      index++
    ) {
      if (token !== activationToken) {
        throw new Error("Sequence execution was interrupted.");
      }

      const partial = {
        ...sequence,
        order: sequence.order.slice(0, index),
        edges: sequence.edges.slice(
          0,
          Math.max(0, index - 1)
        )
      };

      renderSequence(view, partial);

      await delay(CONFIG.animationInterval);
    }

    if (token !== activationToken) {
      throw new Error("Sequence execution was interrupted.");
    }

    /* -----------------------------------------------
       Completion and snapshot creation
       ----------------------------------------------- */

    const snapshot = completeSequence(state);

    renderSequence(view, sequence);
    renderDock(view, sequence);
    renderRipple(view);

    appendEvent(state, "GEOMETRY_SNAPSHOT_RENDERED", {
      snapshotId: snapshot.snapshotId,
      sequenceId: sequence.sequenceId
    });

    refresh();

  } catch (error) {
    if (state.running) {
      state.running = false;
      state.lifecycle = "FAILED";
      state.phase = "ERROR";
    }

    recordFailure("TERMINAL_SEQUENCE_FAILED", error, {
      terminal: state.selected
    });
  }
}

/* =========================================================
   RED FORK DISTURBANCE RECORDING
   ========================================================= */

function addDisturbance() {
  if (state.running) {
    return;
  }

  try {
    const sequence = state.sequence;

    const record = recordDisturbance(state, {
      source: "Manual prototype entry",

      affectedNodes:
        sequence?.order ||
        TERMINAL_MAP[state.selected],

      affectedEdges:
        sequence?.edges || [],

      magnitude: null,
      magnitudeStatus: "UNMEASURED",
      attribution: "UNASSIGNED"
    });

    appendEvent(state, "RED_FORK_VISUAL_ASSOCIATION", {
      disturbanceReference: record.reference,
      affectedNodes: record.affectedNodes,
      affectedEdges: record.affectedEdges,
      magnitudeStatus: record.magnitudeStatus
    });

    refresh();

  } catch (error) {
    recordFailure("DISTURBANCE_RECORDING_FAILED", error);
  }
}

/* =========================================================
   EVALUATION INPUT
   ========================================================= */

function readEvaluation() {
  const dimensions = [
    "continuity",
    "temporal",
    "structural",
    "epistemic"
  ];

  dimensions.forEach(dimension => {
    const input = getEvaluationInput(dimension);

    setEvaluation(
      state,
      dimension,
      input.status,
      input.evidence
    );

    /*
     * UI compatibility:
     * state.js stores evidenceReference.
     * ui.js currently reads reference.
     * Both fields are synchronized until the UI
     * contract is unified.
     */
    state.evaluation[dimension].reference =
      input.evidence;
  });
}

/* =========================================================
   EVALUATION EXECUTION
   ========================================================= */

function evaluate() {
  if (state.running) {
    return;
  }

  try {
    readEvaluation();

    const eligible = evaluateState(state);

    appendEvent(state, "ELIGIBILITY_RESULT_DISPLAYED", {
      eligible,
      lifecycle: state.lifecycle,
      snapshotCount: state.geometryHistory.length
    });

    refresh();

  } catch (error) {
    recordFailure("EVALUATION_FAILED", error);
  }
}

/* =========================================================
   RECONSTRUCTION
   ========================================================= */

function reconstruct() {
  if (state.running) {
    return;
  }

  try {
    const reconstruction = createReconstruction(state);

    appendEvent(state, "RECONSTRUCTION_RENDERED", {
      reconstructionId: reconstruction.stateId,
      parentStateId: reconstruction.parentStateId,
      parentSnapshotId: reconstruction.parentSnapshotId
    });

    refresh();

  } catch (error) {
    recordFailure("RECONSTRUCTION_BLOCKED", error);
  }
}

/* =========================================================
   EVALUATION CLEARING
   ========================================================= */

function clearEvaluation() {
  if (state.running) {
    return;
  }

  const dimensions = [
    "continuity",
    "temporal",
    "structural",
    "epistemic"
  ];

  try {
    dimensions.forEach(dimension => {
      const statusElement = document.querySelector(
        `[data-dimension="${dimension}"]`
      );

      const evidenceElement = document.querySelector(
        `[data-evidence="${dimension}"]`
      );

      if (!statusElement || !evidenceElement) {
        throw new Error(
          `Missing evaluation controls for ${dimension}.`
        );
      }

      statusElement.value = "NOT_EVALUATED";
      evidenceElement.value = "";

      setEvaluation(
        state,
        dimension,
        "NOT_EVALUATED",
        ""
      );

      state.evaluation[dimension].reference = "";
    });

    state.eligible = false;

    appendEvent(state, "EVALUATION_CLEARED", {
      dimensions
    });

    refresh();

  } catch (error) {
    recordFailure("EVALUATION_CLEAR_FAILED", error);
  }
}

/* =========================================================
   GEOMETRY RESET
   Historical records remain in state.
   ========================================================= */

function reset() {
  if (state.running) {
    return;
  }

  try {
    activationToken++;

    resetSequence(state);

    view.cells
      .querySelectorAll(".geometry-cell")
      .forEach(cell => {
        cell.classList.remove(
          "active",
          "visited",
          "sequence-pending"
        );
      });

    view.edges
      .querySelectorAll(".geometry-edge")
      .forEach(edge => {
        edge.classList.remove(
          "active",
          "sequence-pending"
        );
      });

    view.cells
      .querySelectorAll("[data-cell] polygon")
      .forEach(cell => {
        cell.classList.remove("disturbed");
      });

    view.echoes?.replaceChildren();
    view.ripples?.replaceChildren();
    view.dock.replaceChildren();

    view.sequence.textContent = "No sequence";

    renderTerminal(view, state.selected);
    refresh();

  } catch (error) {
    recordFailure("GEOMETRY_RESET_FAILED", error);
  }
}

/* =========================================================
   TERMINAL CONTROL BINDINGS
   ========================================================= */

function bindTerminalControls() {
  document
    .querySelectorAll(".terminal-btn")
    .forEach(button => {
      button.addEventListener("click", () => {
        select(button.dataset.terminal);
      });
    });

  view.terminals
    .querySelectorAll("[data-terminal]")
    .forEach(group => {
      const activate = () => {
        select(group.dataset.terminal);
      };

      group.addEventListener("click", activate);

      group.addEventListener("keydown", event => {
        if (
          event.key === "Enter" ||
          event.key === " "
        ) {
          event.preventDefault();
          activate();
        }
      });
    });
}

/* =========================================================
   NAVIGATION BINDINGS
   ========================================================= */

function bindNavigation() {
  document
    .querySelectorAll(".nav-item")
    .forEach(button => {
      button.addEventListener("click", () => {
        document
          .querySelectorAll(".nav-item")
          .forEach(item => {
            item.classList.remove("active");
          });

        button.classList.add("active");

        appendEvent(state, "DIRECTORY_SELECTED", {
          view: button.dataset.view
        });

        refresh();
      });
    });
}

/* =========================================================
   PRIMARY EVENT BINDINGS
   ========================================================= */

function bindEvents() {
  const controls = {
    activateBtn: activateTerminal,
    resetBtn: reset,
    disturbBtn: addDisturbance,
    evaluateBtn: evaluate,
    reconstructBtn: reconstruct,
    clearEvaluationBtn: clearEvaluation
  };

  Object.entries(controls).forEach(([id, handler]) => {
    const element = document.getElementById(id);

    if (!element) {
      throw new Error(`Required control missing: ${id}`);
    }

    element.addEventListener("click", handler);
  });

  bindTerminalControls();
  bindNavigation();
}

/* =========================================================
   INITIALIZATION
   ========================================================= */

function initialize() {
  try {
    renderBaseGeometry(view);

    bindEvents();

    select("A");

    appendEvent(state, "SESSION_INITIALIZED", {
      version: CONFIG.version,
      topologyNodes: NODE_LAYOUT.length,
      topologyEdges: EDGES.length,
      terminalMappings: Object.keys(TERMINAL_MAP),
      persistence: "BROWSER_MEMORY_ONLY",
      evidenceAuthentication: "NOT_IMPLEMENTED"
    });

    refresh();

  } catch (error) {
    console.error("CRIO initialization failed:", error);

    const message = document.createElement("p");

    message.className = "notice danger";
    message.textContent =
      `CRIO initialization failed: ${error.message}`;

    document.body.prepend(message);
  }
}

initialize();
                       
