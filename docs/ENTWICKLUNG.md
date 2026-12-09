# Entwicklung

[← README](../README.md)

## Adresse

Die Adresszeile zeigt auf das geladene Netz und lässt sich teilen, zum Beispiel:

<https://vizsim-lab.github.io/matsim-counts-snapper/?net=kelheim/kelheim-v3.0/input/kelheim-v3.0-network-with-pt.xml.gz>

- `net`: ein Netz, als Pfad unter `countries/de/` im VSP-SVN oder volle Adresse
- `geo`: die Geometrie-Datei, vom Ordner des Netzes aus oder als volle Adresse, `0` für keine;
  fehlt der Parameter, sucht die Seite neben dem Netz und im `input`-Ordner seines Szenarios
- `crs`: nur nötig, wenn das Netz keins nennt und es nicht `EPSG:25832` ist
- `daten`: ein anderer Ort für die Daten der Zählkarte (Ordner mit `dauer/`, für die
  Kurzzeitzählungen mit `manifest.json`, `index.json` und `stroeme/`)
- `lang`: `de` für die deutsche Oberfläche; ohne den Parameter gilt die gemerkte Wahl, sonst
  Englisch. Die Seite setzt ihn selbst, solange Deutsch gewählt ist.
- `debug`: macht Zustand und Karte als `window.snapper` zugänglich (für die Browser-Tests)

## Hosten

Kein Build-Schritt: Die Seite muss nur über HTTP laufen, weil der Worker ein ES-Modul ist.

```sh
python3 -m http.server 8000   # dann http://localhost:8000
```

GitHub Pages reicht. Andere Server fragt die Seite nur an für die Daten der Zählkarte
(`vizsim-lab.github.io`; die Kurzzeitzählungen nur, wenn sie an sind: `manifest.json`,
`index.json`, je Jahr eine Datei der Ströme), das Beispielnetz (`raw.githubusercontent.com`), Netze
aus dem VSP-SVN (`svn.vsp.tu-berlin.de`) und die Hintergrundkarte (`tiles.openfreemap.org`, außer
bei „Ohne“). Antwortet OpenFreeMap nicht, steht „nicht erreichbar“ an den Knöpfen der Karte; alles
andere geht ohne sie, und ein Klick auf Positron oder Dark versucht es noch einmal.

## Sprache

Die Oberfläche spricht Englisch (Vorgabe) oder Deutsch. Der Browser merkt sich die Wahl, der
Wechsel lädt nichts neu: Ein geladenes Netz und alle Entscheidungen bleiben. Feste Texte stehen in
`index.html` doppelt (`data-en`, `data-de`; Attribute als `data-de-title` und so weiter), erzeugte
als `tx("Deutsch", "English")` aus `lib/sprache.js`, mit Zahlen je Sprache. Die Ausgaben
(counts.xml, Zuordnung, Konfiguration) sind in beiden Sprachen dieselben Dateien, mit deutschen
Attributen und Werten; Texte aus den Daten der Zählkarte (Namen, Richtungen, Quellen) bleiben, wie
die Zählkarte sie schreibt.

## Tests

```sh
npm test            # Bausteine (node --test), ohne Abhängigkeiten
npm ci              # einmal: Playwright für die Browser-Tests
npx playwright install chromium
npm run test:web    # Browser-Tests; mit vorhandenem Chrome: CHROME=/pfad/zu/chrome npm run test:web
```

Die Browser-Tests (`tests/web/`) laufen gegen erfundene Testdaten in `tests/web/fixtures/`: ein
Gitter aus 12 Knoten mitten in Berlin als MATSim-Netz und als OSM-Auszug, ein Auszug der Zählkarte
mit neun Dauerzählstellen und zwei Kurzzeitzählungen, ein Gebiet. Neu bauen mit `npm run testdaten`.
Nach draußen geht keine Anfrage. Sie prüfen den ganzen Ablauf: welche Stelle an welchen Link kommt,
die Ausgaben gegen erwartete Dateien in `tests/web/erwartet/` (nach einer gewollten Änderung neu
schreiben mit `ERWARTET_NEU=1 npm run test:web`), ein Mittel von Hand nachgerechnet, Konfiguration
hin und zurück, das Gebiet, Kurzzeitzählungen, die Übernahme aus einem OSM-Auszug, ein Netz ohne
CRS nach dem Beispiel samt Vorschlag, eine Hintergrundkarte, die nicht lädt, zwei Richtungen am
selben Ort (`tests/web/orte.spec.js`), der vorbelegte Zeitraum (`tests/web/zeitraum.spec.js`) und
die Sprachen: Die übrigen Tests laufen auf Deutsch,
`tests/web/sprache.spec.js` prüft Englisch als Vorgabe, den Wechsel ohne Neuladen, dass in der
englischen Oberfläche kein deutsches Wort stehen bleibt und dass die Ausgaben in beiden Sprachen
gleich sind.

