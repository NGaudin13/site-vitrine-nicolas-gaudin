/* Simulation indépendante du navigateur et du réseau, sans envoyer de données à Google. */
"use strict";
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const code = fs.readFileSync(path.join(__dirname, "..", "analytics.js"), "utf8");
const id = "G-VEF0VDC5LQ";
function simulate(url, cookies = new Map()) {
  const handlers = {}, documentHandlers = {}, inserted = [];
  const loc = new URL(url); let reloaded = false;
  const panel = {
    hidden:true, innerHTML:"", setAttribute(){},
    addEventListener(name,fn){handlers[name]=fn;},
    querySelector(){return {focus(){}};}
  };
  const doc = {
    currentScript:{src:new URL("/analytics.js?v=test", loc).href},
    referrer:"https://example.org/private?q=abc",
    head:{appendChild(node){inserted.push(node.src);}},
    body:{appendChild(){}},
    createElement(tag){return tag==="section"?panel:{};},
    addEventListener(name,fn){documentHandlers[name]=fn;},
    querySelectorAll(){return [];},
    get cookie(){return [...cookies].map(([k,v])=>k+"="+v).join("; ");},
    set cookie(v){const [pair,...options]=v.split("; ");const at=pair.indexOf("=");const k=pair.slice(0,at),val=pair.slice(at+1);if(options.includes("Max-Age=0"))cookies.delete(k);else cookies.set(k,val);}
  };
  const context = {document:doc,location:Object.assign(loc,{reload(){reloaded=true;}}),URL,Date,encodeURIComponent,decodeURIComponent,setTimeout(){return 1;},clearTimeout(){},addEventListener(){}};
  context.window=context;
  vm.runInNewContext(code,context);
  function choose(value){handlers.click({target:{closest(){return {dataset:{ngChoice:value}};}}});}
  function click(href){documentHandlers.click({target:{closest(sel){return sel==="a[href]"?{getAttribute(){return href;}}:null;}}});}
  function events(){return Array.from(context.dataLayer||[],v=>Array.from(v));}
  return {context,cookies,panel,inserted,choose,click,events,get reloaded(){return reloaded;}};
}
let s=simulate("https://ngdataia.com/realisations/index.html?private=secret");
assert.equal(s.inserted.length,0); assert.equal(s.panel.hidden,false);
assert.ok(s.panel.innerHTML.includes("https://ngdataia.com/mentions-legales.html#statistiques"));
assert.equal(s.context["ga-disable-"+id],true);
s.choose("no");assert.equal(s.inserted.length,0);assert.equal(s.panel.hidden,true);
let s2=simulate("https://ngdataia.com/savoir-faire/index.html",s.cookies);
assert.equal(s2.panel.hidden,true);assert.equal(s2.inserted.length,0);
s2.choose("yes");
assert.equal(s2.inserted.length,1);assert.ok(s2.inserted[0].includes(id));
assert.equal(s2.context["ga-disable-"+id],false);
function checkPage(session, expected) {
  const event=session.events().find(e=>e[0]==="event"&&e[1]==="page_view");
  assert.ok(event);assert.equal(event[2].page_location,"https://ngdataia.com"+expected);
  assert.equal(event[2].page_referrer,"https://example.org/");
}
checkPage(s2,"/savoir-faire/");
for(const [url,expected] of [
  ["/index.html","/"],["/realisations/index.html","/realisations/"],
  ["/realisations/preetl-dqc.html?secret=a#preetl","/realisations/preetl-dqc"],
  ["/realisations/suivi-dossiers","/realisations/suivi-dossiers"],
  ["/recherche-formation/index.html#resultats","/recherche-formation/"],
  ["/parcours","/parcours/"],["/mentions-legales.html","/mentions-legales"]
]){const next=simulate("https://ngdataia.com"+url,s2.cookies);assert.equal(next.inserted.length,1);checkPage(next,expected);}
const next=simulate("https://ngdataia.com/realisations/preetl-dqc.html",s2.cookies);
for(const [link,event] of [
 ["../savoir-faire/index.html","expertise_click"],
 ["../realisations/index.html","projects_click"],
 ["../recherche-formation/index.html#resultats","results_click"],
 ["../recherche-formation/index.html","research_training_click"],
 ["../parcours/index.html","career_click"],
 ["../realisations/suivi-dossiers.html","case_management_click"],
 ["../assets/CV_Nicolas_Gaudin.pdf","cv_click"]
]){next.click(link);assert.equal(next.events().at(-1)[1],event);}
next.choose("no");assert.equal(next.context["ga-disable-"+id],true);assert.equal(next.reloaded,true);
const after=simulate("https://ngdataia.com/",next.cookies);assert.equal(after.inserted.length,0);assert.equal(after.panel.hidden,true);
const localhost=simulate("http://localhost:8000/index.html");localhost.choose("yes");assert.equal(localhost.inserted.length,0);
console.log("OK — Analytics V3 : refus, consentement, retrait, routes, événements et protection locale (simulation sans réseau).");
