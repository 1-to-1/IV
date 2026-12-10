
import { TERMINAL_ORDER } from "./determinants.js";

/* =========================================================
   CMG / CRIO GEOMETRY ENGINE
   Deterministic topology, spatial validation and traversal.
   ========================================================= */

export const NODE_COUNT = 8;

export const NODE_LAYOUT = Object.freeze([
  { id: 0, x: 400, y: 125 },
  { id: 1, x: 510, y: 190 },
  { id: 2, x: 510, y: 310 },
  { id: 3, x: 400, y: 375 },
  { id: 4, x: 290, y: 310 },
  { id: 5, x: 290, y: 190 },
  { id: 6, x: 400, y: 250 },
  { id: 7, x: 620, y: 250 }
]);

/* Explicit undirected substrate topology. */

export const EDGES = Object.freeze([
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 0],

  [0, 6],
  [1, 6],
  [2, 6],
  [3, 6],
  [4, 6],
  [5, 6],

  [1, 7],
  [2, 7]
].map(edge => Object.freeze(edge)));

/* Terminal-to-substrate correspondence. */

export const TERMINAL_MAP = Object.freeze({
  A: Object.freeze([0, 1, 6]),
  E: Object.freeze([1, 2, 7]),
  I: Object.freeze([2, 3, 6]),
  O: Object.freeze([3, 4, 5]),
  U: Object.freeze([5, 0, 6])
});

/* =========================================================
   GEOMETRY CONSTANTS
   ========================================================= */

export const GEOMETRY_CONFIG = Object.freeze({
  centerX: 400,
  centerY: 250,
  shieldRadiusX: 350,
  shieldRadiusY: 215,
  shieldVertices: 8,
  cellRadius: 45,
  cellRotation: -Math.PI / 6,
  coordinateTolerance: 0.000001
});

/* =========================================================
   INTERNAL VALIDATION
   ========================================================= */

function isValidNodeIndex(index) {
  return (
    Number.isInteger(index) &&
    index >= 0 &&
    index < NODE_COUNT
  );
}

