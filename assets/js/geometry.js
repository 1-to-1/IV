export function setSelectedTerminal(nodes, letter) {
  nodes.forEach(node => {
    node.classList.toggle("selected", node.dataset.node === letter);
  });
}

export function clearCellStates(cells) {
  cells.forEach(cell => cell.classList.remove("active", "disturbed"));
}

export function propagateQualifiedSequence(cells, sequence) {
  clearCellStates(cells);
  if (!cells.length) return;
  const first = sequence % cells.length;
  const second = (sequence + 3) % cells.length;
  cells.forEach((cell, index) => {
    cell.classList.toggle("active", index === first || index === second);
  });
}

export function renderDisturbanceGeometry(cells, fork) {
  cells.forEach((cell, index) => {
    cell.classList.remove("active");
    cell.classList.toggle("disturbed", [1, 4, 6].includes(index));
  });
  fork.classList.add("on");
}

export function clearDisturbanceGeometry(cells, fork) {
  clearCellStates(cells);
  fork.classList.remove("on");
}
