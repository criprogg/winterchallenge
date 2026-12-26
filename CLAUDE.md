# Winter Games

Wintersport-Spiel mit three.js 0.160, ohne Framework und ohne Pflicht-Build. Reines Handyspiel für den Eigengebrauch, gespielt als Android-App. Oberfläche, Bezeichner und Kommentare sind deutsch.

## Befehle

- `npm start`: Webserver, zeigt auch die Adresse fürs Handy
- `npm test`: Autopilot spielt alle Disziplinen, Turnier, eine Karrieresaison und die Touch-Steuerung (unter 1 Minute, Tests laufen nebeneinander)
- `npm run bilder`: Bildschirmfotos aller Disziplinen in zwei Handygrößen. Nach Grafikänderungen erzeugen und ansehen
- `npm run build`: eine einzige Datei in `dist/`
- `npm run apk`: Android-App in `dist/`, Quellen in `android/`. Vor jeder Weitergabe die Version in `package.json` erhöhen und denselben Schlüssel (`android/schluessel/`, nicht im Repo) verwenden
- `node tools/icon.mjs`: App-Symbol neu zeichnen (Vorder- und Hintergrund in `android/res`)
- `npm run format`: Prettier
- `node tools/schwierigkeit.mjs 6 superg,bob '{"ORTNR":1}'`: simulierte Menschen (Profi bis Anfänger, dazu einer, der nichts tut) mit Reaktionszeit und Ungenauigkeit, Platz auf Leicht, Normal, Profi. Nach jeder Änderung an der Physik laufen lassen

Findet Playwright keinen Browser: `npx playwright install chromium` oder `CHROMIUM=/pfad/zu/chrome npm test`.

## Aufbau

Die Dateien in `js/` sind klassische Skripte mit gemeinsamem globalem Namensraum. Die Nummern geben die Ladereihenfolge vor, eingebunden in `index.html`. Code, der beim Laden läuft, darf nur auf frühere Dateien zugreifen. Neue Datei: auch in `index.html` eintragen.

| Datei | Inhalt |
| --- | --- |
| 01 bis 03 | Hilfsfunktionen, Spielstand (`save`), Nationen, Eingabe, Ton und Musik |
| 04, 05 | Streckenkarte, Symbole, Kulissen je Landschaft (`04-kulisse`); Renderer, Himmel, Schnee, Bäume, Gelände (`field`) |
| 06, 07 | Skispuren, Schneestaub; Sportler (`athlete`), Haltungen (`PO`), Bob; Häuser, Felsen, Lift, Tribünen (`07-beiwerk`) |
| 08 | Kamera, Einblendungen, Ausrüstungsfaktoren (`gx`), Ort (`ven`) |
| 09 | `PISTE`: Fahrphysik auf Ski, Grundlage für Skicross, keine eigene Disziplin |
| 10 bis 17 | je Disziplin eine Datei |
| 18 bis 20 | Weltcup-Orte (`ORTE`), Stadion, Gegner und Ergebnis, Karriere (vier Dateien) |
| 21 bis 23 | Ablauf und Menü, Wiederholung, Hauptschleife |
| 24 bis 28 | Geist der eigenen Bestfahrt, Übungen (`LEHRE`), Fahrwerte, Startseite und Regler, Anmeldung |

`css/style.css` gilt für das Spiel, `css/menue.css` für Titel- und Startseite im Plakat-Look (Hintergrund `paintMenu` in 04, Kacheln `BILD` in 27).

Wichtige Kurznamen: `K` gehaltene und `P` gerade gedrückte Tasten (l r u d a), `W` aktuelle Welt, `S` Szene, `C` Kamera, `R` Renderer, `cur` aktuelle Disziplin, `actor` Sportler, `mode` Spielzustand (boot, menu, intro, count, run, end, res, replay, pause, open).

### Eine Disziplin

`EV.<name>` mit `build` (Welt), `reset`, `go` (Start), `step(dt)` (Physik, 120 Schritte je Sekunde), `cam`, `spd`, `hud` (vier Texte), `bot` (Autopilot), `mapPts` (Karte). Dazu:

- `mk`: baut die Figur, auch für den Geist
- `par`: Bestwert des Autopiloten. Gegner werden daraus berechnet
- `sp`: Anteile der Zwischenzeiten an der Gesamtzeit
- `unit`: `t` Zeit oder `p` Punkte