function normalizeEdge(a, b) {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

function hasFiniteCoordinates(node) {
  return (
    Number.isFinite(node?.x) &&
    Number.isFinite(node?.y)
  );
}

function pointOnSegment(point, a, b, tolerance) {
  const cross =
    (point.y - a.y) * (b.x - a.x) -
    (point.x - a.x) * (b.y - a.y);

  if (Math.abs(cross) > tolerance) {
    return false;
  }

  const dot =
    (point.x - a.x) * (b.x - a.x) +
    (point.y - a.y) * (b.y - a.y);

  if (dot < -tolerance) {
    return false;
  }

  const lengthSquared =
    (b.x - a.x) ** 2 +
    (b.y - a.y) ** 2;

  return dot <= lengthSquared + tolerance;
}

/* =========================================================
   ADJACENCY CONSTRUCTION
   ========================================================= */

export function buildAdjacency() {
  const graph = Array.from(
    { length: NODE_COUNT },
    () => []
  );

  for (const edge of EDGES) {
    if (!Array.isArray(edge) || edge.length !== 2) {
      continue;
    }

    const [a, b] = edge;

    if (
      !isValidNodeIndex(a) ||
      !isValidNodeIndex(b) ||
      a === b
    ) {
      continue;
    }

    graph[a].push(b);
    graph[b].push(a);
  }

  graph.forEach(neighbors => {
    neighbors.sort((a, b) => a - b);
  });

  return graph;
}

/* =========================================================
   TOPOLOGY VALIDATION
   ========================================================= */

export function validateTopology() {
  const errors = [];
  const graph = buildAdjacency();
  const declaredEdges = new Set();

  if (NODE_LAYOUT.length !== NODE_COUNT) {
    errors.push(
      `Expected ${NODE_COUNT} nodes; found ${NODE_LAYOUT.length}.`
    );
  }

  NODE_LAYOUT.forEach((node, index) => {
    if (node.id !== index) {
      errors.push(
        `Node index mismatch at position ${index}.`
      );
    }

    if (!hasFiniteCoordinates(node)) {
      errors.push(
        `Node ${index} has invalid coordinates.`
      );
    }
  });

  EDGES.forEach((edge, index) => {
    if (!Array.isArray(edge) || edge.length !== 2) {
      errors.push(`Malformed edge at position ${index}.`);
      return;
    }

    const [a, b] = edge;

    if (!isValidNodeIndex(a) || !isValidNodeIndex(b)) {
      errors.push(`Invalid edge ${a}-${b}.`);
      return;
    }

    if (a === b) {
      errors.push(`Self-loop detected at node ${a}.`);
      return;
    }

    const key = normalizeEdge(a, b);

    if (declaredEdges.has(key)) {
      errors.push(`Duplicate edge detected: ${a}-${b}.`);
    }

    declaredEdges.add(key);

    if (
      !graph[a].includes(b) ||
      !graph[b].includes(a)
    ) {
      errors.push(
        `Non-reciprocal edge detected: ${a}-${b}.`
      );
    }
  });

  TERMINAL_ORDER.forEach(letter => {
    const mapping = TERMINAL_MAP[letter];

    if (!Array.isArray(mapping) || mapping.length === 0) {
      errors.push(
        `Missing or empty terminal mapping: ${letter}.`
      );
      return;
    }

    const uniqueNodes = new Set(mapping);

    if (uniqueNodes.size !== mapping.length) {
      errors.push(
        `Duplicate node in terminal mapping: ${letter}.`
      );
    }

    mapping.forEach(node => {
      if (!isValidNodeIndex(node)) {
        errors.push(
          `Invalid node mapping for terminal ${letter}: ${node}.`
        );
      }
    });
  });

  Object.keys(TERMINAL_MAP).forEach(letter => {
    if (!TERMINAL_ORDER.includes(letter)) {
      errors.push(
        `Unregistered terminal mapping: ${letter}.`
      );
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    graph,
    nodeCount: NODE_COUNT,
    edgeCount: EDGES.length,
    terminalCount: TERMINAL_ORDER.length
  };
}

/* =========================================================
   SHIELD POLYGON
   ========================================================= */

export function createShieldPolygon() {
  const {
    centerX,
    centerY,
    shieldRadiusX,
    shieldRadiusY,
    shieldVertices
  } = GEOMETRY_CONFIG;

  return Array.from(
    { length: shieldVertices },
    (_, index) => {
      const angle =
        (Math.PI * 2 * index / shieldVertices) -
        Math.PI / 2;

      return {
        x: centerX + shieldRadiusX * Math.cos(angle),
        y: centerY + shieldRadiusY * Math.sin(angle)
      };
    }
  );
}

/* =========================================================
   HONEYCOMB CELL GEOMETRY
   ========================================================= */

export function hexagonPoints(
  x,
  y,
  radius = GEOMETRY_CONFIG.cellRadius,
  rotation = GEOMETRY_CONFIG.cellRotation
) {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(radius) ||
    radius <= 0 ||
    !Number.isFinite(rotation)
  ) {
    throw new Error(
      "Invalid hexagon geometry parameters."
    );
  }

  return Array.from({ length: 6 }, (_, index) => {
    const angle =
      (Math.PI / 3 * index) + rotation;

    const pointX =
      x + radius * Math.cos(angle);

    const pointY =
      y + radius * Math.sin(angle);

    return `${pointX},${pointY}`;
  }).join(" ");
}

export function getHexagonVertices(
  x,
  y,
  radius = GEOMETRY_CONFIG.cellRadius,
  rotation = GEOMETRY_CONFIG.cellRotation
) {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(radius) ||
    radius <= 0 ||
    !Number.isFinite(rotation)
  ) {
    throw new Error(
      "Invalid hexagon geometry parameters."
    );
  }

  return Array.from({ length: 6 }, (_, index) => {
    const angle =
      (Math.PI / 3 * index) + rotation;

    return {
      x: x + radius * Math.cos(angle),
      y: y + radius * Math.sin(angle)
    };
  });
}

/* =========================================================
   POINT-IN-POLYGON TEST
   Boundary points are considered contained.
   ========================================================= */

export function pointInPolygon(
  point,
  polygon,
  tolerance = GEOMETRY_CONFIG.coordinateTolerance
) {
  if (
    !point ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y) ||
    !Array.isArray(polygon) ||
    polygon.length < 3
  ) {
    return false;
  }

  if (!Number.isFinite(tolerance) || tolerance < 0) {
    return false;
  }

  let inside = false;

  for (
    let i = 0, j = polygon.length - 1;
    i < polygon.length;
    j = i++
  ) {
    const a = polygon[i];
    const b = polygon[j];

    if (!hasFiniteCoordinates(a) ||
        !hasFiniteCoordinates(b)) {
      return false;
    }

    if (pointOnSegment(point, a, b, tolerance)) {
      return true;
    }

    const intersects =
      (a.y > point.y) !== (b.y > point.y) &&
      point.x <
        ((b.x - a.x) * (point.y - a.y)) /
        (b.y - a.y) + a.x;

    if (intersects) {
      inside = !inside;
    }
  }

  return inside;
}

/* =========================================================
   CELL CONTAINMENT VALIDATION
   Validates centers and all six vertices.
   ========================================================= */

export function validateCellContainment() {
  const polygon = createShieldPolygon();
  const outside = [];
  const outsideVertices = [];

  NODE_LAYOUT.forEach(node => {
    const vertices = getHexagonVertices(
      node.x,
      node.y
    );

    const centerInside =
      pointInPolygon(node, polygon);

    const invalidVertices = vertices
      .map((point, index) => ({
        ...point,
        vertex: index
      }))
      .filter(point => !pointInPolygon(point, polygon));

    if (!centerInside || invalidVertices.length > 0) {
      outside.push(node.id);
    }

    invalidVertices.forEach(point => {
      outsideVertices.push({
        node: node.id,
        vertex: point.vertex,
        x: point.x,
        y: point.y
      });
    });
  });

  return {
    valid: outside.length === 0,
    outside,
    outsideVertices,
    checkedNodes: NODE_LAYOUT.length,
    checkedVertices: NODE_LAYOUT.length * 6
  };
}

