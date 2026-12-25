# Winter Games

Wintersport-Spiel in 3D fürs Handy, inspiriert von den PC-Wintersportspielen der frühen 90er.
Sechs Disziplinen: Super-G, Skicross, Viererbob, Rodeln, Curling und Skispringen.
Gefahren wird an echten Weltcup-Orten, zum Beispiel Kitzbühel, Gröden, St. Moritz, Oberstdorf oder Antholz. Die Strecken sind frei nachempfunden.
Einzeln, als Kurzturnier mit fünf ausgelosten Disziplinen, als großes Turnier oder als Karriere über drei Ligen. Der Karriereplan führt in 16 Etappen vom ersten Podest bis zur Legende, mit Training, Material, Sponsoren, Sommerpause, Auf- und Abstieg.
Beim ersten Start wählt man sich aus acht Spitznamen selbst aus, die anderen sieben sind die Computergegner.
Jede Disziplin hat eine kurze Übung. Nach dem Rennen zeigen die Fahrwerte, wo Zeit gegenüber der Bestfahrt verloren ging.
In den Zeitdisziplinen fährt die eigene Bestfahrt als Geist mit (im Training und Turnier, abschaltbar vor dem Start).

## Spielen

`index.html` im Browser öffnen, fertig. Fürs Handy im selben WLAN:

```
npm start
```

Das zeigt eine Adresse für den PC und eine fürs Handy. Dafür muss nur [Node.js](https://nodejs.org) installiert sein.

Gespielt wird im Querformat mit beiden Daumen:

| Disziplin | Steuerung |
| --- | --- |
| Super-G, Skicross | Lenken, Hocke, Bremse. Vor dem Aufsetzen Hocke neu drücken |
| Super-G, Skicross, Bob, Rodeln, wahlweise | Lenken durch Neigen, einstellbar vor dem Start |
| Bob, Rodeln | Im richtigen Moment zum Start tippen, dann lenken |
| Skispringen | Tippen zum Losfahren, Abspringen und Landen, dazwischen die Nadel mittig halten |
| Curling | Ziehen zum Zielen und für die Kraft, loslassen, dann durch Reiben wischen |

## Entwickeln

```
npm install
npx playwright install chromium   # einmalig, für die Tests
npm test                          # Autopilot spielt alles durch
npm run bilder                    # Bilder aller Disziplinen in bilder/
npm run build                     # alles in einer Datei: dist/winter-games.html
npm run apk                       # Android-App: dist/winter-games.apk
npm run format
```

Aufbau und Regeln stehen in [CLAUDE.md](CLAUDE.md).

## Fremde Bestandteile

- [three.js](https://threejs.org) 0.160 (MIT, siehe `vendor/three.LICENSE`)
- Schriften Saira Condensed und Saira Extra Condensed in `vendor/schriften` (SIL Open Font License)

Grafik, Musik, Strecken und Namen der Sportler sind für dieses Spiel entstanden.