Tasten am Handy: `pad` (welche), `lab` (Beschriftung), `tasten()` (je Phase `a`, `lr`, `alle`, `keine`), `knopf()` (Text der großen Taste), `hell()` (große Taste grün), `tippen` (Tippen aufs Bild zählt wie `a`). Ziehen auf dem Bild steht in `zug`, Wischwege in `mdx`/`mdy`.

Weitere Schalter: `geg` (Gegner auf der Strecke, kein Geist), `ohneRep` (keine Wiederholung), `karte()` (eigene Zeichnung statt Streckenkarte), `startTor` (Startsignal gibt das fallende Tor, Skicross), `fokus()` (Mitte des Schattens).

Skicross erbt per Spread von `PISTE`. Skicross hat bewusst keine Tricks, das wirkte unrealistisch.

Skicross-Kurse: `SX_INNICHEN`, `SX_THORENS`, `SX_AROSA` in 15 mit Kurven, Wellen und Sprüngen. Die gelben Turbopfeile (bis 14.0) sind auf Wunsch entfernt, zu unrealistisch. Vorbild sind die FIS-Richtlinien (1050 ± 150 m lang, 215 ± 35 m Höhe, ungleiche Wellen, Auslauf nach jeder Landung). `richtung(d)` ist die Fahrtrichtung, `linie` die Mitte, `quer(d, u)` die Höhe quer zur Piste (Steilwände), `punkt(d, n)` ein Ort quer zur Fahrtrichtung.

Super-G erbt von `PISTE` (`tor` halbe Torbreite, `ver` seitlicher Versatz, `strafe` Sekunden für das erste, zweite, jedes weitere verpasste Tor, `vor` und `vorK` ziehen die Gegner je Stufe und Liga näher heran), Rodeln vom Bob (seit 9.1 Viererbob: `run` die vier Anschieber, `crew` die Besatzung im Schlitten).

**Können zählt** (seit 12.0, ausdrücklicher Wunsch), aber **ohne Urteil**: keine Serien (×2), keine Noten oder Lobtexte je Kurve, Tor oder Stein, das war dem Nutzer „zu gaming“ (nur 12.0). Gutes Fahren merkt man nur am Tempo. Einblendungen nur für echte Ereignisse (Bande, Tor verpasst, Sturz, Platz).

**Physik** (seit 14.0, Wunsch: möglichst realistisch, nicht zu einfach, Geschicklichkeit belohnen). Kein künstlicher Schub, Zeit gewinnt man nur durch weniger Verlust. Ein Test hält die Werte nah an der Wirklichkeit:

