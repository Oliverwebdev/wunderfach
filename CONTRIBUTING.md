# Ein neues Spiel aufnehmen

## Was ein Spiel mitbringen muss

- Start, Neustart und Rückweg zur Sammlung funktionieren
- Geräte sind wirklich getestet oder ehrlich angegeben
- Keine Anmeldung
- Eigene, dauerhafte Adresse, weil Spielstände im Browser daran hängen
- Angaben zu Spieldauer, Steuerung und Speichern
- Keine bekannten Fehler, die das Spielen verhindern
- Ein „Was wäre, wenn“-Satz, eine Laune und ein kurzer Text zur Entstehung

Leere Schubladen und „kommt bald“ gibt es nicht.

## Schritte

1. **Eintrag** in `daten/spiele.js` anlegen. `seit` ist das Aufnahmedatum: Die Schublade steht dann vorn und trägt 30 Tage lang „Neu im Fach“.
2. **Figuren** als PNG mit durchsichtigem Hintergrund nach `werkstatt/figuren/` legen.
3. **Bühnen** in `werkstatt/schublade.js` beschreiben: eine kleine in `BUEHNEN` und eine breite in `BREIT`.
4. **Rendern:** `npm run schubladen -- <id>` und `npm run buehnen -- <id>`.
5. **Film:** einen kurzen stummen Ausschnitt als `public/filme/<id>.mp4` ablegen, dazu das Standbild `<id>.webp`, beides 960 × 600.
6. **Prüfen:** `npm test`.

Zum Rendern braucht `werkstatt/` die Quellen von Fundling, für Figuren und Filme auch die von Schrottgott. Beide Repos liegen am einfachsten neben diesem Ordner. Andere Orte lassen sich über `FUNDLING` und `SCHROTTGOTT` angeben. Für die Filme wird außerdem ffmpeg gebraucht, und Fundling muss vorher gebaut sein.

Zum Bauen und Testen der Seite ist das alles nicht nötig, die fertigen Bilder liegen im Repo.
