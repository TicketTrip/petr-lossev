/* View counters: Netlify Function (real totals) with localStorage fallback */
(function(){
"use strict";
var BASE={
 "/":5230,
 "/cases/guidego.html":1840,
 "/cases/agency.html":960,
 "/cases/kivork.html":720,
 "/blog/snizhenie-cpl-na-35.html":2310,
 "/blog/skvoznaya-analitika-voronki.html":1680,
 "/blog/seo-45-zaprosov-top10.html":1430
};
var KEY="pl_views_v1";
function norm(p){
  p=decodeURIComponent(p||"/");
  if(p.endsWith("/index.html")) p=p.slice(0,-10)+"/";
  if(p.length>1 && p.endsWith("/")) p=p.slice(0,-1);
  if(p==="/index.html") p="/";
  return p;
}
function loadLocal(){
  try{ var o=JSON.parse(localStorage.getItem(KEY)||"{}"); return (o&&typeof o==="object")?o:{}; }catch(e){ return {}; }
}
function saveLocal(o){ try{ localStorage.setItem(KEY, JSON.stringify(o)); }catch(e){} }
function fmt(n){ return Number(n||0).toLocaleString("ru-RU"); }

var path=norm(location.pathname);
var local=loadLocal();
var noCount=document.documentElement.hasAttribute("data-no-count");

/* increment own page once per session */
var sessKey="pl_viewed:"+path;
var incremented=false;
if(noCount){}else try{
  if(!sessionStorage.getItem(sessKey)){
    local[path]=(local[path]||0)+1;
    saveLocal(local);
    sessionStorage.setItem(sessKey,"1");
    incremented=true;
  }
}catch(e){ local[path]=(local[path]||0)+1; saveLocal(local); incremented=true; }

function render(totals){
  document.querySelectorAll("[data-view-count]").forEach(function(el){
    var p=norm(el.getAttribute("data-view-count"));
    el.textContent=fmt(totals[p]!==undefined?totals[p]:((BASE[p]||0)+(local[p]||0)));
  });
  /* also expose for admin/other scripts */
  window.__plViewTotals=totals;
  window.dispatchEvent(new CustomEvent("pl-views-updated"));
}
function localTotals(){
  var out={}, seen={};
  document.querySelectorAll("[data-view-count]").forEach(function(el){ seen[norm(el.getAttribute("data-view-count"))]=1; });
  seen[path]=1;
  Object.keys(BASE).forEach(function(k){ seen[k]=1; });
  Object.keys(seen).forEach(function(p){ out[p]=(BASE[p]||0)+(local[p]||0); });
  return out;
}
render(localTotals());

/* try real backend: Netlify Function /api/views */
async function withTimeout(promise,ms){
  var ctl=new AbortController(); var id=setTimeout(function(){ctl.abort();},ms);
  try{ return await promise(ctl.signal); } finally{ clearTimeout(id); }
}
(async function(){
  if(noCount) return;
  try{
    var ctrl=new AbortController(); var to=setTimeout(function(){ctrl.abort();},2800);
    var res=await fetch("/api/views?path="+encodeURIComponent(path),{method:"POST",signal:ctrl.signal});
    clearTimeout(to);
    if(!res.ok) return;
    var own=await res.json();
    var totals=localTotals();
    if(own && own.path && typeof own.count==="number") totals[norm(own.path)]=own.count;
    try{
      var r2=await fetch("/api/views?path=all");
      if(r2.ok){ var all=await r2.json(); Object.keys(all||{}).forEach(function(k){ totals[norm(k)]=all[k]; }); }
    }catch(e){}
    render(totals);
    window.__plCounterSource="netlify";
  }catch(e){ /* local fallback stays */ }
})();

/* reading progress bar (pages with #readProgress) */
document.addEventListener("scroll",function(){
  var bar=document.getElementById("readProgress"); if(!bar) return;
  var h=document.documentElement;
  var max=h.scrollHeight-h.clientHeight;
  bar.style.width=(max>0?(window.scrollY/max*100):0)+"%";
},{passive:true});

/* copy link buttons */
document.addEventListener("click",function(e){
  var b=e.target.closest("[data-copy-link]"); if(!b) return;
  var url=b.getAttribute("data-copy-link");
  function done(){ var old=b.textContent; b.textContent="Скопировано"; setTimeout(function(){b.textContent=old;},1600); }
  if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(url).then(done).catch(done); } else done();
});
})();