- Ski (`PISTE`): `hd` Richtung der Ski, `mo` Richtung der Fahrt, dazwischen liegt das Rutschen. `griff` begrenzt die Seitenkraft (gut 2 g), darüber bremst es. Die Kante (`ein`) baut sich in zwei Stufen auf (`kante`): kurz gedrückt weiter Schwung, gehalten scharfer. Verlust im Schwung wächst mit dem Quadrat (`kratz`), runde frühe Schwünge sind darum schneller. In der Hocke hebt man an Wellen und Kanten ab. Wellen schlucken (seit 15.4): Hocke kurz vorher lösen gibt frische Beine (`fri`), zu früh ermüden sie, mitten drin ist es zu spät. `zonen` sind die Abschnitte, `bisWelle` die Sekunden bis dahin, `fahnen` stellt orange Fahnen an den richtigen Punkt (die Linien im Schnee sieht man am Handy zu spät), `federn(beuge)` ist die Beinarbeit. Bewusst keine eigene Taste. Landen: `wucht` kostet Tempo, Hocke kurz vorher neu drücken fängt sie ab (`ht`, `pl`), `boden()` rechnet die Flugbahn gegen das Gelände voraus
- Super-G: `ju` Geländekanten `[Stelle, Größe]`, Tore stehen nie im Flug, `linieTor`/`zugkraft` rechnen die Linie für Autopilot und Messungen, `torGroesse` zeichnet ferne Tore größer
- Skicross: Das Tor fällt genau im Takt nach 3, 2, 1, einmal tippen im grünen Feld (`tw`, `ab` Güte; bis 15.4 zufällige Wartezeit, das verstand der Nutzer nicht), über Wellen aufrecht (`welle`), schnellste Linie innen durch die Kurven (`innen`), Gegner fahren weiter außen (`spur`)
- Bob und Rodeln (seit 15.6 ruhig): Lenken gibt eine Lage vor, der Schlitten gleitet weich dorthin (`seitlich`: `ruhe` Dämpfung, `zw` Weg bei vollem Einschlag, `aus` und `sanft` wie weit es ihn in Kurven hinausträgt, `straff` wie schnell er folgt). Einfach in die Kurve lenken. **Nie wieder zackig machen**, dreimal bemängelt: 14.0 pendelte unlenkbar, 15.2 schlug Haken wie ein Hase. Maß dafür ist die Wucht (mittlere Quergeschwindigkeit, unter 0,7, ein Test prüft sie). Kleine Knicke haben große Radien (`weit`), Ein- und Ausfahrten sind lang (`uebergang`), je Bahn 9 bis 12 Kurven. `quer`, `neben`, `lk`, `last` sind die Verluste, `lenke(r)` rechnet voraus. Kamera in `ruhig`: `mit` ist der Anteil, zu dem sie der Lage folgt (0,55 wirkte hektisch, 0,86 ließ Lenken wirkungslos erscheinen, 0,8 passt), `kipp` wie weit das Bild mitkippt. Neben der ruhigen Bahn schabt es (`schab`: Ton, Eis, Vibration). Harte Treffer kippen um (`kip`). Start in vier Takten (`takt`, `wer`, `sitzen`). Die Linie ist bewusst nicht eingezeichnet, nur in der Übung zeigt die Leiste sie an
- Skispringen: gut 92 km/h am Tisch, 5 s Flug, Windausgleich (`wa`), `druck` macht nur gute Absprünge weit, Böen (`boeen`, `kraft`, `kippel`, seit 15.5) muss man im Flug ausgleichen, vorher musste man nichts tun, `tl` benotet den Telemark
- Curling: seit 15.3 ein End mit vier Steinen (vorher zwei, dauerte mit 136 s doppelt so lang wie alles andere, Ziel ist rund eine Minute), Gegner im Schnelldurchlauf. Wer den letzten Stein hat, ist klar im Vorteil: auf Leicht der Spieler, sonst das Los (`erster` beginnt). Gleichstand: Entscheidungsstein (`stechen`). Wischen verlängert höchstens um gut 4 m, `cuTaktik` rechnet für Gegner und Autopilot alle sinnvollen Steine mit der Spielphysik durch, auf Profi fehlt die grüne Hilfe
- Richtungstasten wirken stufenlos (`ein` in 02): innen sanft, außen voll

Curling steht für sich: `cuLauf` ist die Physik eines Steins, `cuTakt` ein Schritt für alle samt Zusammenstößen, `cuPlan` rechnet Ziel und Tempo für Gegner und Autopilot aus.

**Nach Änderungen an Physik oder Strecke `par` und `sp` neu messen**, sonst sind die Gegner zu stark oder zu schwach.

### Weltcup-Orte

- `ORTE.<name>` in 18-orte: drei oder vier echte Austragungsorte je Disziplin. `o` überschreibt Werte der Disziplin (Länge, Steilheit, `bahn`, `K`, `wind`, `par` ...), jeder Ort hat eigenes `par` und `sp`
- `ortSetzen(k, i)` stellt eine Disziplin auf einen Ort ein und setzt `ven`. Im Training wählbar (`save.ortw`), im Turnier gelost (`cup.o`), in der Karriere fest (`ORT` in 20 ist der Rennkalender)
- `schl()` ist der Schlüssel aus Disziplin und Ort für Rekorde, Bestenlisten und Geister. `id` eines Ortes nie ändern
- Bob und Rodeln: `bahn` = Länge, kleinster Radius, dann die Fahrtrichtung nach jeder Kurve. Die Bahn darf sich nicht selbst kreuzen
- Angaben in `t` nur, wenn sie belegt sind. Nur Ortsnamen, keine Logos oder Sponsoren der Veranstalter

### Übungen, Turnier, Fahrwerte

