# Alpen Challenge

Wintersport-Spiel in 3D für Browser und Handy, inspiriert von den PC-Wintersportspielen der frühen 90er.
Acht Disziplinen: Abfahrt, Riesenslalom, Rodeln, Skispringen, Zweierbob, Eisschnelllauf, Langlauf und Biathlon.
Einzeln, als Turnier oder als Karriere über drei Ligen.
In den Zeitdisziplinen fährt die eigene Bestfahrt als Geist mit (im Training und Turnier, abschaltbar vor dem Start).

## Spielen

`index.html` im Browser öffnen, fertig. Fürs Handy im selben WLAN:

```
npm start
```

Das zeigt eine Adresse für den PC und eine fürs Handy. Dafür muss nur [Node.js](https://nodejs.org) installiert sein.

| Taste | Wirkung |
| --- | --- |
| Pfeile oder WASD | Lenken, Hocke, Bremse, Haltung |
| Leertaste | Losfahren, abspringen, Telemark, schießen |
| Esc oder P | Pause |

Touch-Tasten erscheinen auf dem Handy von selbst. Gamepads werden unterstützt.

## Entwickeln

```
npm install
npx playwright install chromium   # einmalig, für die Tests
npm test                          # Autopilot spielt alles durch
npm run bilder                    # Bilder aller Disziplinen in bilder/
npm run build                     # alles in einer Datei: dist/alpen-challenge.html
npm run apk                       # Android-App: dist/alpen-challenge.apk
npm run format
```

Aufbau und Regeln stehen in [CLAUDE.md](CLAUDE.md).

## Fremde Bestandteile

- [three.js](https://threejs.org) 0.160 (MIT, siehe `vendor/three.LICENSE`)
- Schriften Saira Condensed, Saira Extra Condensed, VT323 und Press Start 2P über Google Fonts, für die App in `vendor/schriften` (SIL Open Font License)

Grafik, Musik, Strecken und Namen der Sportler sind für dieses Spiel entstanden.
