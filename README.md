# Winter Challenge

Wintersport-Spiel in 3D fürs Handy, inspiriert von den PC-Wintersportspielen der frühen 90er.
Elf Disziplinen: Abfahrt, Riesenslalom, Skicross, Rodeln, Zweierbob, Skispringen, Big Air, Halfpipe, Curling, Biathlon und Eishockey-Penalty.
Einzeln, als Kurzturnier mit fünf ausgelosten Disziplinen, als großes Turnier oder als Karriere über drei Ligen.
Jede Disziplin hat eine kurze Übung. Nach dem Rennen zeigen die Fahrwerte, wo Zeit gegenüber der Bestfahrt verloren ging.
In den Zeitdisziplinen fährt die eigene Bestfahrt als Geist mit (im Training und Turnier, abschaltbar vor dem Start).

## Spielen

`index.html` im Browser öffnen, fertig. Fürs Handy im selben WLAN:

```
npm start
```

Das zeigt eine Adresse für den PC und eine fürs Handy. Dafür muss nur [Node.js](https://nodejs.org) installiert sein.

Gespielt wird mit dem Daumen, am besten quer:

| Disziplin | Steuerung |
| --- | --- |
| Abfahrt, Riesenslalom, Skicross | Lenken, Hocke, Bremse |
| Skicross, dazu | In der Luft wischen: Trick, saubere Landung gibt Turbo |
| Halfpipe, Big Air | An der Kante wischen, in der Luft nachlegen oder den Finger für einen Grab liegen lassen |
| Abfahrt, Riesenslalom, Skicross, Bob, Rodeln, wahlweise | Lenken durch Neigen, einstellbar vor dem Start |
| Bob, Rodeln | Im richtigen Moment zum Start tippen, dann lenken |
| Skispringen | Tippen zum Losfahren, Abspringen und Landen, dazwischen die Nadel mittig halten |
| Penalty | Puck mit dem Finger führen, hochwischen schießt. Im Tor folgt die Fanghand dem Finger |
| Curling | Ziehen zum Zielen und für die Kraft, loslassen, dann durch Reiben wischen |
| Biathlon | Tempo regeln, am Schießstand wischen und schießen |

## Entwickeln

```
npm install
npx playwright install chromium   # einmalig, für die Tests
npm test                          # Autopilot spielt alles durch
npm run bilder                    # Bilder aller Disziplinen in bilder/
npm run build                     # alles in einer Datei: dist/winter-challenge.html
npm run apk                       # Android-App: dist/winter-challenge.apk
npm run format
```

Aufbau und Regeln stehen in [CLAUDE.md](CLAUDE.md).

## Fremde Bestandteile

- [three.js](https://threejs.org) 0.160 (MIT, siehe `vendor/three.LICENSE`)
- Schriften Saira Condensed, Saira Extra Condensed, VT323 und Press Start 2P über Google Fonts, für die App in `vendor/schriften` (SIL Open Font License)

Grafik, Musik, Strecken und Namen der Sportler sind für dieses Spiel entstanden.
