// ============================================================
// FARBKONZEPT, MOODBOARD, VISUALISIERUNG (Kundenansicht)
// Eigenstaendig; Kunde und Baustelle optional. Daten: mp_farb
// Konzept {id,name,kundeId,pid,raeume:[{id,name,farben:[{id,rolle,hex,name,code}]}],bilder:[dataURL],notiz}
// ============================================================
var FB = { det:"", tab:"raeume", sheet:null, cs:null };
var FB_ROLLEN=["Wand","Decke","Akzentwand","Holz/Lack","Boden"];
var FB_PRESET=["#F5F1E8","#EAE3D5","#D9CBB2","#C2A98A","#A9B7A0","#7F9C8B","#9DB4C0","#5F7A8C","#D8A6A0","#B4532D","#8A8F8C","#4A4F52","#2F3A40","#E7C873","#FFFFFF","#1C1C1E"];
function fbAll(){ try{ return JSON.parse(localStorage.getItem("mp_farb")||"[]"); }catch(e){ return []; } }
function fbPut(a){ try{ localStorage.setItem("mp_farb",JSON.stringify(a)); }catch(e){ toast("Speicher voll - weniger Fotos nutzen",true); } }
function fbGet(id){ return fbAll().filter(function(x){ return x.id===id; })[0]; }
function fbSave(c){ var A=fbAll(), i=A.findIndex(function(x){ return x.id===c.id; }); if(i>=0) A[i]=c; else A.push(c); fbPut(A); }
function fbShade(hex,f){ var n=parseInt(hex.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255; function c(v){ return Math.max(0,Math.min(255,Math.round(v*f))); } return "#"+[c(r),c(g),c(b)].map(function(v){ return ("0"+v.toString(16)).slice(-2); }).join(""); }
function fbCol(raum,rolle,def){ var f=(raum.farben||[]).filter(function(x){ return x.rolle===rolle; })[0]; return f?f.hex:def; }
function fbValid(h){ return /^#[0-9a-fA-F]{6}$/.test(h); }

function fbRoomSvg(r){
  var wand=fbCol(r,"Wand","#EDE8DF"), decke=fbCol(r,"Decke","#FFFFFF"), akz=fbCol(r,"Akzentwand",wand), holz=fbCol(r,"Holz/Lack","#FFFFFF"), boden=fbCol(r,"Boden","#B79B7A");
  return "<svg viewBox='0 0 300 200' style='width:100%;border-radius:12px;display:block' xmlns='http://www.w3.org/2000/svg'>"+
    "<polygon points='0,0 300,0 240,45 60,45' fill='"+decke+"'/>"+
    "<rect x='60' y='45' width='180' height='95' fill='"+wand+"'/>"+
    "<polygon points='0,0 60,45 60,140 0,200' fill='"+akz+"'/>"+
    "<polygon points='300,0 240,45 240,140 300,200' fill='"+fbShade(wand,.92)+"'/>"+
    "<polygon points='0,200 60,140 240,140 300,200' fill='"+boden+"'/>"+
    "<rect x='60' y='134' width='180' height='6' fill='"+holz+"' stroke='rgba(0,0,0,.12)' stroke-width='.5'/>"+
    "<rect x='170' y='62' width='50' height='45' fill='#DCEBF5' stroke='"+holz+"' stroke-width='4'/><line x1='195' y1='62' x2='195' y2='107' stroke='"+holz+"' stroke-width='2'/>"+
    "<rect x='85' y='105' width='70' height='30' rx='6' fill='rgba(60,60,60,.55)'/><rect x='85' y='96' width='70' height='14' rx='6' fill='rgba(60,60,60,.45)'/></svg>";
}
function fbSwatches(r,big){
  var F=r.farben||[]; if(!F.length) return "<div style='color:var(--mut);font-size:14px'>Noch keine Farben.</div>";
  var s=big?44:30;
  return F.map(function(f){ return "<div style='display:flex;align-items:center;gap:10px;margin:6px 0'><span style='width:"+s+"px;height:"+s+"px;border-radius:10px;background:"+f.hex+";border:1px solid var(--bdr);flex:none'></span>"+
    "<div><b>"+a2e(f.rolle)+"</b><br><small style='color:var(--mut)'>"+a2e([f.name,f.code,f.hex.toUpperCase()].filter(Boolean).join(" \u00B7 "))+"</small></div></div>"; }).join("");
}

function renderFarbe(){
  var host=el("s-farbe"); if(!host) return;
  var c=FB.det?fbGet(FB.det):null;
  if(c){ fbDetail(host,c); return; }
  FB.det="";
  var A=fbAll(), K=DB.kunden();
  var cards=A.length?A.slice().reverse().map(function(x){
    var k=x.kundeId?K.filter(function(y){ return y.id===x.kundeId; })[0]:null, dots="";
    (x.raeume||[]).forEach(function(r){ (r.farben||[]).forEach(function(f){ if(dots.length<400) dots+="<span style='width:18px;height:18px;border-radius:50%;background:"+f.hex+";border:1px solid var(--bdr);display:inline-block'></span>"; }); });
    return "<div class='a2-lc'><div class='a2-lc-top' data-fbo='"+x.id+"'><div class='a2-lc-l'><div class='a2-lc-nr'>"+a2e(x.name)+"</div><div class='a2-lc-k'>"+a2e(k?k.name:"Ohne Kunde")+" \u00B7 "+(x.raeume||[]).length+" R\u00E4ume</div>"+
      (dots?"<div style='display:flex;gap:4px;flex-wrap:wrap;margin-top:8px'>"+dots+"</div>":"")+"</div><div class='a2-lc-r'>"+a2svg(A2IC.chev,18)+"</div></div></div>"; }).join(""):"<div class='empty'><p>Noch kein Farbkonzept</p></div>";
  host.innerHTML="<div class='ph'><h1>Farbkonzept</h1><p>Farben, Moodboard, Kundenansicht</p></div><div class='sb'><button class='btn bp' id='fbNew' style='margin-bottom:10px'>+ Neues Farbkonzept</button><div style='display:flex;flex-direction:column;gap:10px'>"+cards+"</div></div>"+(FB.sheet==="neu"?fbNewSheet():"");
  var n=el("fbNew"); if(n) n.onclick=function(){ FB.sheet="neu"; renderFarbe(); };
  host.querySelectorAll("[data-fbo]").forEach(function(b){ b.onclick=function(){ FB.det=b.getAttribute("data-fbo"); FB.tab="raeume"; renderFarbe(); window.scrollTo(0,0); }; });
  var cx=el("fbCx"); if(cx) cx.onclick=function(){ FB.sheet=null; renderFarbe(); };
  var sv=el("fbSv"); if(sv) sv.onclick=function(){
    var nm=el("fbN").value.trim(); if(!nm){ toast("Name erforderlich",true); return; }
    var c2={id:uid(),name:nm,kundeId:el("fbK").value,pid:el("fbP").value,raeume:[],bilder:[],notiz:"",datum:new Date().toISOString().slice(0,10)};
    fbSave(c2); FB.sheet=null; FB.det=c2.id; renderFarbe();
  };
}
function fbNewSheet(){
  return "<div class='a2-ov'><div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>Neues Farbkonzept</div><div style='display:flex;flex-direction:column;gap:10px'>"+
   "<div class='a2-f'><label for='fbN'>Name *</label><input id='fbN' placeholder='z. B. Haus M\u00FCller'></div>"+
   "<div class='a2-f'><label for='fbK'>Kunde (optional)</label><select id='fbK'><option value=''>Kein Kunde</option>"+DB.kunden().map(function(k){ return "<option value='"+k.id+"'>"+a2e(k.name)+"</option>"; }).join("")+"</select></div>"+
   "<div class='a2-f'><label for='fbP'>Baustelle (optional)</label><select id='fbP'><option value=''>Keine</option>"+DB.projekte().map(function(p){ return "<option value='"+p.id+"'>"+a2e(p.name)+"</option>"; }).join("")+"</select></div></div>"+
   "<button class='btn bp' id='fbSv' style='width:100%;margin-top:12px'>Anlegen</button><button class='a2-bt' id='fbCx' style='width:100%;margin-top:10px'>Abbrechen</button></div></div>";
}

function fbDetail(host,c){
  var tabs=[["raeume","R\u00E4ume"],["mood","Moodboard"],["vor","Vorschau"]].map(function(t){ return "<button class='a2-chip"+(FB.tab===t[0]?" on":"")+"' data-fbt='"+t[0]+"'>"+t[1]+"</button>"; }).join("");
  var body="";
  if(FB.tab==="raeume"){
    body=(c.raeume||[]).map(function(r){ return "<div class='a2-card'><div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px'><b style='font-size:16px'>"+a2e(r.name)+"</b>"+
      "<span><button class='a2-chip' data-fbaf='"+r.id+"'>+ Farbe</button> <button class='a2-ib' data-fbrd='"+r.id+"' style='width:36px;height:36px;border-radius:10px;display:inline-flex'>"+a2svg(A2IC.x,14)+"</button></span></div>"+
      (r.farben||[]).map(function(f){ return "<div data-fbef='"+r.id+":"+f.id+"' style='display:flex;align-items:center;gap:10px;margin:6px 0;cursor:pointer'><span style='width:34px;height:34px;border-radius:10px;background:"+f.hex+";border:1px solid var(--bdr);flex:none'></span><div><b>"+a2e(f.rolle)+"</b><br><small style='color:var(--mut)'>"+a2e([f.name,f.code,f.hex.toUpperCase()].filter(Boolean).join(" \u00B7 "))+"</small></div></div>"; }).join("")+
      ((r.farben||[]).length?"":"<small style='color:var(--mut)'>Noch keine Farben</small>")+"</div>"; }).join("")+
      "<div class='a2-card'><div style='display:flex;gap:8px'><input id='fbRN' placeholder='Neuer Raum, z. B. Wohnzimmer' style='flex:1;min-height:44px;padding:0 12px;font-size:16px'><button class='a2-add' id='fbRA'>"+a2svg(A2IC.plus)+"</button></div></div>";
  } else if(FB.tab==="mood"){
    var pal=""; (c.raeume||[]).forEach(function(r){ (r.farben||[]).forEach(function(f){ pal+="<span style='flex:1;min-width:36px;height:44px;background:"+f.hex+"'></span>"; }); });
    body=(pal?"<div style='display:flex;flex-wrap:wrap;border-radius:12px;overflow:hidden;border:1px solid var(--bdr)'>"+pal+"</div>":"")+
      "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px'>"+(c.bilder||[]).map(function(b,i){ return "<div style='position:relative'><img src='"+b+"' data-fbim='"+i+"' style='width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block'></div>"; }).join("")+"</div>"+
      "<label class='btn bg2' style='display:block;text-align:center;cursor:pointer'>+ Foto hinzuf\u00FCgen<input id='fbFoto' type='file' accept='image/*' multiple style='display:none'></label>"+
      "<div class='a2-card'><div style='font-weight:700;margin-bottom:6px'>Notizen / Stil</div><textarea id='fbNo' rows='4' style='width:100%;padding:10px 12px;font-size:16px' placeholder='Stichworte zum Stil, W\u00FCnsche des Kunden ...'>"+a2e(c.notiz||"")+"</textarea></div>";
  } else {
    body=((c.raeume||[]).length?(c.raeume).map(function(r){ return "<div class='a2-card'><div style='font-weight:700;margin-bottom:8px'>"+a2e(r.name)+"</div>"+fbRoomSvg(r)+"<div style='margin-top:8px'>"+fbSwatches(r)+"</div></div>"; }).join(""):"<div style='color:var(--mut)'>Lege zuerst R\u00E4ume mit Farben an.</div>")+
      "<button class='btn bp' id='fbKV' style='width:100%'>Kundenansicht</button><button class='btn bg2' id='fbPdf' style='width:100%'>Als PDF</button>";
  }
  host.innerHTML="<div class='a2-hd'><button class='a2-ib' id='fbBack'>"+a2svg(A2IC.back)+"</button><div style='flex:1;min-width:0'><div style='font-size:18px;font-weight:700'>"+a2e(c.name)+"</div></div><button class='a2-ib' id='fbDel' aria-label='L\u00F6schen'>"+a2svg(A2IC.x,18)+"</button></div>"+
    "<div class='a2-body' style='padding-bottom:96px'><div class='a2-chips'>"+tabs+"</div>"+body+"</div>"+(FB.cs?fbColorSheet():"");
  fbBind(host,c);
}
function fbColorSheet(){
  var s=FB.cs;
  return "<div class='a2-ov'><div class='a2-sheet'><div class='a2-grab'></div><div class='a2-sh-t'>"+(s.fid?"Farbe bearbeiten":"Farbe hinzuf\u00FCgen")+"</div>"+
   "<div class='a2-f'><label for='fcR'>Bereich</label><select id='fcR'>"+FB_ROLLEN.map(function(x){ return "<option"+(s.rolle===x?" selected":"")+">"+x+"</option>"; }).join("")+"</select></div>"+
   "<div style='display:flex;gap:8px;align-items:flex-end;margin-top:8px'><div class='a2-f' style='flex:1'><label for='fcH'>Farbe (Hex)</label><input id='fcH' value='"+a2e(s.hex)+"' maxlength='7'></div><input id='fcP' type='color' value='"+(fbValid(s.hex)?s.hex:"#cccccc")+"' style='width:56px;height:48px;padding:2px;border-radius:10px'></div>"+
   "<div style='display:flex;flex-wrap:wrap;gap:8px;margin:10px 0'>"+FB_PRESET.map(function(h){ return "<button data-fcq='"+h+"' style='width:34px;height:34px;border-radius:50%;background:"+h+";border:2px solid var(--bdr)'></button>"; }).join("")+"</div>"+
   "<div style='display:flex;gap:8px'><div class='a2-f' style='flex:1'><label for='fcN'>Name</label><input id='fcN' value=\""+a2e(s.name)+"\" placeholder='z. B. Sandstein'></div><div class='a2-f' style='flex:1'><label for='fcC'>Herstellercode</label><input id='fcC' value=\""+a2e(s.code)+"\" placeholder='NCS / RAL'></div></div>"+
   "<button class='btn bp' id='fcSv' style='width:100%;margin-top:12px'>Speichern</button>"+(s.fid?"<button class='a2-li red' id='fcDl' style='margin-top:10px'><b>Farbe entfernen</b></button>":"")+
   "<button class='a2-bt' id='fcCx' style='width:100%;margin-top:10px'>Abbrechen</button></div></div>";
}
function fbResize(file,cb){
  var fr=new FileReader(); fr.onload=function(){ var im=new Image(); im.onload=function(){ var m=640,sc=Math.min(1,m/Math.max(im.width,im.height)),cv=document.createElement("canvas"); cv.width=Math.round(im.width*sc); cv.height=Math.round(im.height*sc); cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height); cb(cv.toDataURL("image/jpeg",.7)); }; im.src=fr.result; }; fr.readAsDataURL(file);
}
function fbKundenHtml(c){
  var k=c.kundeId?DB.kunden().filter(function(y){ return y.id===c.kundeId; })[0]:null;
  return (c.raeume||[]).map(function(r){ return "<div style='margin-bottom:28px'><h2 style='font-size:22px;margin:0 0 10px'>"+a2e(r.name)+"</h2>"+fbRoomSvg(r)+"<div style='margin-top:12px'>"+fbSwatches(r,true)+"</div></div>"; }).join("");
}
function fbBind(host,c){
  function on(id,fn){ var e=el(id); if(e) e.onclick=fn; }
  host.querySelectorAll("[data-fbt]").forEach(function(b){ b.onclick=function(){ FB.tab=b.getAttribute("data-fbt"); renderFarbe(); }; });
  on("fbBack",function(){ FB.det=""; renderFarbe(); });
  on("fbDel",function(){ iosConfirm("Farbkonzept l\u00F6schen?",function(){ fbPut(fbAll().filter(function(x){ return x.id!==c.id; })); FB.det=""; renderFarbe(); }); });
  on("fbRA",function(){ var n=el("fbRN").value.trim(); if(!n) return; c.raeume.push({id:uid(),name:n,farben:[]}); fbSave(c); renderFarbe(); });
  host.querySelectorAll("[data-fbrd]").forEach(function(b){ b.onclick=function(){ var id=b.getAttribute("data-fbrd"); iosConfirm("Raum l\u00F6schen?",function(){ c.raeume=c.raeume.filter(function(r){ return r.id!==id; }); fbSave(c); renderFarbe(); }); }; });
  host.querySelectorAll("[data-fbaf]").forEach(function(b){ b.onclick=function(){ FB.cs={rid:b.getAttribute("data-fbaf"),fid:"",rolle:"Wand",hex:"#EDE8DF",name:"",code:""}; renderFarbe(); }; });
  host.querySelectorAll("[data-fbef]").forEach(function(b){ b.onclick=function(){ var p=b.getAttribute("data-fbef").split(":"), r=c.raeume.filter(function(x){ return x.id===p[0]; })[0], f=r.farben.filter(function(x){ return x.id===p[1]; })[0]; FB.cs={rid:r.id,fid:f.id,rolle:f.rolle,hex:f.hex,name:f.name||"",code:f.code||""}; renderFarbe(); }; });
  var h=el("fcH"), p=el("fcP");
  if(h){ h.oninput=function(){ if(fbValid(h.value)) p.value=h.value; }; p.oninput=function(){ h.value=p.value; };
    host.querySelectorAll("[data-fcq]").forEach(function(b){ b.onclick=function(){ h.value=b.getAttribute("data-fcq"); p.value=h.value; }; }); }
  on("fcCx",function(){ FB.cs=null; renderFarbe(); });
  on("fcSv",function(){
    var hx=el("fcH").value.trim(); if(hx.charAt(0)!=="#") hx="#"+hx; if(!fbValid(hx)){ toast("Hex-Farbe ung\u00FCltig",true); return; }
    var s=FB.cs, r=c.raeume.filter(function(x){ return x.id===s.rid; })[0], o={id:s.fid||uid(),rolle:el("fcR").value,hex:hx,name:el("fcN").value,code:el("fcC").value};
    var i=r.farben.findIndex(function(x){ return x.id===o.id; }); if(i>=0) r.farben[i]=o; else r.farben.push(o);
    fbSave(c); FB.cs=null; renderFarbe();
  });
  on("fcDl",function(){ var s=FB.cs, r=c.raeume.filter(function(x){ return x.id===s.rid; })[0]; r.farben=r.farben.filter(function(x){ return x.id!==s.fid; }); fbSave(c); FB.cs=null; renderFarbe(); });
  var fo=el("fbFoto"); if(fo) fo.onchange=function(){ var fs=Array.prototype.slice.call(fo.files); (function nxt(){ var f=fs.shift(); if(!f){ renderFarbe(); return; } fbResize(f,function(d){ c.bilder.push(d); fbSave(c); nxt(); }); })(); };
  host.querySelectorAll("[data-fbim]").forEach(function(b){ b.onclick=function(){ var i=+b.getAttribute("data-fbim"); iosConfirm("Foto entfernen?",function(){ c.bilder.splice(i,1); fbSave(c); renderFarbe(); }); }; });
  var no=el("fbNo"); if(no) no.onchange=function(){ c.notiz=no.value; fbSave(c); toast("Gespeichert"); };
  on("fbKV",function(){
    var o=document.createElement("div"); o.id="fbKVo"; o.style.cssText="position:fixed;inset:0;z-index:9999;background:var(--bg);overflow-y:auto;padding:20px 18px 60px";
    o.innerHTML="<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:16px'><div><div style='font-size:12px;color:var(--mut);letter-spacing:.1em'>BOLLER \u00B7 FARBKONZEPT</div><h1 style='font-size:26px;margin:4px 0'>"+a2e(c.name)+"</h1></div><button class='btn bg2' id='fbKVx'>Schlie\u00DFen</button></div>"+fbKundenHtml(c);
    document.body.appendChild(o); el("fbKVx").onclick=function(){ o.remove(); };
  });
  on("fbPdf",function(){
    var s=DB.settings(), tb='<div class="tb"><button onclick="window.print()">Drucken / Als PDF speichern</button></div>';
    var body=_bHeader("Farbkonzept",esc(c.name))+"<div class='db'><div class='dtb'><h2>Farbkonzept &ndash; "+esc(c.name)+"</h2></div>"+
      (c.raeume||[]).map(function(r){ return "<div style='margin:14px 0;page-break-inside:avoid'><h3 style='margin:0 0 8px'>"+esc(r.name)+"</h3><div style='max-width:420px'>"+fbRoomSvg(r)+"</div>"+(r.farben||[]).map(function(f){ return "<div style='display:flex;align-items:center;gap:10px;margin:6px 0'><span style='width:28px;height:28px;border-radius:6px;background:"+f.hex+";border:1px solid #ccc;display:inline-block'></span><span><b>"+esc(f.rolle)+"</b> &ndash; "+esc([f.name,f.code,f.hex.toUpperCase()].filter(Boolean).join(" / "))+"</span></div>"; }).join("")+"</div>"; }).join("")+"</div>"+_bFooter("",s);
    openPDF(_bWrap(_bCSS(),tb,body,"Farbkonzept "+c.name),"Farbkonzept-"+c.name.replace(/[^A-Za-z0-9 _-]/g,""));
  });
}
RENDERS["farbe"] = renderFarbe;
