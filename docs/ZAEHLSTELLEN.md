# Schritt 2: Zählstellen wählen

[← README](../README.md)

## Daten der Zählkarte

Die Seite liest `dauer/index.json` und, für die Stundenwerte, `dauer/{n}.json` aus
`https://vizsim-lab.github.io/zaehlkarte/data/` (Version 6 dieser Dateien); einen anderen Ort
nennt der Parameter `daten` der [Adresse](ENTWICKLUNG.md#adresse). Die Stundenwerte reichen dort je
Quelle über ihre jüngsten 12 Monate (siehe [Mitteln](MITTELN.md#zeitraum)). Für die
[Kurzzeitzählungen](KURZZEIT.md) liest sie `manifest.json` (Lizenzen der Lieferungen, welche Jahre
es gibt), `index.json` (Lage, Name und Art der Stellen) und je Quelle und Jahr
`stroeme/{quelle}-{jahr}.json` (Version 1 dieser Dateien), nur die Jahre der Auswahl.

Mit geladenem Netz nennt der Schritt die Zahl der Stellen und Quellen in seinem Gebiet, ganz
Deutschland nur in Klammern. In die Ausgabe kommen nur Quellen mit Lizenz (siehe
[Lizenzen](AUSGABE.md#lizenzen-der-daten)).

## Gerichtet oder beide Richtungen

Eine MATSim-Messstelle hängt an genau einem gerichteten Link. Stellen, die beide Richtungen
zusammen zählen oder keine nennen (die meisten Rad-Zählstellen, in Berlin etwa der Schwedter Steg),
passen auf keinen. Die Seite zeigt sie trotzdem: violett auf der Karte, in der Liste unter „Beide
Richtungen“, mit ihrem Tagesgang (der Summe beider Richtungen). Sie sucht für sie aber keinen Link,
und sie gehen weder in die counts.xml noch in die Zuordnung.

Gerichtet sind etwa die Berliner Detektoren, die Dauerzählstellen in Baden-Württemberg und Bayern,
ein Teil der Hamburger Stellen und die Dauerzählstellen der BASt an Autobahnen und Bundesstraßen
(seit Dezember 2026, Stundenwerte 2025, je Fahrtrichtung eine Stelle am selben Punkt).

## Richtung

Die Richtung kommt nur aus dem Feld `richtung`, für alle Quellen gleich; aus Namen oder Kennungen
liest die Seite keine. Aus dem Text nimmt sie die Himmelsrichtung („Richtung Berlin (Osten)“) oder
nur das Ziel („Richtung Lindau“, dann ohne Winkel und [zum Prüfen](PRUEFEN.md#was-zum-prüfen-markiert-ist)).

- Die Berliner Rad-Zählstellen (Richtungszählstellen, je Fahrtrichtung eine) tragen sie dort seit
  [zaehlkarte#44](https://github.com/vizsim-lab/zaehlkarte/pull/44): Mit den Daten vom 23.11.2026
  sind 23 der 33 Stellen gerichtet, die übrigen 10 nennen keine Richtung und werden nur angezeigt.
- Die Richtungen der BASt nennt die Zählkarte seit dem 09.12.2026 mit Ziel und Himmelsrichtung aus
  der Jahresauswertung der BASt, etwa „Richtung Berlin (Osten)“
  ([zaehlkarte#59](https://github.com/vizsim-lab/zaehlkarte/pull/59)); vorher hießen sie nur
  „Fahrtrichtung 1“ und „Fahrtrichtung 2“, und welche Richtung auf welchen Link kam, war Zufall.

## Gruppen und Verkehrsmittel

Je Gruppe der Zählkarte (`kfz`, `lkw`, `sv`, `rad`, `fuss`) lässt sich wählen, ob sie mitkommt,
unter welchem `networkMode` sie in die counts.xml geht und welche Modi ihr Link erlauben muss
(„Link erlaubt“: mindestens einen davon). Vorgabe: Kfz als `car`, Rad als `bike`; Lkw und
Schwerverkehr als `truck`, aber aus. Kfz enthält Lkw und Schwerverkehr: Wer Lkw als eigenes
Verkehrsmittel simuliert, zählt sie sonst doppelt.

Die Gruppen sind die Klassen der Quelle; die Seite rechnet keine ineinander um. Berlins `lkw` ist
die Klasse des Detektors, nicht der Schwerverkehr der Kurzzeitzählungen.

Erlaubt im Netz kein Link das Verkehrsmittel einer Gruppe, sagt die Seite, welche das Netz kennt;
heißt es dort nur anders (`bicycle` statt `bike`, `foot` statt `walk`, `hgv` statt `truck`),
stellt ein Klick die Gruppe um.

## Gebiet

Ohne Gebiet zählen alle Stellen im Rechteck um die Links des Netzes. MATSim-Netze reichen meist
weit über das Untersuchungsgebiet hinaus; ein Gebiet beschränkt die Auswahl auf die Stellen darin,
die Dauerzählstellen wie die Kurzzeitzählungen, jeweils nach der Lage der Stelle.

- **Zeichnen:** auf der Karte die Ecken klicken; ein Doppelklick, Enter oder ein Klick auf die erste
  Ecke schließt das Gebiet, ⌫ nimmt die letzte Ecke zurück, Esc bricht ab. Die Ecken eines
  gezeichneten Gebiets lassen sich danach verschieben.
- **Laden:** GeoJSON (Polygon oder MultiPolygon, auch als FeatureCollection; ein anderes CRS über
  das alte Feld `crs`), die `.poly`-Datei von osmium und Osmosis (wie für `osmium extract -p`)
  oder ein Shapefile, gezippt oder als `.shp` mit `.prj`. Das CRS des Shapefiles kommt aus der
  `.prj`; bekannte Systeme (ETRS89/UTM, WGS 84/UTM, DHDN/Gauß-Krüger) rechnet die Seite mit ihren
  eigenen Definitionen samt Datumsverschiebung, andere mit der WKT. Ohne Angabe gelten Grad als
  WGS 84, sonst das CRS des Netzes, mit Hinweis. Mehrere Flächen und Löcher gehen. Mit mehr als
  2.000 Punkten vereinfacht die Seite das Gebiet auf 2 m genau, damit der Test je Stelle schnell
  bleibt.

Draußen ist die Karte abgedunkelt. Der Browser merkt sich das Gebiet; die
[Konfiguration](AUSGABE.md#konfiguration) trägt es (als GeoJSON), und die counts.xml nennt es in
ihren Angaben (`gebiet`). Entscheidungen für Stellen außerhalb bleiben gespeichert.
