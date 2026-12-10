
import { evaluationStatuses } from "./determinants.js";

const DIMENSIONS=["continuity","temporal","structural","epistemic"];

function createId(prefix) {
  if(globalThis.crypto?.randomUUID) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;
}

export function createCRIOState() {
  return {
    stateId:createId("STATE"),
    selected:"A",
    lifecycle:"IDENTIFIED",
    phase:"BASELINE",
    sequenceNumber:0,
    sequence:null,
    evaluation:Object.fromEntries(DIMENSIONS.map(key=>[
      key,{status:"NOT_EVALUATED",evidenceReference:""}
    ])),
    eligible:false,
    disturbances:[],
    events:[],
    geometryHistory:[],
    reconstruction:null,
    running:false
  };
}

export function appendEvent(state,type,details={}) {
  const event={
    eventId:createId("EVT"),
    eventType:type,
    timestamp:new Date().toISOString(),
    sourceState:state.stateId,
    terminal:state.selected,
    sequenceNumber:state.sequenceNumber,
    details
  };
  state.events.unshift(event);
  return event;
}

export function selectTerminal(state,letter) {
  if(!["A","E","I","O","U"].includes(letter)) {
    throw new Error(`Unknown terminal: ${letter}`);
  }
  state.selected=letter;
  appendEvent(state,"TERMINAL_SELECTED",{terminal:letter});
}

export function startSequence(state,sequence) {
  if(state.running) throw new Error("A sequence is already running.");
  state.running=true;
  state.sequenceNumber+=1;
  state.sequence=structuredClone(sequence);
  state.phase="TRANSITION";
  state.lifecycle="CALIBRATED";
  appendEvent(state,"SEQUENCE_STARTED",{
    sequence:sequence.order,
    permittedCount:sequence.permittedCount
  });
}

export function completeSequence(state) {
  state.running=false;
  state.phase="POST_TRANSITION";
  state.lifecycle="EVALUATED";
  const snapshot={
    snapshotId:createId("GEOM"),
    stateId:state.stateId,
    sequenceNumber:state.sequenceNumber,
    terminal:state.selected,
    geometry:structuredClone(state.sequence),
    disturbanceReferences:state.disturbances
      .filter(item=>item.status!=="RESOLVED")
      .map(item=>item.reference),
    timestamp:new Date().toISOString()
  };
  state.geometryHistory.push(snapshot);
  appendEvent(state,"SEQUENCE_COMPLETED",{snapshotId:snapshot.snapshotId});
  return snapshot;
}

export function recordDisturbance(state,details={}) {
  const record={
    reference:createId("RF"),
    source:details.source || "Manual prototype entry",
    timestamp:new Date().toISOString(),
    affectedNodes:details.affectedNodes || state.sequence?.order || [],
    affectedEdges:details.affectedEdges || state.sequence?.edges || [],
    magnitude:details.magnitude ?? null,
    magnitudeStatus:details.magnitudeStatus || "UNMEASURED",
    attribution:details.attribution || "UNASSIGNED",
    status:"UNRESOLVED",
    resolutionReference:null
  };
  state.disturbances.unshift(record);
  appendEvent(state,"DISTURBANCE_RECORDED",{reference:record.reference});
  return record;
}

export function getOpenDisturbances(state) {
  return state.disturbances.filter(item=>item.status!=="RESOLVED");
}

export function setEvaluation(state,dimension,status,evidenceReference="") {
  if(!DIMENSIONS.includes(dimension)) throw new Error("Unknown evaluation dimension.");
  if(!evaluationStatuses.includes(status)) throw new Error("Invalid evaluation status.");

  state.evaluation[dimension]={
    status,
    evidenceReference:String(evidenceReference).trim()
  };
  state.eligible=false;
  appendEvent(state,"EVALUATION_DIMENSION_UPDATED",{
    dimension,status,
    hasEvidenceReference:Boolean(String(evidenceReference).trim())
  });
}

export function isPropagationEligible(state) {
  return DIMENSIONS.every(key=>{
    const item=state.evaluation[key];
    return item.status==="PASS" &&
      typeof item.evidenceReference==="string" &&
      item.evidenceReference.trim().length>0;
  });
}

export function evaluateState(state) {
  state.eligible=isPropagationEligible(state);
  state.lifecycle="EVALUATED";
  appendEvent(state,"EVALUATION_COMPLETED",{
    eligible:state.eligible,
    dimensions:structuredClone(state.evaluation)
  });
  return state.eligible;
}

export function createReconstruction(state) {
  if(!isPropagationEligible(state)) {
    throw new Error("Reconstruction blocked: evaluation requirements not satisfied.");
  }
  if(!state.geometryHistory.length) {
    throw new Error("Reconstruction blocked: no completed geometry snapshot.");
  }

  const previous=state.geometryHistory[state.geometryHistory.length-1];
  const reconstruction={
    stateId:createId("RECON"),
    parentStateId:state.stateId,
    createdAt:new Date().toISOString(),
    geometry:structuredClone(previous.geometry),
    evaluation:structuredClone(state.evaluation),
    disturbanceReferences:getOpenDisturbances(state).map(item=>item.reference),
    lifecycle:"RECONSTITUTED"
  };

  state.reconstruction=reconstruction;
  state.lifecycle="RECONSTITUTED";
  appendEvent(state,"RECONSTRUCTION_CREATED",{
    reconstructionId:reconstruction.stateId,
    parentStateId:reconstruction.parentStateId
  });
  return reconstruction;
}

export function resetSequence(state) {
  state.running=false;
  state.phase="BASELINE";
  state.lifecycle="IDENTIFIED";
  state.sequence=null;
  state.eligible=false;
  state.evaluation=Object.fromEntries(DIMENSIONS.map(key=>[
    key,{status:"NOT_EVALUATED",evidenceReference:""}
  ]));
  appendEvent(state,"SEQUENCE_RESET",{
    note:"Session events and disturbance records retained."
  });
    }
      
