# BOLLER KI Farbstudio

## Was enthalten ist
- KI-Studio als Erweiterung des vorhandenen Farbkonzept-Moduls.
- Foto-Upload, Bereichsauswahl, Farbtonwahl (inkl. vorhandener Konzeptfarben), Oberflächenwahl und Kundenwünsche.
- Ergebnis kann im bestehenden Moodboard gespeichert werden.
- OpenAI-Bildbearbeitung läuft ausschließlich über einen Cloudflare Worker. Der API-Key gehört niemals in die Workbase-Web-App.

## Cloudflare Worker bereitstellen
1. Im Cloudflare-Dashboard einen Worker erstellen und den Inhalt aus `worker.js` einfügen (oder mit Wrangler deployen).
2. Als Worker-Secret `OPENAI_API_KEY` hinterlegen. Niemals den Schlüssel in Workbase, GitHub-Dateien oder im Browser speichern.
3. Worker-URL in Workbase unter **Mehr → Farbkonzept → Konzept öffnen → KI-Studio → KI-Verbindung** eintragen.
4. Bei Bedarf die erlaubte Origin in `worker.js` anpassen. Standardmäßig ist `https://benne-bll.github.io` freigegeben.

## Lokaler Deploy mit Wrangler
```bash
npx wrangler deploy worker.js --name boller-ki-farbstudio
npx wrangler secret put OPENAI_API_KEY
```

## API
- `POST /visualize`
- JSON: `{ image: "data:image/jpeg;base64,...", color: "#A9B7A0", area: "Alle sichtbaren Wände", finish: "glatt gestrichene Wand", notes: "" }`
- Antwort: `{ image: "data:image/jpeg;base64,..." }`

Die Bildbearbeitung verwendet die OpenAI Image Edits API. Bildausgaben sind Gestaltungsvorschläge und keine farbverbindlichen Muster.
