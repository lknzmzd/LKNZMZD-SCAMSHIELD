"use strict";
const $=id=>document.getElementById(id);
const labels={insufficient:"More information needed",elevated:"Elevated concern",review:"Review recommended","no-indicators":"No selected indicators detected"};
function list(id,items){const el=$(id);el.replaceChildren();for(const item of items){const li=document.createElement("li");li.textContent=item;el.append(li);}}
$("analyze").addEventListener("click",()=>{const r=analyze($("message").value);$("status").textContent=labels[r.status];$("summary").textContent="This is a heuristic review, not a verdict about legitimacy.";list("findings",r.findings.length?r.findings.map(f=>f.label):["None identified from the available rules."]);list("steps",r.steps);$("result").hidden=false;});
$("clear").addEventListener("click",()=>{$("message").value="";$("result").hidden=true;list("findings",[]);list("steps",[]);$("status").textContent="";$("summary").textContent="";$("message").focus();});
