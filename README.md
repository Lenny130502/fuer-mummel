# Für Mummel – 24 Gründe, warum du meine Frau wirst

Ein Adventskalender als Web-App (PWA). An jedem Dezembertag öffnet sich um 00:00 Uhr (Berliner Zeit) ein neues Türchen.

## Dateien

| Datei | Wofür |
|---|---|
| `reasons.js` | **Die 24 Gründe + der Satz für Türchen 24.** Hier Texte ändern. |
| `index.html`, `styles.css`, `app.js` | Seite, Design, Animationen |
| `calendar-logic.js` | Freischalt-Logik (Zeitzone Europe/Berlin) |
| `sw.js` | Offline-Modus. **Nach jeder Änderung `VERSION` erhöhen** (z. B. `"v2"`), damit das iPhone die neue Version holt. |
| `manifest.json`, `icons/` | App-Name, Farben, Icons |
| `fonts/` | Schriften lokal (funktioniert offline) |
| `tests/logic.test.js` | Testskript: `node tests/logic.test.js` |

## Testmodus (nur für dich)

- `…/?preview=1` → alle Türchen offen
- `…/?date=2026-12-07` → so tun, als wäre der 7. Dezember
- Kombinierbar: `…/?preview=1&date=2026-12-24`

Im Testmodus wird ein eigener Speicher benutzt, Lenas geöffnete Türchen bleiben also unberührt. Unten links gibt es einen „Reset“-Knopf. Ohne Parameter sieht man davon nichts.

## Veröffentlichen mit GitHub Pages (kostenlos)

1. **GitHub-Konto**: Auf <https://github.com> anmelden bzw. registrieren.
2. **Repo anlegen**: Oben rechts **+ → New repository**. Name z. B. `fuer-mummel`, auf **Public** stellen (Pages ist für private Repos im Gratis-Tarif nicht verfügbar). Kein README anhaken. **Create repository**.
3. **Hochladen** – im Terminal in diesem Ordner (`DEINNAME` ersetzen):

   ```bash
   cd "/Users/lennyemiliobach/Library/Mobile Documents/com~apple~CloudDocs/Lena/adventskalender"
   ```

   ```bash
   git init && git add . && git commit -m "Adventskalender für Mummel" && git branch -M main
   ```

   ```bash
   git remote add origin https://github.com/DEINNAME/fuer-mummel.git && git push -u origin main
   ```

   Ohne Terminal geht es auch: im neuen Repo auf **uploading an existing file** klicken und den *Inhalt* dieses Ordners hineinziehen (inkl. `fonts`- und `icons`-Ordner).
4. **Pages aktivieren**: Im Repo **Settings → Pages**. Bei *Source* „Deploy from a branch“, Branch **main**, Ordner **/ (root)** → **Save**.
5. **Warten (1–2 Minuten)** und dann den Link öffnen: `https://DEINNAME.github.io/fuer-mummel/`
6. **Selbst testen**: `https://DEINNAME.github.io/fuer-mummel/?preview=1`

Hinweis: Das Repo ist öffentlich, d. h. wer den Link kennt (oder das Repo findet), kann die Gründe lesen.

**Änderungen später**: Datei ändern → in `sw.js` die `VERSION` erhöhen → `git add . && git commit -m "Update" && git push`. Auf dem iPhone die App einmal schließen und neu öffnen (ggf. zweimal).

## Anleitung für Lena 🤍

> Mein Mummel, ich hab was für dich gebastelt:
>
> 1. Öffne diesen Link in **Safari**: `https://DEINNAME.github.io/fuer-mummel/`
> 2. Tippe unten auf das **Teilen-Symbol** (Viereck mit Pfeil nach oben).
> 3. Wähle **„Zum Home-Bildschirm“** → **Hinzufügen**.
>
> Jetzt wohnt ein kleines rotes Herz auf deinem Home-Bildschirm. Jeden Morgen im Dezember wartet dort ein neues Türchen auf dich. Nicht schummeln! 😌
> – Dein Huschel
