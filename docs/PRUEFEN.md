# Schritt 3: Prüfen

[← README](../README.md)

## Vorschlag

Für jede Stelle sucht die Seite Links im Umkreis (Vorgabe 50 m), die das Verkehrsmittel erlauben
und deren Richtung höchstens 60° von der Fahrtrichtung der Stelle abweicht; liegt keiner so nah,
nimmt sie den nächsten unter 90°, zum Prüfen. Der nächste gewinnt, und ein passender Straßenname
zählt wie 10 m weniger Abstand. Jeder Link geht je Verkehrsmittel nur an eine Stelle, das beste
Paar zuerst; eine Kfz- und eine Rad-Stelle dürfen sich also einen Link teilen. Umkreis und Winkel
lassen sich in Schritt 2 einstellen.

So sucht auch MATSims `CreateCountsFromBAStData` (Umkreis `--search-range`, Richtungsfilter, jeder
Link nur einmal). Für die [Kurzzeitzählungen](KURZZEIT.md) gelten eigene Regeln am Knoten.

## Was zum Prüfen markiert ist

- Die Quelle nennt nur ein Ziel („Richtung Lindau“) und keine Himmelsrichtung. Liegen zwei solche
  Stellen am selben Ort (je Fahrtrichtung eine), tauscht ein Knopf ihre Links.
- Der Link liegt mehr als 20 m entfernt, oder seine Richtung weicht mehr als 35° ab.
- Kein Link liegt innerhalb der 60° um die genannte Richtung. Dann nimmt die Seite den nächsten
  unter 90°: Er liegt näher an der genannten Richtung als seine Gegenrichtung, und viele Quellen
  nennen nur eine grobe Himmelsrichtung (die Berliner Detektoren etwa „Ost“ an der Potsdamer
  Straße, die dort nach Nordnordost läuft; die BASt nur Norden, Osten, Süden oder Westen).
- Der nächste Link ist an eine andere Stelle vergeben; die Seite nennt sie. Oft ist das ein
  zweiter Messquerschnitt derselben Richtung, etwa die Busspur neben der Hauptfahrbahn – die
  Fahrstreifen stehen bei der Stelle.

Findet eine Stelle keinen Link, sagt die Seite, warum: kein Link im Umkreis, keiner mit dem
Verkehrsmittel, oder die passenden sind vergeben.

## Auf der Karte und in der Liste

Jede Zuordnung lässt sich bestätigen („Passt“), durch einen anderen Link ersetzen (aus der Tabelle
der Links im Umkreis oder „Auf der Karte wählen“) oder auslassen, jeweils mit Kommentar.

Tasten: `n` nächste Stelle zum Prüfen, `p` passt, `w` Link auf der Karte wählen, `a` auslassen,
`Esc` bricht das Wählen ab. Liegen an einer Stelle der Karte mehrere Links übereinander (Hin- und
Rückrichtung), fragt die Seite, welcher gemeint ist. Ab Zoom 14 liegen die beiden Richtungen
nebeneinander, jede auf ihrer rechten Seite.

Teilen sich Stellen mit Himmelsrichtung einen Ort, etwa die beiden Fahrtrichtungen einer
BASt-Zählstelle, rückt die Karte jede ab Zoom 13 nach rechts ihrer Fahrtrichtung, wie den Verkehr
und die Links: In Richtung Osten liegt die Markierung unter dem Punkt, in Richtung Westen darüber.
Die gepunktete Linie zum Link zeigt sie dort nur für die gewählte Stelle, sonst hinge am selben
Punkt auch die Linie der Gegenrichtung. Liegen Stellen weit herausgezoomt übereinander, wählt jeder
weitere Klick die nächste. Bei der gewählten Stelle stehen die anderen Richtungen am selben Ort mit
einem Knopf zum Wechseln, und in der Liste ist die gewählte Zeile mit einem Balken markiert.

## Entscheidungen

Entscheidungen merkt sich der Browser je Netz. Weitergeben, versionieren und auf ein anderes Netz
übertragen lassen sie sich als [Zuordnung (CSV)](AUSGABE.md#zuordnung-als-csv) oder mit der
[Konfiguration](AUSGABE.md#konfiguration).

## Übernahme auf ein anderes Netz

Wird ein MATSim-Netz überarbeitet, ändern sich Link-IDs, und die geprüfte Zuordnung wäre neu zu
machen. Darum lässt sie sich einmal prüfen, auf einem [OSM-Auszug](NETZ.md#osm-auszug) oder einer
Netzversion, und dann auf jede neue Version übertragen.

**Der Anker.** Die Zuordnungs-CSV trägt je Stelle mit Link den Punkt auf dem Link, der der Stelle am
nächsten liegt (WGS 84), die Richtung des Links dort und, wenn bekannt, den OSM-Weg – mit Minus,
wenn es gegen die Zeichenrichtung geht. Der Anker liegt auf der Fahrbahn; die Rohkoordinate der
Zählstelle liegt oft daneben.

**Übernehmen.** „Zuordnung laden“ (Schritt 5) überträgt jede geprüfte Zuordnung über ihren Anker,
der Reihe nach:

1. dieselbe Link-ID, höchstens 5 m vom Anker
2. ein Link desselben OSM-Wegs, höchstens 25 m vom Anker (Geometrien aus OSM und MATSim weichen
   ab). Den Weg kennt die Seite bei SUMO-Netzen aus der Link-ID (`123#0`, `-123#2`; gilt, wenn
   mindestens 30 % der IDs so aussehen), sonst aus den Attributen `osm:way:id` (pt2matsim) oder
   `origid`. Das Netz zeigt an, an wie vielen Links es einen Weg gefunden hat.
3. der einzige passende Link am Anker: der nächste höchstens 5 m, der zweite mindestens 5 m weiter

Immer nur Links mit dem Verkehrsmittel der Stelle und höchstens 45° Abweichung von der Richtung am
Anker; je Verkehrsmittel trägt ein Link eine Stelle. Was so übernommen ist, gilt als geprüft und
zeigt, woher und wie. Der Rest kommt zum Prüfen, mit Grund, und wird vom Anker aus gesucht statt von
der Zählstelle. Typisch dafür: Rad-Zählstellen auf einem eigenen Radweg, den das MATSim-Netz nicht
hat oder mit der Straße zusammenlegt. Das geht in jede Richtung – OSM auf MATSim, eine Netzversion
auf die nächste, MATSim auf OSM. Eine CSV ohne Anker (ältere Fassung, MATSims `counts-mapping`)
gilt weiter über die Link-ID.

Netze aus MATSims `OsmNetworkReader` tragen keinen OSM-Weg; dort geht die Übernahme nur über ID und
Lage.
