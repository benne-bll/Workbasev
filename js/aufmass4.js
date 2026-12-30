// ============================================================
// AUFMASS EXTRAS: Skizze (Stift/Finger), Fotos, Dachschraege/Giebel, PDF-Protokoll
// Skizzen und Fotos liegen in IndexedDB (wb_am), NICHT im Backup.
// ============================================================
var AM4 = {
  db:null,
  open:function(cb){
    if(AM4.db) return cb(AM4.db);
    var rq; try{ rq=indexedDB.open("wb_am",1); }catch(e){ return cb(null); }
    rq.onupgradeneeded=function(){ var d=rq.result; if(!d.objectStoreNames.contains("m")){ d.createObjectStore("m",{keyPath:"id"}).createIndex("rid","rid"); } };
    rq.onsuccess=function(){ AM4.db=rq.result; cb(AM4.db); }; rq.onerror=function(){ cb(null); };
  },
  put:function(o,cb){ AM4.open(function(d){ if(!d) return cb(false); var t=d.transaction("m","readwrite"); t.objectStore("m").put(o); t.oncomplete=function(){ cb(true); }; t.onerror=function(){ cb(false); }; }); },
  list:function(rid,cb){ AM4.open(function(d){ if(!d) return cb([]); var out=[], rq=d.transaction("m").objectStore("m").index("rid").openCursor(IDBKeyRange.only(rid));
    rq.onsuccess=function(){ var c=rq.result; if(c){ out.push(c.value); c.continue(); } else { out.sort(function(a,b){ return a.ts-b.ts; }); cb(out); } }; rq.onerror=function(){ cb(out); }; }); },
  del:function(id,cb){ AM4.open(function(d){ if(!d) return cb(); var t=d.transaction("m","readwrite"); t.objectStore("m").delete(id); t.oncomplete=cb; }); }
};
function am4Esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function am4Num(v){ var n=parseFloat(String(v||"").replace(",",".")); return isNaN(n)?0:n; }
function am4Resize(file,max,cb){
  var fr=new FileReader(); fr.onload=function(){ var im=new Image(); im.onload=function(){ var sc=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement("canvas"); cv.width=Math.round(im.width*sc); cv.height=Math.round(im.height*sc); cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height); cb(cv.toDataURL("image/jpeg",.72)); }; im.src=fr.result; }; fr.readAsDataURL(file);
}

window.am4Hook=function(r,root){
  var sp=root.querySelector(".am2-spacer"); if(!sp) return;
  var c=document.createElement("div"); c.className="am2-card"; c.id="am4Card";
  c.innerHTML="<div class='am2-ct'>Skizze, Fotos, Dachschr\u00E4ge</div>"+
    "<div id='am4Th' style='display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0'></div>"+
    "<div style='display:flex;flex-wrap:wrap;gap:8px'><button type='button' class='am2-btn' id='am4Sk'>Skizze zeichnen</button>"+
    "<label class='am2-btn' style='cursor:pointer;text-align:center'>Foto<input id='am4Fo' type='file' accept='image/*' multiple style='display:none'></label>"+
    (r.mode==="gesamt"?"<button type='button' class='am2-btn' id='am4Ds'>Dachschr\u00E4ge / Giebel</button>":"")+"</div>";
  sp.parentNode.insertBefore(c,sp);
  function draw(){ AM4.list(r.id,function(L){ var t=document.getElementById("am4Th"); if(!t) return;
    t.innerHTML=L.map(function(m){ return "<img src='"+m.data+"' data-am4v='"+m.id+"' style='width:100%;aspect-ratio:1;object-fit:"+(m.kind==="skizze"?"contain;background:#fff":"cover")+";border-radius:10px;border:1px solid var(--bdr)'>"; }).join("");
    t.querySelectorAll("[data-am4v]").forEach(function(im){ im.onclick=function(){ am4View(L.filter(function(x){ return x.id===im.getAttribute("data-am4v"); })[0],draw); }; }); }); }
  draw();
  document.getElementById("am4Sk").onclick=function(){ am4Sketch(r,draw); };
  document.getElementById("am4Fo").onchange=function(){ var fs=Array.prototype.slice.call(this.files); (function nxt(){ var f=fs.shift(); if(!f){ draw(); return; }
    am4Resize(f,1280,function(d){ AM4.put({id:"m"+Date.now()+Math.random().toString(36).slice(2,6),rid:r.id,kind:"foto",data:d,ts:Date.now()},function(){ nxt(); }); }); })(); };
  var ds=document.getElementById("am4Ds"); if(ds) ds.onclick=function(){ am4Dach(r); };
};

