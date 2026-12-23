# Alpen Challenge

Wintersport-Spiel mit three.js 0.160, ohne Framework und ohne Pflicht-Build. Oberfläche, Bezeichner und Kommentare sind deutsch.

## Befehle

- `npm start`: Webserver, zeigt auch die Adresse fürs Handy
- `npm test`: Autopilot spielt alle Disziplinen, Turnier, eine Karrieresaison und die Touch-Steuerung (unter 1 Minute, Tests laufen nebeneinander)
- `npm run bilder`: Bildschirmfotos aller Disziplinen in PC- und Handygröße. Nach Grafikänderungen erzeugen und ansehen
- `npm run build`: eine einzige Datei in `dist/`
- `npm run apk`: Android-App in `dist/`, Quellen in `android/`. Vor jeder Weitergabe die Version in `package.json` erhöhen und denselben Schlüssel (`android/schluessel/`, nicht im Repo) verwenden
- `npm run format`: Prettier

Findet Playwright keinen Browser: `npx playwright install chromium` oder `CHROMIUM=/pfad/zu/chrome npm test`.

## Aufbau

Die Dateien in `js/` sind klassische Skripte mit gemeinsamem globalem Namensraum. Die Nummern geben die Ladereihenfolge vor, eingebunden in `index.html`. Code, der beim Laden läuft, darf nur auf frühere Dateien zugreifen. Neue Datei: auch in `index.html` eintragen.

| Datei | Inhalt |
| --- | --- |
| 01 bis 03 | Hilfsfunktionen, Spielstand (`save`), Nationen, Eingabe, Ton und Musik |
| 04, 05 | Panorama, Streckenkarte, Symbole; Renderer, Himmel, Schnee, Bäume, Gelände (`field`) |
| 06, 07 | Skispuren, Schneestaub; Sportler (`athlete`), Haltungen (`PO`), Bob |
| 08 | Kamera, Einblendungen, Ausrüstungsfaktoren (`gx`), Ort (`ven`) |
| 09 bis 17 | je Disziplin eine Datei, danach die Reihenfolge `ORD` |
| 18 bis 20 | Stadion, Gegner und Ergebnis, Karriere |
| 21 bis 23 | Ablauf und Menü, Wiederholung, Hauptschleife, Nachbearbeitung (`post`) |
| 24 | Geist der eigenen Bestfahrt |

`css/style.css` gilt für das Spiel, `css/menue.css` für die Einstiegsseite im VGA-Stil (Bild: `paintMenu` und `vga`, Schilder: `schild`, beides in 04).

Wichtige Kurznamen: `K` gehaltene und `P` gerade gedrückte Tasten (l r u d a), `W` aktuelle Welt, `S` Szene, `C` Kamera, `R` Renderer, `cur` aktuelle Disziplin, `actor` Sportler, `mode` Spielzustand (boot, menu, intro, count, run, end, res, replay, pause, open).

### Eine Disziplin

`EV.<name>` mit `build` (Welt), `reset`, `go` (Start), `step(dt)` (Physik, 120 Schritte je Sekunde), `cam`, `spd`, `hud` (vier Texte), `bot` (Autopilot), `mapPts` (Karte). Dazu:

- `mk`: baut die Figur, auch für den Geist
- `par`: Bestwert des Autopiloten. Gegner werden daraus berechnet
- `sp`: Anteile der Zwischenzeiten an der Gesamtzeit
- `unit`: `t` Zeit oder `p` Punkte

Abfahrt, Rodeln, Langlauf und Eisschnelllauf erben per Spread von Riesenslalom, Bob und Biathlon.

**Nach Änderungen an Physik oder Strecke `par` und `sp` neu messen**, sonst sind die Gegner zu stark oder zu schwach.

### Koordinaten

Gefahren wird Richtung −z. `d` ist die Strecke, also z = −d. Rechts ist +x, y oben, Einheit Meter. Figuren schauen nach −z.

## Regeln

- Muss am Handy flüssig bleiben. Die Auflösung regelt sich selbst über `save.qs`. Schatten, Nachbearbeitung und Schneerelief laufen nur in der hohen Stufe (`hi` in `size()`)
- Zeichenaufrufe klein halten: Bäume und Zuschauer sind Sprites in einem Aufruf (`sprites`), Figuren werden je Gelenk zusammengefasst (`bake`)
- Spielstand liegt im localStorage unter `firn.v1`. Schlüssel nicht umbenennen, alte Stände müssen weiter laden. Geister liegen daneben unter `firn.geist.<Disziplin>` und verfallen, wenn sich `par` ändert
- Änderungen an der Oberfläche in 844×390 und 390×800 prüfen
- `window.__t` ist der Zugang der Tests, `__bot`, `__hold` und `__hard` sind Testschalter. Nicht entfernen
- Keine Namen, Logos, Bilder oder Musik aus anderen Spielen. Fremde Modelle und Klänge nur mit passender Lizenz, Quelle in die README

## Grafik

- `tal` in 04 malt den Talboden ins Panorama. Ein Bild für alle Orte, eingefärbt über `SKY`
- Materialien in 05: `snowM(b)` Schnee mit Walzspur auf `b` Metern links und rechts, `iceM` Eis mit Himmelsspiegelung, `eisFarbe` Linien im Eis, `bandeM` Werbebanden
- Figuren und Welten immer mit `frei` entfernen. Texturen, die nur einem Objekt gehören, bekommen `eigen`, sonst bleiben sie im Grafikspeicher

## Bekannte Grenzen

- Figuren, Zuschauer und Bob sind vollständig im Code erzeugt. Für einen großen Grafiksprung wären glTF-Modelle mit Bewegungsdaten nötig (GLTFLoader, dafür Umstieg auf ES-Module)
- `css/style.css` enthält noch überholte Regeln früherer Oberflächen, die weiter unten überschrieben werden

## Ideen

1. Mehrspieler für zwei bis vier Leute am selben Gerät
2. Echte 3D-Modelle und Bewegungsdaten
3. Handy-App, zum Beispiel mit Capacitor
