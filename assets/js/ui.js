
import {
  NODE_LAYOUT,
  EDGES,
  createShieldPolygon,
  hexagonPoints
} from "./geometry.js";

import {
  determinantDefinitions,
  evaluationRequirements
} from "./determinants.js";

import {
  getOpenDisturbances
} from "./state.js";

const NS = "http://www.w3.org/2000/svg";

const PALETTE = Object.freeze({
  obsidian: "#090b0d",
  panel: "#101417",
  ivory: "#e7e3d8",
  gold: "#a88a4c",
  red: "#b94a43",
  green: "#7fa58a",
  muted: "#929b9b",
  cyan: "#76b9b5"
});

/* =========================================================
   SVG UTILITIES
   ========================================================= */

function svgElement(name, attributes = {}) {
  const element = document.createElementNS(NS, name);

  Object.entries(attributes).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      element.setAttribute(key, String(value));
    }
  });

  return element;
}

function clearElement(element) {
  if (element) {
    element.replaceChildren();
  }
}

function getElement(id) {
  return document.getElementById(id);
}

function formatNode(node) {
  return String(node + 1).padStart(2, "0");
}

function formatSequence(sequence) {
  if (!sequence?.order?.length) {
    return "No sequence";
  }

  return sequence.order
    .map(formatNode)
    .join(" → ");
}

function safeText(value, fallback = "Unavailable") {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  return String(value);
}

/* =========================================================
   VIEW INITIALIZATION
   ========================================================= */

export function createCRIOView() {
  const view = {
    boundary: getElement("shieldBoundary"),
    edges: getElement("geometryEdges"),
    cells: getElement("geometryCells"),
    terminals: getElement("geometryTerminals"),
    echoes: getElement("geometryEchoes"),
    ripples: getElement("geometryRipples"),
    dock: getElement("geometryDock"),

    phase: getElement("phaseTag"),
    topology: getElement("topologyValue"),
    sequence: getElement("sequenceValue"),
    provenance: getElement("provenanceValue"),

    terminalDescription: getElement("terminalDescription"),
    selectedTerminal: getElement("selectedTerminal"),

    lifecycle: getElement("lifecycleValue"),
    evaluation: getElement("evaluationValue"),
    propagation: getElement("propagationValue"),

    disturbanceCount: getElement("disturbanceValue"),
    eventCount: getElement("eventCount"),

    disturbanceList: getElement("disturbanceList"),
    eventList: getElement("eventList"),
    eligibilityMessage: getElement("eligibilityMessage")
  };

  const requiredElements = [
    "boundary",
    "edges",
    "cells",
    "terminals",
    "dock",
    "phase",
    "topology",
    "sequence",
    "provenance",
    "terminalDescription",
    "selectedTerminal",
    "lifecycle",
    "evaluation",
    "propagation",
    "disturbanceCount",
    "eventCount",
    "disturbanceList",
    "eventList",
    "eligibilityMessage"
  ];

  const missing = requiredElements.filter(
    key => !view[key]
  );

  if (missing.length > 0) {
    throw new Error(
      `CRIO view initialization failed. Missing elements: ${missing.join(", ")}`
    );
  }

  return view;
}

/* =========================================================
   BASE SHIELD GEOMETRY
   ========================================================= */

