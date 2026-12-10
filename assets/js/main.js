
import {
  NODE_LAYOUT, EDGES, TERMINAL_MAP,
  validateTopology, validateCellContainment,
  createTerminalSequence
} from "./geometry.js";

import {
  createCRIOState, appendEvent, selectTerminal,
  startSequence, completeSequence, recordDisturbance,
  setEvaluation, evaluateState, createReconstruction,
  resetSequence
} from "./state.js";

import {
  createCRIOView, renderBaseGeometry, renderTerminal,
  renderSequence, renderDock, renderOversight, renderRipple
} from "./ui.js";

const state=createCRIOState();
const view=createCRIOView();

const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));

function refresh() {
  renderOversight(view,state);
}

function select(letter) {
  selectTerminal(state,letter);
  renderTerminal(view,letter);
  refresh();
}

async function activateTerminal() {
  if(state.running)return;

  const topology=validateTopology();
  const containment=validateCellContainment();

  if(!topology.valid || !containment.valid) {
    appendEvent(state,"GEOMETRY_VALIDATION_FAILED",{
      topologyErrors:topology.errors,
      outsideNodes:containment.outside
    });
    refresh();
    return;
  }

  const sequence=createTerminalSequence(state.selected);
  startSequence(state,sequence);
  refresh();

  for(let i=1;i<=sequence.order.length;i++) {
    const partial={
      order:sequence.order.slice(0,i),
      edges:sequence.edges.slice(0,Math.max(0,i-1))
    };
    renderSequence(view,partial);
    await delay(320);
  }

  completeSequence(state);
  renderSequence(view,sequence);
  renderDock(view,sequence);
  renderRipple(view);
  refresh();
}

function addDisturbance() {
  const sequence=state.sequence;
  const record=recordDisturbance(state,{
    source:"Manual prototype entry",
    affectedNodes:sequence?.order || TERMINAL_MAP[state.selected],
    affectedEdges:sequence?.edges || [],
    magnitude:null,
    magnitudeStatus:"UNMEASURED",
    attribution:"UNASSIGNED"
  });
  appendEvent(state,"RED_FORK_VISUAL_ASSOCIATION",{
    disturbanceReference:record.reference
  });
  refresh();
}

function readEvaluation() {
  ["continuity","temporal","structural","epistemic"].forEach(dimension=>{
    const status=document.querySelector(`[data-dimension="${dimension}"]`).value;
    const evidence=document.querySelector(`[data-evidence="${dimension}"]`).value;
    setEvaluation(state,dimension,status,evidence);
  });
}

function evaluate() {
  readEvaluation();
  evaluateState(state);
  refresh();
}

function reconstruct() {
  try {
    const record=createReconstruction(state);
    appendEvent(state,"RECONSTRUCTION_RENDERED",{
      reconstructionId:record.stateId
    });
    refresh();
  } catch(error) {
    appendEvent(state,"RECONSTRUCTION_BLOCKED",{reason:error.message});
    refresh();
  }
}

function reset() {
  if(state.running)return;
  resetSequence(state);
  view.cells.querySelectorAll(".geometry-cell").forEach(cell=>{
    cell.classList.remove("active","visited");
  });
  view.edges.querySelectorAll(".geometry-edge").forEach(edge=>{
    edge.classList.remove("active");
  });
  view.dock.replaceChildren();
  view.sequence.textContent="No sequence";
  renderOversight(view,state);
}

function bindEvents() {
  document.getElementById("activateBtn").addEventListener("click",activateTerminal);
  document.getElementById("resetBtn").addEventListener("click",reset);
  document.getElementById("disturbBtn").addEventListener("click",addDisturbance);
  document.getElementById("evaluateBtn").addEventListener("click",evaluate);
  document.getElementById("reconstructBtn").addEventListener("click",reconstruct);

  document.getElementById("clearEvaluationBtn").addEventListener("click",()=>{
    ["continuity","temporal","structural","epistemic"].forEach(dimension=>{
      document.querySelector(`[data-dimension="${dimension}"]`).value="NOT_EVALUATED";
      document.querySelector(`[data-evidence="${dimension}"]`).value="";
      setEvaluation(state,dimension,"NOT_EVALUATED","");
    });
    state.eligible=false;
    refresh();
  });

  document.querySelectorAll(".terminal-btn").forEach(button=>{
    button.addEventListener("click",()=>select(button.dataset.terminal));
  });

  view.terminals.querySelectorAll("[data-terminal]").forEach(group=>{
    const activate=()=>select(group.dataset.terminal);
    group.addEventListener("click",activate);
    group.addEventListener("keydown",event=>{
      if(event.key==="Enter"||event.key===" ") {
        event.preventDefault();
        activate();
      }
    });
  });

  document.querySelectorAll(".nav-item").forEach(button=>{
    button.addEventListener("click",()=>{
      document.querySelectorAll(".nav-item").forEach(item=>item.classList.remove("active"));
      button.classList.add("active");
      appendEvent(state,"DIRECTORY_SELECTED",{view:button.dataset.view});
      refresh();
    });
  });
}

function initialize() {
  renderBaseGeometry(view);
  bindEvents();
  select("A");
  appendEvent(state,"SESSION_INITIALIZED",{
    version:"CRIO v0.4",
    topologyNodes:NODE_LAYOUT.length,
    topologyEdges:EDGES.length,
    persistence:"BROWSER_MEMORY_ONLY"
  });
  refresh();
}

initialize();
    