- `LEHRE.<name>` in 25: Schritte mit Text, Bedingung `ok`, Dauer `h`, Abbruch `neu`, Geste `g` oder Taste `k`. Neue Disziplin: hier, in `GRUPPE` und `ORD` (08), `MU` (Musik, 03), `BILD` (Kachel, 27) und `IC` (Zeichen, 04) eintragen
- `ueb` ist in der Übung gesetzt: keine Rekorde, leichteste Stufe. Schwierigkeit immer über `stufeJetzt()` lesen
- `cup.l` ist die Liste des laufenden Turniers, `auslosen` stellt das Kurzturnier zusammen. Rekorde: `cup5` kurz, `cupAlle` komplett
- `save.liste['<name>.<ort>']`: ewige Bestenliste, zehn Einträge `{v, d, w}`, gefüllt in `eintragen` (19). **Bei jeder Änderung an Kurs oder Steuerung die Bestenliste der betroffenen Disziplin löschen** (samt `save.best` und Geist, einmalig über `save.regeln`), nicht nach „Früher“ verschieben
- `zwischenstand(ich, anteil)` nach dem ersten von zwei Durchgängen (Skispringen). Hält das Spiel über `mode = 'pause'` an, mit `__bot` ohne Halt
- Fahrwerte vergleichen die laufende Aufnahme `gR` mit der gespeicherten Bestfahrt. Sprungdisziplinen füllen `prot`

### Mannschaft und Anmeldung

- `TEAM` in 01: die acht Spitznamen des Kollegenkreises mit Land, Farben, Paradedisziplin `st`, Schwäche `sw` und Sprüchen. Nur Spitznamen eintragen, das Repository ist öffentlich
- Beim ersten Start wählt sich jeder selbst (`wer`, `anmelden` in 28), gespeichert in `save.ich`. `RIV` sind alle anderen, sieben Gegner
- Namen sind in den Einstellungen änderbar: `save.namen` ordnet dem Grundnamen `g` den gewünschten zu, `namenAnwenden` setzt `n`. Der Name bleibt Schlüssel für Punkte und Rivalen, darum eindeutig halten und Text immer durch `esc`
- Umbenannte oder getauschte Namen müssen in laufende Karrieren (`umbenennen`)

### Regler, Musik

- `save.reg`: Regler `ton`, `mus`, `lenk`, `neig`, `wisch`, `vib`, jeweils 1 = normal
- `MU.<name>` in 03: ein Thema je Disziplin als Text. `musik()` in der Disziplin senkt die Lautstärke

### Karriere

