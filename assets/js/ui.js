
import {
  NODE_LAYOUT, EDGES, createShieldPolygon, hexagonPoints
} from "./geometry.js";
import { determinantDefinitions } from "./determinants.js";
import { getOpenDisturbances } from "./state.js";

const NS="http://www.w3.org/2000/svg";

function svgElement(name,attributes={}) {
  const element=document.createElementNS(NS,name);
  Object.entries(attributes).forEach(([key,value])=>{
    element.setAttribute(key,String(value));
  });
  return element;
}

export function createCRIOView() {
  return {
    boundary:document.getElementById("shieldBoundary"),
    edges:document.getElementById("geometryEdges"),
    cells:document.getElementById("geometryCells"),
    terminals:document.getElementById("geometryTerminals"),
    echoes:document.getElementById("geometryEchoes"),
    ripples:document.getElementById("geometryRipples"),
    dock:document.getElementById("geometryDock"),
    phase:document.getElementById("phaseTag"),
    topology:document.getElementById("topologyValue"),
    sequence:document.getElementById("sequenceValue"),
    provenance:document.getElementById("provenanceValue"),
    terminalDescription:document.getElementById("terminalDescription"),
    selectedTerminal:document.getElementById("selectedTerminal"),
    lifecycle:document.getElementById("lifecycleValue"),
    evaluation:document.getElementById("evaluationValue"),
    propagation:document.getElementById("propagationValue"),
    disturbanceCount:document.getElementById("disturbanceValue"),
    eventCount:document.getElementById("eventCount"),
    disturbanceList:document.getElementById("disturbanceList"),
    eventList:document.getElementById("eventList"),
    eligibilityMessage:document.getElementById("eligibilityMessage")
  };
}

export function renderBaseGeometry(view) {
  const polygon=createShieldPolygon();
  view.boundary.setAttribute("d",
    polygon.map((p,i)=>`${i===0?"M":"L"}${p.x},${p.y}`).join(" ")+" Z"
  );

  EDGES.forEach(([a,b],index)=>{
    const line=svgElement("line",{
      x1:NODE_LAYOUT[a].x,y1:NODE_LAYOUT[a].y,
      x2:NODE_LAYOUT[b].x,y2:NODE_LAYOUT[b].y,
      class:"geometry-edge","data-edge":index
    });
    view.edges.append(line);
  });

  NODE_LAYOUT.forEach(node=>{
    const group=svgElement("g",{"data-cell":node.id});
    const polygon=svgElement("polygon",{
      points:hexagonPoints(node.x,node.y),
      class:"geometry-cell"
    });
    const label=svgElement("text",{
      x:node.x,y:node.y+4,
      "text-anchor":"middle",
      fill:"#e7e3d8",
      "font-size":"11",
      "font-family":"monospace"
    });
    label.textContent=String(node.id+1).padStart(2,"0");
    group.append(polygon,label);
    view.cells.append(group);
  });

  const positions={
    A:{x:400,y:65}, E:{x:700,y:190},
    I:{x:700,y:310}, O:{x:400,y:445},
    U:{x:100,y:190}
  };

  Object.entries(positions).forEach(([letter,p])=>{
    const group=svgElement("g",{"data-terminal":letter,tabindex:"0",role:"button","aria-label":`Select terminal ${letter}`});
    const circle=svgElement("circle",{cx:p.x,cy:p.y,r:17,class:"geometry-terminal"});
    const label=svgElement("text",{x:p.x,y:p.y,class:"geometry-terminal-label"});
    label.textContent=letter;
    group.append(circle,label);
    view.terminals.append(group);
  });

  view.topology.textContent=`${NODE_LAYOUT.length} cells · ${EDGES.length} edges`;
}

export function renderTerminal(view,letter) {
  view.terminals.querySelectorAll("[data-terminal]").forEach(group=>{
    const selected=group.dataset.terminal===letter;
    group.querySelector("circle").classList.toggle("selected",selected);
    group.setAttribute("aria-pressed",String(selected));
  });
  document.querySelectorAll(".terminal-btn").forEach(button=>{
    button.classList.toggle("selected",button.dataset.terminal===letter);
  });
  view.selectedTerminal.textContent=letter;
  const definition=determinantDefinitions[letter];
  view.terminalDescription.textContent=`${letter} · ${definition.name} — ${definition.detail}`;
}