export function renderBaseGeometry(view) {
  clearElement(view.edges);
  clearElement(view.cells);
  clearElement(view.terminals);
  clearElement(view.echoes);
  clearElement(view.ripples);
  clearElement(view.dock);

  const polygon = createShieldPolygon();

  const path = polygon
    .map((point, index) => {
      const command = index === 0 ? "M" : "L";
      return `${command}${point.x},${point.y}`;
    })
    .join(" ") + " Z";

  view.boundary.setAttribute("d", path);

  view.boundary.setAttribute(
    "aria-label",
    "Obsidian glass shield boundary"
  );

  /* -----------------------------------------------
     Structural edges
     ----------------------------------------------- */

  EDGES.forEach(([a, b], index) => {
    const start = NODE_LAYOUT[a];
    const end = NODE_LAYOUT[b];

    const line = svgElement("line", {
      x1: start.x,
      y1: start.y,
      x2: end.x,
      y2: end.y,
      class: "geometry-edge",
      "data-edge": index,
      "data-source": a,
      "data-target": b
    });

    view.edges.append(line);
  });

  /* -----------------------------------------------
     Honeycomb substrate cells
     ----------------------------------------------- */

  NODE_LAYOUT.forEach(node => {
    const group = svgElement("g", {
      "data-cell": node.id,
      class: "substrate-node"
    });

    const cell = svgElement("polygon", {
      points: hexagonPoints(node.x, node.y),
      class: "geometry-cell",
      "data-node": node.id
    });

    const label = svgElement("text", {
      x: node.x,
      y: node.y + 4,
      "text-anchor": "middle",
      fill: PALETTE.ivory,
      "font-size": "11",
      "font-family": "monospace",
      class: "geometry-cell-label"
    });

    label.textContent = formatNode(node.id);

    group.append(cell, label);
    view.cells.append(group);
  });

  /* -----------------------------------------------
     Terminal positions
     ----------------------------------------------- */

  const positions = {
    A: { x: 400, y: 65 },
    E: { x: 700, y: 190 },
    I: { x: 700, y: 310 },
    O: { x: 400, y: 445 },
    U: { x: 100, y: 190 }
  };

  Object.entries(positions).forEach(([letter, point]) => {
    const definition = determinantDefinitions[letter];

    const group = svgElement("g", {
      "data-terminal": letter,
      tabindex: "0",
      role: "button",
      "aria-pressed": "false",
      "aria-label": `Select terminal ${letter}: ${definition.name}`
    });

    const connector = svgElement("line", {
      x1: point.x,
      y1: point.y,
      x2: point.x,
      y2: point.y,
      class: "terminal-connector"
    });

    const circle = svgElement("circle", {
      cx: point.x,
      cy: point.y,
      r: 17,
      class: "geometry-terminal"
    });

    const label = svgElement("text", {
      x: point.x,
      y: point.y + 4,
      "text-anchor": "middle",
      class: "geometry-terminal-label"
    });

    label.textContent = letter;

    group.append(connector, circle, label);
    view.terminals.append(group);
  });

  view.topology.textContent =
    `${NODE_LAYOUT.length} cells · ${EDGES.length} edges`;
}

/* =========================================================
   TERMINAL SELECTION
   ========================================================= */

export function renderTerminal(view, letter) {
  const definition = determinantDefinitions[letter];

  if (!definition) {
    throw new Error(`Unknown terminal: ${letter}.`);
  }

  view.terminals
    .querySelectorAll("[data-terminal]")
    .forEach(group => {
      const selected =
        group.dataset.terminal === letter;

      group.querySelector("circle")
        ?.classList.toggle("selected", selected);

      group.setAttribute(
        "aria-pressed",
        String(selected)
      );
    });

  document
    .querySelectorAll(".terminal-btn")
    .forEach(button => {
      button.classList.toggle(
        "selected",
        button.dataset.terminal === letter
      );
    });

  view.selectedTerminal.textContent = letter;

  view.terminalDescription.textContent =
    `${letter} · ${definition.name} — ${definition.detail}`;
}

/* =========================================================
   HONEYCOMB ECHO PROPAGATION
   ========================================================= */

function renderEchoes(view, sequence) {
  if (!view.echoes) {
    return;
  }

  clearElement(view.echoes);

  if (!sequence?.order?.length) {
    return;
  }

  sequence.order.forEach((nodeId, index) => {
    const node = NODE_LAYOUT[nodeId];

    if (!node) {
      return;
    }

    const echo = svgElement("polygon", {
      points: hexagonPoints(
        node.x,
        node.y,
        49 + index * 1.5
      ),
      class: "geometry-echo",
      "data-echo-node": nodeId,
      "data-sequence-index": index,
      opacity: Math.max(0.12, 0.34 - index * 0.045)
    });

    view.echoes.append(echo);
  });
}

/* =========================================================
   SEQUENCE RENDERING
   ========================================================= */

