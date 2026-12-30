/* ============================================================
   WORKBASE - gemeinsamer Dokumenten-Renderer + Angebotsannahme
   Wird nach Design-/Dokumentmodulen geladen. Nutzt bestehende
   BOLLER-Vorlagen und Datenmodelle; keine Migration erforderlich.
   ============================================================ */
(function(){
  var wbOldOpenPDF = window.openPDF;
  var wbOldAngOpenSig = window.angOpenSig;
  var wbOldAngPDF = window.angPDF;

  function wbStripToolbar(html){
    return String(html||"").replace(/<div class=["']tb["']>[\\s\\S]*?<\\/div>/i,"");
  }
  function wbShowDocument(html,title){
    var modal=document.getElementById("pdf-modal");
    var frame=document.getElementById("pdf-modal-frame");
    var heading=document.getElementById("pdf-modal-title");
    if(!modal||!frame){ if(wbOldOpenPDF) return wbOldOpenPDF(wbStripToolbar(html),title); return; }
    frame.srcdoc=wbStripToolbar(html);
    if(heading) heading.textContent=title||"Dokumentvorschau";
    modal.classList.add("open");
  }
  // Einziger Einstieg für fertige Dokumente: Drucksteuerung bleibt in der App-Leiste.
  window.openPDF=function(html,title){ wbShowDocument(html,title); };
  var printBtn=document.getElementById("pdf-modal-print");
  if(printBtn) printBtn.onclick=function(){
    var frame=document.getElementById("pdf-modal-frame");
    try{ if(frame&&frame.contentWindow) frame.contentWindow.print(); }
    catch(e){ if(typeof toast==="function") toast("Druckvorschau konnte nicht geöffnet werden.",true); }
  };
  var backBtn=document.getElementById("pdf-modal-back");
  if(backBtn) backBtn.onclick=function(){ var m=document.getElementById("pdf-modal"); if(m)m.classList.remove("open"); };

  function wbCapture(run){
    var html="", old=window.openPDF;
    window.openPDF=function(h){ html=h; };
    try{ run(); }catch(e){ html="<html><body><p>Dokument konnte nicht aufgebaut werden: "+String(e.message||e)+"</p></body></html>"; }
    window.openPDF=old;
    return wbStripToolbar(html);
  }
  function wbOfferHtml(a){
    return wbCapture(function(){
      if(typeof _angPDF_alt==="function") _angPDF_alt(a);
      else if(wbOldAngPDF) wbOldAngPDF(a);
    });
  }
  function wbInvoiceHtml(r){
    return wbCapture(function(){ if(typeof rechPDF==="function") rechPDF(r); });
  }
  function wbIframeDoc(html){
    var safe=String(html||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
    return "<iframe title='Dokumentvorschau' class='wb-document-preview' srcdoc=\""+safe+"\" style='display:block;width:100%;height:72vh;min-height:520px;border:0;border-radius:12px;background:#fff'></iframe>";
  }

  // Vorschau und PDF verwenden dieselbe vollständige HTML-Dokumentvorlage.
  window.buildAngVorschauInline=function(a){
    return wbIframeDoc(wbOfferHtml(a));
  };

  // Kundenunterschrift: Zustimmung und Signatur werden am Angebot gespeichert.
  window.angOpenSig=function(){
    if(wbOldAngOpenSig) wbOldAngOpenSig();
    else if(typeof mo==="function") mo("m-sig");
    setTimeout(function(){
      var cv=document.getElementById("sigCanvas");
      var save=document.getElementById("sigSaveBtn");
      var clear=document.getElementById("sigClearBtn");
      var cancel=document.getElementById("sigCancelBtn");
      var modal=document.getElementById("m-sig");
      if(!cv||!save) return;
      var title=modal&&modal.querySelector("h2");
      if(title) title.textContent="Angebot annehmen";
      var intro=modal&&modal.querySelector("p");
      if(intro) intro.textContent="Der Kunde bestätigt die Annahme des Angebots mit seiner Unterschrift.";
      var note=document.getElementById("wbSigConsent");
      if(!note&&modal){
        note=document.createElement("p"); note.id="wbSigConsent";
        note.style.cssText="font-size:12px;line-height:1.45;color:var(--mut);margin:0 0 10px";
        note.textContent="Ich nehme das vorliegende Angebot einschließlich der aufgeführten Leistungen und Preise an.";
        var canvasWrap=cv.parentNode; if(canvasWrap&&canvasWrap.parentNode) canvasWrap.parentNode.insertBefore(note,canvasWrap);
      }
      if(clear) clear.onclick=function(){
        var ctx=cv.getContext("2d"); if(ctx)ctx.clearRect(0,0,cv.width,cv.height);
        cv._has=false; var ph=document.getElementById("sigPh"); if(ph)ph.style.display="block";
      };
      if(cancel) cancel.onclick=function(){ if(typeof mc==="function")mc("m-sig"); };
      save.onclick=function(){
        var a=window.ANG&&ANG.current;
        if(!a){ if(typeof toast==="function")toast("Kein Angebot geöffnet.",true); return; }
        if(!cv._has){ if(typeof toast==="function")toast("Bitte zuerst unterschreiben.",true); return; }
        a.unterschrift=cv.toDataURL("image/png");
        a.unterschriftAm=new Date().toISOString();
        a.unterschriftVon=a.kundeName||"Kunde";
        a.annahmeText="Ich nehme das vorliegende Angebot einschließlich der aufgeführten Leistungen und Preise an.";
        a.status="angenommen";
        if(typeof a2Flush==="function") a2Flush();
        else if(typeof angSave==="function") angSave();
        if(typeof mc==="function")mc("m-sig");
        if(typeof toast==="function")toast("Angebot digital angenommen und gespeichert.");
        if(typeof renderAngEditor==="function")renderAngEditor();
      };
    },350);
  };

  // Unterschrift wird als Kundenunterschrift rechts dargestellt, nicht beim Auftragnehmer.
  window._bSig=function(inhaber,kunde,sig){
    var datum=window.ANG&&ANG.current&&ANG.current.unterschriftAm
      ?new Date(ANG.current.unterschriftAm).toLocaleDateString("de-DE"):"";
    var accepted=sig?"<div style='height:50px;display:flex;align-items:flex-end'><img alt='Kundenunterschrift' src='"+sig+"' style='max-height:48px;max-width:100%;object-fit:contain'></div>":"<div style='height:50px'></div>";
    return "<div class='sig wb-signatures'><div><div style='height:50px'></div><div class='sigl'>Ort, Datum · "+(typeof esc==="function"?esc(inhaber||"Auftragnehmer"):inhaber||"Auftragnehmer")+"</div></div><div>"+accepted+"<div class='sigl'>"+(typeof esc==="function"?esc(kunde||"Auftraggeber"):kunde||"Auftraggeber")+(datum?" · angenommen am "+datum:" · Kundenunterschrift")+"</div></div></div>";
  };

  // Angebots-PDF bleibt in der bestehenden Nummern-/Speicherlogik, öffnet aber
  // die bereinigte Dokumentansicht ohne eingebetteten Druckbutton.
  window.angPDF=function(a){
    if(!a){ if(typeof toast==="function")toast("Kein Angebot",true); return; }
    if(typeof a2Flush==="function" && window.ANG && ANG.current && ANG.current.id===a.id) a2Flush();
    if(wbOldAngPDF) wbOldAngPDF(a);
  };

  // Vorschau-Modal erhält dieselbe A4-Seite wie der PDF-Export.
  var previewPrint=document.getElementById("prevPrint");
  if(previewPrint) previewPrint.onclick=function(){
    var frame=document.querySelector("#prevContent iframe");
    try{ if(frame&&frame.contentWindow) frame.contentWindow.print(); }catch(e){}
  };
  var previewClose=document.getElementById("prevCl");
  if(previewClose) previewClose.onclick=function(){ if(typeof mc==="function")mc("m-prev"); };
  var style=document.createElement("style");
  style.textContent=".wb-document-preview{box-shadow:0 2px 14px rgba(0,0,0,.12)}#prevContent{overflow:auto;max-height:74vh;background:#e9e9e7;padding:8px;border-radius:14px}#pdf-modal-frame{background:#fff}#pdf-modal-bar{display:flex;align-items:center;gap:10px}#pdf-modal-title{flex:1;min-width:0}";
  document.head.appendChild(style);
})();