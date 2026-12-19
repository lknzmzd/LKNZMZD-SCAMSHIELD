"use strict";
const $=id=>document.getElementById(id);
const resultCopy = {
  insufficient:["Input needed","More information needed","No assessment has been performed."],
  elevated:["Elevated concern","Pause and verify independently","One or more stronger or combined signals were detected. This is not a confirmed fraud verdict."],
  review:["Review recommended","Check the sender and request","Some signals merit review. Legitimate messages can also contain these patterns."],
  "no-indicators":["Not verified","No selected indicators detected","This does NOT mean the message is safe. Scams can evade these rules; verify independently."]
};
function list(id,items) {
  const el=$(id);el.replaceChildren();
  for(const item of items){const li=document.createElement("li");li.textContent=item;el.append(li);}
}
function renderFindings(findings) {
  const container=$("findings");container.replaceChildren();
  for(const signal of findings) {
    const li=document.createElement("li");
    const level=document.createElement("span");
    level.className="signal-level";level.textContent={strong:"Stronger signal",caution:"Caution",context:"Context only"}[signal.severity];
    const label=document.createElement("strong");label.textContent=signal.label;
    const desc=document.createElement("p");desc.textContent=signal.explanation;
    li.append(level,label,desc);container.append(li);
  }
  if(!findings.length) list("findings",["None identified by the selected rules."]);
}
function resetResult(){
  $("result").hidden=true;
  $("result").removeAttribute("data-status");
  for(const id of ["severity-label","status","summary","findings","steps"]) $(id).replaceChildren();
}
function updateCount() {
  const n=$("message").value.length;
  $("count").textContent=n.toLocaleString("en-US")+" / 20,000 characters"+(n>20000?" — shorten the text before reviewing.":"");
}
$("message").addEventListener("input",()=>{updateCount();resetResult();});
$("analyze").addEventListener("click",()=>{
  const r=analyze($("message").value);
  const [label,title,summary]=resultCopy[r.status];
  $("severity-label").textContent=label;$("status").textContent=title;$("summary").textContent=summary;
  $("result").dataset.status=r.status;
  $("findings-section").hidden=r.status==="insufficient";
  renderFindings(r.findings);list("steps",r.steps);
  $("result").hidden=false;$("status").focus();
});
$("clear").addEventListener("click",()=>{$("message").value="";updateCount();resetResult();$("message").focus();});