export function renderSequence(view, sequence) {
  if (
    !sequence ||
    !Array.isArray(sequence.order) ||
    !Array.isArray(sequence.edges)
  ) {
    throw new Error("Invalid CRIO sequence.");
  }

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

  sequence.order.forEach((node, index) => {
    const cell = view.cells.querySelector(
      `[data-cell="${node}"] .geometry-cell`
    );

    if (!cell) {
      return;
    }

    cell.classList.add("visited");

    if (index === 0) {
      cell.classList.add("active");
    }
  });

  sequence.edges.forEach(([a, b]) => {
    const index = EDGES.findIndex(([x, y]) => (
      (x === a && y === b) ||
      (x === b && y === a)
    ));

    if (index < 0) {
      return;
    }

    const edge = view.edges.querySelector(
      `[data-edge="${index}"]`
    );

    edge?.classList.add("active");
  });

  view.sequence.textContent = formatSequence(sequence);

  renderEchoes(view, sequence);
}

/* =========================================================
   RECONFIGURABLE CONTROL DOCK
   ========================================================= */

export function renderDock(view, sequence) {
  clearElement(view.dock);

  if (!sequence?.order?.length) {
    return;
  }

  const count = sequence.order.length;

  const spacingX = 22;
  const spacingY = 18;

  const columns = Math.min(3, count);

  const startX = 400 - ((columns - 1) * spacingX) / 2;
  const startY = 250 + 65;

  sequence.order.forEach((node, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);

    const x = startX + column * spacingX;
    const y = startY + row * spacingY;

    const group = svgElement("g", {
      class: "dock-unit-group",
      "data-dock-node": node,
      "data-dock-index": index
    });

    const rect = svgElement("rect", {
      x: x - 8,
      y: y - 6,
      width: 16,
      height: 12,
      rx: 2,
      class: "dock-unit"
    });

    const label = svgElement("text", {
      x,
      y: y + 3,
      class: "dock-label",
      "text-anchor": "middle"
    });

    label.textContent = formatNode(node);

    group.append(rect, label);
    view.dock.append(group);
  });
}

/* =========================================================
   DISTURBANCE DISPLAY
   ========================================================= */

export function renderDisturbances(view, state) {
  const disturbances = Array.isArray(state.disturbances)
    ? state.disturbances
    : [];

  const open = getOpenDisturbances(state);

  view.disturbanceCount.textContent =
    `${open.length} unresolved`;

  clearElement(view.disturbanceList);

  if (disturbances.length === 0) {
    const empty = document.createElement("p");

    empty.className = "muted-copy";
    empty.textContent = "No records in this session.";

    view.disturbanceList.append(empty);
  }

  disturbances.forEach(record => {
    const item = document.createElement("div");

    item.className = "record";
    item.dataset.status = safeText(record.status, "UNKNOWN");

    const title = document.createElement("strong");

    title.textContent =
      `${safeText(record.status)} · ${safeText(record.reference)}`;

    const detail = document.createElement("div");

    detail.textContent =
      `Source: ${safeText(record.source)} · ` +
      `Magnitude: ${safeText(record.magnitudeStatus)}`;

    const attribution = document.createElement("div");

    attribution.textContent =
      `Attribution: ${safeText(record.attribution, "UNASSIGNED")}`;

    const affected = document.createElement("div");

    const affectedNodes = Array.isArray(record.affectedNodes)
      ? record.affectedNodes
      : [];

    affected.textContent =
      `Affected nodes: ${
        affectedNodes.length
          ? affectedNodes.map(formatNode).join(", ")
          : "Not recorded"
      }`;

    const time = document.createElement("small");

    time.textContent = safeText(record.timestamp);

    item.append(
      title,
      detail,
      attribution,
      affected,
      time
    );

    view.disturbanceList.append(item);
  });

  /* -----------------------------------------------
     Persistent visual discrepancy markers
     ----------------------------------------------- */

  view.cells
    .querySelectorAll("[data-cell]")
    .forEach(group => {
      const node = Number(group.dataset.cell);

      const affected = disturbances.some(record => {
        const nodes = Array.isArray(record.affectedNodes)
          ? record.affectedNodes
          : [];

        return (
          record.status !== "RESOLVED" &&
          nodes.includes(node)
        );
      });

      group
        .querySelector("polygon")
        ?.classList.toggle("disturbed", affected);
    });
}