- `20-karriere-betrieb.js`: Athlet, Training, Ausrüstung, Team, Sponsor, Wachs. Alles läuft auf fünf Werte in Punkten hinaus (`kraefte(k)`: m Gleiten, a Windschnitt, k Kraft, t Halt, n Nerven, Obergrenzen in `HOECHST`), `gear()` macht daraus die Faktoren `gx`. `n` vergrößert die grünen Felder
- `at` Können (0 bis 100), `fr` Frische, `ein` Einheiten der Woche, `erf` Erfahrung je Disziplin, `besitz`/`an`/`halt` Ausrüstung je Fach (`FACH`), `team`, `spon`, `buch` Kasse, `wachs`. `betriebAuffuellen` prüft und ergänzt alles, auch für Stände bis Version 10 (`gear` mit vier Stufen). `gear` steuert nur noch das Aussehen
- Streckentraining: `trai` gesetzt heißt allein fahren, `results` zeigt dann Medaillenzeiten (`TRMED`) statt Gegner
- Geld immer über `buche(text, betrag)`. Neue Disziplin: in `ZAEHLT`, einem Fach und `mitWachs` eintragen
- **Tempo der Karriere** (seit 13.0, Wunsch: Fortschritt und Geld dürfen nicht zu schnell kommen). Stellschrauben oben in `20-karriere-plan.js`, dazu `LF`, `GELD` (20-karriere), `EINHEIT`, `FACH`, `TPREIS`, `SPART` (20-betrieb). Richtwerte: geübt Europacup nach 1, Weltcup nach 2, Titel nach etwa 5 bis 6 Saisonen, Material und Können erst nach 10 ausgereizt; mittel Weltcup nach etwa 5. Wer nichts trainiert und kauft, holt keinen Titel. Bis 12.3 war nach drei Saisonen alles ausgereizt
- `SPANNE` in 20-betrieb (seit 15.1): Wer nichts kann und hat, ist in der Karriere schwächer als außerhalb (große Schanze fehlerfrei etwa 120 m, voll ausgebaut 143 m). Dritter Wert ist der Zuschlag für Gegner und Medaillenzeiten. `node tools/karriere-messen.mjs bob,rodel 4 tools/karriere-messwerte.json` misst die Wirkung neu
- Nach Änderungen daran `node tools/karriere-rechnen.mjs tools/karriere-messwerte.json 14 12 geübt,mittel klug,faul,termin 1`: rechnet ganze Karrieren mit den echten Regeln durch, nur die Fahrten sind ein Modell aus Messwerten
- `20-karriere-plan.js`: Alter (`alter`, `lernt`, `verlust`), Bekanntheit `ruf` (bestimmt Sponsorengeld), Sommerpause (`SOMMER`, `c.sommer`), Baujahre der Ausrüstung (`c.jahr`, `erneuern`), 16 Etappen (`ETAPPE`, `c.et`), Ruhmeshalle (`save.ruhm`), `saisonWechsel` mit Aufstieg (erste drei) und Abstieg (Letzter). `c.v` ist die Version des Karrierestands
- `20-karriere-staerken.js`: persönliche Stärken (`STAERKEN`, `c.sk`, Wahl bei 30 und 60 Punkten), Marken mit Bonus ab drei und fünf Teilen (`MARKE`, `MARKEN` je Modell), Feinschliff (`c.fs`), Rat der Trainerin (`rat`), Ereignisse unter der Woche (`EREIGNIS`, `c.er`, Wette `c.wette`)
- Jeder Wert muss in jeder Disziplin aus `ZAEHLT` wirklich etwas bewirken (bis 12.3 war Kraft im Bob und Nerven im Skicross und Curling wirkungslos). Nach Änderungen einzeln messen: `gx` je Wert verstellen, Autopilot fahren lassen, Zeiten vergleichen
- Die Einstellung Gegner (Leicht, Normal, Profi) gilt auch in der Karriere. Aufgeben zählt als letzter Platz ohne Preisgeld (`aufgeben` in 19), vor dem Startsignal ist Abbrechen frei
- `save.car`: `wo` 0 bis 5 Rennwochen aus `ORT`, 6 Meisterschaft (`wm` sind die drei gewählten Disziplinen, doppelte Punkte), 7 Saisonende. Neue Felder in `auffuellen` für alte Stände ergänzen
- Die Karriereseite hat Reiter (`reiter`, `data-r` an den Blöcken)
- Rivale `car().riv`: richtet sich über `lq` (geglätteter Rückstand auf `par`) nach dem Spieler. `duell(j)` liefert ihn als direkten Gegner
- `FARB` Farben der Garderobe, gesperrte hängen an `save.frei`. `bildnis` rendert Sportler für die Karriereseite

### Spielgefühl

- `lupe(t, f)`: Zeitlupe, t Sekunden mit Faktor f. `zielLupe` für knappe Zieleinläufe
- `buzz(ms oder Muster, Stärke)`: Vibration, in der App über `Handy.vibriere`
- `laut()` je Disziplin: Lautstärken 0 bis 1 für `kante` und `rumpel`. Publikum und Kuhglocken folgen `W.excite`
- `neig: 1`: Disziplin lässt sich durch Neigen lenken (`save.neig`). `K.l` und `K.r` sind dann Bruchteile zwischen 0 und 1
- `--sl`, `--sr`: Platz neben der Kamera, gemeldet über `__rand('links,rechts')`. Das 3D-Bild läuft darunter durch, alles zum Lesen und Tippen weicht aus
- `window.Handy` (nur App, `Spiel.java`): `rand()`, `bildrate()`, `neigung()`, `vibriere(muster, staerke)`, `sperre(an)` für die Bildschirmlage
- Figuren: `a.to(haltung, k)` federt nach. `tw` dreht den Oberkörper, `hy` den Kopf, `gesicht: 1` gibt Augen und Mund, `gl` sind die Gelenke zum Anbauen

### Koordinaten

Gefahren wird Richtung −z. `d` ist die Strecke, also z = −d. Rechts ist +x, y oben, Einheit Meter. Figuren schauen nach −z.

## Regeln

