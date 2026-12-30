// ============================================================
// SKIZZE 2 - Vektor-Skizze: Vollbild, 2-Finger-Scroll/Zoom, Linien begradigen, Raster
// Weltkoordinaten in cm. Linien: {a:[x,y], b:[x,y]}.
// Ersetzt am4Sketch aus aufmass4.js. Gespeichert wird PNG + Vektordaten (IndexedDB wb_am).
// ============================================================
function sk2Fmt(cm){ return (Math.round(cm)/100).toFixed(2).replace(".",",")+" m"; }
function sk2Rdp(p,e){
  if(p.length<3) return p.slice();
  var a=p[0], b=p[p.length-1], dm=0, di=0, dx=b[0]-a[0], dy=b[1]-a[1], L=Math.sqrt(dx*dx+dy*dy);
  for(var i=1;i<p.length-1;i++){
    var d=L?Math.abs(dy*p[i][0]-dx*p[i][1]+b[0]*a[1]-b[1]*a[0])/L:Math.hypot(p[i][0]-a[0],p[i][1]-a[1]);
    if(d>dm){ dm=d; di=i; }
  }
  if(dm>e){ var l=sk2Rdp(p.slice(0,di+1),e), r=sk2Rdp(p.slice(di),e); return l.slice(0,-1).concat(r); }
  return [a,b];
}
function sk2DistSeg(p,a,b){
  var dx=b[0]-a[0], dy=b[1]-a[1], l2=dx*dx+dy*dy, t=l2?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l2)):0;
  return Math.hypot(p[0]-(a[0]+t*dx),p[1]-(a[1]+t*dy));
}

