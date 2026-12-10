
import { terminalOrder } from "./determinants.js";

export const NODE_COUNT = 8;

export const NODE_LAYOUT = [
  { id: 0, x: 400, y: 125 },
  { id: 1, x: 510, y: 190 },
  { id: 2, x: 510, y: 310 },
  { id: 3, x: 400, y: 375 },
  { id: 4, x: 290, y: 310 },
  { id: 5, x: 290, y: 190 },
  { id: 6, x: 400, y: 250 },
  { id: 7, x: 620, y: 250 }
];

// Explicit topology: only these edges permit traversal.
export const EDGES = [
  [0,1], [1,2], [2,3], [3,4], [4,5], [5,0],
  [0,6], [1,6], [2,6], [3,6], [4,6], [5,6],
  [1,7], [2,7]
];

export const TERMINAL_MAP = {
  A: [0,1,6],
  E: [1,2,7],
  I: [2,3,6],
  O: [3,4,5],
  U: [5,0,6]
};

export function buildAdjacency() {
  const graph = Array.from({length:NODE_COUNT}, () => []);
  EDGES.forEach(([a,b]) => {
    graph[a].push(b);
    graph[b].push(a);
  });
  graph.forEach(neighbors => neighbors.sort((a,b)=>a-b));
  return graph;
}

export function validateTopology() {
  const graph = buildAdjacency();
  const errors = [];

  EDGES.forEach(([a,b]) => {
    if (!graph[a] || !graph[b]) errors.push(`Invalid edge ${a}-${b}`);
    if (!graph[a]?.includes(b) || !graph[b]?.includes(a)) {
      errors.push(`Non-reciprocal edge ${a}-${b}`);
    }
  });

  terminalOrder.forEach(letter => {
    if (!TERMINAL_MAP[letter]) errors.push(`Missing terminal ${letter}`);
    TERMINAL_MAP[letter]?.forEach(node => {
      if (!Number.isInteger(node) || node < 0 || node >= NODE_COUNT) {
        errors.push(`Invalid mapping ${letter}:${node}`);
      }
    });
  });

  return { valid:errors.length===0, errors, graph };
}

export function createShieldPolygon() {
  const cx=400, cy=250, rx=350, ry=215, count=8;
  return Array.from({length:count},(_,i)=>{
    const angle=(Math.PI*2*i/count)-Math.PI/2;
    return {
      x:cx+rx*Math.cos(angle),
      y:cy+ry*Math.sin(angle)
    };
  });
}

export function hexagonPoints(x,y,r=45,rotation=-Math.PI/6) {
  return Array.from({length:6},(_,i)=>{
    const angle=(Math.PI/3*i)+rotation;
    return `${x+r*Math.cos(angle)},${y+r*Math.sin(angle)}`;
  }).join(" ");
}

export function traverse(start, permittedNodes) {
  const {valid,graph,errors}=validateTopology();
  if(!valid) throw new Error(errors.join("; "));
  if(!Number.isInteger(start) || !graph[start]) {
    throw new Error("Invalid traversal start node.");
  }

  const permitted=new Set(permittedNodes);
  if(!permitted.has(start)) throw new Error("Start node is not permitted.");

  const queue=[start];
  const visited=new Set([start]);
  const order=[];
  const traversalEdges=[];

  while(queue.length) {
    const current=queue.shift();
    order.push(current);

    for(const neighbor of graph[current]) {
      if(permitted.has(neighbor) && !visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
        traversalEdges.push([current,neighbor]);
      }
    }
  }

  return {
    order,
    edges:traversalEdges,
    complete:order.length===permitted.size,
    permittedCount:permitted.size,
    visitedCount:order.length
  };
}

export function createTerminalSequence(letter) {
  if(!TERMINAL_MAP[letter]) throw new Error(`Unknown terminal ${letter}`);
  const permitted=TERMINAL_MAP[letter];
  return traverse(permitted[0],permitted);
}

export function pointInPolygon(point,polygon) {
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
    const a=polygon[i],b=polygon[j];
    const intersect=((a.y>point.y)!==(b.y>point.y)) &&
      (point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x);
    if(intersect) inside=!inside;
  }
  return inside;
}

export function validateCellContainment() {
  const polygon=createShieldPolygon();
  const outside=NODE_LAYOUT.filter(node=>!pointInPolygon(node,polygon));
  return { valid:outside.length===0, outside:outside.map(node=>node.id) };
}