- Das Spiel hieß früher Alpen Challenge (bis 2.1) und Winter Challenge (bis 12.1), das Repository heißt weiter `winterchallenge`. App-Kennung `de.alpenchallenge.spiel`, Schlüsseldatei und `firn.v1` behalten die alten Namen, sonst geht beim Update der Spielstand verloren
- Lieber wenige, dafür verschiedene Disziplinen. Entfernt, weil zu ähnlich oder unbeliebt: Abfahrt, Riesenslalom, Penalty, Big Air, Langlauf (Git-Geschichte bis 4.1), Eisklettern und Lawinenflucht (bis 5.3). Biathlon (bis 9.1: Laufen machte am Handy keinen Spaß, die Bewegung sah hölzern aus), Freeride (nur 10.0, gefiel nicht), Halfpipe (bis 11.0, trotz zwei neuer Steuerungen unbeliebt), Snowboard-Parallelslalom (Probe 10.2 bis 12.0). Rodeln kam in 6.0 auf Wunsch zurück
- Keine Tagesaufgaben (in 5.0 eingebaut, auf Wunsch wieder entfernt)
- Kein schnelles Wechseltippen und keine Steuerung, die eine Tastatur voraussetzt. Texte sprechen von Tippen, Halten, Ziehen
- Lenken muss sich lohnen: Wer nichts tut, muss langsamer sein als ein mittelmäßiger Spieler (war im Bob und Skicross bis 5.1 nicht so). Stellschrauben: `wende` und `mitte` (Skicross), `aus` und `neben` (Bob, Rodeln). Ein Test prüft, dass auch grobes Hineinlenken schneller ist als nichts tun
- Zeichen zum Tippen so früh zeigen, dass 0,25 bis 0,45 s Reaktionszeit reichen, sonst Zeitlupe davor. Simulierte Spieler kennen den Zeitpunkt, echte sehen erst das Zeichen (Skispringen war deshalb bis 7.0 kaum zu schaffen, mit Zeitlupe bis 8.2 dafür viel zu leicht). Dort gilt jetzt: `tb` bester Moment, `tp` und `tf` Fenster je Stufe, Zeitlupe am Absprung nur in der Übung
- Auch die einfachste Schummelei messen: im Super-G stur der Piste folgen, im Skicross nicht lenken
- Richtwerte auf Stufe Normal: geübt Platz 1 bis 4, mittel 2 bis 6. `streu` zieht das Gegnerfeld auseinander
- Schwierigkeit an ungenauen Spielern messen, nicht am Autopiloten: Reaktionszeit und Streuung in `bot` einbauen, Punkte mit den Gegnern vergleichen
- Muss am Handy flüssig bleiben. Die Auflösung regelt sich selbst über `save.qs`. Schatten laufen nur in der hohen Stufe (`hi` in `size()`)
- Zeichenaufrufe klein halten: Bäume und Zuschauer sind Sprites in einem Aufruf (`sprites`), Bauten kommen in einen `Sammler`, Figuren werden je Gelenk zusammengefasst (`bake`)
- Spielstand liegt im localStorage unter `firn.v1`. Schlüssel nicht umbenennen, alte Stände müssen weiter laden. Geister liegen daneben unter `firn.geist.<Disziplin>` und verfallen, wenn sich `par` ändert
- **Nur Querformat.** Die App erzwingt es (`sensorLandscape`), im Browser hält `#dreh` das Spiel hochkant an. Keine Regeln für Hochformat schreiben
- Änderungen an der Oberfläche in 640×360, 780×360 (Galaxy S23 des Nutzers, Kamera links 33 Punkte), 844×390 und 932×430 prüfen. Startknopf, Ergebnistabelle und alle Knöpfe müssen ohne Scrollen sichtbar sein, ein Test prüft das
- `window.__t` ist der Zugang der Tests, `__bot`, `__hold` und `__hard` sind Testschalter. Nicht entfernen
- Keine Namen, Logos, Bilder oder Musik aus anderen Spielen. Fremde Modelle und Klänge nur mit passender Lizenz, Quelle in die README

## Sicherheit

- Die App hat kein Internetrecht und soll keines bekommen. `Spiel.java` lädt nur `SEITE`, sperrt Dateizugriff und Netz. Adresse von `SEITE` nicht ändern, daran hängt der Spielstand
- `tools/build.mjs` setzt eine Content-Security-Policy mit Prüfsummen der Skripte. Nichts von außen nachladen, keine `on…`-Attribute, kein `eval`. Schriften liegen in `vendor/schriften` (`css/schriften.css`)
- `tools/server.mjs` gibt nur `index.html`, `js`, `css` und `vendor` heraus, sonst läge der Signaturschlüssel offen im WLAN. Ein Test prüft das
- Gespeichertes läuft durch `pruefeStand` (01). Neue Felder dort mitdenken. Texte aus dem Spielstand vor `innerHTML` durch `esc`
- `window.Handy`: Eingaben in Java immer prüfen. Der Lagesensor läuft nur, solange `sperre(true)` gilt