am4Sketch=function(r,done,edit){
  var o=document.createElement("div");
  o.style.cssText="position:fixed;inset:0;z-index:9999;background:#fff;display:flex;flex-direction:column;-webkit-user-select:none;user-select:none";
  function btn(id,t,tt){ return "<button type='button' id='"+id+"' title='"+tt+"' style='min-width:40px;height:40px;border-radius:10px;border:1px solid var(--bdr);background:var(--card);color:var(--txt);font-size:19px;padding:0 6px'>"+t+"</button>"; }
  o.innerHTML="<div id='sk2Bar' style='display:flex;gap:6px;align-items:center;padding:6px 8px;padding-top:calc(6px + env(safe-area-inset-top));background:var(--bg);border-bottom:1px solid var(--bdr);overflow-x:auto;-webkit-overflow-scrolling:touch'>"+
    btn("sk2X","\u2715","Schliessen")+btn("sk2U","\u21B6","Rueckgaengig")+btn("sk2R","\u21B7","Wiederholen")+
    "<span style='width:1px;height:26px;background:var(--bdr);margin:0 2px'></span>"+
    btn("sk2tD","\u270E","Zeichnen")+btn("sk2tE","\u232B","Radierer")+btn("sk2tH","\u270B","Verschieben")+btn("sk2tM","\u2194","Wandlaenge eingeben")+btn("sk2tO","\u25AF","Tuer / Fenster")+btn("sk2tN","\u2302","Nische")+
    "<span style='width:1px;height:26px;background:var(--bdr);margin:0 2px'></span>"+
    btn("sk2G","\u25A6","Raster")+btn("sk2S","\u2571","Linien begradigen")+btn("sk2F","\u25CE","Alles zeigen")+
    "<button type='button' id='sk2A' style='margin-left:auto;height:40px;border-radius:10px;border:1px solid var(--acc);background:var(--card);color:var(--acc);font-size:14px;font-weight:600;padding:0 12px;white-space:nowrap'>Ins Aufma\u00DF</button>"+
    "<button type='button' id='sk2Ok' style='margin-left:6px;height:40px;border-radius:10px;border:0;background:var(--acc);color:#fff;font-size:15px;font-weight:600;padding:0 16px'>Fertig</button></div>"+
    "<div style='flex:1;min-height:0;position:relative'><canvas id='sk2Cv' style='position:absolute;inset:0;width:100%;height:100%;touch-action:none;background:#fff'></canvas>"+
    "<div id='sk2Hint' style='position:absolute;left:0;right:0;bottom:calc(10px + env(safe-area-inset-bottom));text-align:center;font-size:12px;color:#777;pointer-events:none'>Zeichnen mit Stift oder Finger \u00B7 zwei Finger: verschieben und zoomen</div></div>";
  document.body.appendChild(o);
  var cv=o.querySelector("#sk2Cv"), ctx, W=0, H=0, dpr=1;
  var lines=(edit&&edit.vec&&edit.vec.lines)?JSON.parse(JSON.stringify(edit.vec.lines)):[];
  var view=(edit&&edit.vec&&edit.vec.view)?{ox:edit.vec.view.ox,oy:edit.vec.view.oy,k:edit.vec.view.k}:{ox:40,oy:40,k:0.6};
  var tool="draw", grid=true, straight=true, penSeen=false, cur=null, ptrs={}, gest=null, hist=[], redo=[], dirty=false;
  function snapshot(){ return JSON.stringify(lines); }
  function push(){ hist.push(snapshot()); if(hist.length>80) hist.shift(); redo=[]; dirty=true; upd(); }
  function sc(p){ return [p[0]*view.k+view.ox, p[1]*view.k+view.oy]; }
  function wd(x,y){ return [(x-view.ox)/view.k,(y-view.oy)/view.k]; }
  function size(){ var b=cv.getBoundingClientRect(); dpr=Math.min(2,window.devicePixelRatio||1); W=b.width; H=b.height; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); ctx=cv.getContext("2d"); paint(); }

  function paintTo(c,w,h,v,opt){
    c.setTransform(opt.s||dpr,0,0,opt.s||dpr,0,0); c.fillStyle="#fff"; c.fillRect(0,0,w,h);
    function S(p){ return [p[0]*v.k+v.ox,p[1]*v.k+v.oy]; }
    if(opt.grid){
      var step=10; while(step*v.k<9) step*=5; // cm
      var x0=Math.floor(-v.ox/v.k/step)*step, x1=(w-v.ox)/v.k, y0=Math.floor(-v.oy/v.k/step)*step, y1=(h-v.oy)/v.k;
      c.lineWidth=1;
      for(var x=x0;x<=x1;x+=step){ var major=(Math.round(x/step)%5===0); c.strokeStyle=major?"#d9d6d0":"#efede9"; var sx=Math.round(x*v.k+v.ox)+.5; c.beginPath(); c.moveTo(sx,0); c.lineTo(sx,h); c.stroke(); }
      for(var y=y0;y<=y1;y+=step){ var mj=(Math.round(y/step)%5===0); c.strokeStyle=mj?"#d9d6d0":"#efede9"; var sy=Math.round(y*v.k+v.oy)+.5; c.beginPath(); c.moveTo(0,sy); c.lineTo(w,sy); c.stroke(); }
    }
    c.lineCap="round"; c.lineJoin="round"; c.strokeStyle="#1b1b1b"; c.lineWidth=opt.lw||3;
    lines.forEach(function(l){ var a=S(l.a), b=S(l.b); c.strokeStyle=l.nische?"#7c3aed":"#1b1b1b"; c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]); c.stroke(); });
    lines.forEach(function(l){
      (l.op||[]).forEach(function(op){
        var a=S(l.a), b=S(l.b), pl=Math.hypot(b[0]-a[0],b[1]-a[1]); if(!pl) return;
        var ux=(b[0]-a[0])/pl, uy=(b[1]-a[1])/pl, cx=a[0]+(b[0]-a[0])*op.pos, cy=a[1]+(b[1]-a[1])*op.pos, hw=op.b*v.k/2;
        var p1=[cx-ux*hw,cy-uy*hw], p2=[cx+ux*hw,cy+uy*hw];
        c.strokeStyle="#fff"; c.lineWidth=(opt.lw||3)+4; c.beginPath(); c.moveTo(p1[0],p1[1]); c.lineTo(p2[0],p2[1]); c.stroke();
        c.lineWidth=2;
        if(op.t==="tuer"){ c.strokeStyle="#d97706"; var an=Math.atan2(uy,ux); c.beginPath(); c.moveTo(p1[0],p1[1]); c.lineTo(p1[0]-uy*hw*2,p1[1]+ux*hw*2); c.stroke(); c.beginPath(); c.arc(p1[0],p1[1],hw*2,an,an+Math.PI/2); c.stroke(); }
        else { c.strokeStyle="#2563eb"; [-3,3].forEach(function(o){ c.beginPath(); c.moveTo(p1[0]-uy*o,p1[1]+ux*o); c.lineTo(p2[0]-uy*o,p2[1]+ux*o); c.stroke(); }); }
      });
    });
    c.lineWidth=opt.lw||3; c.fillStyle="#1b1b1b";
    lines.forEach(function(l){ [l.a,l.b].forEach(function(p){ var q=S(p); c.beginPath(); c.arc(q[0],q[1],3.2,0,7); c.fill(); }); });
    c.font="600 "+(opt.fs||13)+"px -apple-system,Helvetica,Arial,sans-serif"; c.textAlign="center"; c.textBaseline="middle";
    lines.forEach(function(l){
      var len=Math.hypot(l.b[0]-l.a[0],l.b[1]-l.a[1]), a=S(l.a), b=S(l.b), pl=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(len<5||pl<46) return;
      var mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2, nx=-(b[1]-a[1])/pl, ny=(b[0]-a[0])/pl; if(ny>0){ nx=-nx; ny=-ny; }
      var t=sk2Fmt(len), tw=c.measureText(t).width+10, px=mx+nx*13, py=my+ny*13;
      c.fillStyle="rgba(255,255,255,.88)"; c.fillRect(px-tw/2,py-9,tw,18); c.fillStyle="#b4532d"; c.fillText(t,px,py);
    });
    if(opt.live&&cur&&cur.pts.length>1){ c.strokeStyle="#6b7280"; c.lineWidth=2; c.beginPath(); cur.pts.forEach(function(p,i){ var q=S(p); if(i) c.lineTo(q[0],q[1]); else c.moveTo(q[0],q[1]); }); c.stroke(); }
  }
  function paint(){ if(!ctx) return; paintTo(ctx,W,H,view,{grid:true,live:true}); }

  function upd(){
    function on(id,v){ var e=o.querySelector("#"+id); e.style.background=v?"var(--tint)":"var(--card)"; e.style.borderColor=v?"var(--acc)":"var(--bdr)"; }
    on("sk2tD",tool==="draw"); on("sk2tE",tool==="erase"); on("sk2tH",tool==="hand"); on("sk2tM",tool==="meas"); on("sk2tO",tool==="open"); on("sk2tN",tool==="nis"); on("sk2G",grid); on("sk2S",straight);
    o.querySelector("#sk2U").style.opacity=hist.length?1:.35; o.querySelector("#sk2R").style.opacity=redo.length?1:.35;
  }

  // ---- Begradigen ----
  function allVerts(){ var v=[]; lines.forEach(function(l){ v.push(l.a,l.b); }); return v; }
  function nearV(p,tol,skip){ var best=null,bd=tol; allVerts().forEach(function(q){ var d=Math.hypot(q[0]-p[0],q[1]-p[1]); if(d<bd){ bd=d; best=q; } }); return best; }
  function finish(pts){
    var tol=18/view.k, path=0; for(var i=1;i<pts.length;i++) path+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    if(path*view.k<14) return false;
    var P=sk2Rdp(pts,9/view.k).map(function(p){ return [p[0],p[1]]; }); if(P.length<2) return false;
    var s0=nearV(P[0],tol); if(s0) P[0]=[s0[0],s0[1]]; else if(grid) P[0]=[Math.round(P[0][0]/10)*10,Math.round(P[0][1]/10)*10];
    for(var j=1;j<P.length;j++){
      var a=P[j-1], b=P[j], dx=b[0]-a[0], dy=b[1]-a[1];
      if(straight){
        var ang=Math.atan2(dy,dx), sn=Math.round(ang/(Math.PI/4))*(Math.PI/4), c=Math.cos(sn), s=Math.sin(sn);
        var ax=Math.abs(c)>.99, ay=Math.abs(s)>.99, len;
        if(ax){ len=Math.abs(dx); if(grid) len=Math.round(len/10)*10; b=[a[0]+Math.sign(c)*len,a[1]]; }
        else if(ay){ len=Math.abs(dy); if(grid) len=Math.round(len/10)*10; b=[a[0],a[1]+Math.sign(s)*len]; }
        else { len=(Math.abs(dx)+Math.abs(dy))/2; b=[a[0]+Math.sign(dx)*len,a[1]+Math.sign(dy)*len]; }
      } else if(grid){ b=[Math.round(b[0]/10)*10,Math.round(b[1]/10)*10]; }
      P[j]=b;
    }
    var last=P.length-1, sl=nearV(P[last],tol);
    if(sl) P[last]=[sl[0],sl[1]];
    if(P.length>=3 && Math.hypot(P[0][0]-P[last][0],P[0][1]-P[last][1])<tol*1.4){
      if(straight){ var pa=P[last-1], pb=P[last], pdx=Math.abs(pb[0]-pa[0]), pdy=Math.abs(pb[1]-pa[1]);
        if(pdy<=pdx*0.4143) pa[1]=P[0][1]; else if(pdx<=pdy*0.4143) pa[0]=P[0][0]; }
      P[last]=[P[0][0],P[0][1]];
    }
    // gleichgerichtete Teilstuecke zusammenfassen
    for(var m=P.length-2;m>=1;m--){
      var u=[P[m][0]-P[m-1][0],P[m][1]-P[m-1][1]], w=[P[m+1][0]-P[m][0],P[m+1][1]-P[m][1]], lu=Math.hypot(u[0],u[1]), lw=Math.hypot(w[0],w[1]);
      if(lu&&lw&&(u[0]*w[0]+u[1]*w[1])/(lu*lw)>0.985) P.splice(m,1);
    }
    push();
    for(var k=1;k<P.length;k++){ if(Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1])>0.5) lines.push({a:P[k-1],b:P[k]}); }
    return true;
  }
  function erase(p){
    var tol=14/view.k, n=lines.length;
    var keep=lines.filter(function(l){ return sk2DistSeg(p,l.a,l.b)>tol; });
    if(keep.length!==n){ if(!cur||!cur.erased){ push(); if(cur) cur.erased=true; } lines=keep; paint(); }
  }

  // ---- Zeiger ----
  function pos(e){ var b=cv.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top]; }
  function touches(){ return Object.keys(ptrs).filter(function(k){ return ptrs[k].t==="touch"; }); }
  function startGest(){
    var t=touches(); if(t.length<2) return;
    var A=ptrs[t[0]], B=ptrs[t[1]], mx=(A.x+B.x)/2, my=(A.y+B.y)/2;
    gest={d0:Math.hypot(A.x-B.x,A.y-B.y)||1, k0:view.k, w:wd(mx,my)}; cur=null; paint();
  }
  cv.addEventListener("pointerdown",function(e){
    e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
    var p=pos(e); ptrs[e.pointerId]={x:p[0],y:p[1],t:e.pointerType};
    if(e.pointerType==="pen") penSeen=true;
    var h=o.querySelector("#sk2Hint"); if(h) h.style.display="none";
    if(touches().length>=2){ startGest(); return; }
    if(gest) return;
    var panOnly=(tool==="hand")||(e.pointerType==="touch"&&penSeen);
    if(panOnly){ cur={pan:true,sx:p[0],sy:p[1],ox:view.ox,oy:view.oy}; return; }
    if(tool==="meas"||tool==="open"||tool==="nis"){ cur={tap:true,sx:p[0],sy:p[1]}; return; }
    if(tool==="erase"){ cur={erase:true}; erase(wd(p[0],p[1])); return; }
    cur={pts:[wd(p[0],p[1])]};
  });
  cv.addEventListener("pointermove",function(e){
    var q=ptrs[e.pointerId]; if(!q) return; e.preventDefault();
    var p=pos(e); q.x=p[0]; q.y=p[1];
    if(gest){
      var t=touches(); if(t.length<2) return;
      var A=ptrs[t[0]], B=ptrs[t[1]], mx=(A.x+B.x)/2, my=(A.y+B.y)/2, d=Math.hypot(A.x-B.x,A.y-B.y);
      view.k=Math.max(0.08,Math.min(8,gest.k0*d/gest.d0)); view.ox=mx-gest.w[0]*view.k; view.oy=my-gest.w[1]*view.k; paint(); return;
    }
    if(!cur) return;
    if(cur.tap) return;
    if(cur.pan){ view.ox=cur.ox+(p[0]-cur.sx); view.oy=cur.oy+(p[1]-cur.sy); paint(); return; }
    if(cur.erase){ erase(wd(p[0],p[1])); return; }
    cur.pts.push(wd(p[0],p[1])); paint();
  });
  function up(e){
    var had=ptrs[e.pointerId]; delete ptrs[e.pointerId];
    if(gest){ if(touches().length<2) gest=null; cur=null; paint(); return; }
    if(!had||!cur) return;
    var c=cur; cur=null;
    if(c.pts){ finish(c.pts); }
    if(c.tap){ var pp=pos(e); if(Math.hypot(pp[0]-c.sx,pp[1]-c.sy)<10) tapAt(wd(pp[0],pp[1])); }
    upd(); paint();
  }
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",function(e){ e.preventDefault(); var p=pos(e), w=wd(p[0],p[1]), nk=Math.max(0.08,Math.min(8,view.k*(e.deltaY<0?1.12:1/1.12))); view.k=nk; view.ox=p[0]-w[0]*nk; view.oy=p[1]-w[1]*nk; paint(); },{passive:false});

  function fit(){
    if(!lines.length){ view={ox:40,oy:40,k:0.6}; paint(); return; }
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; lines.forEach(function(l){ [l.a,l.b].forEach(function(p){ x0=Math.min(x0,p[0]); y0=Math.min(y0,p[1]); x1=Math.max(x1,p[0]); y1=Math.max(y1,p[1]); }); });
    var pad=60, k=Math.min((W-2*pad)/Math.max(30,x1-x0),(H-2*pad)/Math.max(30,y1-y0)); k=Math.max(0.08,Math.min(2,k));
    view.k=k; view.ox=(W-(x1-x0)*k)/2-x0*k; view.oy=(H-(y1-y0)*k)/2-y0*k; paint();
  }
  function close(){ window.removeEventListener("resize",size); o.remove(); }
  function num(v){ var n=parseFloat(String(v||"").replace(",",".")); return isNaN(n)?0:n; }
  function ask(title,fields,btns,pre){
    var s=document.createElement("div"); s.style.cssText="position:absolute;left:0;right:0;top:0;bottom:0;background:rgba(0,0,0,.4);display:flex;align-items:flex-end;justify-content:center;z-index:9";
    var h="<div style='background:var(--bg);color:var(--txt);width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:16px;padding-bottom:calc(16px + env(safe-area-inset-bottom))'><div style='font-size:17px;font-weight:700;margin-bottom:10px'>"+title+"</div>"+(pre||"");
    fields.forEach(function(f){ h+="<div style='margin-bottom:8px'><label style='font-size:12px;color:var(--mut)'>"+f.l+"</label><input data-f='"+f.id+"' value=\""+String(f.v==null?"":f.v).replace(/"/g,"&quot;")+"\" inputmode='"+(f.txt?"text":"decimal")+"' style='width:100%;font-size:16px;padding:10px;border-radius:10px;border:1px solid var(--bdr);background:var(--card);color:var(--txt)'></div>"; });
    btns.forEach(function(b){ h+="<button type='button' data-b='"+b.id+"' style='width:100%;height:46px;margin-top:6px;border-radius:12px;border:"+(b.p?"0":"1px solid var(--bdr)")+";background:"+(b.p?"var(--acc)":"var(--card)")+";color:"+(b.p?"#fff":(b.red?"var(--red)":"var(--txt)"))+";font-size:16px;font-weight:600'>"+b.t+"</button>"; });
    s.innerHTML=h+"</div>"; o.appendChild(s);
    function vals(){ var r={}; s.querySelectorAll("[data-f]").forEach(function(i){ r[i.getAttribute("data-f")]=i.value; }); return r; }
    s.querySelectorAll("[data-b]").forEach(function(bt){ bt.onclick=function(){ var b=btns.filter(function(x){ return x.id===bt.getAttribute("data-b"); })[0], v=vals(); s.remove(); if(b.fn) b.fn(v); }; });
    var f0=s.querySelector("[data-f]"); if(f0){ f0.focus(); try{ f0.select(); }catch(x){} }
    return s;
  }
  function nearLine(p,tol){ var best=null,bd=tol; lines.forEach(function(l){ var d=sk2DistSeg(p,l.a,l.b); if(d<bd){ bd=d; best=l; } }); return best; }
  function setLen(l,newcm){
    var dx=l.b[0]-l.a[0], dy=l.b[1]-l.a[1], len=Math.hypot(dx,dy); if(!len||newcm<=0) return;
    var ux=dx/len, uy=dy/len, d=[ux*(newcm-len),uy*(newcm-len)], pb=l.b[0]*ux+l.b[1]*uy;
    push();
    lines.forEach(function(m){ [m.a,m.b].forEach(function(q){ if(q[0]*ux+q[1]*uy>=pb-0.5){ q[0]+=d[0]; q[1]+=d[1]; } }); });
    paint();
  }
  function tapAt(p){
    var tol=22/view.k, l=nearLine(p,tol); if(!l) return;
    if(tool==="meas"){
      var len=Math.hypot(l.b[0]-l.a[0],l.b[1]-l.a[1]);
      ask("Wandl\u00E4nge",[{id:"l",l:"L\u00E4nge in m",v:(Math.round(len)/100).toFixed(2).replace(".",",")}],[{id:"ok",t:"\u00DCbernehmen",p:1,fn:function(v){ var n=num(v.l)*100; if(n<10){ toast("Bitte L\u00E4nge in m eingeben",true); return; } setLen(l,n); }},{id:"x",t:"Abbrechen"}]);
      return;
    }
    if(tool==="nis"){
      var nb=[{id:"ok",t:"Als Nische markieren",p:1,fn:function(v){ var h=num(v.h)*100; if(h<50){ toast("Nischenh\u00F6he in m eingeben",true); return; } push(); l.nische={h:h}; paint(); }}];
      if(l.nische) nb.push({id:"del",t:"Markierung entfernen",red:1,fn:function(){ push(); delete l.nische; paint(); }});
      nb.push({id:"x",t:"Abbrechen"});
      ask("Nische",[{id:"h",l:"H\u00F6he der Nische in m (bis Sturz)",v:l.nische?(l.nische.h/100).toFixed(2).replace(".",","):"2,50"}],nb,
        "<div style='font-size:13px;color:var(--mut);margin-bottom:8px'>Tippe die R\u00FCckwand der Nische an. Die beiden angrenzenden W\u00E4nde werden als Laibungen \u00FCbernommen, \u00FCber der \u00D6ffnung entsteht ein Sturzstreifen.</div>");
      return;
    }
    var dl=Math.hypot(l.b[0]-l.a[0],l.b[1]-l.a[1])||1, t=((p[0]-l.a[0])*(l.b[0]-l.a[0])+(p[1]-l.a[1])*(l.b[1]-l.a[1]))/(dl*dl);
    var ex=null; (l.op||[]).forEach(function(op){ if(Math.abs(op.pos-t)*dl<op.b/2+15) ex=op; });
    var typ=ex?ex.t:"tuer";
    var pre="<div style='display:flex;gap:8px;margin-bottom:10px'><button type='button' id='skTt' style='flex:1;height:40px;border-radius:10px;border:2px solid var(--bdr);background:var(--card);color:var(--txt)'>T\u00FCr</button><button type='button' id='skTf' style='flex:1;height:40px;border-radius:10px;border:2px solid var(--bdr);background:var(--card);color:var(--txt)'>Fenster</button></div>";
    var btns=[{id:"ok",t:"Speichern",p:1,fn:function(v){ var b=num(v.b)*100, h=num(v.h)*100; if(b<10||h<10){ toast("Ma\u00DFe eingeben",true); return; }
          push(); var half=b/2/dl, pos=Math.max(half,Math.min(1-half,t)); if(ex){ ex.t=typ; ex.b=b; ex.h=h; } else { l.op=l.op||[]; l.op.push({t:typ,b:b,h:h,pos:pos}); } paint(); }}];
    if(ex) btns.push({id:"del",t:"Entfernen",red:1,fn:function(){ push(); l.op=l.op.filter(function(x){ return x!==ex; }); paint(); }});
    btns.push({id:"x",t:"Abbrechen"});
    var sh=ask(ex?"\u00D6ffnung \u00E4ndern":"T\u00FCr / Fenster",[{id:"b",l:"Breite in m",v:ex?(ex.b/100).toFixed(2).replace(".",","):"1,01"},{id:"h",l:"H\u00F6he in m",v:ex?(ex.h/100).toFixed(2).replace(".",","):"2,05"}],btns,pre);
    function sel(){ sh.querySelector("#skTt").style.borderColor=typ==="tuer"?"var(--acc)":"var(--bdr)"; sh.querySelector("#skTf").style.borderColor=typ==="offen"?"var(--acc)":"var(--bdr)"; }
    function dflt(){ var bi=sh.querySelector("[data-f='b']"), hi=sh.querySelector("[data-f='h']"); if(!ex){ bi.value="1,01"; hi.value=typ==="tuer"?"2,05":"1,25"; } }
    sh.querySelector("#skTt").onclick=function(){ typ="tuer"; sel(); dflt(); }; sh.querySelector("#skTf").onclick=function(){ typ="offen"; sel(); dflt(); }; sel();
  }
  function order(){
    var key=function(p){ return Math.round(p[0])+"_"+Math.round(p[1]); }, rest=lines.slice();
    if(!rest.length) return {walls:[],closed:false};
    var first=rest.shift(), chain=[{l:first,rev:false}], end=key(first.b), start=key(first.a);
    for(var guard=0;guard<500;guard++){
      var idx=-1,rev=false; for(var i=0;i<rest.length;i++){ if(key(rest[i].a)===end){ idx=i; rev=false; break; } if(key(rest[i].b)===end){ idx=i; rev=true; break; } }
      if(idx<0) break; var m=rest.splice(idx,1)[0]; chain.push({l:m,rev:rev}); end=key(rev?m.a:m.b);
      if(end===start) break;
    }
    var closed=(end===start&&chain.length>=3);
    rest.forEach(function(l){ chain.push({l:l,rev:false}); });
    return {walls:chain,closed:closed};
  }
  function toAufmass(){
    if(!lines.length){ toast("Noch nichts gezeichnet",true); return; }
    var od=order();
    ask("Ins Aufma\u00DF \u00FCbernehmen",[{id:"n",l:"Raumname",v:"Skizzenraum",txt:1},{id:"h",l:"Wandh\u00F6he in m",v:"2,50"}],
      [{id:"ok",t:"Raum anlegen",p:1,fn:function(v){
        var hmm=Math.round((num(v.h)||2.5)*1000), nm=(v.n||"Skizzenraum").trim()||"Skizzenraum", abz=[], area=0;
        var N=od.walls.length, role={}, zf=[], nn=0;
        od.walls.forEach(function(w,i){ if(w.l.nische){ role[i]={r:"back",h:w.l.nische.h}; var pi=od.closed?(i+N-1)%N:i-1, ni=od.closed?(i+1)%N:i+1; if(pi>=0&&!role[pi]) role[pi]={r:"s1",h:w.l.nische.h}; if(ni<N&&ni!==pi&&!role[ni]) role[ni]={r:"s2",h:w.l.nische.h}; } });
        var waende=od.walls.map(function(w,i){
          var len=Math.hypot(w.l.b[0]-w.l.a[0],w.l.b[1]-w.l.a[1]), ro=role[i], isN=!!ro;
          (w.l.op||[]).forEach(function(op){ var a=AufmassStore.newAbz(); a.typ=op.t; a.nm=(op.t==="tuer"?"T\u00FCr":"Fenster")+" (Wand "+(i+1)+")"; a.b_mm=Math.round(op.b*10); a.h_mm=Math.round(op.h*10); if(isN) a.grp="Nische"; abz.push(a); });
          var o={id:AufmassStore.uid(),nm:"Wand "+(i+1),l_mm:Math.round(len*10),h_mm:hmm};
          if(isN){ nn++; o.grp="Nische"; o.h_mm=Math.round(ro.h*10); o.nm=ro.r==="back"?"Nische R\u00FCckwand":(ro.r==="s1"?"Nische Laibung 1":"Nische Laibung 2");
            if(ro.r==="back"&&hmm-o.h_mm>0) zf.push({id:AufmassStore.uid(),nm:"Sturz Nische",l_mm:Math.round(len*10),h_mm:hmm-o.h_mm}); }
          return o;
        });
        if(od.closed){ var vs=od.walls.map(function(w){ return w.rev?w.l.b:w.l.a; }); for(var i=0;i<vs.length;i++){ var a=vs[i], b=vs[(i+1)%vs.length]; area+=a[0]*b[1]-b[0]*a[1]; } area=Math.abs(area)/2; }
        var room={id:AufmassStore.uid(),name:nm,typ:"Raum",ebene:r.ebene||"EG",mode:"wand",vobRegel:"18363",waende:waende,decke_mm2:Math.round(area*100),zusatzFlaechen:zf,abzuege:abz,bodenBeschichten:false,ausstattung:{heizkoerper:0,steckdosen:0},v2:true};
        AufmassStore.save(room);
        toast("Raum \""+nm+"\" angelegt: "+waende.length+" W\u00E4nde"+(abz.length?", "+abz.length+" Abz\u00FCge":"")+(nn?", Nische mit Sturz":"")+(od.closed?", Fl\u00E4che "+(Math.round(area)/10000).toFixed(2).replace(".",",")+" m\u00B2":""));
      }},{id:"x",t:"Abbrechen"}],
      "<div style='font-size:13px;color:var(--mut);margin-bottom:8px'>"+od.walls.length+" W\u00E4nde"+(od.closed?" (geschlossener Raum)":" (offen - keine Deckenfl\u00E4che)")+"</div>");
  }
  function q(id){ return o.querySelector("#"+id); }
  q("sk2tM").onclick=function(){ tool="meas"; upd(); }; q("sk2tN").onclick=function(){ tool="nis"; upd(); }; q("sk2tO").onclick=function(){ tool="open"; upd(); }; q("sk2A").onclick=toAufmass;
  q("sk2tD").onclick=function(){ tool="draw"; upd(); }; q("sk2tE").onclick=function(){ tool="erase"; upd(); }; q("sk2tH").onclick=function(){ tool="hand"; upd(); };
  q("sk2G").onclick=function(){ grid=!grid; upd(); }; q("sk2S").onclick=function(){ straight=!straight; upd(); }; q("sk2F").onclick=fit;
  q("sk2U").onclick=function(){ if(!hist.length) return; redo.push(snapshot()); lines=JSON.parse(hist.pop()); upd(); paint(); };
  q("sk2R").onclick=function(){ if(!redo.length) return; hist.push(snapshot()); lines=JSON.parse(redo.pop()); upd(); paint(); };
  q("sk2X").onclick=function(){ if(dirty&&lines.length){ iosConfirmNeutral("Skizze verwerfen?","Verwerfen",close); } else close(); };
  q("sk2Ok").onclick=function(){
    if(!lines.length){ toast("Noch nichts gezeichnet",true); return; }
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; lines.forEach(function(l){ [l.a,l.b].forEach(function(p){ x0=Math.min(x0,p[0]); y0=Math.min(y0,p[1]); x1=Math.max(x1,p[0]); y1=Math.max(y1,p[1]); }); });
    var m=70, bw=(x1-x0)+2*m, bh=(y1-y0)+2*m, k=Math.min(1,1100/ (bw*1.0)); // gleiche Einheiten: cm
    var kk=Math.min(1100/bw,1100/bh,1.6), out=document.createElement("canvas"); out.width=Math.round(bw*kk); out.height=Math.round(bh*kk);
    var c2=out.getContext("2d"), v={ox:(m-x0)*kk,oy:(m-y0)*kk,k:kk};
    paintTo(c2,out.width,out.height,v,{grid:false,s:1,lw:3,fs:14});
    var rec={id:(edit&&edit.id)||("m"+Date.now()),rid:r.id,kind:"skizze",data:out.toDataURL("image/png"),ts:(edit&&edit.ts)||Date.now(),vec:{lines:lines,view:view}};
    AM4.put(rec,function(){ close(); toast("Skizze gespeichert"); done(); });
  };
  setTimeout(function(){ size(); if(edit&&edit.vec) fit(); upd(); },30); window.addEventListener("resize",size); upd();
};
