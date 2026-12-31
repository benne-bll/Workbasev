/**
 * BOLLER KI – Cloudflare Worker
 * Deploy with: wrangler deploy
 * Secret: wrangler secret put OPENAI_API_KEY
 */
const ALLOWED_ORIGINS = [
  "https://benne-bll.github.io",
  "https://workbasev.pages.dev"
];

function cors(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, headers);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: "Origin not allowed" }, 403, headers);
    if (!env.OPENAI_API_KEY) return json({ error: "OPENAI_API_KEY fehlt in den Worker-Secrets." }, 503, headers);

    let input;
    try { input = await request.json(); }
    catch (_) { return json({ error: "Ungültige JSON-Anfrage." }, 400, headers); }

    const image = String(input.image || "");
    const color = String(input.color || "").slice(0, 100);
    const area = String(input.area || "Wand").slice(0, 80);
    const finish = String(input.finish || "glatt gestrichene Wand").slice(0, 120);
    const notes = String(input.notes || "").slice(0, 800);

    if (!/^data:image\/(png|jpeg|webp);base64,/.test(image)) {
      return json({ error: "Bitte ein gültiges Foto (PNG, JPEG oder WebP) hochladen." }, 400, headers);
    }
    if (image.length > 12_000_000) return json({ error: "Das Foto ist zu groß. Bitte ein kleineres Bild verwenden." }, 413, headers);
    if (!color) return json({ error: "Bitte einen Farbton auswählen." }, 400, headers);

    const prompt = [
      "Bearbeite das hochgeladene echte Raum- oder Fassadenfoto als hochwertige, fotorealistische Maler-Farbvisualisierung.",
      "WICHTIG: Bewahre Kameraperspektive, Architektur, Geometrie, Fenster, Türen, Möbel, Einrichtungsgegenstände, Lichtquellen, Schatten und Bildausschnitt so exakt wie möglich.",
      "Verändere ausschließlich den angegebenen Bereich: " + area + ".",
      "Farbvorgabe: " + color + ".",
      "Oberfläche/Material: " + finish + ".",
      notes ? "Zusätzliche Kundenwünsche: " + notes : "",
      "Keine neuen Gegenstände hinzufügen. Keine Texte, Beschriftungen, Logos oder Farbfächer in das Bild einfügen.",
      "Das Ergebnis ist eine gestalterische Visualisierung, keine farbverbindliche Darstellung."
    ].filter(Boolean).join("\n");

    try {
      const response = await fetch("https://api.openai.com/v1/images/edits", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-image-2.6-sunburst",
          images: [{ image_url: image }],
          prompt,
          size: "1024x1024",
          quality: "high",
          output_format: "jpeg"
        })
      });
      const result = await response.json();
      if (!response.ok) {
        const message = result && result.error && result.error.message ? result.error.message : "Bildbearbeitung fehlgeschlagen.";
        return json({ error: message }, response.status, headers);
      }
      const encoded = result && result.data && result.data[0] && result.data[0].b64_json;
      if (!encoded) return json({ error: "Die KI hat kein Bild zurückgegeben." }, 502, headers);
      return json({ image: "data:image/jpeg;base64," + encoded }, 200, headers);
    } catch (error) {
      return json({ error: "Verbindung zur Bild-KI fehlgeschlagen: " + error.message }, 502, headers);
    }
  }
};
