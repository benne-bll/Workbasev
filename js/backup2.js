// ============================================================
// BACKUP 2 - sichert ALLE App-Daten (alle mp_*- und Aufmass-Schluessel)
// Export als JSON-Datei, Restore ueberschreibt nach Bestaetigung.
// ============================================================
function bkKeys(){
  var k=[]; for(var i=0;i<localStorage.length;i++){ var n=localStorage.key(i); if(/^(mp_|amPro)/.test(n) && !/pin/i.test(n) && n!=="mp_lastbkp") k.push(n); } return k;
}
function bkDump(){
  var d={ts:new Date().toISOString(),v:3,daten:{}};
  bkKeys().forEach(function(n){ d.daten[n]=localStorage.getItem(n); });
  return d;
}
function bkLastDays(){ var t=parseInt(localStorage.getItem("mp_lastbkp")||"0",10); return t?Math.floor((Date.now()-t)/864e5):null; }
function openBackup(){
  var o=el("bkOv"); if(o) o.remove();
  var n=bkKeys().length, ld=bkLastDays();
  var d=document.createElement("div"); d.id="bkOv"; d.className="a2-ov";
  d.innerHTML="<div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>Backup &amp; Wiederherstellen</div>"+
    "<div style='font-size:14px;color:var(--mut);line-height:1.5;margin-bottom:12px'>Deine Daten liegen nur auf diesem Ger\u00E4t. Sichere sie regelm\u00E4\u00DFig als Datei (z. B. in iCloud Drive). Die Datei enth\u00E4lt Kunden, Angebote, Rechnungen, Aufma\u00DF, Farbkonzepte und alle Einstellungen.</div>"+
    "<div class='a2-card'><div class='a2-sr'><span>Letztes Backup</span><b>"+(ld===null?"noch nie":(ld===0?"heute":"vor "+ld+" Tagen"))+"</b></div><div class='a2-sr'><span>Datenbereiche</span><b>"+n+"</b></div></div>"+
    "<button class='btn bp' id='bkEx' style='width:100%;margin-top:12px'>Backup herunterladen</button>"+
    "<label class='btn bg2' style='display:block;text-align:center;margin-top:8px;cursor:pointer'>Backup laden (Restore)<input id='bkIm' type='file' accept='.json,application/json' style='display:none'></label>"+
    "<button class='a2-bt' id='bkCx' style='width:100%;margin-top:10px'>Schlie\u00DFen</button></div>";
  document.body.appendChild(d);
  el("bkCx").onclick=function(){ d.remove(); };
  el("bkEx").onclick=function(){
    try{
      var b=new Blob([JSON.stringify(bkDump())],{type:"application/json"}), u=URL.createObjectURL(b), a=document.createElement("a");
      a.href=u; a.download="Workbase-Backup-"+new Date().toISOString().slice(0,10)+".json"; document.body.appendChild(a); a.click();
      setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(u); },800);
      localStorage.setItem("mp_lastbkp",String(Date.now())); toast("Backup gespeichert"); d.remove();
    }catch(e){ toast("Fehler: "+e.message,true); }
  };
  el("bkIm").onchange=function(){
    var f=this.files[0]; if(!f) return; var rd=new FileReader();
    rd.onload=function(ev){
      try{
        var x=JSON.parse(ev.target.result); if(!x.ts){ toast("Ung\u00FCltige Backup-Datei",true); return; }
        iosConfirmNeutral("Alle aktuellen Daten werden durch das Backup ersetzt. Fortfahren?","Wiederherstellen",function(){
          if(x.v===3 && x.daten){ Object.keys(x.daten).forEach(function(k){ if(/^(mp_|amPro)/.test(k) && !/pin/i.test(k) && x.daten[k]!=null) localStorage.setItem(k,x.daten[k]); }); }
          else {
            var m={kunden:"mp_k",projekte:"mp_p",angebote:"mp_a",ang2:"mp_ang2",rechnungen:"mp_r",rech2:"mp_rech2",notizen:"mp_n",settings:"mp_set",vorlagen:"mp_vorl",zeiten:"mp_zeiten",material:"mp_mat",geraete:"mp_geraete",sig:"mp_sig",texte:"mp_texte",katalog:"mp_kat"};
            Object.keys(m).forEach(function(k){ if(x[k]) DB.s(m[k],x[k]); });
          }
          toast("Wiederhergestellt"); setTimeout(function(){ location.reload(); },1200);
        });
      }catch(e){ toast("Fehler beim Lesen: "+e.message,true); }
    };
    rd.readAsText(f);
  };
}
// Erinnerung auf der Startseite
(function(){
  var _rd=renderDash;
  renderDash=function(){
    _rd();
    var host=el("s-d"), ld=bkLastDays();
    var hasData=DB.kunden().length||DB.ang2().length||DB.rech2().length;
    if(host && hasData && (ld===null||ld>=14)){
      var b=host.querySelector(".a2-body"); if(!b) return;
      var c=document.createElement("div"); c.className="a2-card"; c.style.cssText="border-color:var(--acc);cursor:pointer";
      c.innerHTML="<b>Backup fehlt</b><div style='font-size:13px;color:var(--mut);margin-top:2px'>"+(ld===null?"Noch kein Backup gemacht.":"Letztes Backup vor "+ld+" Tagen.")+" Tippen zum Sichern.</div>";
      c.onclick=openBackup; b.insertBefore(c,b.firstChild);
    }
  };
  RENDERS["d"]=function(){ renderDash(); };
})();