/* =========================================================
   EVENT HISTORY
   ========================================================= */

export function renderEvents(view, state) {
  clearElement(view.eventList);

  const events = Array.isArray(state.events)
    ? state.events
    : [];

  events.slice(0, 40).forEach(event => {
    const item = document.createElement("div");

    item.className = "event";

    const title = document.createElement("strong");

    title.textContent = safeText(event.eventType);

    const detail = document.createElement("div");

    detail.textContent = JSON.stringify(
      event.details ?? {}
    );

    const time = document.createElement("small");

    time.textContent =
      `${safeText(event.timestamp)} · ${safeText(event.eventId)}`;

    item.append(title, detail, time);

    view.eventList.append(item);
  });

  view.eventCount.textContent = String(events.length);
}

/* =========================================================
   EVALUATION STATUS
   ========================================================= */

function getEvaluationSummary(state) {
  const dimensions =
    evaluationRequirements.requiredDimensions;

  const evaluation = state.evaluation || {};

  const results = dimensions.map(dimension => {
    const result = evaluation[dimension] || {};

    return {
      dimension,
      status: result.status || "NOT_EVALUATED",
      reference: result.reference || ""
    };
  });

  const passed = results.filter(
    result => result.status === "PASS"
  ).length;

  const failed = results.filter(
    result => result.status === "FAIL"
  ).length;

  const pending = results.filter(
    result =>
      result.status === "NOT_EVALUATED" ||
      result.status === "INDETERMINATE"
  ).length;

  return {
    results,
    passed,
    failed,
    pending,
    complete: results.every(
      result =>
        result.status === "PASS" &&
        result.reference.trim().length > 0
    )
  };
}

/* =========================================================
   OVERSIGHT SURFACE
   ========================================================= */

export function renderOversight(view, state) {
  view.phase.textContent =
    safeText(state.phase, "INITIALIZATION");

  view.lifecycle.textContent =
    safeText(state.lifecycle, "IDENTIFIED");

  const evaluation = getEvaluationSummary(state);

  const eligible =
    state.eligible === true &&
    evaluation.complete;

  view.evaluation.textContent =
    `${evaluation.passed}/4 PASS · ` +
    `${evaluation.failed} FAIL · ` +
    `${evaluation.pending} PENDING`;

  view.propagation.textContent =
    eligible ? "ELIGIBLE" : "BLOCKED";

  view.provenance.textContent =
    safeText(
      state.reconstruction?.stateId || state.stateId
    );

  view.sequence.textContent =
    formatSequence(state.sequence);

  view.eligibilityMessage.className = eligible
    ? "notice success"
    : "notice warning";

  if (eligible) {
    view.eligibilityMessage.textContent =
      "All four evaluation dimensions pass with evidence references. " +
      "This prototype does not independently authenticate source evidence.";
  } else {
    const reasons = [];

    if (evaluation.failed > 0) {
      reasons.push(`${evaluation.failed} failed dimension(s)`);
    }

    if (evaluation.pending > 0) {
      reasons.push(`${evaluation.pending} pending dimension(s)`);
    }

    if (!evaluation.complete) {
      reasons.push("complete evidence references are required");
    }

    view.eligibilityMessage.textContent =
      `Propagation blocked: ${reasons.join("; ")}.`;
  }

  renderDisturbances(view, state);
  renderEvents(view, state);
}

/* =========================================================
   NEXUS RIPPLE
   ========================================================= */

export function renderRipple(view) {
  if (!view.ripples) {
    return;
  }

  const circle = svgElement("circle", {
    cx: 400,
    cy: 250,
    r: 85,
    class: "nexus-ripple animate",
    "aria-hidden": "true"
  });

  view.ripples.append(circle);

  circle.addEventListener(
    "animationend",
    () => circle.remove(),
    { once: true }
  );
  }
    