export function renderSequence(view,sequence) {
  view.cells.querySelectorAll(".geometry-cell").forEach(cell=>{
    cell.classList.remove("active","visited");
  });
  view.edges.querySelectorAll(".geometry-edge").forEach(edge=>{
    edge.classList.remove("active");
  });

  sequence.order.forEach((node,index)=>{
    const cell=view.cells.querySelector(`[data-cell="${node}"] .geometry-cell`);
    if(cell) {
      cell.classList.add("visited");
      if(index===0)cell.classList.add("active");
    }
  });

  sequence.edges.forEach(([a,b])=>{
    const index=EDGES.findIndex(([x,y])=>
      (x===a&&y===b)||(x===b&&y===a)
    );
    const edge=view.edges.querySelector(`[data-edge="${index}"]`);
    if(edge)edge.classList.add("active");
  });

  view.sequence.textContent=sequence.order.map(n=>String(n+1).padStart(2,"0")).join(" → ");
}

export function renderDock(view,sequence) {
  view.dock.replaceChildren();
  sequence.order.forEach((node,index)=>{
    const position=NODE_LAYOUT[node];
    const x=position.x+(index%3-1)*19;
    const y=position.y+55+Math.floor(index/3)*15;
    const rect=svgElement("rect",{
      x:x-8,y:y-6,width:16,height:12,rx:2,class:"dock-unit"
    });
    const text=svgElement("text",{x,y:y+3,class:"dock-label"});
    text.textContent=String(node+1);
    view.dock.append(rect,text);
  });
}

export function renderDisturbances(view,state) {
  const open=getOpenDisturbances(state);
  view.disturbanceCount.textContent=`${open.length} unresolved`;
  view.disturbanceList.replaceChildren();

  if(!state.disturbances.length) {
    const empty=document.createElement("p");
    empty.className="muted-copy";
    empty.textContent="No records in this session.";
    view.disturbanceList.append(empty);
  }

  state.disturbances.forEach(record=>{
    const item=document.createElement("div");
    item.className="record";
    const title=document.createElement("strong");
    title.textContent=`${record.status} · ${record.reference}`;
    const detail=document.createElement("div");
    detail.textContent=`Source: ${record.source} · Magnitude: ${record.magnitudeStatus}`;
    const time=document.createElement("small");
    time.textContent=record.timestamp;
    item.append(title,detail,time);
    view.disturbanceList.append(item);
  });

  view.cells.querySelectorAll("[data-cell]").forEach(group=>{
    const node=Number(group.dataset.cell);
    const affected=state.disturbances.some(record=>
      record.status!=="RESOLVED" && record.affectedNodes.includes(node)
    );
    group.querySelector("polygon").classList.toggle("disturbed",affected);
  });
}

export function renderEvents(view,state) {
  view.eventList.replaceChildren();
  state.events.slice(0,40).forEach(event=>{
    const item=document.createElement("div");
    item.className="event";
    const title=document.createElement("strong");
    title.textContent=event.eventType;
    const detail=document.createElement("div");
    detail.textContent=JSON.stringify(event.details);
    const time=document.createElement("small");
    time.textContent=`${event.timestamp} · ${event.eventId}`;
    item.append(title,detail,time);
    view.eventList.append(item);
  });
  view.eventCount.textContent=state.events.length;
}

export function renderOversight(view,state) {
  view.phase.textContent=state.phase;
  view.lifecycle.textContent=state.lifecycle;
  view.evaluation.textContent=state.eligible?"CONDITIONS SATISFIED":"NOT QUALIFIED";
  view.propagation.textContent=state.eligible?"ELIGIBLE":"BLOCKED";
  view.provenance.textContent=state.reconstruction?.stateId || state.stateId;
  view.sequence.textContent=state.sequence?.order?.join(" → ") || "No sequence";
  view.eligibilityMessage.className=state.eligible
    ?"notice success":"notice warning";
  view.eligibilityMessage.textContent=state.eligible
    ?"All four dimensions pass with evidence references. This is a prototype evaluation input, not independent authentication."
    :"Propagation is blocked until all four dimensions PASS and include evidence references.";
  renderDisturbances(view,state);
  renderEvents(view,state);
}

export function renderRipple(view) {
  const circle=svgElement("circle",{
    cx:400,cy:250,r:85,class:"nexus-ripple animate"
  });
  view.ripples.append(circle);
  circle.addEventListener("animationend",()=>circle.remove(),{once:true});
                             }
      
