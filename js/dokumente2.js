/* ============================================================
   WORKBASE - einheitliche Dokumentvorschau und Angebotsannahme
   Nutzt fuer Angebot und Vorschau dieselbe BOLLER-HTML-Vorlage.
   ============================================================ */
(function () {
  var oldOpenPDF = window.openPDF;
  var oldAngOpenSig = window.angOpenSig;
  var oldBuildAngPreview = window.buildAngVorschauInline;

  function stripToolbar(html) {
    return String(html || "").replace(/<div\b[^>]*class=(["\x27])tb\1[^>]*>[\s\S]*?<\/div>/i, "");
  }

  function showDocument(html, title) {
    var modal = document.getElementById("pdf-modal");
    var frame = document.getElementById("pdf-modal-frame");
    var heading = document.getElementById("pdf-modal-title");
    if (!modal || !frame) {
      if (oldOpenPDF) return oldOpenPDF(stripToolbar(html), title);
      return;
    }
    frame.srcdoc = stripToolbar(html);
    if (heading) heading.textContent = title || "Dokumentvorschau";
    modal.classList.add("open");
  }

  // Die Bedienleiste liegt ausserhalb des eigentlichen Dokuments.
  window.openPDF = function (html, title) {
    showDocument(html, title);
  };

  var printButton = document.getElementById("pdf-modal-print");
  if (printButton) printButton.onclick = function () {
    var frame = document.getElementById("pdf-modal-frame");
    try {
      if (frame && frame.contentWindow) frame.contentWindow.print();
    } catch (e) {
      if (typeof toast === "function") toast("Druckvorschau konnte nicht geöffnet werden.", true);
    }
  };
  var backButton = document.getElementById("pdf-modal-back");
  if (backButton) backButton.onclick = function () {
    var modal = document.getElementById("pdf-modal");
    if (modal) modal.classList.remove("open");
  };

  function offerDocumentHTML(a) {
    if (!a || typeof oldBuildAngPreview !== "function" ||
        typeof _bWrap !== "function" || typeof _bCSS !== "function") {
      return "<!doctype html><html lang='de'><meta charset='utf-8'><body><p>Das Angebot konnte nicht aufgebaut werden.</p></body></html>";
    }
    // buildAngVorschauInline liefert den Dokumentinhalt; _bWrap ergänzt
    // exakt dieselben aktiven Briefpapier-CSS-Regeln wie der PDF-Renderer.
    var body = oldBuildAngPreview(a);
    return _bWrap(_bCSS(), "", body, "Angebot " + (a.nummer || ""));
  }

  function iframeDocument(html) {
    var safe = String(html || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;")
      .replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return "<iframe title='Angebotsvorschau' class='wb-document-preview' srcdoc=\"" +
      safe + "\" style='display:block;width:100%;height:72vh;min-height:520px;border:0;border-radius:12px;background:#fff'></iframe>";
  }

  // Vorschau und PDF greifen auf dieselbe HTML-Erzeugung zurück.
  window.buildAngVorschauInline = function (a) {
    return iframeDocument(offerDocumentHTML(a));
  };

  // Auch der PDF-Aufruf nutzt den identischen Dokumentinhalt, ohne App-Buttons.
  window.angPDF = function (a) {
    if (!a) {
      if (typeof toast === "function") toast("Kein Angebot", true);
      return;
    }
    if (typeof a2Flush === "function" && window.ANG && ANG.current && ANG.current.id === a.id) {
      a2Flush();
    }
    showDocument(offerDocumentHTML(a), "Angebot " + (a.nummer || ""));
  };

  // Digitale Annahme durch den Kunden vor Ort.
  window.angOpenSig = function () {
    if (oldAngOpenSig) oldAngOpenSig();
    else if (typeof mo === "function") mo("m-sig");

    setTimeout(function () {
      var canvas = document.getElementById("sigCanvas");
      var save = document.getElementById("sigSaveBtn");
      var cancel = document.getElementById("sigCancelBtn");
      var modal = document.getElementById("m-sig");
      if (!canvas || !save) return;

      var heading = modal && modal.querySelector("h2");
      if (heading) heading.textContent = "Angebot annehmen";
      var intro = modal && modal.querySelector("p");
      if (intro) intro.textContent = "Der Kunde bestätigt die Annahme des vorliegenden Angebots mit seiner Unterschrift.";

      var consent = document.getElementById("wbSigConsent");
      if (!consent && modal) {
        consent = document.createElement("p");
        consent.id = "wbSigConsent";
        consent.style.cssText = "font-size:13px;line-height:1.5;color:var(--mut);margin:0 0 12px";
        consent.textContent = "Ich nehme das vorliegende Angebot einschließlich der aufgeführten Leistungen und Preise an.";
        var wrap = canvas.parentNode;
        if (wrap && wrap.parentNode) wrap.parentNode.insertBefore(consent, wrap);
      }

      if (save.dataset.wbBound === "1") return;
      save.dataset.wbBound = "1";
      save.onclick = function () {
        var a = window.ANG && ANG.current;
        if (!a) {
          if (typeof toast === "function") toast("Kein Angebot geöffnet.", true);
          return;
        }
        if (!canvas._has) {
          if (typeof toast === "function") toast("Bitte zuerst unterschreiben.", true);
          return;
        }
        a.unterschrift = canvas.toDataURL("image/png");
        a.unterschriftAm = new Date().toISOString();
        a.unterschriftVon = a.kundeName || "Kunde";
        a.annahmeText = "Ich nehme das vorliegende Angebot einschließlich der aufgeführten Leistungen und Preise an.";
        a.status = "angenommen";
        if (typeof a2Flush === "function") a2Flush();
        else if (typeof angSave === "function") angSave();
        if (typeof mc === "function") mc("m-sig");
        if (typeof toast === "function") toast("Angebot digital angenommen und gespeichert.");
        if (typeof renderAngEditor === "function") renderAngEditor();
      };
      if (cancel) cancel.onclick = function () {
        if (typeof mc === "function") mc("m-sig");
      };
    }, 350);
  };

  // Die gespeicherte Unterschrift erscheint auf der Auftraggeber-Seite.
  window._bSig = function (inhaber, kunde, sig) {
    var date = window.ANG && ANG.current && ANG.current.unterschriftAm
      ? new Date(ANG.current.unterschriftAm).toLocaleDateString("de-DE") : "";
    var customerSignature = sig
      ? "<div style='height:50px;display:flex;align-items:flex-end'><img alt='Kundenunterschrift' src='" +
        sig + "' style='max-height:48px;max-width:100%;object-fit:contain'></div>"
      : "<div style='height:50px'></div>";
    return "<div class='sig wb-signatures'><div><div style='height:50px'></div><div class='sigl'>Ort, Datum · " +
      (typeof esc === "function" ? esc(inhaber || "Auftragnehmer") : (inhaber || "Auftragnehmer")) +
      "</div></div><div>" + customerSignature + "<div class='sigl'>" +
      (typeof esc === "function" ? esc(kunde || "Auftraggeber") : (kunde || "Auftraggeber")) +
      (date ? " · angenommen am " + date : " · Kundenunterschrift") +
      "</div></div></div>";
  };

  var style = document.createElement("style");
  style.textContent = ".wb-document-preview{box-shadow:0 2px 14px rgba(0,0,0,.12)}#prevContent{overflow:auto;max-height:74vh;background:#e9e9e7;padding:8px;border-radius:14px}#pdf-modal-frame{display:block;width:100%;height:calc(100vh - 64px);border:0;background:#fff}#pdf-modal-bar{display:flex;align-items:center;gap:10px}#pdf-modal-title{flex:1;min-width:0}";
  document.head.appendChild(style);
})();