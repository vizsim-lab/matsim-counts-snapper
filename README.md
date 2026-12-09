# MATSim Counts Snapper

Legt die Dauerzählstellen der [Zählkarte](https://github.com/vizsim-lab/zaehlkarte) auf die Links
eines MATSim-Netzes, mittelt ihre Stundenwerte über gewählte Tage und schreibt eine `counts.xml`
im Format `counts_v2`. Wahlweise kommen Kurzzeitzählungen dazu, in eine eigene
`counts-kurzzeit.xml`. Die geprüfte Zuordnung trägt je Stelle einen Anker und lässt sich auf jede
neue Version des Netzes übertragen, statt nach jeder Überarbeitung neu zu prüfen.

**[Zur Seite](https://vizsim-lab.github.io/matsim-counts-snapper/)** – alles läuft im Browser, ohne
Server, und eigene Dateien verlassen den Rechner nicht. Ohne Angabe lädt ein Beispiel: das alte
Berliner Netz aus matsim-libs mit den Berliner Detektoren. Die Oberfläche spricht Englisch
(Vorgabe) oder Deutsch, umzuschalten neben dem Titel oder mit `?lang=de`. Die Ausgaben sind in
beiden Sprachen dieselben Dateien, mit deutschen Attributen und Werten.

## In fünf Schritten

### 1. Netz laden

Ein MATSim-Netz (`network.xml`, auch `.xml.gz` oder `.xml.zst`) von der Festplatte, aus dem
VSP-SVN oder über die Adresse (`?net=`), gern mit den Link-Geometrien. Das CRS kommt aus dem Netz,
sonst aus dem Formular (Vorgabe EPSG:25832); liegt damit keine Zählstelle im Netz, schlägt die
Seite ein passendes vor. Statt eines MATSim-Netzes geht auch ein OSM-Auszug (`.osm.pbf`): einmal
darauf prüfen und die Zuordnung danach auf jedes MATSim-Netz übertragen. Hierher lässt sich auch
eine gespeicherte Konfiguration ziehen.
→ [docs/NETZ.md](docs/NETZ.md)

### 2. Zählstellen wählen

Die Dauerzählstellen der Zählkarte im Gebiet des Netzes, nur aus Quellen mit Lizenz: Detektoren,
Kameras und Rad-Zählstellen der Städte und Länder und die Dauerzählstellen der BASt an Autobahnen
und Bundesstraßen. Zugeordnet werden die, die eine Fahrtrichtung zählen; Stellen, die beide
Richtungen zusammen zählen, zeigt die Karte nur an. Ein gezeichnetes oder geladenes Gebiet grenzt
die Auswahl ein. Je Gruppe (Kfz, Lkw, Schwerverkehr, Rad, Fuß) lässt sich wählen, ob sie mitkommt
und unter welchem `networkMode` (Vorgabe: Kfz als `car`, Rad als `bike`). Wahlweise kommen die
Kurzzeitzählungen dazu, bisher die Berliner.
→ [docs/ZAEHLSTELLEN.md](docs/ZAEHLSTELLEN.md), [docs/KURZZEIT.md](docs/KURZZEIT.md)

### 3. Prüfen

Für jede Stelle schlägt die Seite den nächsten Link im Umkreis von 50 m vor, der das
Verkehrsmittel erlaubt und in ihre Richtung fährt (höchstens 60° daneben); jeder Link geht je
Verkehrsmittel nur an eine Stelle. Was unsicher ist, steht unter „zu prüfen“, mit Grund. Auf der
Karte und in der Liste lässt sich jede Zuordnung bestätigen, durch einen anderen Link ersetzen oder
auslassen, auch mit den Tasten `n`, `p`, `w` und `a`. Der Browser merkt sich die Entscheidungen je
Netz; über den Anker gehen sie auf ein anderes Netz über.
→ [docs/PRUEFEN.md](docs/PRUEFEN.md)

### 4. Mitteln

Je Stunde über die gewählten Tage: Wochentage, Zeitraum und für Montag bis Freitag Schultage,
Ferien- oder Feiertage nach dem Kalender des Landes, als Mittel oder Median mit einer Mindestzahl
an Tagen. Vorgabe wie MATSims `CreateCountsFromBAStData`: Dienstag bis Donnerstag, Mittel, nur
Schultage, mindestens 5 Tage, dazu der Zeitraum, in dem alle Quellen im Netz Stundenwerte haben.
Der Tagesgang jeder Stelle sagt, wie viele Tage er mittelt und von wann bis wann. Nicht gezählte
Stunden bleiben leer; nichts wird aufgefüllt oder hochgerechnet.
→ [docs/MITTELN.md](docs/MITTELN.md)

### 5. Ausgeben

- `counts.xml` (oder `.xml.gz`) nach `counts_v2.xsd`, Quelle und Lizenz je Messstelle
- mit Kurzzeitzählungen dazu `counts-kurzzeit.xml`, je Messstelle ein gezählter Tag
- die Zuordnung als CSV im Format von MATSims `--counts-mapping`, mit Anker (bei einem OSM-Auszug
  gibt es nur sie)
- die Konfiguration: Netz, Datenstand, alle Einstellungen und die Entscheidungen von Hand; mit
  demselben Netz und Datenstand wieder eingelesen, ergibt sie dieselbe `counts.xml`

In die Ausgabe kommen nur Quellen mit Lizenz, und ihre Bedingungen gelten auch für die Dateien,
etwa CC BY-NC 4.0 (nur nicht kommerziell) bei Ettlingen.
→ [docs/AUSGABE.md](docs/AUSGABE.md)

## Entwicklung

Kein Build-Schritt: Die Seite läuft von jedem HTTP-Server (`python3 -m http.server`). Tests mit
`npm test` (Bausteine) und `npm run test:web` (Browser, Playwright). Parameter der Adresse, Hosten,
Tests, Aufbau der Dateien und was noch offen ist: [docs/ENTWICKLUNG.md](docs/ENTWICKLUNG.md).

## Lizenzen

Für den eigenen Code in diesem Repository ist noch keine Lizenz festgelegt. Die enthaltene
Drittsoftware und ihre Lizenzen stehen in [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md).
