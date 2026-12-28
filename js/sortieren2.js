// ============================================================
// POSITIONEN VERSCHIEBEN (Angebot + Rechnung) und
// ABGLEICH RECHNUNG <-> AUFMASS
// ============================================================
function so3Doc(kind){ return kind==="r" ? RECH.current : ANG.current; }
function so3Locked(kind){ var d=so3Doc(kind); return kind==="r" && d && d.final; }
function so3Dirty(kind){ if(kind==="r") r2Dirty(); else a2Dirty(); }
function so3Render(kind){ if(kind==="r") renderRechEditor(); else renderAngEditor(); }
function so3Group(p){ return p.gruppe||"Allgemein"; }

function so3Enhance(kind){
  var host=el(kind==="r"?"s-rech-edit":"s-ang-edit"); if(!host) return;
  var d=so3Doc(kind); if(!d || so3Locked(kind)) return;
  host.querySelectorAll(".a2-pos").forEach(function(pos){
    var inp=pos.querySelector(".a2-pn,.r2-pn"); if(!inp) return;
    var i=inp.getAttribute("data-i"), row=pos.querySelector(".a2-pr1"), x=row&&row.querySelector(".a2-x"); if(!x) return;
    ["\u2191:u","\u2193:d","\u21C4:g"].forEach(function(s){
      var p=s.split(":"), b=document.createElement("button");
      b.className="a2-x"; b.setAttribute("data-so3",p[1]); b.setAttribute("data-i",i); b.textContent=p[0]; b.style.fontSize="18px";
      b.setAttribute("aria-label",{u:"Nach oben",d:"Nach unten",g:"In anderen Abschnitt"}[p[1]]);
      b.onclick=function(){ so3Act(kind,p[1],parseInt(i,10)); };
      row.insertBefore(b,x);
    });
  });
}
function so3Act(kind,w,i){
  var d=so3Doc(kind), P=d.positionen;
  if(w==="g"){ so3Sheet(kind,i); return; }
  var g=so3Group(P[i]), j=-1, k;
  if(w==="u"){ for(k=i-1;k>=0;k--){ if(so3Group(P[k])===g){ j=k; break; } } }
  else { for(k=i+1;k<P.length;k++){ if(so3Group(P[k])===g){ j=k; break; } } }
  if(j<0) return;
  var t=P[i]; P[i]=P[j]; P[j]=t; so3Dirty(kind); so3Render(kind);
}
function so3Sheet(kind,i){
  var d=so3Doc(kind), names=d.abschnitte||[], o=document.createElement("div");
  o.className="a2-ov"; o.id="so3Ov";
  o.innerHTML="<div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>In Abschnitt verschieben</div>"+
    names.map(function(n,k){ return "<button class='a2-li' data-so3g='"+k+"'><b>"+a2e(n)+"</b></button>"; }).join("")+
    "<button class='a2-bt' id='so3Cx' style='width:100%;margin-top:10px'>Abbrechen</button></div>";
  document.body.appendChild(o);
  el("so3Cx").onclick=function(){ o.remove(); };
  o.querySelectorAll("[data-so3g]").forEach(function(b){ b.onclick=function(){
    d.positionen[i].gruppe=names[+b.getAttribute("data-so3g")]; o.remove(); so3Dirty(kind); so3Render(kind); }; });
}

// ---------- Abgleich ----------
function so3Abgleich(){
  var r=RECH.current, rows=[], rooms=am3Rooms();
  rooms.forEach(function(room){
    var g=room.name||"Raum";
    am3Lines(room).forEach(function(l){
      var p=r.positionen.filter(function(x){ return so3Group(x)===g && (am3Norm(x.name)===am3Norm(l.name) || am3Norm(x.name).indexOf(l.kw)>=0); })[0];
      rows.push({g:g,l:l,p:p});
    });
  });
  return rows;
}
function so3AbgleichSheet(){
  var o=el("so3Av"); if(o) o.remove();
  var r=RECH.current, rows=so3Abgleich(), lock=so3Locked("r"), n=function(v){ return a2in(Math.round(v*100)/100); };
  var d=document.createElement("div"); d.id="so3Av"; d.className="a2-ov";
  d.innerHTML="<div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>Abgleich mit Aufma\u00DF</div>"+
    "<div style='font-size:13px;color:var(--mut);margin-bottom:8px'>Verglichen werden R\u00E4ume des Aufma\u00DFes mit gleichnamigen Abschnitten der Rechnung.</div>"+
    (rows.length?rows.map(function(x,k){
      var rm=x.p?(parseFloat(x.p.menge)||0):0, df=Math.round((rm-x.l.menge)*100)/100, ok=x.p&&Math.abs(df)<0.005;
      return "<div class='a2-li' style='gap:4px'><b>"+a2e(x.g)+" \u00B7 "+a2e(x.l.name)+"</b>"+
        "<small>Aufma\u00DF "+n(x.l.menge)+" "+a2e(x.l.einh)+" \u00B7 "+(x.p?"Rechnung "+n(rm)+" "+a2e(x.p.einh||""):"<span style='color:var(--red)'>fehlt in Rechnung</span>")+
        (x.p&&!ok?" \u00B7 <b style='color:"+(df>0?"var(--red)":"var(--acc)")+"'>"+(df>0?"+":"")+n(df)+"</b>":"")+(ok?" \u00B7 <b style='color:var(--grn)'>passt</b>":"")+"</small>"+
        (!lock&&!ok?"<button class='a2-chip' data-so3a='"+k+"' style='align-self:flex-start;margin-top:4px'>"+(x.p?"Menge aus Aufma\u00DF \u00FCbernehmen":"Position hinzuf\u00FCgen")+"</button>":"")+"</div>";
    }).join(""):"<div style='color:var(--mut)'>Kein Aufma\u00DF mit Fl\u00E4chen vorhanden.</div>")+
    "<button class='a2-bt' id='so3Ax' style='width:100%;margin-top:10px'>Schlie\u00DFen</button></div>";
  document.body.appendChild(d);
  el("so3Ax").onclick=function(){ d.remove(); };
  d.querySelectorAll("[data-so3a]").forEach(function(b){ b.onclick=function(){
    var x=rows[+b.getAttribute("data-so3a")];
    if(x.p){ x.p.menge=x.l.menge; }
    else { var pr=am3Preis(x.l.kw); if(r.abschnitte.indexOf(x.g)<0) r.abschnitte.push(x.g); r.positionen.push({id:uid(),gruppe:x.g,name:x.l.name,text:pr.text,einh:x.l.einh,menge:x.l.menge,ep:pr.ep}); }
    r2Dirty(); renderRechEditor(); so3AbgleichSheet();
  }; });
}

(function(){
  var _a=renderAngEditor, _r=renderRechEditor;
  renderAngEditor=function(){ _a(); so3Enhance("a"); };
  renderRechEditor=function(){
    _r(); so3Enhance("r");
    var host=el("s-rech-edit"), body=host&&host.querySelector(".a2-body");
    if(body && !body.querySelector("#so3Btn")){
      var b=document.createElement("button"); b.id="so3Btn"; b.className="btn bg2"; b.style.cssText="width:100%;margin:10px 0";
      b.textContent="Abgleich mit Aufma\u00DF"; b.onclick=so3AbgleichSheet; body.appendChild(b);
    }
  };
})();
