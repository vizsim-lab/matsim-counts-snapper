# Schritt 5: Ausgeben

[← README](../README.md)

Über den Knöpfen: der Name (`name` der counts.xml, Vorgabe „Zählkarte“ und der Name des Netzes),
das Jahr (`year`, Vorgabe das Jahr des jüngsten Tags in den Daten) und „nur geprüfte Stellen“: Dann
kommen nur Stellen hinein, deren Zuordnung geprüft ist.

## counts.xml

Nach [`counts_v2.xsd`](https://github.com/matsim-org/matsim-libs/blob/main/matsim/src/main/resources/dtd/counts_v2.xsd),
auch gepackt als `.xml.gz`:

- `<location refId="Link" id="Station" name="Straße" x="…" y="…">`, die Koordinaten der Stelle
  im CRS des Netzes (auch bei einer übertragenen Zuordnung die der Stelle, nicht die des Ankers)
- je Gruppe `<measurements type="volumes" networkMode="car" interval="3600">` mit
  `<value t="…" val="…"/>`; `t` ist der Beginn der Stunde in Sekunden (0 = 0 bis 1 Uhr)
- in den `attributes` der Stelle: Quelle, Lizenz, Abschnitt, Richtung, Abstand und Abweichung zum
  Link, ob die Zuordnung geprüft oder automatisch ist, die Zahl der Tage je Gruppe, der Kommentar
- in den `attributes` der Datei: die Auswahl in MATSims Schreibweise (`--aggregate`, etwa
  `auswahl=TUESDAY,WEDNESDAY,THURSDAY@2024-07-01:2025-06-30`), Statistik, Mindesttage, Gruppen,
  Netz, das [Gebiet](ZAEHLSTELLEN.md#gebiet), wenn eins gewählt ist, Stand der Zählkarte und je
  Quelle Lizenz und Quellenvermerk

Ohne Werte in der Auswahl kommt eine Gruppe nicht hinein; ebenso ein Tagesgang ohne alle 24
Stunden, solange „Nur ganze Tagesgänge“ gewählt ist (wie in MATSims BASt-Werkzeug). MATSim
erlaubt je Link nur eine Messstelle und je Messstelle ein Verkehrsmittel nur einmal: Gehen zwei
Gruppen einer Stelle auf denselben `networkMode`, kommt nur die erste hinein.

Teilen sich eine Kfz- und eine Rad-Stelle einen Link, stehen beide in einer Messstelle:
`id="berlin_rad:20-TS-MAR-N+berlin_viz:TE014"`, die Namen mit „ / “ verbunden, das Attribut
`stellen` mit beiden Kennungen, und die Angaben jeder Stelle tragen ihr Verkehrsmittel als Endung
(`quelle_bike`, `quelle_car`, `abstand_m_car`, …).

## counts-kurzzeit.xml

Gleicher Aufbau, aber je Messstelle ein gezählter Tag: nur die gezählten Stunden, `t` ist der Beginn
der Stunde. `counts_v2` erlaubt Attribute nur je Messstelle, nicht je Messung; dort steht, was die
Werte sind:

| Attribut | Beispiel |
| --- | --- |
| `zaehlart` | `kurzzeit` (auch an der Datei) |
| `stelle`, `zaehlung` | `berlin:K2`, `K0000002_20231019` |
| `datum`, `wochentag`, `tagtyp` | `2023-10-19`, `Do`, `Schultag` |
| `fenster` | `7–19` |
| `art`, `arm`, `seite` | `Knoten`, `1 Oranienburger Chaussee (NW)`, `Ausfahrt` |
| `stroeme`, `richtung_grad` | `2→1, 3→1, 4→1`, `325` |
| `quelle`, `lizenz`, `lage` | `berlin`, `dl-de/by-2-0`, `gps` |
| `abstand_m`, `abweichung_grad`, `zuordnung`, `kommentar` | wie in der counts.xml |

MATSim liest die Attribute, beachtet sie aber nicht. Darum eine eigene Datei: Eine Tagessumme ist
hier nur die Summe des Zählfensters, also nach Stunden vergleichen, nicht über den Tag. Teilen sich
zwei Punkte einen Link (etwa Kfz aus einer Zählung, Rad aus einer anderen), stehen sie wie bei den
Dauerzählstellen in einer Messstelle. Mehr zu den Punkten in [KURZZEIT.md](KURZZEIT.md).

## Zuordnung als CSV

Getrennt mit `;`, im Format von MATSims `CountsOptions` (`--counts-mapping`):

```
station;linkid;using;kommentar;zuordnung;abstand_m;richtung;name;quelle;anker_lon;anker_lat;anker_grad;osm_weg;netz;zaehlart
berlin_viz:TE010;7279;y;;geprüft;49.2;Richtung stadtauswärts (Südwest);Marienfelder Allee;berlin_viz;13.3712345;52.4123456;214;;berlin-network.xml.gz;dauer
berlin:K2/K0000002_20231019/1aus;2422;y;;geprüft;0.4;Ausfahrt in Arm 1 „Oranienburger Chaussee (NW)“;Oranienburger Ch. / Zeltinger Straße- Rauentaler Straße- Am Pilz;berlin;13.3013037;52.6434265;330;;berlin-network.xml.gz;kurzzeit
```

`using` ist `y` für jede Stelle mit Link und leer für ausgelassene. `zuordnung` sagt, wie der Link
zustande kam: `geprüft`, `automatisch`, `ausgelassen` oder `ohne Link`. Dahinter der Anker: Punkt
auf dem Link (WGS 84), Richtung des Links dort (Grad ab Nord), OSM-Weg und das Netz, zu dem die
`linkid` gehört, und `zaehlart` (`dauer` oder `kurzzeit`; ein Kurzzeit-Punkt heißt
`Stelle/Zählung/Arm`, etwa `…/1zu` für die Zufahrt aus Arm 1 und `…/nach2` für die Richtung zu Arm 2
eines Querschnitts). MATSim übergeht diese Spalten.

Wieder eingelesen („Zuordnung laden“) überträgt die CSV die geprüften Links über den Anker (siehe
[Übernahme](PRUEFEN.md#übernahme-auf-ein-anderes-netz)) und stellt die ausgelassenen Stellen her;
die übrigen sucht die Seite neu. Eine CSV ohne die Spalte `zuordnung`, etwa
`input/counts_mapping.csv` aus dem Berliner Szenario, gilt ganz, so wie MATSim sie liest.

## Konfiguration

`…-snapper-konfiguration.json` hält fest, wie eine Ausgabe entstand, und lässt sich wieder
einlesen („Konfiguration laden“ in Schritt 5, oder in das Feld von Schritt 1 ziehen):

```json
{
  "format": "matsim-counts-snapper/konfiguration",
  "version": 1,
  "erstellt": "2026-11-25T10:07:46.330Z",
  "netz": { "name": "berlin-network.xml.gz", "url": "https://…", "art": "matsim", "crs": "EPSG:31468",
            "crs_aus_datei": false, "links": 27664, "gebiet": [11.27297, 50.32298, 14.97004, 54.30024] },
  "daten": { "adresse": "https://vizsim-lab.github.io/zaehlkarte/data/",
             "dauer": { "erzeugt": "2026-12-08", "version": 6 }, "kurzzeit": { "erzeugt": "2026-11-18" } },
  "einstellungen": { "crs": "…", "osm_filter": "…", "suche": { "radius_m": 50, "max_winkel_grad": 60 },
                     "gruppen": { "kfz": { "an": true, "network_mode": "car", "link_erlaubt": "car" } },
                     "kurzzeit": { "an": true, "von_jahr": 2019 }, "mitteln": { "statistik": "mittel" },
                     "ausgabe": { "jahr": 2024 } },
  "ergebnis": { "netzgebiet": { "dauerzaehlstellen": 403, "quellen": 5 }, "dauer": { "stellen": 288, "geprueft": 2 } },
  "quellen": [{ "zaehlart": "dauer", "code": "berlin_viz", "lizenzen": [{ "lizenz": "dl-de/by-2-0" }] }],
  "entscheidungen": [
    { "station": "berlin_viz:TE011", "zaehlart": "dauer", "zuordnung": "geprüft", "linkid": "2437",
      "anker": { "lon": 13.3592345, "lat": 52.409723, "grad": 22 }, "osm_weg": null, "in_auswahl": true },
    { "station": "berlin_viz:TE021", "zuordnung": "ausgelassen", "linkid": null, "in_auswahl": true },
    { "station": "berlin_viz:TE022", "zuordnung": "automatisch", "kommentar": "…", "in_auswahl": true }
  ]
}
```

(gekürzt). `netz` sagt, mit welchem Netz gearbeitet wurde: Datei oder Adresse, OSM-Auszug oder
MATSim-Netz, CRS und ob es aus der Datei kam, Zahl der Links, Gebiet (WGS 84). `daten` nennt Ort
und Stand der Zählkarte, `einstellungen` alles aus den Schritten 1 bis 5 (darin `gebiet` als
GeoJSON-Feature oder `null`), `ergebnis` und `quellen` was dabei herauskam. `entscheidungen` sind
nur die von Hand: geprüfte Links mit Anker, ausgelassene Stellen und Kommentare (`automatisch` mit
Kommentar); `in_auswahl: false` sind Entscheidungen für dieses Netz, deren Stellen gerade nicht
gewählt sind, etwa weil ihre Gruppe aus ist.

Wieder eingelesen gelten die Einstellungen. Das CRS gehört zum Netz: Es gilt nur für das Netz der
Konfiguration und nur, wenn es dort aus dem Formular kam; der Filter der OSM-Wege nur aus einer
Sitzung mit OSM-Auszug. Ist kein Netz geladen und kennt die Konfiguration die Adresse ihres Netzes,
lädt sie es. Die Entscheidungen gehen wie die der [Zuordnung](#zuordnung-als-csv) über den Anker
auf das geladene Netz, auch auf ein anderes oder aus OSM; die außerhalb der Auswahl nur ins selbe
Netz, denn sie tragen nur die Link-ID. Mit demselben Netz und Datenstand ergibt sich wieder dieselbe
`counts.xml`.

## Lizenzen der Daten

In die Ausgabe kommen nur Quellen mit Lizenz, wie beim CSV-Export der Zählkarte. Ihre Bedingungen
gelten auch für die counts.xml. Unter den gerichteten Quellen sind das (Daten vom 09.12.2026)
dl-de/by-2-0 (Berliner Detektoren, Hamburg, Würzburg, Baden-Württemberg), dl-de/zero-2-0 (Berliner
Rad-Zählstellen), CC BY 4.0 (BASt), GeoNutzV (Bayern) und CC BY-NC 4.0 bei Ettlingen, nur nicht
kommerziell. Die Seite zeigt die Lizenzen der Stellen, die hineingehen, markiert Einschränkungen und
schreibt alles in die Datei. Bei den Kurzzeitzählungen gilt die Lizenz der Lieferung, dazu die ODbL,
wo die Lage aus OpenStreetMap geokodiert ist (siehe [KURZZEIT.md](KURZZEIT.md#lieferungen-und-lizenzen)).
Vor dem Veröffentlichen eines Szenarios mit dessen Lizenz abgleichen.
