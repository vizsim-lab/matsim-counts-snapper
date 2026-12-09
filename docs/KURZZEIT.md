# Kurzzeitzählungen

[← README](../README.md)

Berlin zählt an Tausenden Knoten und Querschnitten von Hand, je Stelle an einem Tag, meist von 7
bis 19 Uhr. Das ist eine Momentaufnahme, aber das Netz der Stellen ist so dicht wie keine
Dauerzählung. Die Zählkarte gibt die Werte je Strom aus (`stroeme/{quelle}-{jahr}.json`, ab
[zaehlkarte#45](https://github.com/vizsim-lab/zaehlkarte/pull/45)), je Strom von Arm zu Arm, und
den Winkel jedes Arms. Bisher gibt es das nur für Berlin. Eingeschaltet werden die
Kurzzeitzählungen in Schritt 2; sie gehen in eine eigene Datei, die
[`counts-kurzzeit.xml`](AUSGABE.md#counts-kurzzeitxml).

## Punkte mit Richtung

- **Knoten:** je Arm eine **Zufahrt** (die Summe der Ströme vom Arm, Richtung zum Knoten hin) und
  eine **Ausfahrt** (die Summe der Ströme zum Arm, vom Knoten weg), beide 25 m vom Knoten auf dem
  Arm (einstellbar). Eine Wende zählt in beiden. Ein Arm-Punkt sucht Links nur bis 5 m vor den
  Knoten, sonst fände er die Links der anderen Arme. Ein Arm ohne Winkel bekommt keine Punkte.
- **Querschnitt:** je Fahrtrichtung ein Punkt an der Stelle, Richtung zum Arm, zu dem es geht.
  Nennt die Zählung für ihn keinen Winkel, gilt die Gegenrichtung des Arms, von dem es kommt;
  sonst bleibt der Punkt ohne Richtung und kommt zum Prüfen (ein Knopf tauscht die Links der beiden
  Richtungen).
- Jeder Punkt liegt 3 m rechts seiner Fahrtrichtung, wie im Rechtsverkehr: Zufahrt und Ausfahrt
  liegen nicht aufeinander, und bei getrennten Fahrbahnen liegt der Punkt näher an der richtigen.
- Die Richtung des Links darf wie bei den Dauerzählstellen höchstens 60° abweichen, aber ohne den
  Rückfall auf Links unter 90°: Die Winkel der Arme sind genauer als die Himmelsrichtungen der
  Dauerzählstellen (an den Berliner Armen mit Himmelsrichtung im Namen liegen 98 % höchstens 45°
  neben ihr).

Auf der Karte sind Kurzzeit-Punkte Ringe, gestrichelt mit ihrem Knoten verbunden. In der Liste
wählt ein Filter Dauer oder Kurzzeit; sie zeigt dann schnell Tausende Punkte, angezeigt werden die
ersten 400, die gewählte Stelle immer.

## Welche Zählung

Je Stelle und Gruppe die jüngste, die passt: Jahre (Vorgabe ab 2019), Wochentage (Vorgabe Dienstag
bis Donnerstag), für Montag bis Freitag die Art des Tages aus dem Ferienkalender der Zählkarte
(Vorgabe Schultage) und mindestens so viele gezählte Stunden der Gruppe (Vorgabe 12, das Fenster
7–19 Uhr). Vorgabe ist nur Kfz: Rad schwankt an einem einzelnen Tag stärker. Liegen am selben Tag
zwei Zählungen an einer Stelle (Berlin legt manche in zwei Dateien ab, 7–9 und 15–18 Uhr, oder je
Gehweg eine), gilt die mit mehr gezählten Stunden; die andere nennt die Seite. Eine Stunde ist nur
gezählt, wenn jeder Strom des Punkts einen Wert hat; nichts wird aufgefüllt, hochgerechnet oder
über Tage gemittelt.

**Wie stark ein Tag streut**, an den Berliner Dauerzählstellen gemessen (ein Schultag Di–Do,
7–19 Uhr, gegen das Mittel aller Schultage der Stelle): Kfz im Median 6 %, an 90 % der Tage
höchstens 24 %; Rad im Median 21 %, höchstens 45 %.

## Dauerzählstellen gehen vor

Erst bekommen die Dauerzählstellen ihre Links, dann die Kurzzeit-Punkte die übrigen; je Link und
Verkehrsmittel trägt jede Familie eine Stelle. Von Hand darf ein Kurzzeit-Punkt auch auf den Link
einer Dauerzählstelle; die Seite sagt es dann, und beide gehen in ihre eigene Datei.

## Lieferungen und Lizenzen

Berlin hat zweimal geliefert: 2019–2025 unter dl-de/by-2-0, 1990–2019 unter CC BY-SA 3.0 DE.
Lieferungen unter CC BY-SA sind aus, bis man sie einschaltet: Deren Bedingung, die Weitergabe unter
gleicher Lizenz, gälte für die ganze Datei. Ist die Lage einer Stelle aus OpenStreetMap geokodiert
(Straßenkreuzung, vor allem bei älteren Zählungen), kommt die ODbL dazu; der Punkt kann dann an der
Kreuzung liegen statt an der Zählstelle.