/* =========================================================
   CONNECTIVITY VALIDATION
   ========================================================= */

export function validateConnectivity() {
  const topology = validateTopology();

  if (!topology.valid) {
    return {
      valid: false,
      connected: false,
      errors: topology.errors,
      components: [],
      componentCount: null
    };
  }

  const graph = topology.graph;
  const visited = new Set();
  const components = [];

  for (let start = 0; start < NODE_COUNT; start++) {
    if (visited.has(start)) {
      continue;
    }

    const queue = [start];
    const component = [];

    visited.add(start);

    while (queue.length > 0) {
      const current = queue.shift();

      component.push(current);

      for (const neighbor of graph[current]) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    component.sort((a, b) => a - b);
    components.push(component);
  }

  return {
    valid: components.length === 1,
    connected: components.length === 1,
    componentCount: components.length,
    components,
    errors: components.length === 1
      ? []
      : [
          "The substrate graph contains disconnected components."
        ]
  };
}

/* =========================================================
   DETERMINISTIC GRAPH TRAVERSAL
   Breadth-first traversal with ascending neighbor order.
   ========================================================= */

export function traverse(start, permittedNodes) {
  const topology = validateTopology();

  if (!topology.valid) {
    throw new Error(
      `Invalid topology: ${topology.errors.join("; ")}`
    );
  }

  if (!isValidNodeIndex(start)) {
    throw new Error("Invalid traversal start node.");
  }

  if (
    !Array.isArray(permittedNodes) ||
    permittedNodes.length === 0
  ) {
    throw new Error(
      "Traversal requires permitted nodes."
    );
  }

  const permitted = new Set(permittedNodes);

  if (permitted.size !== permittedNodes.length) {
    throw new Error(
      "Traversal contains duplicate permitted nodes."
    );
  }

  for (const node of permitted) {
    if (!isValidNodeIndex(node)) {
      throw new Error(
        `Invalid permitted node: ${node}.`
      );
    }
  }

  if (!permitted.has(start)) {
    throw new Error(
      "Start node is not permitted."
    );
  }

  const graph = topology.graph;
  const queue = [start];
  const visited = new Set([start]);

  const order = [];
  const traversalEdges = [];

  while (queue.length > 0) {
    const current = queue.shift();

    order.push(current);

    for (const neighbor of graph[current]) {
      if (
        permitted.has(neighbor) &&
        !visited.has(neighbor)
      ) {
        visited.add(neighbor);
        queue.push(neighbor);

        traversalEdges.push([
          current,
          neighbor
        ]);
      }
    }
  }

  const complete =
    order.length === permitted.size;

  return {
    order,
    edges: traversalEdges,
    complete,
    permittedCount: permitted.size,
    visitedCount: order.length,
    start,
    disconnectedNodes: [...permitted]
      .filter(node => !visited.has(node))
      .sort((a, b) => a - b)
  };
}

/* =========================================================
   TERMINAL SEQUENCE GENERATION
   ========================================================= */

export function createTerminalSequence(letter) {
  if (!TERMINAL_ORDER.includes(letter)) {
    throw new Error(
      `Unknown terminal: ${letter}.`
    );
  }

  const permitted = TERMINAL_MAP[letter];

  if (!Array.isArray(permitted) || permitted.length === 0) {
    throw new Error(
      `Terminal ${letter} has no valid mapping.`
    );
  }

  const topology = validateTopology();

  if (!topology.valid) {
    throw new Error(
      `Terminal topology invalid: ${topology.errors.join("; ")}`
    );
  }

  const result = traverse(
    permitted[0],
    permitted
  );

  return {
    ...result,
    terminal: letter,
    terminalNodes: [...permitted],
    sequenceId: `${letter}-${result.order.join("-")}`,
    topologyValidated: true
  };
}

/* =========================================================
   GEOMETRY INTEGRITY SUMMARY
   ========================================================= */

export function validateGeometry() {
  const topology = validateTopology();
  const containment = validateCellContainment();
  const connectivity = validateConnectivity();

  const errors = [
    ...topology.errors,
    ...containment.outside.map(
      node => `Node ${node} exceeds shield containment.`
    ),
    ...connectivity.errors
  ];

  return {
    valid:
      topology.valid &&
      containment.valid &&
      connectivity.valid,

    topology,
    containment,
    connectivity,
    errors,

    geometry: {
      nodeCount: NODE_COUNT,
      edgeCount: EDGES.length,
      terminalCount: TERMINAL_ORDER.length,
      shieldVertexCount: GEOMETRY_CONFIG.shieldVertices
    }
  };
     }
     
