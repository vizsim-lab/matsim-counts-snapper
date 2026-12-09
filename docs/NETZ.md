# Schritt 1: Netz laden

[← README](../README.md)

## MATSim-Netz

`network.xml`, auch gepackt als `.xml.gz` oder `.xml.zst` (siehe [unten](#gepackte-dateien)),
von der Festplatte, aus dem VSP-SVN oder über die Adresse (`?net=`, siehe
[Entwicklung](ENTWICKLUNG.md#adresse)). Gern mit den Link-Geometrien: die
`…-linkGeometries.csv`, wie MATSims SUMO-Konverter sie schreibt (auch gepackt), oder das Attribut
`origgeom`. Gelesen wird wie in [kachelwerk](https://github.com/vizsim-lab/kachelwerk); Links ohne
`modes` gelten wie in MATSim als `car`, pt-Links bleiben aus der Karte.

Das Formular zeigt nur, was für das geladene Netz gilt: das CRS bei einem MATSim-Netz, die Auswahl
der Wege bei einem OSM-Auszug. Hierher lässt sich auch eine
[Konfiguration](AUSGABE.md#konfiguration) ziehen, gern zusammen mit ihrem Netz.

Ohne Angabe lädt die Seite ein Beispiel: das alte Berliner Netz aus matsim-libs und die Berliner
Detektoren der Verkehrsinformationszentrale.

## Koordinatensystem

Das CRS kommt aus dem Netz-Attribut `coordinateReferenceSystem`, sonst aus dem Formular (Vorgabe
EPSG:25832). „Atlantis“ zählt als keins: So schreibt MATSim das Attribut, wenn in der Config
`global.coordinateSystem` fehlt. Die Koordinaten stimmen oft trotzdem, und die Seite nimmt das CRS
aus dem Formular, mit Hinweis.

Liegt bei einem Netz ohne CRS mit dem aus dem Formular keine Dauerzählstelle in seinem Gebiet, mit
einem der üblichen (UTM 32N und 33N, WGS 84, Gauß-Krüger, Soldner Berlin, …) aber schon, schlägt
die Seite dieses vor, mit einem Knopf zum Übernehmen. Das Beispielnetz liest sie mit seinem eigenen
CRS (Gauß-Krüger 4); das Formular bleibt dabei, wie es ist.

## OSM-Auszug

Wird ein MATSim-Netz überarbeitet, ändern sich Link-IDs, und die geprüfte Zuordnung wäre neu zu
machen. Darum lässt sie sich einmal auf einem OSM-Auszug (`.osm.pbf`) prüfen und dann auf jede
Version eines MATSim-Netzes [übertragen](PRUEFEN.md#übernahme-auf-ein-anderes-netz).

**Lesen.** Die Seite liest `.osm.pbf` selbst, ohne Bibliothek: Blobs mit zlib (der Browser entpackt
sie), darin Protobuf, in zwei Durchgängen – erst die Wege, die der Filter behält, dann nur deren
Knoten. Jeder Weg wird an jedem Knoten geteilt, den er mit einem anderen teilt; die Kanten heißen
wie bei SUMO `Weg-ID#Abschnitt`, die Gegenrichtung mit Minus (`-123#0`). Verkehrsmittel und
Richtung kommen aus den Tags: `car` auf den Straßenklassen ohne Sperre, `bike` dazu auf Radwegen
und freigegebenen Wegen (nicht auf Autobahnen, Kraftfahrstraßen und bei
`bicycle=no|use_sidepath`), Einbahnen samt `oneway:bicycle=no` und `cycleway=opposite*`,
Kreisverkehre und Autobahnen als Einbahn.

**Filter beim Lesen:**

| Filter | behält |
| --- | --- |
| Straßen und Radwege (Vorgabe) | `motorway` bis `living_street` ohne `service`, dazu Radwege und für Rad freigegebene Wege |
| wie matsim-berlin | der Filter aus dem Makefile von matsim-berlin fürs Szenariogebiet: `motorway` bis `tertiary` (ohne `tertiary_link`), `residential`, `living_street`, `unclassified`, `cycleway`, dazu alles mit `bicycle=designated` |
| nur Hauptstraßen | `motorway` bis `tertiary` samt Rampen, für große Gebiete |
| alle Wege, auch zu Fuß | jeder Weg mit `highway=*` außer geplanten, Bahnsteigen und Ähnlichem; zu Fuß als `walk` |

**Größe.** Ein Stadtauszug geht gut. Eine Testdatei mit 69 MB (10 Mio. Knoten, 450 000 Kanten)
liest Node in etwa 7 s; in Chrome dauert es vom Wählen bis zur gezeichneten Karte gut eine halbe
Minute. Größere Gebiete vorher zuschneiden:

```sh
osmium extract -p gebiet.poly deutschland.osm.pbf -o gebiet.osm.pbf
osmium tags-filter gebiet.osm.pbf w/highway -o gebiet-strassen.osm.pbf
```

Nur zlib-komprimierte Dateien (wie bei Geofabrik); andere schreibt
`osmium cat ein.osm.pbf -o aus.osm.pbf -f pbf,pbf_compression=zlib` um. Dateien mit der Lage an den
Wegen (`osmium add-locations-to-ways`) gehen auch.

Aus OSM gibt es keine `counts.xml`, nur die Zuordnung. Daten © OpenStreetMap-Mitwirkende,
[ODbL](https://www.openstreetmap.org/copyright).

## Gepackte Dateien

Netze und Link-Geometrien dürfen unverpackt, mit gzip (`.gz`) oder mit Zstandard (`.zst`) gepackt
sein; erkannt wird das an den ersten Bytes, nicht am Namen. MATSim schreibt `.zst`, wenn
`controller.compressionType` auf `zst` steht (die Ausgaben des Sioux-Falls-Szenarios im VSP-SVN
etwa). gzip entpackt der Browser selbst; Zstandard kann er (Stand Ende 2026) in keinem Browser,
dafür liegt [fzstd](https://github.com/101arrowz/fzstd) bei (`vendor/fzstd/`, in reinem
JavaScript). Beides geschieht als Strom: Auch ein großes Netz liegt nie ganz entpackt im Speicher.
Ein Gitter mit 434.000 Links (108 MB XML) lädt in Chrome als `.zst` in gut 5 s, als `.gz` in knapp
5 s; das Lesen des XML kostet mehr als das Entpacken.

Zstandard-Dateien mit einem Wörterbuch (`zstd -D`) oder einem Fenster über 32 MiB (`zstd --long`,
`--ultra -21` und höher) lehnt die Seite mit einer Meldung ab, statt sie vielleicht falsch zu
entpacken; die normalen Stufen (bis 19) brauchen höchstens 8 MiB. MATSims dritte Kompression,
`lz4`, liest die Seite nicht.
