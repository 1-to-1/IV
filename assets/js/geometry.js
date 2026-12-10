// Explicit topology for the eight SVG honeycomb cells. Only declared edges
// permit propagation; screen proximity is not treated as proof of connectivity.
const CELL_NEIGHBORS = [
  [1, 2],       // 0: upper-centre
  [0, 3, 5],    // 1: upper-left
  [0, 4, 6],    // 2: upper-right
  [1, 4, 7],    // 3: lower-left-centre
  [2, 3, 7],    // 4: lower-right-centre
  [1, 3],       // 5: far lower-left
  [2, 4],       // 6: far lower-right
  [3, 4]        // 7: lower-centre
];

// Circumferential AEIOU terminals map to corresponding cells. The central I
// accumulation reference is not a selectable terminal.
const TERMINAL_SEEDS = { A: 2, E: 6, I: 7, O: 5, U: 1 };

function buildAdjacency(cellCount) {
  return CELL_NEIGHBORS.slice(0, cellCount).map(neighbors =>
    neighbors.filter(index => index >= 0 && index < cellCount)
  );
}

export function setSelectedTerminal(nodes, letter) {
  nodes.forEach(node => {
    const selected = node.dataset.node === letter;
    node.classList.toggle("selected", selected);
    node.setAttribute("aria-pressed", String(selected));
  });
}

function clearCellVisuals(cell) {
  cell.classList.remove("active", "disturbed");
  cell.style.removeProperty("fill-opacity");
  cell.style.removeProperty("stroke-opacity");
}

export function clearCellStates(cells) {
  cells.forEach(clearCellVisuals);
}

export function propagateQualifiedSequence(cells, sequence, terminal = "A") {
  if (!cells.length) return [];
  const adjacency = buildAdjacency(cells.length);
  const seed = TERMINAL_SEEDS[terminal];
  if (!Number.isInteger(seed) || seed >= cells.length) return [];

  const visited = new Set([seed]);
  const queue = [seed];
  const path = [];

  while (queue.length) {
    const current = queue.shift();
    path.push(current);
    const neighbors = [...(adjacency[current] ?? [])];
    // Sequence changes traversal order, never whether a declared edge exists.
    if (neighbors.length) {
      const offset = ((sequence % neighbors.length) + neighbors.length) % neighbors.length;
      neighbors.push(...neighbors.splice(0, offset));
    }
    neighbors.forEach(neighbor => {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    });
  }

  cells.forEach((cell, index) => {
    cell.classList.toggle("active", visited.has(index));
    cell.style.setProperty("--echo-order", String(path.indexOf(index)));
  });
  return path;
}

function getAffectedCells(cells, record) {
  const adjacency = buildAdjacency(cells.length);
  const seed = TERMINAL_SEEDS[record.origin];
  if (!Number.isInteger(seed) || seed >= cells.length) return [];

  const magnitude = Math.max(0, Math.min(1, Number(record.magnitude) || 0));
  const depth = Math.max(1, Math.min(4, Math.ceil(magnitude * 4)));
  const visited = new Set([seed]);
  let frontier = [seed];

  for (let step = 0; step < depth; step += 1) {
    const next = [];
    frontier.forEach(index => (adjacency[index] ?? []).forEach(neighbor => {
      if (!visited.has(neighbor)) { visited.add(neighbor); next.push(neighbor); }
    }));
    frontier = next;
    if (!frontier.length) break;
  }
  return [...visited];
}

export function renderDisturbanceGeometry(cells, fork, record) {
  const affected = getAffectedCells(cells, record);
  const magnitude = Math.max(0, Math.min(1, Number(record.magnitude) || 0));
  affected.forEach(index => {
    const cell = cells[index];
    if (!cell) return;
    cell.classList.add("disturbed");
    cell.style.setProperty("fill-opacity", String(0.2 + magnitude * 0.55));
    cell.style.setProperty("stroke-opacity", String(0.45 + magnitude * 0.5));
  });
  fork.classList.toggle("on", affected.length > 0);
  return affected;
}

export function syncDisturbanceGeometry(cells, fork, disturbances) {
  cells.forEach(clearCellVisuals);
  const openRecords = disturbances.filter(record => record.status !== "closed");
  const strongestByCell = new Map();

  openRecords.forEach(record => {
    const magnitude = Math.max(0, Math.min(1, Number(record.magnitude) || 0));
    getAffectedCells(cells, record).forEach(index => {
      strongestByCell.set(index, Math.max(strongestByCell.get(index) ?? 0, magnitude));
    });
  });

  strongestByCell.forEach((magnitude, index) => {
    const cell = cells[index];
    if (!cell) return;
    cell.classList.add("disturbed");
    cell.style.setProperty("fill-opacity", String(0.2 + magnitude * 0.55));
    cell.style.setProperty("stroke-opacity", String(0.45 + magnitude * 0.5));
  });
  fork.classList.toggle("on", strongestByCell.size > 0);
}

export function clearDisturbanceGeometry(cells, fork) {
  clearCellStates(cells);
  fork.classList.remove("on");
}
