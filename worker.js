/**
 * BOLLER KI – Cloudflare Worker
 * Secret: npx wrangler secret put OPENAI_API_KEY
 */
const ALLOWED_ORIGINS = [
  "https://benne-bll.github.io",
  "https://workbasev.pages.dev"
];
const MAX_IMAGE_CHARS = 12_000_000;

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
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
function decodeImage(dataUrl) {
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new Error("Bitte ein gültiges PNG-, JPEG- oder WebP-Foto hochladen.");
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const mime = match[1] === "jpg" ? "image/jpeg" : "image/" + match[1];
  const ext = match[1] === "jpeg" ? "jpg" : match[1];
  return new File([bytes], "raumfoto." + ext, { type: mime });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: "Origin not allowed" }, 403, cors(ALLOWED_ORIGINS[0]));
    const headers = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, headers);
    if (new URL(request.url).pathname !== "/visualize") return json({ error: "Not found" }, 404, headers);
    if (!env.OPENAI_API_KEY) return json({ error: "OPENAI_API_KEY fehlt in den Worker-Secrets." }, 503, headers);
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 13_000_000) return json({ error: "Das Foto ist zu groß. Bitte ein kleineres Bild verwenden." }, 413, headers);

    let input;
    try { input = await request.json(); }
    catch (_) { return json({ error: "Ungültige JSON-Anfrage." }, 400, headers); }
    const image = String(input.image || "");
    const color = String(input.color || "").trim();
    const area = String(input.area || "Wand").slice(0, 80);
    const finish = String(input.finish || "glatt gestrichene Wand").slice(0, 120);
    const notes = String(input.notes || "").slice(0, 800);
    if (image.length > MAX_IMAGE_CHARS) return json({ error: "Das Foto ist zu groß. Bitte ein kleineres Bild verwenden." }, 413, headers);
    if (!/^#[0-9a-fA-F]{6}$/.test(color)) return json({ error: "Bitte einen gültigen HEX-Farbton auswählen." }, 400, headers);

    const prompt = [
      "Create a photorealistic professional paint and finish visualization using the supplied real room or facade photo.",
      "Preserve the exact camera perspective, architecture, geometry, windows, doors, furniture, objects, lighting, shadows and crop. Do not redesign or add objects.",
      "Change only this selected surface area: " + area + ".",
      "Target paint color: " + color + ". Match the hue as closely as possible while retaining realistic lighting and shadows.",
      "Surface finish: " + finish + ".",
      notes ? "Additional client requirements: " + notes : "",
      "Do not add text, labels, logos, color charts or watermarks.",
      "This is a visual design proposal, not a color-accurate or execution sample."
    ].filter(Boolean).join("\n");

    try {
      const form = new FormData();
      form.append("model", "gpt-image-2.6-sunburst");
      form.append("image[]", decodeImage(image));
      form.append("prompt", prompt);
      form.append("size", "1024x1024");
      form.append("quality", "high");
      form.append("output_format", "jpeg");
      const response = await fetch("https://api.openai.com/v1/images/edits", {
        method: "POST",
        headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY },
        body: form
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
      return json({ error: "Bildbearbeitung fehlgeschlagen: " + error.message }, 502, headers);
    }
  }
};
