/* Importer fuer den erweiterten BOLLER-Leistungskatalog.
   Fuegt ausschliesslich neue IDs hinzu; vorhandene Eintraege und Preise bleiben unangetastet. */
(function(){
  function installBollerImportButton(){
    var host=document.getElementById("s-kat");
    if(!host || document.getElementById("bollerImportBtn")) return;
    var anchor=host.querySelector(".ktab");
    if(!anchor) return;
    var btn=document.createElement("button");
    btn.id="bollerImportBtn";
    btn.className="btn bg2";
    btn.style.cssText="width:100%;margin:0 0 10px";
    btn.textContent="BOLLER-Katalog importieren ("+(window.BOLLER_KATALOG||[]).length+" neue Richtpreise)";
    anchor.parentNode.insertBefore(btn,anchor);
    btn.onclick=function(){
      var source=window.BOLLER_KATALOG||[];
      if(!source.length){ if(typeof toast==="function") toast("Katalogdaten nicht geladen",true); return; }
      var current=DB.katalog();
      var ids={}; current.forEach(function(x){ids[x.id]=true;});
      var add=source.filter(function(x){return !ids[x.id];});
      if(!add.length){ if(typeof toast==="function") toast("BOLLER-Katalog ist bereits importiert"); return; }
      if(!window.confirm(add.length+" neue BOLLER-Leistungen importieren? Bestehende Leistungen und Preise bleiben unveraendert.")) return;
      DB.sKat(current.concat(add));
      if(typeof toast==="function") toast(add.length+" BOLLER-Leistungen importiert");
      if(typeof renderKatalog==="function") renderKatalog();
    };
  }
  var previous=window.renderKatalog;
  if(typeof previous==="function"){
    window.renderKatalog=function(){ previous(); installBollerImportButton(); };
  } else {
    document.addEventListener("DOMContentLoaded",installBollerImportButton);
  }
})();