Der Workflow „Prüfen und veröffentlichen“ (`.github/workflows/pruefen.yml`) führt beide bei jedem
Push und Pull Request aus. Auf `main` veröffentlicht er danach die Seite, sobald GitHub Pages auf
„GitHub Actions“ steht (Einstellungen > Pages > Quelle); solange Pages direkt aus dem Branch
veröffentlicht, geht die Seite ohne Tests online, und der Workflow sagt das als Hinweis.

## Dateien

- `index.html`: Oberfläche
- `app.js`: Karte, Ablauf, Prüfen, Mitteln, Ausgabe
- `worker.js`: hält das Netz, zeichnet es als GeoJSON und sucht Links zu den Stellen
- `lib/netz.js`: MATSim-Netz und Link-Geometrien lesen (aus kachelwerk)
- `lib/osm.js`: `.osm.pbf` lesen, Wege filtern und in gerichtete Kanten teilen
- `lib/uebertrag.js`: eine Zuordnung über ihren Anker auf ein anderes Netz übertragen
- `lib/crs.js`: Koordinatensysteme (proj4), auch MATSim-Namen wie `DHDN_GK4`; wo ein Netz ohne CRS
  mit den üblichen läge
- `lib/crsvorschlag.js`: welches CRS die Seite einem Netz ohne eigenes vorschlägt
- `lib/sprache.js`: die Sprache der Oberfläche, Texte als `tx("Deutsch", "English")`, Zahlen je
  Sprache
- `lib/zuordnung.js`: Raster über die Links, Kandidaten, jeder Link nur einmal
- `lib/richtung.js`: die Richtung aus dem Text der Zählkarte
- `lib/zaehlkarte.js`: `dauer/index.json` und die Stundenwerte lesen, Ferienkalender
- `lib/kurzzeit.js`: Kurzzeitzählungen je Strom, jüngste Zählung je Stelle, Punkte der Arme und
  Fahrtrichtungen, Lizenz je Lieferung
- `lib/mitteln.js`: Tage wählen, Mittel oder Median
- `lib/counts.js`: counts.xml schreiben, Zuordnungs-CSV schreiben und lesen
- `lib/konfig.js`: Konfiguration bauen und lesen
- `lib/gebiet.js`: Gebiet aus GeoJSON, `.poly` oder Shapefile (auch gezippt), Punkt im Gebiet
- `vendor/`: MapLibre GL JS, proj4, fzstd (Zstandard entpacken), Schriften
- `tests/`: Tests der Bausteine, `npm test` (Node 20 oder neuer, ohne Abhängigkeiten); in
  `tests/web/` die Browser-Tests mit Testdaten und erwarteten Dateien, `npm run test:web`
- `playwright.config.js`, `.github/workflows/pruefen.yml`: Browser-Tests, Prüfen vor dem
  Veröffentlichen
- `docs/`: diese Beschreibungen, je Schritt eine Datei

## Offen

- Kurzzeitzählungen: Querschnitte, deren Lage an einer Kreuzung geokodiert ist, liegen dort statt
  an der Zählstelle („südl. Bäkestraße“); Arme mit mehreren Links (Doppelfahrbahn mit
  Abbiegestreifen, SUMO-Knotencluster); Zählungen, die Berlin am selben Tag in zwei Dateien ablegt,
  zusammenführen; wahlweise in dieselbe Datei wie die Dauerzählstellen
- Kurzzeitzählungen anderer Städte, sobald die Zählkarte sie je Strom ausgibt (bisher nur Berlin)
- Stellen, die beide Richtungen zusammen zählen, zuordnen: beide Links und die gezählte Summe,
  für eine eigene Auswertung (MATSims Vergleich kennt keine Summe über zwei Links); ebenso die
  Verkehrsmengen der Zählkarte (DTV, meist für den Querschnitt beider Richtungen)
- Stundenwerte über ganze Jahre (die Zählkarte gibt für die Karte nur die jüngsten 12 Monate aus);
  Stellen, deren Reihe davor endet, hätten dann wenigstens Tageswerte
- Netze aus MATSims `OsmNetworkReader` tragen keinen OSM-Weg: Übernahme dort nur über ID und Lage
- den Netz-Leser mit kachelwerk teilen statt ihn zu kopieren