function am4View(m,done){
  var o=document.createElement("div"); o.style.cssText="position:fixed;inset:0;z-index:9999;background:#000;display:flex;flex-direction:column";
  o.innerHTML="<div style='flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;"+(m.kind==="skizze"?"background:#fff":"")+"'><img src='"+m.data+"' style='max-width:100%;max-height:100%'></div>"+
    "<div style='display:flex;gap:10px;padding:14px;padding-bottom:calc(14px + env(safe-area-inset-bottom))'><button class='btn bg2' id='am4Vx' style='flex:1'>Schlie\u00DFen</button>"+(m.vec?"<button class='btn bp' id='am4Ve' style='flex:1'>Bearbeiten</button>":"")+"<button class='btn bg2' id='am4Vd' style='flex:1;color:var(--red)'>L\u00F6schen</button></div>";
  document.body.appendChild(o);
  document.getElementById("am4Vx").onclick=function(){ o.remove(); };
  var ve=document.getElementById("am4Ve"); if(ve) ve.onclick=function(){ o.remove(); am4Sketch(AufmassStore.get(m.rid),done,m); };
  document.getElementById("am4Vd").onclick=function(){ iosConfirm("L\u00F6schen?",function(){ AM4.del(m.id,function(){ o.remove(); done(); }); }); };
}

function am4Sketch(r,done){
  var o=document.createElement("div"); o.style.cssText="position:fixed;inset:0;z-index:9999;background:var(--bg);display:flex;flex-direction:column";
  o.innerHTML="<div style='display:flex;gap:8px;align-items:center;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top));flex-wrap:wrap'>"+
    "<button class='btn bg2' id='skX'>Abbrechen</button><button class='btn bg2' id='skU'>R\u00FCckg\u00E4ngig</button><button class='btn bg2' id='skC'>Leeren</button>"+
    "<button class='btn bg2' id='skCol' style='min-width:44px'>Schwarz</button><button class='btn bp' id='skS' style='margin-left:auto'>Speichern</button></div>"+
    "<div style='flex:1;padding:0 12px 12px;min-height:0'><canvas id='skCv' style='width:100%;height:100%;background:#fff;border-radius:12px;border:1px solid var(--bdr);touch-action:none'></canvas></div>";
  document.body.appendChild(o);
  var cv=document.getElementById("skCv"), ctx, strokes=[], cur=null, col="#111", cols=[["#111","Schwarz"],["#C0392B","Rot"],["#1F5FBF","Blau"]], ci=0;
  function size(){ var b=cv.getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1); cv.width=Math.round(b.width*dpr); cv.height=Math.round(b.height*dpr); ctx=cv.getContext("2d"); ctx.scale(dpr,dpr); redraw(); }
  function redraw(){ var b=cv.getBoundingClientRect(); ctx.fillStyle="#fff"; ctx.fillRect(0,0,b.width,b.height);
    ctx.strokeStyle="#eceae6"; ctx.lineWidth=1; for(var x=0;x<b.width;x+=24){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,b.height); ctx.stroke(); } for(var y=0;y<b.height;y+=24){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(b.width,y); ctx.stroke(); }
    ctx.lineCap="round"; ctx.lineJoin="round"; ctx.lineWidth=2.5;
    strokes.forEach(function(s){ ctx.strokeStyle=s.c; ctx.beginPath(); s.p.forEach(function(q,i){ if(i) ctx.lineTo(q[0],q[1]); else ctx.moveTo(q[0],q[1]); }); if(s.p.length===1) ctx.lineTo(s.p[0][0]+.1,s.p[0][1]); ctx.stroke(); }); }
  function pt(e){ var b=cv.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top]; }
  cv.addEventListener("pointerdown",function(e){ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} cur={c:col,p:[pt(e)]}; strokes.push(cur); redraw(); });
  cv.addEventListener("pointermove",function(e){ if(!cur) return; e.preventDefault(); cur.p.push(pt(e)); redraw(); });
  function up(){ cur=null; } cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  setTimeout(size,30); window.addEventListener("resize",size);
  document.getElementById("skU").onclick=function(){ strokes.pop(); redraw(); };
  document.getElementById("skC").onclick=function(){ strokes=[]; redraw(); };
  document.getElementById("skCol").onclick=function(){ ci=(ci+1)%cols.length; col=cols[ci][0]; this.textContent=cols[ci][1]; };
  document.getElementById("skX").onclick=function(){ window.removeEventListener("resize",size); o.remove(); };
  document.getElementById("skS").onclick=function(){
    if(!strokes.length){ toast("Noch nichts gezeichnet",true); return; }
    var out=document.createElement("canvas"), b=cv.getBoundingClientRect(), sc=Math.min(1,1000/b.width); out.width=Math.round(b.width*sc); out.height=Math.round(b.height*sc);
    var c2=out.getContext("2d"); c2.fillStyle="#fff"; c2.fillRect(0,0,out.width,out.height); c2.scale(sc,sc); c2.lineCap="round"; c2.lineJoin="round"; c2.lineWidth=2.5;
    strokes.forEach(function(s){ c2.strokeStyle=s.c; c2.beginPath(); s.p.forEach(function(q,i){ if(i) c2.lineTo(q[0],q[1]); else c2.moveTo(q[0],q[1]); }); c2.stroke(); });
    AM4.put({id:"m"+Date.now(),rid:r.id,kind:"skizze",data:out.toDataURL("image/png"),ts:Date.now()},function(){ window.removeEventListener("resize",size); o.remove(); toast("Skizze gespeichert"); done(); });
  };
}

