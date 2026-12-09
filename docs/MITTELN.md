# Schritt 4: Mitteln

[← README](../README.md)

## Welche Tage

Gemittelt wird je Stelle und Gruppe je Stunde, über die gewählten Tage:

- **Wochentage**, beliebig kombiniert
- **Zeitraum** („von“, „bis“). Vorbelegt ist der Zeitraum, in dem alle Quellen im Netz
  Stundenwerte haben, wenn er mindestens 90 Tage lang ist (mit den Berliner Detektoren und der BASt
  etwa Januar bis Juni 2025). Sonst bleibt er leer, und jede Stelle nimmt alle Tage, die sie hat.
  Von Hand geändert bleibt er so; ein Knopf unter dem Feld holt den gemeinsamen zurück. Eine
  Konfiguration bringt ihren Zeitraum mit, auch keinen.
- **Art des Tages**, für Montag bis Freitag: Schultage, Ferientage, Feiertage oder Tage ohne
  Kalender, nach dem Ferienkalender der Zählkarte (Schulferien und Feiertage aller 16 Länder)
- **Statistik:** Mittel oder Median je Stunde
- **Mindestens Tage je Stunde:** Stunden mit weniger gezählten Tagen bleiben leer.
- **Nur ganze Tagesgänge:** Eine Gruppe kommt nur mit allen 24 Stunden in die Ausgabe, wie in
  MATSims BASt-Werkzeug (Vorgabe an).

Vorgabe wie MATSims `CreateCountsFromBAStData` (`--aggregate`, `--statistic`, `--min-days`):
Dienstag bis Donnerstag, Mittel, dazu nur Schultage und mindestens 5 Tage. Die counts.xml nennt die
Auswahl in MATSims Schreibweise, etwa `auswahl=TUESDAY,WEDNESDAY,THURSDAY@2024-07-01:2025-06-30`.

Den Ferienkalender wählt das Land der Stelle. Seit Version 6 der Daten steht es je Stelle in
`dauer/index.json`: Die BASt zählt in allen Ländern und hat als Quelle kein eigenes Land. Ältere
Fassungen tragen das Land nur an der Quelle; dann gilt es.

## Zeitraum

Die Stundenwerte reichen in den Daten der Zählkarte je Quelle über ihre jüngsten 12 Monate, also je
Quelle über einen anderen Zeitraum: bei den Berliner Detektoren etwa Juli 2024 bis Juni 2025, bei
den Berliner Rad-Zählstellen das Jahr 2025 (die Quelle ergänzt einmal im Jahr), bei der BASt 2025.
Eine Stelle, deren Reihe davor endet, hat dort nur Tagessummen und bekommt keine Stundenwerte.

Unter dem Zeitraum steht, welche Quelle Stundenwerte für welche Zeit hat. Der Steckbrief einer
Stelle nennt den Zeitraum ihrer Stundenwerte („Stundenwerte 01.01.2025–31.12.2025“), und unter dem
Tagesgang steht je Gruppe, wie viele Tage er mittelt und von wann bis wann sie reichen
(„Kfz → car: 63 Tage, 02.01.2025–26.06.2025“).

Die Stundenwerte lädt die Seite zunächst nur für die gewählte Stelle; „Stundenwerte laden“ holt sie
für alle Stellen der Auswahl (die Schaltfläche nennt, wie viele Stellen und Dateien es sind).

## Nichts aufgefüllt

Die Zählkarte rechnet nichts um und füllt nichts auf; das gilt hier auch: Nicht gezählte Stunden
bleiben leer, Tage mit doppelter Stunde 2–3 Uhr (Zeitumstellung) bleiben draußen, und es gibt keine
Hochrechnung. Die [Kurzzeitzählungen](KURZZEIT.md) werden nicht gemittelt: Je Stelle gilt eine
gezählte Zählung.
