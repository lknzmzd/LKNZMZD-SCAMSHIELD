"use strict";
// Dependency-free DOM contract test, not a substitute for a browser.
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const path=require("node:path");
let focused=null;
const createElement=tag=>({
  tag,children:[],textContent:"",value:"",hidden:false,dataset:{},listeners:{},
  replaceChildren(...children){this.children=children;this.textContent="";},
  append(...children){this.children.push(...children);},
  addEventListener(event,fn){this.listeners[event]=fn;},
  removeAttribute(attr){if(attr==="data-status")delete this.dataset.status;},
  focus(){focused=this;},
  trigger(event){this.listeners[event]();}
});
const ids=["message","count","analyze","clear","result","severity-label","status","summary","findings-section","findings","steps"];
const elements=Object.fromEntries(ids.map(id=>[id,createElement(id)]));
const context=vm.createContext({document:{getElementById:id=>elements[id],createElement},URL});
for(const file of ["analyzer.js","app.js"])vm.runInContext(fs.readFileSync(path.resolve(__dirname,"..",file),"utf8"),context,{filename:file});
const input=elements.message,result=elements.result,run=()=>elements.analyze.trigger("click");
function set(text){input.value=text;input.trigger("input");}
let checks=0;
run();assert.equal(result.dataset.status,"insufficient");checks++;
assert.equal(elements["findings-section"].hidden,true);checks++;
set("Urgent: your account is locked. Send your verification code.");assert.equal(result.hidden,true);checks++;
run();assert.equal(result.dataset.status,"elevated");checks++;
assert.equal(elements["findings-section"].hidden,false);checks++;
assert.equal(focused,elements.status);checks++;
assert.ok(elements.findings.children.some(li=>li.children.some(child=>child.textContent==="Sensitive information requested")));checks++;
set("Lunch at noon?");assert.equal(result.hidden,true);checks++;
assert.equal(elements.findings.children.length,0);checks++;
run();assert.equal(result.dataset.status,"no-indicators");checks++;
assert.match(elements.summary.textContent,/NOT mean the message is safe/);checks++;
set('https://example.invalid <img src=x onerror=alert(1)> PRIVATE-TEST-SENTINEL');run();
assert.equal(result.dataset.status,"review");checks++;
assert.ok(!JSON.stringify(elements.findings).includes("PRIVATE-TEST-SENTINEL"));checks++;
assert.ok(elements.findings.children.every(li=>li.tag==="li"&&li.children.every(child=>["span","strong","p"].includes(child.tag))));checks++;
set("a".repeat(20001));run();assert.equal(result.dataset.status,"insufficient");checks++;
assert.match(elements.count.textContent,/shorten/);checks++;
elements.clear.trigger("click");assert.equal(input.value,"");checks++;
assert.equal(result.hidden,true);checks++;
assert.equal(focused,input);checks++;
assert.equal(elements.status.textContent,"");checks++;
assert.equal(elements.steps.children.length,0);checks++;
console.log("Passed "+checks+" DOM contract checks.");
