/* BOLLER KI Farbstudio – Erweiterung des bestehenden Farbkonzept-Moduls */
(function(){
  if (typeof fbDetail !== "function" || typeof FB === "undefined") return;
  var baseDetail = fbDetail;

  function aiEndpoint(){ return (localStorage.getItem("wb_ai_endpoint") || "").trim(); }
  function aiSetEndpoint(v){ try { localStorage.setItem("wb_ai_endpoint", v.trim()); } catch(e){} }
  function escAI(v){ return String(v || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }

  fbDetail = function(host, c){
    if (FB.tab !== "ki") {
      baseDetail(host, c);
      var chips = host.querySelector(".a2-chips");
      if (chips && !chips.querySelector("[data-fbt='ki']")) {
        var b = document.createElement("button");
        b.className = "a2-chip";
        b.setAttribute("data-fbt","ki");
        b.textContent = "KI-Studio";
        b.onclick = function(){ FB.tab = "ki"; renderFarbe(); };
        chips.appendChild(b);
      }
      return;
    }
    renderStudio(host, c);
  };

  function renderStudio(host, c){
    var endpoint = aiEndpoint();
    var latest = c.kiErgebnis || "";
    var source = c.kiFoto || "";
    var colors = (c.raeume || []).reduce(function(all,r){
      (r.farben || []).forEach(function(f){ all.push({label:r.name+" · "+f.rolle+" · "+(f.name || f.code || f.hex),hex:f.hex}); });
      return all;
    },[]);
    host.innerHTML =
      "<div class='a2-hd'><button class='a2-ib' id='fbBack'>"+a2svg(A2IC.back)+"</button><div style='flex:1;min-width:0'><div style='font-size:18px;font-weight:700'>"+a2e(c.name)+"</div><small style='color:var(--mut)'>BOLLER KI · Farbstudio</small></div></div>"+
      "<div class='a2-body' style='padding-bottom:100px'><div class='a2-chips'><button class='a2-chip' data-fbt='raeume'>Räume</button><button class='a2-chip' data-fbt='mood'>Moodboard</button><button class='a2-chip' data-fbt='vor'>Vorschau</button><button class='a2-chip on' data-fbt='ki'>KI-Studio</button></div>"+
      "<div class='a2-card' style='padding:16px'><div style='font-size:18px;font-weight:800;margin-bottom:5px'>Raumfoto neu gestalten</div><div style='font-size:13px;color:var(--mut);line-height:1.5;margin-bottom:14px'>Lade ein Foto hoch, wähle den Bereich und den Farbton. Die KI erstellt eine fotorealistische Gestaltungsidee.</div>"+
      (source ? "<img src='"+source+"' alt='Ausgangsfoto' style='width:100%;max-height:300px;object-fit:contain;background:var(--s2);border-radius:12px;margin-bottom:10px'>" : "<label class='btn bg2' style='display:block;text-align:center;padding:18px;cursor:pointer;border:1.5px dashed var(--bdr)'>＋ Raumfoto aufnehmen oder auswählen<input id='fbAiFile' type='file' accept='image/*' capture='environment' style='display:none'></label>")+
      (source ? "<div style='display:flex;gap:8px;margin-bottom:12px'><label class='btn bg2' style='flex:1;text-align:center;cursor:pointer'>Foto ändern<input id='fbAiFile' type='file' accept='image/*' capture='environment' style='display:none'></label><button class='btn bg2' id='fbAiRemove' style='flex:1'>Foto entfernen</button></div>" : "")+
      "<div class='a2-f'><label>Bereich</label><select id='fbAiArea'><option>Alle sichtbaren Wände</option><option>Akzentwand</option><option>Decke</option><option>Fassade</option><option>Holz / Lackflächen</option></select></div>"+
      "<div class='a2-f' style='margin-top:10px'><label>Farbton</label><div style='display:flex;gap:9px;align-items:center'><input id='fbAiColor' type='color' value='"+escAI(c.kiFarbton || "#A9B7A0")+"' style='width:54px;height:48px;padding:3px'><input id='fbAiHex' value='"+escAI(c.kiFarbton || "#A9B7A0")+"' maxlength='7' placeholder='#A9B7A0' style='flex:1'></div></div>"+
      (colors.length ? "<div style='font-size:12px;color:var(--mut);margin:10px 0 5px'>Farbtöne aus deinem Farbkonzept</div><div style='display:flex;flex-wrap:wrap;gap:7px'>"+colors.map(function(f){return "<button type='button' data-ai-color='"+f.hex+"' title='"+escAI(f.label)+"' style='width:34px;height:34px;border-radius:50%;background:"+f.hex+";border:2px solid var(--bdr)'></button>";}).join("")+"</div>" : "")+
      "<div class='a2-f' style='margin-top:12px'><label>Oberfläche</label><select id='fbAiFinish'><option>glatt gestrichene Wand</option><option>feine mineralische Putzstruktur</option><option>Betonoptik</option><option>Kalkputz, wolkig und matt</option><option>Holz- oder Lackoberfläche</option></select></div>"+
      "<div class='a2-f' style='margin-top:10px'><label>Zusätzliche Wünsche (optional)</label><textarea id='fbAiNotes' rows='3' placeholder='z. B. warmes Greige, matt, eher zurückhaltend ...'>"+escAI(c.kiNotiz || "")+"</textarea></div>"+
      "<button class='btn bp' id='fbAiGenerate' style='width:100%;margin-top:14px;min-height:48px'>✦ Visualisierung erstellen</button>"+
      "<div id='fbAiStatus' style='font-size:12px;color:var(--mut);margin-top:10px;line-height:1.5'>"+(endpoint ? "KI-Endpunkt hinterlegt. Die Bildbearbeitung wird über einen geschützten Server ausgeführt." : "Noch nicht verbunden: Hinterlege unten die Adresse des bereitgestellten KI-Servers.")+"</div></div>"+
      (latest ? "<div class='a2-card'><div style='font-weight:700;margin-bottom:8px'>Letzte Visualisierung</div><img src='"+latest+"' alt='KI-Visualisierung' style='width:100%;border-radius:12px;display:block'><div style='font-size:11px;color:var(--mut);margin-top:8px'>Gestaltungsidee – nicht farbverbindlich. Originalfoto bleibt erhalten.</div><button class='btn bg2' id='fbAiSave' style='width:100%;margin-top:10px'>Im Moodboard speichern</button></div>" : "")+
      "<div class='a2-card'><div style='font-weight:700;margin-bottom:6px'>KI-Verbindung</div><div style='font-size:12px;color:var(--mut);line-height:1.5;margin-bottom:9px'>Server-Adresse (Cloudflare Worker). Der OpenAI-Schlüssel wird ausschließlich serverseitig gespeichert.</div><input id='fbAiEndpoint' type='url' value='"+escAI(endpoint)+"' placeholder='https://dein-worker.workers.dev' style='width:100%;padding:12px;font-size:15px'><button class='btn bg2' id='fbAiEndpointSave' style='width:100%;margin-top:8px'>Verbindung speichern</button></div>"+
      "<div style='font-size:11px;color:var(--mut);line-height:1.5;padding:0 4px'>Hinweis: KI-Bilder können Details wie Kanten, Schatten oder Bauteile verändern. Vor Ausführung immer Originalfarbton und Musterfläche prüfen.</div></div>";

    host.querySelectorAll("[data-fbt]").forEach(function(b){ b.onclick=function(){ FB.tab=b.getAttribute("data-fbt"); renderFarbe(); }; });
    var back=host.querySelector("#fbBack"); if(back) back.onclick=function(){ FB.det=""; FB.tab="raeume"; renderFarbe(); };
    var endpointSave=host.querySelector("#fbAiEndpointSave"); if(endpointSave) endpointSave.onclick=function(){ aiSetEndpoint(host.querySelector("#fbAiEndpoint").value); toast("KI-Verbindung gespeichert"); renderFarbe(); };
    var file=host.querySelector("#fbAiFile");
    if(file) file.onchange=function(){
      var f=file.files && file.files[0]; if(!f) return;
      if(f.size>15*1024*1024){ toast("Bitte ein Foto unter 15 MB wählen",true); return; }
      fbResize(f,function(data){ c.kiFoto=data; fbSave(c); renderFarbe(); });
    };
    var remove=host.querySelector("#fbAiRemove"); if(remove) remove.onclick=function(){ c.kiFoto=""; fbSave(c); renderFarbe(); };
    var color=host.querySelector("#fbAiColor"), hex=host.querySelector("#fbAiHex");
    if(color && hex){
      color.oninput=function(){ hex.value=color.value.toUpperCase(); c.kiFarbton=color.value; fbSave(c); };
      hex.onchange=function(){ var v=hex.value.trim(); if(v.charAt(0)!=="#") v="#"+v; if(/^#[0-9a-fA-F]{6}$/.test(v)){ color.value=v; c.kiFarbton=v; fbSave(c); } else toast("Ungültiger Hex-Farbton",true); };
    }
    host.querySelectorAll("[data-ai-color]").forEach(function(b){ b.onclick=function(){ var v=b.getAttribute("data-ai-color"); color.value=v; hex.value=v.toUpperCase(); c.kiFarbton=v; fbSave(c); }; });
    var notes=host.querySelector("#fbAiNotes"); if(notes) notes.onchange=function(){ c.kiNotiz=notes.value; fbSave(c); };
    var gen=host.querySelector("#fbAiGenerate"); if(gen) gen.onclick=async function(){
      var url=aiEndpoint(), status=host.querySelector("#fbAiStatus");
      if(!c.kiFoto){ toast("Bitte zuerst ein Raumfoto hochladen",true); return; }
      if(!url){ toast("Bitte zuerst den KI-Server verbinden",true); return; }
      var col=hex.value.trim(); if(col.charAt(0)!=="#") col="#"+col;
      if(!/^#[0-9a-fA-F]{6}$/.test(col)){ toast("Bitte einen gültigen Farbton wählen",true); return; }
      gen.disabled=true; gen.textContent="Visualisierung wird erstellt …";
      if(status) status.textContent="Das Foto wird sicher an deinen KI-Server übertragen. Je nach Bild kann die Erstellung etwas dauern.";
      try{
        var response=await fetch(url.replace(/\/$/,"")+"/visualize",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({image:c.kiFoto,color:col,area:host.querySelector("#fbAiArea").value,finish:host.querySelector("#fbAiFinish").value,notes:notes.value})});
        var result=await response.json();
        if(!response.ok) throw new Error(result.error || "KI-Anfrage fehlgeschlagen");
        if(!result.image || !/^data:image\//.test(result.image)) throw new Error("Der KI-Server hat kein gültiges Bild geliefert");
        c.kiErgebnis=result.image; c.kiFarbton=col; c.kiNotiz=notes.value; fbSave(c);
        toast("Visualisierung erstellt"); renderFarbe();
      }catch(e){ if(status) status.textContent=e.message; toast(e.message,true); gen.disabled=false; gen.textContent="✦ Erneut versuchen"; }
    };
    var save=host.querySelector("#fbAiSave"); if(save) save.onclick=function(){
      if(!c.kiErgebnis) return;
      fbResize(dataUrlFile(c.kiErgebnis),function(data){ c.bilder=c.bilder||[]; c.bilder.push(data); fbSave(c); toast("Im Moodboard gespeichert"); FB.tab="mood"; renderFarbe(); });
    };
  }

  function dataUrlFile(dataUrl){
    var parts=dataUrl.split(","), mime=(parts[0].match(/:(.*?);/)||[])[1]||"image/jpeg";
    var binary=atob(parts[1]), bytes=new Uint8Array(binary.length);
    for(var i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
    return new Blob([bytes],{type:mime});
  }
})();