function am4Dach(r){
  var o=document.createElement("div"); o.className="a2-ov";
  o.innerHTML="<div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>Dachschr\u00E4ge / Giebel</div>"+
    "<div class='a2-chips' style='margin-bottom:10px'><button class='a2-chip on' data-am4t='dach'>Dachschr\u00E4ge</button><button class='a2-chip' data-am4t='giebel'>Giebel (Dreieck)</button></div>"+
    "<div class='a2-f'><label for='am4L' id='am4Ll'>Wandbreite m</label><input id='am4L' inputmode='decimal'></div>"+
    "<div style='display:flex;gap:8px;margin-top:8px'><div class='a2-f' style='flex:1' id='am4H1w'><label for='am4H1'>H\u00F6he unten (Kniestock) m</label><input id='am4H1' inputmode='decimal'></div><div class='a2-f' style='flex:1'><label for='am4H2' id='am4H2l'>H\u00F6he oben (First) m</label><input id='am4H2' inputmode='decimal'></div></div>"+
    "<div id='am4R' style='margin-top:10px;font-weight:600'></div>"+
    "<button class='btn bp' id='am4Ok' style='width:100%;margin-top:12px'>Als Zurechnung hinzuf\u00FCgen</button><button class='a2-bt' id='am4No' style='width:100%;margin-top:8px'>Abbrechen</button></div>";
  document.body.appendChild(o);
  var t="dach";
  function calc(){ var l=am4Num(el("am4L").value), h1=t==="dach"?am4Num(el("am4H1").value):0, h2=am4Num(el("am4H2").value), ha=(h1+h2)/2; el("am4R").textContent=l&&h2?"Fl\u00E4che: "+(Math.round(l*ha*100)/100).toString().replace(".",",")+" m\u00B2":""; return {l:l,ha:ha}; }
  o.querySelectorAll("[data-am4t]").forEach(function(b){ b.onclick=function(){ t=b.getAttribute("data-am4t"); o.querySelectorAll("[data-am4t]").forEach(function(x){ x.classList.toggle("on",x===b); }); el("am4H1w").style.display=t==="dach"?"":"none"; el("am4H2l").textContent=t==="dach"?"H\u00F6he oben (First) m":"H\u00F6he Spitze m"; el("am4Ll").textContent=t==="dach"?"Wandbreite m":"Breite unten m"; calc(); }; });
  ["am4L","am4H1","am4H2"].forEach(function(id){ el(id).oninput=calc; });
  el("am4No").onclick=function(){ o.remove(); };
  el("am4Ok").onclick=function(){
    var v=calc(); if(!v.l||!v.ha){ toast("Maße eingeben",true); return; }
    var rr=AufmassStore.get(r.id); rr.zusatzFlaechen=rr.zusatzFlaechen||[];
    rr.zusatzFlaechen.push({id:AufmassStore.uid(),nm:t==="dach"?"Dachschraege":"Giebel",l_mm:Math.round(v.l*1000),h_mm:Math.round(v.ha*1000)});
    AufmassStore.save(rr); o.remove(); toast("Zurechnung hinzugef\u00FCgt"); renderAufmass2();
  };
}

