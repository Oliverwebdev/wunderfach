# Wunderfach

**Mach auf. Was wäre, wenn …?**

Wunderfach ist ein Schrank voller kostenloser Browserspiele. Jede Schublade öffnet eine kleine Welt, die mit einer seltsamen Frage beginnt.

### [Den Schrank öffnen](https://oliverwebdev.github.io/wunderfach/)

Kostenlos, ohne Anmeldung, ohne Installation.

Ein Projekt von Oliver, gemeinsam mit Claude und GPT entwickelt. Claude übernimmt die technische Umsetzung, GPT hinterfragt Entwürfe und Entscheidungen. Oliver gibt die Richtung vor und entscheidet, was bleibt.

[English version](README.en.md) · [Wie die Seite entstanden ist](docs/ENTSTEHUNG.md) · [Ein Spiel aufnehmen](CONTRIBUTING.md) · [Änderungen](CHANGELOG.md)

![Der gelbe Schrank: Drei Schubladen gehen nacheinander auf](docs/bilder/schrank.gif)

[Dasselbe als Standbild](docs/bilder/schrank.jpg)

## Was in den Schubladen liegt

### Schrottgott, zum Dampf ablassen

[![Schrottgott: ein orangefarbener Roboter mit Toaster und Lautsprecher zwischen wütenden Mülltonnen](docs/bilder/schrottgott.jpg)](https://oliverwebdev.github.io/schrottgott/)

*Was wäre, wenn der Schrott zurückschlägt?* Arena-Kampf, in dem du Haushaltsgeräte zu Waffen verschweißt.

**[Schrottgott spielen](https://oliverwebdev.github.io/schrottgott/)** oder [Quellcode ansehen](https://github.com/Oliverwebdev/schrottgott)

### Fundling, zum Ruhe finden

[![Fundling: ein kleines Filzwesen mit einem Fingerhut auf dem Kopf](docs/bilder/fundling.jpg)](https://fundling.onrender.com)

*Was wäre, wenn ein Fingerhut ein Hut wäre?* Ein kleines Wesen, das von dir lernt, wofür unsere Dinge da sind.

**[Fundling spielen](https://fundling.onrender.com)** oder [Quellcode ansehen](https://github.com/Oliverwebdev/fundling)

### Nachtpost, um etwas zu fühlen

[![Nachtpost: eine Botin mit rotem Schal und leuchtendem Brief in einer nächtlichen Stadt](docs/bilder/nachtpost.jpg)](https://oliverwebdev.github.io/wunderfach/spielen/nachtpost/)

*Was wäre, wenn ungesagte Worte einen Schatten werfen?* Fünf Briefe durch eine Stadt tragen, in der es nicht mehr Morgen wird.

**[Nachtpost spielen](https://oliverwebdev.github.io/wunderfach/spielen/nachtpost/)** oder [Quellcode ansehen](spiele/nachtpost)

## Selbst ausprobieren

Benötigt Node.js 22 oder neuer.

```bash
git clone https://github.com/Oliverwebdev/wunderfach.git
cd wunderfach
npm install
npm start
```

Danach http://localhost:8000 öffnen.

## Was die Seite ausmacht

- **Auswahl nach Laune.** Es gibt keine Genres, Filter oder Sternchen, nur die Frage, worauf du heute Lust hast.
- **Echte Figuren.** In jeder Schublade stehen die Figuren aus dem Spiel selbst, als kleine Papierbühne in 3D gebaut und vorab gerendert.
- **Kein Konto, keine Statistik.** Der Schrank und Nachtpost laden Schriften, Bilder und Filme nur von der eigenen Adresse. Was du zuletzt gespielt hast, merkt sich dein Browser. Fundling und Schrottgott öffnen sich unter ihren eigenen Adressen, Schrottgott lädt dort Schriften von Google.
- **Offen erzählt.** Bei jedem Spiel steht, was Claude und GPT beigetragen haben und worüber sie uneins waren.

## Wer macht was?

| | Aufgabe |
|---|---|
| **Oliver** | Idee, Richtung, Auswahl der Spiele, letzte Entscheidung |
| **Claude Opus 5.6** (Anthropic) | Schrank-Idee, Gestaltung, Code, Bilder, Tests |
| **GPT 6.3 Astra** (OpenAI) | Namensvorschläge, Leitfrage „Was wäre, wenn …?“, Auswahl nach Laune, Texte, Kritik nach jedem Schritt |

GPT hat nur Bildschirmfotos und Claudes Berichte gesehen, nicht den Code und nicht die laufende Seite. Der [Bericht zur Entstehung](docs/ENTSTEHUNG.md) zeigt, was das verändert hat.

## Wo die Spiele laufen

Die Seite liegt auf GitHub Pages. Jeder Push auf `main` wird geprüft und nur dann veröffentlicht, wenn alles besteht.

| Spiel | Läuft | Warum |
|---|---|---|
| Schrottgott | extern auf GitHub Pages | Spielstände liegen im Browser und hängen an der Adresse |
| Fundling | extern auf Render | derselbe Grund |
| Nachtpost | in dieser Seite unter `/spielen/nachtpost/` | hatte noch keine eigene Adresse |

## Technik

Reines HTML, CSS und etwas JavaScript, ohne Framework. Ein Build-Skript erzeugt aus einer Datendatei alle Seiten.

| Ort | Inhalt |
|---|---|
| `daten/spiele.js` | Alle Spiele mit Texten, Steuerung und Adresse |
| `bauen.mjs` | Baut die fertige Seite nach `dist/` |
| `src/` | Stil und Verhalten der Seite |
| `werkstatt/` | Rendert Schubladen und Bühnen mit Three.js, nimmt die Spielausschnitte auf |
| `spiele/nachtpost/` | Das Spiel Nachtpost |
| `pruefen.mjs` | Klickt die Seite im echten Browser durch |

| Befehl | Wirkung |
|---|---|
| `npm start` | Bauen und lokal anzeigen |
| `npm test` | Bauen und prüfen, braucht Chrome (Pfad über `CHROME` änderbar) |

**Geprüft** werden unter anderem Links, Filme, Bedienung mit Maus und Tastatur, Handyformat, reduzierte Bewegung, sechs Bildschirmbreiten, Ladegewicht und dass keine fremden Server angefragt werden. **Noch nicht geprüft** sind echte Handys und andere Browser als Chrome.

## Was noch fehlt

- Impressum
- Rückweg zum Schrank in Fundling und Schrottgott
- Test auf echten Handys

## Herkunft und Lizenz

Das Projekt ist für alle da. Du darfst es nutzen, verändern und weitergeben.

| Material | Herkunft | Lizenz |
|---|---|---|
| Code der Seite und von Nachtpost | von Claude geschrieben | [MIT](LICENSE) |
| Bilder, Filme und Texte | aus dem Code der drei Spiele gezeichnet, mit Three.js gerendert oder in den echten Spielen aufgenommen, Texte von Claude und GPT | [CC BY 4.0](LICENSE-MEDIEN.md) |
| Schriften: Caprasimo, Instrument Sans, Federo, Alegreya Sans, Reenie Beanie | [Fontsource](https://fontsource.org) | SIL Open Font License, Texte liegen neben den Dateien |

Für Fundling und Schrottgott gilt, was in deren Repos steht.