## Grafik

- Ein Stil: Plakat, also harte Schattenstufen und klare Flächen. Keine Nachbearbeitung. Die früheren Stile Modern und Retro stehen bis Version 4.0 in der Git-Geschichte
- Neue matte Materialien immer mit `stoff({...})` anlegen, nicht direkt als `MeshLambertMaterial`: Das ergibt die dreistufige Schattierung
- **Landschaften** (seit 15.0, jeder Ort sieht anders aus): `land` in `ORTE` wählt die Kulisse (`LAND` in 04-kulisse, `makePano`) und das Umland (`UMLAND` in 07-beiwerk: Baumarten, Häuser, Felsen). Nur das zuletzt benutzte Panorama bleibt im Grafikspeicher (`panorama`). Fenster und Laternen leuchten abends und nachts (`leuchtM`)
- Neue feste Dinge immer in einen `Sammler` (07-beiwerk) geben und einmal mit `netz()` ausgeben: ein Zeichenaufruf, egal wie viele. Schatten großer Dinge über `wurf`. Bewegtes in `W.bew` eintragen (Aufruf je Bild)
- `verstreue` stellt Häuser und Felsen, `lift` den Sessellift, `tribuene` Tribünen mit Zuschauern, `zielraum` (09) alles rund ums Ziel, `bauten` (11) Kurvendächer, Kurvenschilder und Starthaus der Eisbahn, `halle` (16) die Curling-Arena (Himmel `halle`: kein Himmel, kein Panorama)
- Sprite-Bogen `atlas`: 8×3 Felder. Reihe 3: Lärche 16, Birke 17, Zirbe 18, Latsche 19, Streckenposten 20, Fotograf 21, Fan mit Fahne 22 und 23
- Budget: unter 130 Zeichenaufrufe und 260.000 Dreiecke, ein Test prüft alle Orte
- Skispringen: `bestlinie` ist die grüne Linie, bis zu der man für die Führung springen muss
- Materialien in 05: `snowM(b)` ruhiger Schnee mit weichem Relief, auf `b` Metern links und rechts glatter (Farben je Himmel in `SF`), Eisfarben in `EIS`. Keine Streifen, Rillen, Flecken oder Farbstufen auf Schnee und Eis, das wurde dreimal bemängelt, `iceM` Eis, `eisFarbe` Linien im Eis, `bandeM` Werbebanden
- Reihenfolge: Himmel (`renderOrder` 8) und Panorama (9) nach dem Gelände, damit Verdecktes nicht gerechnet wird. Schatten: `BasicShadowMap` mit eigener Mittelung aus vier Punkten, nicht auf weiche Schatten zurückstellen (kosteten 10 bis 40 % der Bildzeit)
- Nacht: `nachtU` schaltet das Lichtband in `snowM`, `flutlicht(von, bis, ort)` stellt Masten auf. `windStep` Fahrtwind ab etwa 70 km/h, `puff` Schneewolken in den Farben aus `SF`
- `stark` (05, am Grafikchip erkannt, in Tests `__stark`): volle Displayauflösung, größerer Schattenbereich, doppelt feine Bilder (`fein`). Bei 120-Hertz-Displays senkt die Hauptschleife die Auflösung bis 0.67, wenn 120 Bilder nicht erreicht werden
- Vor und nach Grafikänderungen die Bildzeit derselben Szene vergleichen, abwechselnd alt und neu. Es darf nicht langsamer werden
- `athlete()` ohne `nat` ist der Spieler: Farben aus `save.look`, sonst aus `TEAM`, Zeichen der Ausrüstung aus `save.car.gear` (`meinLook`). Gegner immer mit `nat` (Name aus `TEAM` oder Land)
- Figuren und Welten immer mit `frei` entfernen. Texturen, die nur einem Objekt gehören, bekommen `eigen`, sonst bleiben sie im Grafikspeicher

## Bekannte Grenzen

- Figuren, Zuschauer und Bob sind vollständig im Code erzeugt. Für einen großen Grafiksprung wären glTF-Modelle mit Bewegungsdaten nötig (GLTFLoader, dafür Umstieg auf ES-Module)
- `css/style.css` enthält noch überholte Regeln früherer Oberflächen, die weiter unten überschrieben werden

## Ideen

1. Mehrspieler für zwei bis vier Leute am selben Gerät
2. Echte 3D-Modelle und Bewegungsdaten