// ---------- PDF-Protokoll ----------
function am4Pdf(){
  var rooms=AufmassStore.getAll(), s=DB.settings(), m2=function(v){ return (Math.round(v/10000)/100).toFixed(2).replace(".",","); };
  var pending=rooms.length, media={};
  function go(){
    var body=_bHeader("Aufma\u00DF","Aufma\u00DFprotokoll")+"<div class='db'><div class='dtb'><h2>Aufma\u00DFprotokoll</h2></div>"+
      rooms.map(function(r){
        var c=AufmassLogik.berechne(r), t="";
        if(r.mode==="fassade"){ var h=0; (c.seiten_details||[]).forEach(function(x){ h+=x.gesamt; }); t="Fassade: "+m2(h)+" m&sup2;"; }
        else if(r.mode==="wand") t=(r.waende||[]).length+" W&auml;nde &middot; W&auml;nde netto "+m2(c.wand_netto)+" m&sup2; &middot; Decke "+m2(c.decke)+" m&sup2;";
        else t="Ma&szlig;e: "+(r.laenge_mm/1000).toFixed(2).replace(".",",")+" &times; "+(r.breite_mm/1000).toFixed(2).replace(".",",")+" &times; "+(r.hoehe_mm/1000).toFixed(2).replace(".",",")+" m &middot; W&auml;nde netto "+m2(c.wand_netto)+" m&sup2; &middot; Decke "+m2(c.decke)+" m&sup2;";
        var ms=(media[r.id]||[]).map(function(x){ return "<img src='"+x.data+"' style='max-width:48%;max-height:240px;border:1px solid #ddd;margin:4px 2px'>"; }).join("");
        return "<div style='margin:12px 0;page-break-inside:avoid'><h3 style='margin:0 0 4px'>"+am4Esc(r.name||"Raum")+" <small style='color:#888'>"+am4Esc(r.ebene||"")+"</small></h3><div style='font-size:13px'>"+t+"</div>"+ms+"</div>";
      }).join("")+"</div>"+_bFooter("",s);
    openPDF(_bWrap(_bCSS(),'<div class="tb"><button onclick="window.print()">Drucken / Als PDF speichern</button></div>',body,"Aufmass"),"Aufmassprotokoll");
  }
  if(!pending){ toast("Kein Aufma\u00DF vorhanden",true); return; }
  rooms.forEach(function(r){ AM4.list(r.id,function(L){ media[r.id]=L; if(--pending===0) go(); }); });
}
function am4Inject(){
  var host=document.getElementById("s-am2"); if(!host || host.querySelector("#am4Pdf") || host.querySelector("[data-act='back']")) return;
  var first=host.querySelector("#am3Btn"); if(!first) return;
  var b=document.createElement("button"); b.id="am4Pdf"; b.className="btn bg2"; b.style.cssText=(first.style.width.indexOf("calc")>=0?"width:calc(100% - 32px);margin:10px 16px 0":"width:100%;margin:0 0 10px"); b.textContent="Aufma\u00DFprotokoll als PDF";
  b.onclick=am4Pdf; first.parentNode.insertBefore(b,first.nextSibling);
}
