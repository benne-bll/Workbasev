/* ============================================================
   AUFMASS NEU (Aufmass2)
   Neue Oberflaeche, nutzt AufmassLogik (Rechenregeln, VOB) und
   AufmassStore (Speicher "amPro2") aus aufmass.js unveraendert.
   Erreichbar ueber Mehr > Aufmass (neu). Das alte Aufmass bleibt.
   Nur ASCII im Code, Sonderzeichen als \u-Escapes (WKWebView).
   ============================================================ */
var Aufmass2 = (function() {

var EBENEN = ["EG","OG","DG","KG","Anbau","Garage"];
var RAUMTYPEN = ["Wohnzimmer","Schlafzimmer","Kueche","Bad","Flur","Kinderzimmer","Buero","Abstellraum","Technikraum","Waschkueche","Treppenhaus"];
var ECKEN = ["Aussenecke","Innenecke"];
var SEITEN = ["Nord","Ost","Sued","West"];
var REGELN = [
  {k:"18363", n:"Maler (DIN 18363)"},
  {k:"18345", n:"WDVS (DIN 18345)"},
  {k:"18350", n:"Putz (DIN 18350)"}
];
var SQ = "\u00B2";
var MULT = "\u00D7";
var MINUS = "\u2212";

var S = { tab:"innen", ebene:"Alle", editId:null, delArm:false };
var root = null;

/* ---------- Helfer ---------- */
function esc2(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function num(v){
  var s = String(v==null?"":v).replace(/\s/g,"").replace(",",".");
  var n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}
function toMm(v){ return Math.round(num(v)*1000); }
function dec(n, d){ return n.toFixed(d).replace(".",","); }
function mS(mm){ return dec(mm/1000, 2); }
function aS(mm2){ return dec(mm2/1000000, 2); }
function inp(v){ return (v>0) ? mS(v) : ""; }

function allRooms(){ return AufmassStore.getAll(); }
function byId(id){ return AufmassStore.get(id); }
function inTab(r){ return S.tab==="fassade" ? r.mode==="fassade" : (r.mode==="gesamt" || r.mode==="wand"); }
function ebeneOf(r){ return r.ebene || "EG"; }

function newRoom(typ, ebene){
  return {
    id: AufmassStore.uid(), name: typ, typ: typ, ebene: ebene, mode: "gesamt",
    vobRegel: "18363", laenge_mm: 0, breite_mm: 0, hoehe_mm: 2500,
    zusatzFlaechen: [], abzuege: [], bodenBeschichten: false,
    ausstattung: { heizkoerper: 0, steckdosen: 0 }, v2: true
  };
}
function newRoomWand(ebene){
  return {
    id: AufmassStore.uid(), name: "Raum", typ: "Raum", ebene: ebene, mode: "wand",
    vobRegel: "18363", waende: [{ id: AufmassStore.uid(), nm: "Wand 1", l_mm: 0, h_mm: 2500 }], decke_mm2: 0,
    zusatzFlaechen: [], abzuege: [], bodenBeschichten: false,
    ausstattung: { heizkoerper: 0, steckdosen: 0 }, v2: true
  };
}
function newFassade(){
  return {
    id: AufmassStore.uid(), name: "Fassade", mode: "fassade", vobRegel: "18363",
    seiten: [AufmassStore.newSeite("Nord")], sockel: { h_mm: 0, umfang_mm: 0 },
    laibung: { h_mm: 0, t_mm: 0, anz: 0 }, ecken: [], abzuege: [], v2: true
  };
}

/* ---------- Rechnung (baut auf AufmassLogik.berechne auf) ---------- */
function calc(r){
  var c = AufmassLogik.berechne(r);
  var out = { c: c };
  if (r.mode === "fassade") {
    var hauptfl = 0;
    (c.seiten_details || []).forEach(function(s){ hauptfl += s.gesamt; });
    var lm = c.lm || {};
    out.haupt = hauptfl;
    out.sockel_m2 = Math.round((lm.sockel_m2 || 0) * 1000000);
    out.laib_m2 = Math.round((lm.laib_m2 || 0) * 1000000);
    var ecken = 0;
    (r.ecken || []).forEach(function(e){ ecken += (e.lfm_mm || 0); });
    out.ecken_mm = ecken;
    out.zu = c.wand_netto;
  } else {
    var door = 0;
    (r.abzuege || []).forEach(function(a){ if (a.typ === "tuer") door += (a.b_mm || 0) * (a.anz || 1); });
    out.sockel_mm = Math.max(0, c.umfang_mm - door);
    out.zu = c.wand_netto + c.decke + (r.bodenBeschichten ? c.boden : 0);
    out.abdeck = c.boden;
  }
  return out;
}

function persist(r){
  AufmassStore.save(r);
  var ch = document.getElementById("am2-status");
  if (ch) ch.className = "am2-chip ok";
}

/* ---------- Bausteine ---------- */
var ICON = {
  back: "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M15 6l-6 6 6 6'/></svg>",
  check: "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12.5l4.5 4.5L19 7.5'/></svg>",
  plus: "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round'><path d='M12 5v14M5 12h14'/></svg>",
  minus: "<svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round'><path d='M5 12h14'/></svg>",
  plus18: "<svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round'><path d='M12 5v14M5 12h14'/></svg>",
  trash: "<svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3'/></svg>",
  chev: "<svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M9 6l6 6-6 6'/></svg>"
};

function statusChip(){
  return "<span id='am2-status' class='am2-chip ok'>" + ICON.check + " Gespeichert</span>";
}
function field(label, f, val, unit, extra){
  extra = extra || {};
  return "<div class='am2-f'><label>" + label + "</label><div class='am2-in'>" +
    "<input type='text' inputmode='" + (extra.text ? "text" : "decimal") + "' autocomplete='off' data-f='" + f + "'" +
    (extra.id ? " data-i='" + extra.id + "'" : "") + (extra.fid ? " id='" + extra.fid + "'" : "") +
    " value=\"" + esc2(val) + "\"" + (extra.ph ? " placeholder='" + extra.ph + "'" : "") + ">" +
    (unit ? "<span>" + unit + "</span>" : "") + "</div></div>";
}
function calcField(label, id, text){
  return "<div class='am2-f'><label>" + label + "</label><div class='am2-in calc' id='" + id + "'>" + text + "</div></div>";
}
function selectF(label, f, val, opts){
  return "<div class='am2-f'><label>" + label + "</label><div class='am2-in'><select data-f='" + f + "'>" +
    opts.map(function(o){
      var k = (typeof o === "string") ? o : o.k, n = (typeof o === "string") ? o : o.n;
      return "<option value='" + esc2(k) + "'" + (k === val ? " selected" : "") + ">" + esc2(n) + "</option>";
    }).join("") + "</select></div></div>";
}
function addChip(act, label, id){
  return "<button type='button' class='am2-add' data-act='" + act + "'" + (id ? " data-id='" + id + "'" : "") + ">" + ICON.plus + " " + label + "</button>";
}
function card(title, sub, inner, badge){
  return "<div class='am2-card'>" +
    (title ? "<div class='am2-ct'>" + title + (badge ? " <span class='am2-badge'>" + badge + "</span>" : "") + "</div>" : "") +
    (sub ? "<div class='am2-sub'>" + sub + "</div>" : "") + inner + "</div>";
}
function row(label, val, strong){
  return "<div class='am2-row" + (strong ? " strong" : "") + "'><span>" + label + "</span><span>" + val + "</span></div>";
}

/* ---------- Oeffnungen (innen und Fassade) ---------- */
function abzHTML(a, regel){
  var flPro = (a.b_mm || 0) * (a.h_mm || 0);
  var rel = AufmassLogik.vobRelevant(flPro, regel);
  var col = a.typ === "tuer" ? "#f59e0b" : "#3b82f6";
  return "<div class='am2-abz'>" +
    "<div class='am2-abzh'><span class='am2-dot' style='background:" + col + "'></span>" +
    "<input class='am2-nm' type='text' data-f='abz-nm' data-i='" + a.id + "' value=\"" + esc2(a.nm) + "\">" +
    "<span id='ch-" + a.id + "' class='am2-chip " + (rel ? "warn" : "ok") + "'>" + (rel ? "abgezogen" : "uebermessen") + "</span>" +
    "<button type='button' class='am2-ib' aria-label='Loeschen' data-act='abz-del' data-id='" + a.id + "'>" + ICON.trash + "</button></div>" +
    "<div class='am2-g4'>" +
    field("Anzahl", "abz-anz", String(a.anz || 1), "", { id: a.id }) +
    field("Breite m", "abz-b", inp(a.b_mm), "", { id: a.id, ph: "0,00" }) +
    field("Hoehe m", "abz-h", inp(a.h_mm), "", { id: a.id, ph: "0,00" }) +
    calcField("Flaeche", "fl-" + a.id, aS(flPro) + " m" + SQ) +
    "</div></div>";
}
function oeffnungenCard(r){
  var regel = r.vobRegel || "18363";
  var limit = AufmassLogik.VOB[regel] || AufmassLogik.VOB["18363"];
  var sub = "Jede Oeffnung wird einzeln geprueft: ab " + dec(limit / 1000000, 2) + " m" + SQ + " wird abgezogen, kleinere werden uebermessen.";
  var inner = (r.abzuege || []).map(function(a){ return abzHTML(a, regel); }).join("");
  inner += "<div class='am2-addrow'>" + addChip("abz-add-offen", "Fenster") + addChip("abz-add-tuer", "Tuer") + addChip("abz-add-nische", "Nische") + "</div>";
  return card("Oeffnungen", sub, inner);
}

/* ---------- Ergebnis-Zeilen ---------- */
function resRowsInnen(r, o){
  var c = o.c;
  return row("Umfang", mS(c.umfang_mm) + " m") +
    row("Wandflaeche brutto", aS(c.wand_brutto - c.zf_gesamt) + " m" + SQ) +
    (c.zf_gesamt > 0 ? row("Zurechnungen", "+ " + aS(c.zf_gesamt) + " m" + SQ) : "") +
    row("Abzug Oeffnungen", MINUS + " " + aS(c.abzug_gesamt) + " m" + SQ) +
    row("Wandflaeche netto", aS(c.wand_netto) + " m" + SQ, true) +
    row("Deckenflaeche", aS(c.decke) + " m" + SQ, true) +
    row("Sockelleiste", mS(o.sockel_mm) + " m") +
    row("Raumecken", String(r.ecken_anz == null ? 4 : r.ecken_anz)) +
    row("Abdeckflaeche (Boden)", aS(c.boden) + " m" + SQ);
}
function resRowsFassade(r, o){
  var c = o.c;
  return row("Hauptflaechen", aS(o.haupt) + " m" + SQ, true) +
    row("Abzug Oeffnungen", MINUS + " " + aS(c.abzug_gesamt) + " m" + SQ) +
    row("Sockel", aS(o.sockel_m2) + " m" + SQ) +
    row("Fensterlaibungen", aS(o.laib_m2) + " m" + SQ) +
    row("Gebaeudeecken", mS(o.ecken_mm) + " lfm");
}

/* ---------- Liste ---------- */
function renderList(){
  S.editId = null; S.delArm = false;
  var all = allRooms().filter(inTab);
  var shown = all.filter(function(r){ return S.tab === "fassade" || S.ebene === "Alle" || ebeneOf(r) === S.ebene; });
  var sumZu = 0, sumW = 0, sumD = 0, sumSock = 0, sumAb = 0;
  shown.forEach(function(r){
    var o = calc(r);
    sumZu += o.zu;
    if (r.mode === "gesamt" || r.mode === "wand") { sumW += o.c.wand_netto; sumD += o.c.decke; sumSock += o.sockel_mm; sumAb += o.abdeck; }
  });

  var h = "<div class='ph'><div class='am2-ph'><div><h1>Aufmass</h1><div class='am2-psub'>" +
    (S.tab === "fassade" ? "Fassade" : "Innenbereiche") + " &middot; " + shown.length + (shown.length === 1 ? " Eintrag" : " Eintraege") +
    "</div></div>" + statusChip() + "</div></div><div class='am2-body'>";

  h += "<div class='am2-seg'>" +
    "<button type='button' data-act='tab' data-id='innen' class='" + (S.tab === "innen" ? "on" : "") + "'>Innenbereiche</button>" +
    "<button type='button' data-act='tab' data-id='fassade' class='" + (S.tab === "fassade" ? "on" : "") + "'>Fassade</button></div>";

  if (S.tab === "innen") {
    h += "<div class='am2-lbl'>Ebene</div><div class='am2-chips'>";
    ["Alle"].concat(EBENEN).forEach(function(e){
      h += "<button type='button' class='am2-pill" + (S.ebene === e ? " on" : "") + "' data-act='ebene' data-id='" + e + "'>" + e + "</button>";
    });
    h += "</div>";
    h += "<div class='am2-card'><div class='am2-lbl'>Zu beschichten (Wand + Decke)</div><div class='am2-big'>" + aS(sumZu) + " m" + SQ + "</div>" +
      "<div class='am2-tiles'>" +
      "<div><b>" + aS(sumW) + " m" + SQ + "</b><span>Waende netto</span></div>" +
      "<div><b>" + aS(sumD) + " m" + SQ + "</b><span>Decken</span></div>" +
      "<div><b>" + mS(sumSock) + " m</b><span>Sockel</span></div></div>" +
      "<div class='am2-hint'>Abdeckflaeche (Boden): " + aS(sumAb) + " m" + SQ + ". Der Boden zaehlt nicht mit, ausser du schaltest im Raum \"Boden beschichten\" ein.</div></div>";
  } else {
    h += "<div class='am2-card'><div class='am2-lbl'>Fassade zu beschichten</div><div class='am2-big'>" + aS(sumZu) + " m" + SQ + "</div></div>";
  }

  h += "<div class='am2-listh'><span>" + (S.tab === "fassade" ? "Fassaden" : "Raeume") + "</span></div>";

  if (!shown.length) {
    h += "<div class='am2-empty'>" + (S.tab === "fassade" ? "Noch keine Fassade erfasst." : "Noch keine Raeume erfasst.") + "</div>";
  }
  shown.forEach(function(r){
    var o = calc(r);
    if (r.mode === "gesamt" || r.mode === "wand") {
      var rmTxt = r.mode === "wand" ? ((r.waende || []).length + " Waende &middot; Umfang " + mS(o.c.umfang_mm) + " m") :
        (mS(r.laenge_mm || 0) + " " + MULT + " " + mS(r.breite_mm || 0) + " m &middot; Hoehe " + mS(r.hoehe_mm || 0) + " m");
      h += "<div class='am2-rc' data-act='open' data-id='" + r.id + "'>" +
        "<div class='am2-rch'><div><span class='am2-rn'>" + esc2(r.name) + "</span> <span class='am2-tag'>" + esc2(ebeneOf(r)) + "</span>" +
        "<div class='am2-rm'>" + rmTxt + "</div></div>" + ICON.chev + "</div>" +
        "<div class='am2-tiles'><div><b>" + aS(o.c.wand_netto) + " m" + SQ + "</b><span>Waende</span></div>" +
        "<div><b>" + aS(o.c.decke) + " m" + SQ + "</b><span>Decke</span></div>" +
        "<div><b>" + mS(o.sockel_mm) + " m</b><span>Sockel</span></div></div>" +
        "<div class='am2-hint'>Abdeckflaeche (Boden) " + aS(o.abdeck) + " m" + SQ + "</div></div>";
    } else {
      h += "<div class='am2-rc' data-act='open' data-id='" + r.id + "'>" +
        "<div class='am2-rch'><div><span class='am2-rn'>" + esc2(r.name) + "</span>" +
        "<div class='am2-rm'>" + (r.seiten || []).length + " Seiten &middot; " + (r.abzuege || []).length + " Oeffnungen</div></div>" + ICON.chev + "</div>" +
        "<div class='am2-tiles'><div><b>" + aS(o.zu) + " m" + SQ + "</b><span>zu beschichten</span></div>" +
        "<div><b>" + aS(o.sockel_m2) + " m" + SQ + "</b><span>Sockel</span></div>" +
        "<div><b>" + mS(o.ecken_mm) + " lfm</b><span>Ecken</span></div></div></div>";
    }
  });

  if (S.tab === "innen") {
    h += "<div class='am2-addbox'><div class='am2-ct'>Raum hinzufuegen</div><div class='am2-chips wrap'>";
    RAUMTYPEN.forEach(function(t){
      h += "<button type='button' class='am2-pill' data-act='room-new' data-id='" + t + "'>" + t + "</button>";
    });
    h += "<button type='button' class='am2-pill' data-act='room-new' data-id='Raum'>Eigener Name</button></div>" +
      "<button type='button' class='am2-btn full' style='margin-top:10px' data-act='room-new-w'>" + ICON.plus + " Raum Wand fuer Wand messen</button></div>";
  } else {
    h += "<button type='button' class='am2-btn full' data-act='fas-new'>" + ICON.plus + " Fassade hinzufuegen</button>";
  }
  h += "<div class='am2-spacer'></div></div>";
  root.innerHTML = h;
}

/* ---------- Editor Raum ---------- */
function renderEditor(id){
  var r = byId(id);
  if (!r) { renderList(); return; }
  S.editId = id; S.delArm = false;
  if (r.mode === "fassade") return renderEditorFassade(r);
  var o = calc(r);
  var aus = r.ausstattung || { heizkoerper: 0, steckdosen: 0 };
  var h = "<div class='ph'><div class='am2-ph'>" +
    "<button type='button' class='am2-ib big' aria-label='Zurueck' data-act='back'>" + ICON.back + "</button>" +
    "<div class='am2-phm'><h1>" + esc2(r.name) + "</h1><div class='am2-psub'>" + esc2(ebeneOf(r)) + " &middot; Aufmass</div></div>" +
    statusChip() +
    "</div></div><div class='am2-body'>";

  h += card("", "", "<div class='am2-g2'>" +
    selectF("Ebene", "ebene", ebeneOf(r), EBENEN) +
    selectF("Raumtyp", "typ", r.typ || r.name, RAUMTYPEN.concat(["Raum"])) +
    "</div><div class='am2-g1'>" + field("Bezeichnung", "name", r.name, "", { text: true }) + "</div>");

  if (r.mode === "wand") {
    var wr = (r.waende || []).map(function(w){
      return "<div class='am2-abz'><div class='am2-abzh'>" +
        "<input class='am2-nm' type='text' data-f='w-nm' data-i='" + w.id + "' placeholder='Wand' value=\"" + esc2(w.nm) + "\">" +
        "<button type='button' class='am2-ib' aria-label='Loeschen' data-act='w-del' data-id='" + w.id + "'>" + ICON.trash + "</button></div>" +
        "<div class='am2-g3'>" + field("Laenge m", "w-l", inp(w.l_mm), "", { id: w.id, ph: "0,00" }) +
        field("Hoehe m", "w-h", inp(w.h_mm), "", { id: w.id, ph: "2,50" }) +
        calcField("Flaeche", "wfl-" + w.id, aS((w.l_mm || 0) * (w.h_mm || 0)) + " m" + SQ) + "</div></div>";
    }).join("");
    h += card("Waende", "Jede Wand einzeln messen, mit eigener Hoehe (z. B. bei Schraegen oder Versaetzen).",
      wr + "<div class='am2-addrow'>" + addChip("w-add", "Wand") + "</div>");
    h += card("Decke und Ecken", "", "<div class='am2-g2'>" +
      field("Deckenflaeche (leer = Schaetzung)", "w-decke", r.decke_mm2 ? dec(r.decke_mm2 / 1000000, 2).replace(".", ",") : "", "m" + SQ, { ph: "0,00" }) +
      field("Ecken", "ecken", String(r.ecken_anz == null ? 4 : r.ecken_anz), "Stk", {}) + "</div>");
  } else
  h += card("Masse", "", "<div class='am2-g2'>" +
    field("Laenge", "laenge", inp(r.laenge_mm), "m", { ph: "0,00" }) +
    field("Breite", "breite", inp(r.breite_mm), "m", { ph: "0,00" }) +
    field("Hoehe", "hoehe", inp(r.hoehe_mm), "m", { ph: "2,50" }) +
    field("Ecken", "ecken", String(r.ecken_anz == null ? 4 : r.ecken_anz), "Stk", {}) + "</div>");

  var stp = function(label, key, v){
    return "<div class='am2-step'><span>" + label + "</span><div>" +
      "<button type='button' class='am2-ib sq' aria-label='weniger' data-act='step' data-id='" + key + ":-1'>" + ICON.minus + "</button>" +
      "<b id='st-" + key + "'>" + v + " Stk</b>" +
      "<button type='button' class='am2-ib sq' aria-label='mehr' data-act='step' data-id='" + key + ":1'>" + ICON.plus18 + "</button></div></div>";
  };
  h += card("Ausstattung", "", stp("Heizkoerper", "heizkoerper", aus.heizkoerper || 0) + stp("Steckdosen", "steckdosen", aus.steckdosen || 0),
    String((aus.heizkoerper || 0) + (aus.steckdosen || 0)));

  h += oeffnungenCard(r);

  var zf = (r.zusatzFlaechen || []).map(function(z){
    return "<div class='am2-abz'><div class='am2-abzh'>" +
      "<input class='am2-nm' type='text' data-f='zf-nm' data-i='" + z.id + "' placeholder='Bezeichnung' value=\"" + esc2(z.nm) + "\">" +
      "<button type='button' class='am2-ib' aria-label='Loeschen' data-act='zf-del' data-id='" + z.id + "'>" + ICON.trash + "</button></div>" +
      "<div class='am2-g3'>" + field("Laenge m", "zf-l", inp(z.l_mm), "", { id: z.id, ph: "0,00" }) +
      field("Hoehe m", "zf-h", inp(z.h_mm), "", { id: z.id, ph: "0,00" }) +
      calcField("Flaeche", "zfl-" + z.id, aS((z.l_mm || 0) * (z.h_mm || 0)) + " m" + SQ) + "</div></div>";
  }).join("");
  h += card("Zurechnungen", "Zusaetzliche Flaechen, z. B. Nischen oder Laibungen. Sie werden zur Wandflaeche addiert.",
    zf + "<div class='am2-addrow'>" + addChip("zf-add", "Zurechnung") + "</div>");

  h += "<div class='am2-card'><div class='am2-tog'><div><div class='am2-ct'>Boden beschichten</div>" +
    "<div class='am2-sub'>Aus: Der Boden gilt nur als Abdeckflaeche (fuer Vlies, Folie). An: Er zaehlt zur Flaeche, die beschichtet wird.</div></div>" +
    "<button type='button' role='switch' aria-checked='" + (r.bodenBeschichten ? "true" : "false") + "' id='am2-sw' class='am2-sw" + (r.bodenBeschichten ? " on" : "") + "' data-act='boden'><i></i></button></div></div>";

  h += "<div class='am2-card'><div class='am2-hl'><span>Zu beschichten</span><b id='res-zu'>" + aS(o.zu) + " m" + SQ + "</b></div>" +
    "<div id='res-rows'>" + resRowsInnen(r, o) + "</div></div>";

  h += "<button type='button' class='am2-del' id='am2-del' data-act='room-del'>" + ICON.trash + " <span>Raum loeschen</span></button>";
  h += "<div class='am2-spacer'></div></div>" +
    "<div class='am2-foot'><div class='am2-bar'><span>Zu beschichten</span><b id='bar-zu'>" + aS(o.zu) + " m" + SQ + "</b><span id='bar-ab'>Abdeck. " + aS(o.abdeck) + " m" + SQ + "</span></div>" +
    "<div class='am2-fb'><button type='button' class='am2-btn' data-act='next'>Naechster Raum</button>" +
    "<button type='button' class='am2-btn pri' data-act='done'>Fertig</button></div></div>";
  root.innerHTML = h;
  if (window.am4Hook) { try { window.am4Hook(r, root); } catch(e) {} }
}

/* ---------- Editor Fassade ---------- */
function renderEditorFassade(r){
  var o = calc(r);
  var sok = r.sockel || {}, lb = r.laibung || {};
  var h = "<div class='ph'><div class='am2-ph'>" +
    "<button type='button' class='am2-ib big' aria-label='Zurueck' data-act='back'>" + ICON.back + "</button>" +
    "<div class='am2-phm'><h1>" + esc2(r.name) + "</h1><div class='am2-psub'>Fassade &middot; Aufmass</div></div>" +
    statusChip() +
    "</div></div><div class='am2-body'>";

  h += card("", "", "<div class='am2-g1'>" + field("Bezeichnung", "name", r.name, "", { text: true }) + "</div>" +
    "<div class='am2-g1'>" + selectF("Regelwerk", "regel", r.vobRegel || "18363", REGELN) + "</div>");

  var seiten = (r.seiten || []).map(function(s){
    return "<div class='am2-abz'><div class='am2-abzh'>" +
      "<input class='am2-nm' type='text' data-f='s-nm' data-i='" + s.id + "' value=\"" + esc2(s.nm) + "\">" +
      "<button type='button' class='am2-ib' aria-label='Loeschen' data-act='s-del' data-id='" + s.id + "'>" + ICON.trash + "</button></div>" +
      "<div class='am2-g3'>" + field("Laenge m", "s-l", inp(s.l_mm), "", { id: s.id, ph: "0,00" }) +
      field("Hoehe m", "s-h", inp(s.h_mm), "", { id: s.id, ph: "0,00" }) +
      calcField("Flaeche", "sfl-" + s.id, aS((s.l_mm || 0) * (s.h_mm || 0)) + " m" + SQ) + "</div></div>";
  }).join("");
  h += card("Seiten", "", seiten + "<div class='am2-addrow'>" + addChip("s-add", "Seite") + "</div>");

  h += card("Sockel", "Hoehe und Gesamtlaenge des Sockels.", "<div class='am2-g3'>" +
    field("Hoehe m", "sok-h", inp(sok.h_mm), "", { ph: "0,00" }) +
    field("Laenge m", "sok-u", inp(sok.umfang_mm), "", { ph: "0,00" }) +
    calcField("Flaeche", "sok-fl", aS((sok.h_mm || 0) * (sok.umfang_mm || 0)) + " m" + SQ) + "</div>");

  h += card("Fensterlaibungen", "Rechnung: Hoehe " + MULT + " Tiefe " + MULT + " 2 " + MULT + " Anzahl.", "<div class='am2-g3'>" +
    field("Hoehe m", "lb-h", inp(lb.h_mm), "", { ph: "0,00" }) +
    field("Tiefe m", "lb-t", inp(lb.t_mm), "", { ph: "0,00" }) +
    field("Anzahl", "lb-a", lb.anz ? String(lb.anz) : "", "", { ph: "0" }) + "</div>");

  var ecken = (r.ecken || []).map(function(e){
    return "<div class='am2-abz'><div class='am2-abzh'>" + selectF("Art", "e-art", e.art, ECKEN).replace("data-f='e-art'", "data-f='e-art' data-i='" + e.id + "'") +
      "<button type='button' class='am2-ib' aria-label='Loeschen' data-act='e-del' data-id='" + e.id + "'>" + ICON.trash + "</button></div>" +
      "<div class='am2-g1'>" + field("Laenge", "e-l", inp(e.lfm_mm), "lfm", { id: e.id, ph: "0,00" }) + "</div></div>";
  }).join("");
  h += card("Gebaeudeecken", "", ecken + "<div class='am2-addrow'>" + addChip("e-add", "Ecke") + "</div>");

  h += oeffnungenCard(r);

  h += "<div class='am2-card'><div class='am2-hl'><span>Fassade zu beschichten</span><b id='res-zu'>" + aS(o.zu) + " m" + SQ + "</b></div>" +
    "<div id='res-rows'>" + resRowsFassade(r, o) + "</div>" +
    "<div class='am2-hint'>" + esc2(AufmassLogik.VOB_LABEL[r.vobRegel || "18363"]) + "</div></div>";

  h += "<button type='button' class='am2-del' id='am2-del' data-act='room-del'>" + ICON.trash + " <span>Fassade loeschen</span></button>";
  h += "<div class='am2-spacer'></div></div>" +
    "<div class='am2-foot'><div class='am2-bar'><span>Zu beschichten</span><b id='bar-zu'>" + aS(o.zu) + " m" + SQ + "</b><span></span></div>" +
    "<div class='am2-fb'><button type='button' class='am2-btn pri' data-act='done'>Fertig</button></div></div>";
  root.innerHTML = h;
  if (window.am4Hook) { try { window.am4Hook(r, root); } catch(e) {} }
}

/* ---------- Live-Aktualisierung ohne Neuzeichnen ---------- */
function setText(id, t){ var e = document.getElementById(id); if (e) e.textContent = t; }
function refresh(r){
  var o = calc(r);
  setText("res-zu", aS(o.zu) + " m" + SQ);
  setText("bar-zu", aS(o.zu) + " m" + SQ);
  var rows = document.getElementById("res-rows");
  if (rows) rows.innerHTML = (r.mode === "fassade") ? resRowsFassade(r, o) : resRowsInnen(r, o);
  if (r.mode !== "fassade") setText("bar-ab", "Abdeck. " + aS(o.abdeck) + " m" + SQ);
  var regel = r.vobRegel || "18363";
  (r.abzuege || []).forEach(function(a){
    var fl = (a.b_mm || 0) * (a.h_mm || 0);
    setText("fl-" + a.id, aS(fl) + " m" + SQ);
    var ch = document.getElementById("ch-" + a.id);
    if (ch) {
      var rel = AufmassLogik.vobRelevant(fl, regel);
      ch.className = "am2-chip " + (rel ? "warn" : "ok");
      ch.textContent = rel ? "abgezogen" : "uebermessen";
    }
  });
  (r.zusatzFlaechen || []).forEach(function(z){ setText("zfl-" + z.id, aS((z.l_mm || 0) * (z.h_mm || 0)) + " m" + SQ); });
  (r.waende || []).forEach(function(w){ setText("wfl-" + w.id, aS((w.l_mm || 0) * (w.h_mm || 0)) + " m" + SQ); });
  (r.seiten || []).forEach(function(s){ setText("sfl-" + s.id, aS((s.l_mm || 0) * (s.h_mm || 0)) + " m" + SQ); });
  if (r.mode === "fassade") {
    var sok = r.sockel || {};
    setText("sok-fl", aS((sok.h_mm || 0) * (sok.umfang_mm || 0)) + " m" + SQ);
  }
}
function find(list, id){
  for (var i = 0; i < (list || []).length; i++) { if (list[i].id === id) return list[i]; }
  return null;
}

/* ---------- Eingaben ---------- */
function onInput(e){
  var t = e.target;
  var f = t.getAttribute && t.getAttribute("data-f");
  if (!f || !S.editId) return;
  var r = byId(S.editId); if (!r) return;
  var id = t.getAttribute("data-i");
  var v = t.value;
  var a, z, s, en, redraw = false;
  switch (f) {
    case "name": r.name = v; break;
    case "ebene": r.ebene = v; break;
    case "typ":
      if (!r.name || r.name === r.typ || r.name === "Raum") { r.name = v; }
      r.typ = v; redraw = true; break;
    case "regel": r.vobRegel = v; redraw = true; break;
    case "laenge": r.laenge_mm = toMm(v); break;
    case "breite": r.breite_mm = toMm(v); break;
    case "hoehe": r.hoehe_mm = toMm(v); break;
    case "w-nm": a = find(r.waende, id); if (a) a.nm = v; break;
    case "w-l": a = find(r.waende, id); if (a) a.l_mm = toMm(v); break;
    case "w-h": a = find(r.waende, id); if (a) a.h_mm = toMm(v); break;
    case "w-decke": r.decke_mm2 = Math.round(num(v) * 1000000); break;
    case "ecken": r.ecken_anz = Math.max(0, parseInt(v, 10) || 0); break;
    case "abz-nm": a = find(r.abzuege, id); if (a) a.nm = v; break;
    case "abz-anz": a = find(r.abzuege, id); if (a) a.anz = Math.max(1, parseInt(v, 10) || 1); break;
    case "abz-b": a = find(r.abzuege, id); if (a) a.b_mm = toMm(v); break;
    case "abz-h": a = find(r.abzuege, id); if (a) a.h_mm = toMm(v); break;
    case "zf-nm": z = find(r.zusatzFlaechen, id); if (z) z.nm = v; break;
    case "zf-l": z = find(r.zusatzFlaechen, id); if (z) z.l_mm = toMm(v); break;
    case "zf-h": z = find(r.zusatzFlaechen, id); if (z) z.h_mm = toMm(v); break;
    case "s-nm": s = find(r.seiten, id); if (s) s.nm = v; break;
    case "s-l": s = find(r.seiten, id); if (s) s.l_mm = toMm(v); break;
    case "s-h": s = find(r.seiten, id); if (s) s.h_mm = toMm(v); break;
    case "sok-h": r.sockel = r.sockel || {}; r.sockel.h_mm = toMm(v); break;
    case "sok-u": r.sockel = r.sockel || {}; r.sockel.umfang_mm = toMm(v); break;
    case "lb-h": r.laibung = r.laibung || {}; r.laibung.h_mm = toMm(v); break;
    case "lb-t": r.laibung = r.laibung || {}; r.laibung.t_mm = toMm(v); break;
    case "lb-a": r.laibung = r.laibung || {}; r.laibung.anz = Math.max(0, parseInt(v, 10) || 0); break;
    case "e-art": en = find(r.ecken, id); if (en) en.art = v; break;
    case "e-l": en = find(r.ecken, id); if (en) en.lfm_mm = toMm(v); break;
    default: return;
  }
  persist(r);
  if (redraw) { renderEditor(r.id); return; }
  refresh(r);
}

/* ---------- Klicks ---------- */
function onClick(e){
  var t = e.target.closest ? e.target.closest("[data-act]") : null;
  if (!t) return;
  var act = t.getAttribute("data-act"), id = t.getAttribute("data-id");
  var r = S.editId ? byId(S.editId) : null;
  if (typeof haptic === "function") haptic("light");

  switch (act) {
    case "tab": S.tab = id; renderList(); return;
    case "ebene": S.ebene = id; renderList(); return;
    case "open": renderEditor(id); return;
    case "back": renderList(); return;
    case "room-new":
      var nr = newRoom(id, S.ebene === "Alle" ? "EG" : S.ebene);
      persist(nr); renderEditor(nr.id); return;
    case "room-new-w":
      var nw = newRoomWand(S.ebene === "Alle" ? "EG" : S.ebene);
      persist(nw); renderEditor(nw.id); return;
    case "w-add":
      r.waende = r.waende || [];
      r.waende.push({ id: AufmassStore.uid(), nm: "Wand " + (r.waende.length + 1), l_mm: 0, h_mm: (r.waende.length ? r.waende[r.waende.length - 1].h_mm : 2500) || 2500 });
      persist(r); renderEditor(r.id); return;
    case "w-del": r.waende = (r.waende || []).filter(function(x){ return x.id !== id; }); persist(r); renderEditor(r.id); return;
    case "fas-new":
      var nf = newFassade(); persist(nf); renderEditor(nf.id); return;
    case "next":
      if (!r) return;
      var n2 = newRoom("Raum", ebeneOf(r));
      persist(n2); renderEditor(n2.id); return;
    case "done":
      if (r && isEmpty(r)) { AufmassStore.del(r.id); toast("Leerer Eintrag nicht gespeichert"); }
      renderList(); return;
    case "room-del":
      if (!r) return;
      if (!S.delArm) {
        S.delArm = true; t.classList.add("arm");
        var lbl = t.querySelector("span"); var old = lbl ? lbl.textContent : "";
        if (lbl) lbl.textContent = "Wirklich loeschen? Nochmal tippen";
        setTimeout(function(){ S.delArm = false; t.classList.remove("arm"); if (lbl) lbl.textContent = old; }, 3500);
        return;
      }
      AufmassStore.del(r.id); toast("Geloescht"); renderList(); return;
  }
  if (!r) return;

  switch (act) {
    case "step":
      var p = id.split(":"), key = p[0], d = parseInt(p[1], 10);
      r.ausstattung = r.ausstattung || { heizkoerper: 0, steckdosen: 0 };
      r.ausstattung[key] = Math.max(0, (r.ausstattung[key] || 0) + d);
      persist(r); renderEditor(r.id); return;
    case "boden": r.bodenBeschichten = !r.bodenBeschichten; persist(r); renderEditor(r.id); return;
    case "abz-add-offen": addAbz(r, "offen", "Fenster"); return;
    case "abz-add-tuer": addAbz(r, "tuer", "Tuer"); return;
    case "abz-add-nische": addAbz(r, "nische", "Nische"); return;
    case "abz-del": r.abzuege = (r.abzuege || []).filter(function(x){ return x.id !== id; }); persist(r); renderEditor(r.id); return;
    case "zf-add":
      r.zusatzFlaechen = r.zusatzFlaechen || [];
      r.zusatzFlaechen.push({ id: AufmassStore.uid(), nm: "", l_mm: 0, h_mm: 0 });
      persist(r); renderEditor(r.id); return;
    case "zf-del": r.zusatzFlaechen = (r.zusatzFlaechen || []).filter(function(x){ return x.id !== id; }); persist(r); renderEditor(r.id); return;
    case "s-add":
      r.seiten = r.seiten || [];
      r.seiten.push(AufmassStore.newSeite(SEITEN[r.seiten.length] || ("Seite " + (r.seiten.length + 1))));
      persist(r); renderEditor(r.id); return;
    case "s-del": r.seiten = (r.seiten || []).filter(function(x){ return x.id !== id; }); persist(r); renderEditor(r.id); return;
    case "e-add":
      r.ecken = r.ecken || [];
      r.ecken.push({ id: AufmassStore.uid(), art: "Aussenecke", lfm_mm: 0 });
      persist(r); renderEditor(r.id); return;
    case "e-del": r.ecken = (r.ecken || []).filter(function(x){ return x.id !== id; }); persist(r); renderEditor(r.id); return;
  }
}
function addAbz(r, typ, nm){
  var a = AufmassStore.newAbz(); a.typ = typ; a.nm = nm;
  r.abzuege = r.abzuege || []; r.abzuege.push(a);
  persist(r); renderEditor(r.id);
}
function isEmpty(r){
  if (r.mode === "wand") {
    var wsum = 0; (r.waende || []).forEach(function(w){ wsum += (w.l_mm || 0); });
    return wsum === 0 && !(r.abzuege || []).length;
  }
  if (r.mode === "fassade") {
    var sum = 0; (r.seiten || []).forEach(function(s){ sum += (s.l_mm || 0) * (s.h_mm || 0); });
    return sum === 0 && !(r.abzuege || []).length;
  }
  return !(r.laenge_mm || 0) && !(r.breite_mm || 0) && !(r.abzuege || []).length && !(r.zusatzFlaechen || []).length;
}

/* ---------- Einstieg ---------- */
function mount(){
  root = document.getElementById("s-am2");
  if (!root) return;
  if (!root.getAttribute("data-am2")) {
    root.setAttribute("data-am2", "1");
    root.addEventListener("click", onClick);
    root.addEventListener("input", onInput);
    root.addEventListener("change", onInput);
  }
  if (S.editId && byId(S.editId)) renderEditor(S.editId); else renderList();
}

return { mount: mount };
})();

function renderAufmass2(){ Aufmass2.mount(); }
