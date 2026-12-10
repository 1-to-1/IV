const TERMINAL_SEEDS = { A: 2, E: 6, I: 7, O: 5, U: 0 };

function cellCenters(cells) {
  return cells.map(cell => {
    const box = cell.getBBox();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  });
}

function buildAdjacency(cells) {
  const centers = cellCenters(cells);
  const nearest = centers.map((point, index) => Math.min(...centers
    .filter((_, other) => other !== index)
    .map(other => Math.hypot(point.x - other.x, point.y - other.y))));
  const threshold = Math.min(...nearest) * 1.18;

  return centers.map((point, index) => centers
    .map((other, otherIndex) => ({
      otherIndex,
      distance: Math.hypot(point.x - other.x, point.y - other.y)
    }))
    .filter(item => item.otherIndex !== index && item.distance <= threshold)
    .sort((a, b) => a.distance - b.distance)
    .map(item => item.otherIndex));
}

export function setSelectedTerminal(nodes, letter) {
  nodes.forEach(node => {
    const selected = node.dataset.node === letter;
    node.classList.toggle("selected", selected);
    node.setAttribute("aria-pressed", String(selected));
  });
}

export function clearCellStates(cells) {
  cells.forEach(cell => cell.classList.remove("active", "disturbed"));
}

export function propagateQualifiedSequence(cells, sequence, terminal = "A") {
  if (!cells.length) return [];
  const adjacency = buildAdjacency(cells);
  const seed = TERMINAL_SEEDS[terminal] ?? 0;
  const visited = new Set([seed]);
  const queue = [seed];
  const path = [];

  while (queue.length) {
    const current = queue.shift();
    path.push(current);
    const neighbors = adjacency[current] ?? [];
    neighbors.forEach((neighbor, order) => {
      if (!visited.has(neighbor) && ((neighbor + sequence + order) % 2 === 0 || queue.length === 0)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    });
  }

  // Add any remaining adjacent cells in deterministic order.
  adjacency.forEach((neighbors, index) => {
    if (!visited.has(index) && neighbors.some(neighbor => visited.has(neighbor))) {
      visited.add(index);
      path.push(index);
    }
  });

  cells.forEach((cell, index) => {
    cell.classList.toggle("active", path.includes(index));
    cell.style.setProperty("--echo-order", String(path.indexOf(index)));
  });
  return path;
}

export function renderDisturbanceGeometry(cells, fork, record) {
  if (!cells.length) return;
  const adjacency = buildAdjacency(cells);
  const seed = TERMINAL_SEEDS[record.origin] ?? 0;
  const affected = new Set([seed]);
  let frontier = [seed];
  const depth = Math.max(1, Math.min(3, Math.ceil(record.magnitude * 4)));

  for (let step = 0; step < depth; step += 1) {
    frontier = frontier.flatMap(index => adjacency[index] ?? []).filter(index => !affected.has(index));
    frontier.forEach(index => affected.add(index));
  }

  cells.forEach((cell, index) => {
    if (affected.has(index)) cell.classList.add("disturbed");
  });
  fork.classList.add("on");
}

export function syncDisturbanceGeometry(cells, fork, disturbances) {
  cells.forEach(cell => cell.classList.remove("disturbed"));
  disturbances
    .filter(record => record.status !== "closed")
    .forEach(record => renderDisturbanceGeometry(cells, fork, record));
  fork.classList.toggle("on", disturbances.some(record => record.status !== "closed"));
}

export function clearDisturbanceGeometry(cells, fork) {
  cells.forEach(cell => cell.classList.remove("active", "disturbed"));
  fork.classList.remove("on");
}
