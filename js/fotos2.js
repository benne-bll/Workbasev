// ============================================================
// BAUSTELLE: FOTOS (IndexedDB, damit der Speicher nicht vollaeuft) und NOTIZEN
// Foto {id,pid,data,ts}. Notizen: p.notizen [{id,ts,text}]
// Hinweis: Fotos sind NICHT im Backup (zu gross), nur die Daten in localStorage.
// ============================================================
var WBF = {
  db:null,
  open:function(cb){
    if(WBF.db) return cb(WBF.db);
    var rq; try{ rq=indexedDB.open("wb_fotos",1); }catch(e){ return cb(null); }
    rq.onupgradeneeded=function(){ var d=rq.result; if(!d.objectStoreNames.contains("f")){ var s=d.createObjectStore("f",{keyPath:"id"}); s.createIndex("pid","pid"); } };
    rq.onsuccess=function(){ WBF.db=rq.result; cb(WBF.db); };
    rq.onerror=function(){ cb(null); };
  },
  put:function(o,cb){ WBF.open(function(d){ if(!d) return cb(false); var t=d.transaction("f","readwrite"); t.objectStore("f").put(o); t.oncomplete=function(){ cb(true); }; t.onerror=function(){ cb(false); }; }); },
  list:function(pid,cb){ WBF.open(function(d){ if(!d) return cb([]); var out=[], rq=d.transaction("f").objectStore("f").index("pid").openCursor(IDBKeyRange.only(pid));
    rq.onsuccess=function(){ var c=rq.result; if(c){ out.push(c.value); c.continue(); } else { out.sort(function(a,b){ return b.ts-a.ts; }); cb(out); } }; rq.onerror=function(){ cb(out); }; }); },
  del:function(id,cb){ WBF.open(function(d){ if(!d) return cb(); var t=d.transaction("f","readwrite"); t.objectStore("f").delete(id); t.oncomplete=cb; }); }
};
function p2Resize(file,max,cb){
  var fr=new FileReader(); fr.onload=function(){ var im=new Image(); im.onload=function(){ var sc=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement("canvas"); cv.width=Math.round(im.width*sc); cv.height=Math.round(im.height*sc); cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height); cb(cv.toDataURL("image/jpeg",.75)); }; im.src=fr.result; }; fr.readAsDataURL(file);
}
function p2FotoHtml(){
  return "<label class='btn bp' style='display:block;text-align:center;cursor:pointer'>+ Foto aufnehmen oder w\u00E4hlen<input id='p2Fi' type='file' accept='image/*' multiple style='display:none'></label>"+
    "<div id='p2Fg' style='display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px'><div style='grid-column:1/-1;color:var(--mut);font-size:14px'>Lade ...</div></div>"+
    "<div style='font-size:12px;color:var(--mut)'>Fotos bleiben auf diesem Ger\u00E4t und sind nicht im Backup.</div>";
}
function p2FotoBind(p){
  function draw(){
    WBF.list(p.id,function(L){
      var g=el("p2Fg"); if(!g) return;
      g.innerHTML=L.length?L.map(function(f){ return "<img src='"+f.data+"' data-p2fv='"+f.id+"' style='width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;display:block'>"; }).join(""):"<div style='grid-column:1/-1;color:var(--mut);font-size:14px'>Noch keine Fotos.</div>";
      g.querySelectorAll("[data-p2fv]").forEach(function(im){ im.onclick=function(){
        var f=L.filter(function(x){ return x.id===im.getAttribute("data-p2fv"); })[0];
        var o=document.createElement("div"); o.style.cssText="position:fixed;inset:0;z-index:9999;background:#000;display:flex;flex-direction:column";
        o.innerHTML="<div style='flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden'><img src='"+f.data+"' style='max-width:100%;max-height:100%'></div>"+
          "<div style='display:flex;gap:10px;padding:14px;padding-bottom:calc(14px + env(safe-area-inset-bottom))'><button class='btn bg2' id='p2Fx' style='flex:1'>Schlie\u00DFen</button><button class='btn bg2' id='p2Fd' style='flex:1;color:var(--red)'>L\u00F6schen</button></div>";
        document.body.appendChild(o);
        el("p2Fx").onclick=function(){ o.remove(); };
        el("p2Fd").onclick=function(){ iosConfirm("Foto l\u00F6schen?",function(){ WBF.del(f.id,function(){ o.remove(); draw(); }); }); };
      }; });
    });
  }
  draw();
  var fi=el("p2Fi"); if(fi) fi.onchange=function(){
    var fs=Array.prototype.slice.call(fi.files), n=0;
    (function nxt(){ var f=fs.shift(); if(!f){ toast(n+" Foto(s) gespeichert"); draw(); return; }
      p2Resize(f,1280,function(d){ WBF.put({id:uid(),pid:p.id,data:d,ts:Date.now()},function(ok){ if(ok) n++; else toast("Foto konnte nicht gespeichert werden",true); nxt(); }); }); })();
  };
}
function p2NotizHtml(p){
  var N=(p.notizen||[]).slice().reverse();
  return "<div class='a2-card'><textarea id='p2Nt' rows='3' placeholder='Notiz zur Baustelle ...' style='width:100%;padding:10px 12px;font-size:16px'></textarea><button class='btn bp' id='p2Na' style='width:100%;margin-top:8px'>Notiz speichern</button></div>"+
    N.map(function(n){ return "<div class='a2-li' style='flex-direction:row;justify-content:space-between;align-items:flex-start;gap:8px'><div><small>"+new Date(n.ts).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+"</small><div style='white-space:pre-wrap'>"+a2e(n.text)+"</div></div><button class='a2-ib' data-p2nd='"+n.id+"' style='width:32px;height:32px;border-radius:10px;display:inline-flex;flex:none'>"+a2svg(A2IC.x,14)+"</button></div>"; }).join("");
}
function p2NotizBind(p){
  var a=el("p2Na"); if(a) a.onclick=function(){ var t=el("p2Nt").value.trim(); if(!t) return; p.notizen=p.notizen||[]; p.notizen.push({id:uid(),ts:Date.now(),text:t}); p2Save(p); renderProjekte(); };
  document.querySelectorAll("[data-p2nd]").forEach(function(b){ b.onclick=function(){ p.notizen=p.notizen.filter(function(n){ return n.id!==b.getAttribute("data-p2nd"); }); p2Save(p); renderProjekte(); }; });
}
