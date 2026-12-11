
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
  cancelSequence,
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
    evidenceReference: evidenceElement.value.trim()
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
        return;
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
      return;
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
    if (token !== activationToken) {
      return;
    }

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
      input.evidenceReference
    );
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
  try {
    const interrupted = state.running;

    if (interrupted) {
      activationToken++;
      cancelSequence(state, "reset requested during sequence");
    }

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
        showView(button.dataset.view);
      });
    });

  document
    .querySelectorAll("[data-go]")
    .forEach(button => {
      button.addEventListener("click", () => {
        showView(button.dataset.go);
      });
    });
}

const PUBLIC_VIEWS = Object.freeze([
  "mission",
  "initiatives",
  "efforts",
  "codex",
  "involved",
  "profile",
  "inbox"
]);

function showView(viewName) {
  const requestedView =
    PUBLIC_VIEWS.includes(viewName) ||
    viewName === "operational"
      ? viewName
      : "mission";

  document
    .querySelectorAll(".directory-view")
    .forEach(viewElement => {
      viewElement.classList.toggle(
        "active",
        viewElement.id === `view-${requestedView}`
      );
    });

  document
    .querySelectorAll(".nav-item")
    .forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.view === requestedView
      );
    });

  const rightColumn =
    document.querySelector(".right-column");
  const layout =
    document.querySelector(".layout");

  if (layout) {
    layout.classList.toggle(
      "public-view",
      requestedView !== "operational"
    );
  }

  if (rightColumn) {
    rightColumn.hidden =
      requestedView !== "operational";
  }

  appendEvent(state, "DIRECTORY_SELECTED", {
    view: requestedView
  });

  refresh();

  history.replaceState(
    null,
    "",
    `#${requestedView}`
  );

  if (requestedView === "inbox") {
    loadInbox();
  }
}

function escapePublicText(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]
  );
}

async function loadInbox() {
  const inboxList =
    document.getElementById("inboxList");

  if (!inboxList) {
    return;
  }

  inboxList.innerHTML =
    '<article class="panel"><p class="muted-copy">Loading public messages…</p></article>';

  try {
    const response =
      await fetch("/api/public-messages");

    if (!response.ok) {
      throw new Error(
        "The public inbox service is not configured."
      );
    }

    const data = await response.json();
    const messages = data.messages || [];

    inboxList.innerHTML = messages.length
      ? messages.map(message => `
          <article class="panel inbox-card">
            <div class="inbox-meta">
              ${escapePublicText(message.public_id)} ·
              ${escapePublicText(
                new Date(message.created_at).toLocaleString()
              )}
            </div>
            <h3>${escapePublicText(message.subject)}</h3>
            <p>${escapePublicText(message.message)}</p>
          </article>
        `).join("")
      : '<article class="panel"><p class="muted-copy">No approved public messages are currently available.</p></article>';

  } catch (error) {
    inboxList.innerHTML =
      `<article class="panel"><p class="muted-copy">${escapePublicText(error.message)}</p></article>`;
  }
}

function bindPublicViews() {
  const documentSearch =
    document.getElementById("documentSearch");

  if (documentSearch) {
    documentSearch.addEventListener("input", event => {
      const query =
        event.target.value.trim().toLowerCase();

      document
        .querySelectorAll("#documentTable tbody tr")
        .forEach(row => {
          row.hidden =
            !row.textContent.toLowerCase().includes(query);
        });
    });
  }

  const printDocuments =
    document.getElementById("printDocuments");

  if (printDocuments) {
    printDocuments.addEventListener(
      "click",
      () => window.print()
    );
  }

  const refreshInbox =
    document.getElementById("refreshInbox");

  if (refreshInbox) {
    refreshInbox.addEventListener(
      "click",
      loadInbox
    );
  }

  const submissionForm =
    document.getElementById("submissionForm");

  if (submissionForm) {
    submissionForm.addEventListener(
      "submit",
      async event => {
        event.preventDefault();

        const result =
          document.getElementById("submissionResult");

        if (!result) {
          return;
        }

        result.textContent = "Submitting…";

        const payload = {
          name: document
            .getElementById("senderName")
            .value.trim(),
          email: document
            .getElementById("senderEmail")
            .value.trim(),
          subject: document
            .getElementById("submissionSubject")
            .value.trim(),
          message: document
            .getElementById("submissionMessage")
            .value.trim(),
          consent: document
            .getElementById("submissionConsent")
            .checked
        };

        try {
          const response =
            await fetch("/api/submit", {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify(payload)
            });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data.error || "Submission failed."
            );
          }

          result.textContent =
            `Received. Reference: ${data.public_id}. Messages are reviewed before public display.`;

          submissionForm.reset();

        } catch (error) {
          result.textContent =
            `Submission service unavailable: ${error.message}`;
        }
      }
    );
  }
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
  bindPublicViews();
}

/* =========================================================
   INITIALIZATION
   ========================================================= */

function initialize() {
  try {
    renderBaseGeometry(view);

    bindEvents();

    select("A");

    const initialView =
      window.location.hash.slice(1) ||
      "mission";

    showView(initialView);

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
     
