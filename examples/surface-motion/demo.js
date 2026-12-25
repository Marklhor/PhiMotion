// SPDX-License-Identifier: MPL-2.0
import { createSurfaceMotion, surfaceOptions } from "../../src/surfaces.js";
import { prints, illustrate } from "./art.js";

const $ = selector => document.querySelector(selector);
const gallery = $("#gallery");
const cards = prints.map(([title, , tone], i) => {
  const card = document.createElement("figure");
  if (tone === 0 || tone === 3) card.dataset.pmTone = "blue";
  const picture = new Image(960, 800);
  picture.alt = "";
  const caption = document.createElement("figcaption");
  const number = document.createElement("small");
  number.textContent = String(i + 1).padStart(2, "0");
  const swatch = document.createElement("span");
  swatch.className = "swatch";
  caption.append(number, title, swatch);
  card.append(picture, caption);
  gallery.append(card);
  return card;
});
function paint(i) {
  const {src, colors} = illustrate(i);
  cards[i].querySelector("img").src = src;
  ["first","mid","last"].forEach((name, j) => cards[i].style.setProperty("--"+name,colors[j]));
}
for (let i=0; i<4; i++) paint(i);
function nextPrint(i) {
  if (i === prints.length) return;
  const draw = () => { paint(i); nextPrint(i+1); };
  if ("requestIdleCallback" in window) requestIdleCallback(draw, {timeout:300});
  else setTimeout(draw, 30);
}
nextPrint(4);

const defaults = surfaceOptions({
  attraction: $('input[name="mode"][checked]').value,
  targetX: 0.59,
  bandRatio: 0.08,
  spread: 0,
  maxActive: 400,
  restMs: 50,
  settleMs: 61,
});
const inputs = {};
const fields = [
  ["targetX","Position du point",0,100," %",100],
  ["bandRatio","Bande active",8,30," %",100],
  ["spread","Dispersion",0,100," px"],
  ["maxActive","Fragments max.",1,400,""],
  ["restMs","Délai au repos",50,400," ms"],
  ["settleMs","Retour au calme",50,500," ms"],
];
let scene, pending;
function update() {
  pending = null;
  const attraction = $('input[name="mode"]:checked').value;
  inputs.targetX.disabled = attraction !== "point";
  const settings = {attraction};
  for (const [key,,,,unit,scale=1] of fields) {
    const input = inputs[key];
    input.nextElementSibling.value = input.value + unit;
    settings[key] = input.valueAsNumber / scale;
  }
  if (scene) scene.configure(settings);
  else scene = createSurfaceMotion(cards,settings);
  displayStatus();
}
function requestUpdate() {
  if (pending == null) pending = requestAnimationFrame(update);
}
for (const [i,[key,label,min,max,,scale=1]] of fields.entries()) {
  const block = document.createElement("div");
  block.className = "setting";
  const name = document.createElement("label");
  name.htmlFor = key;
  name.textContent = label;
  const input = document.createElement("input");
  Object.assign(input,{type:"range",id:key,min,max,defaultValue:String(Math.round(defaults[key]*scale))});
  const output = document.createElement("output");
  output.htmlFor.add(key);
  input.oninput = requestUpdate;
  inputs[key] = input;
  block.append(name,input,output);
  $(i<4 ? "#sliders" : "#advanced").append(block);
}
document.querySelectorAll('[name="mode"]').forEach(radio => radio.onchange = requestUpdate);
$("#reset").onclick = () => {
  for (const input of Object.values(inputs)) input.value=input.defaultValue;
  $(`input[name="mode"][value="${defaults.attraction}"]`).checked = true;
  requestUpdate();
};
const toggle = $("#toggle");
function expand(open) {
  toggle.setAttribute("aria-expanded",String(open));
  toggle.querySelector("span").textContent=open ? "−" : "＋";
}
toggle.onclick=()=>expand(toggle.getAttribute("aria-expanded")!=="true");

const reduce=matchMedia("(prefers-reduced-motion: reduce)");
const auto=$("#auto");
let animation=null, previous=0, position=0, direction=1;
function step(now) {
  const limit=document.documentElement.scrollHeight-innerHeight;
  const seconds=previous ? Math.min(60,now-previous)/1000 : 0;
  previous=now;
  position+=direction*seconds*Math.min(180,innerHeight*.22);
  if (position>=limit || position<=0) {
    direction=position>=limit ? -1 : 1;
    position=Math.max(0,Math.min(limit,position));
  }
  window.scrollTo(0,position);
  animation=requestAnimationFrame(step);
}
function run(on) {
  if (animation!==null) cancelAnimationFrame(animation);
  animation=null;
  if (on && !auto.disabled) {
    expand(false);
    previous=0;
    position=scrollY;
    animation=requestAnimationFrame(step);
  }
  const playing=animation!==null;
  auto.setAttribute("aria-pressed",String(playing));
  auto.querySelector("path").setAttribute("d",playing ? "M3 2H7V16H3ZM11 2H15V16H11Z" : "M4 2L16 9 4 16Z");
  auto.querySelector("span").textContent=playing ? "Pause" : "Défilement auto";
}
function displayStatus() {
  const notice=$("#notice");
  const failed=scene.status().failed;
  notice.hidden=!reduce.matches && !failed;
  notice.textContent=notice.hidden ? "" : failed ? "Canvas indisponible. Les cartes restent visibles." :
    "La réduction des animations est active dans le système.";
  auto.disabled=!notice.hidden;
  if(auto.disabled) run(false);
}
auto.onclick=()=>run(animation===null);
reduce.addEventListener("change",displayStatus);
function interrupt(event) {
  if (event?.target?.closest?.("aside")) return;
  if (animation!==null) run(false);
}
for(const type of ["wheel","touchmove"]) window.addEventListener(type,interrupt,{passive:true});
window.addEventListener("keydown",event=>{
  if(event.key==="Escape") { expand(false); interrupt(); }
  if(!event.target.closest("button,input,summary") &&
    [" ","PageUp","PageDown","ArrowUp","ArrowDown","Home","End"].includes(event.key)) interrupt();
});
document.addEventListener("visibilitychange",()=>{if(document.hidden)interrupt()});
for (const type of ["contextlost","contextrestored"]) {
  document.addEventListener(type,()=>queueMicrotask(displayStatus),true);
}
update();
