# Eisenbahnsimulator Österreich – reparierte Fassung

## Behobene Fehler

- Die ÖBB-GeoNetz-Erweiterung war durch ein versehentliches `\n` innerhalb eines Kommentarblocks vollständig auskommentiert. Die Daten werden jetzt tatsächlich geladen.
- GeoNetz-Felder `big` und `rex` werden vor dem Spielstart in reguläre Ausdrücke umgewandelt; zuvor konnte die 3D-Szenenerstellung bei `.test()` abbrechen.
- Für GeoNetz-Korridore ohne Höhenangaben wird ein neutrales Ersatzprofil verwendet, damit die Höhenberechnung nicht auf einem leeren Array arbeitet. Dieses Profil ist ausdrücklich kein echtes Höhenmodell.
- Die Koordinaten der Strecken werden in eine seitliche Streckenkrümmung umgerechnet und in der 3D-Streckenführung berücksichtigt. Es bleibt eine vereinfachte Projektion, keine vollständige GIS-Karte.
- Die Streckendaten werden vor der Verwendung auf benötigte Felder und Datentypen normalisiert.

## Streckenumfang

- 28 handmodellierte bzw. ergänzte Strecken
- 100 zusätzliche Korridore aus dem bereitgestellten ÖBB-GeoNetz 12/2024
- Insgesamt 128 auswählbare Strecken/Korridore

Die 100 GeoNetz-Korridore sind einzelne, aus verbundenen Kanten abgeleitete Fahrkorridore. Sie bilden kein vollständiges Routing über sämtliche Weichen und Gleisverbindungen des österreichischen Netzes. Privatbahnen und nicht im ÖBB-Datensatz enthaltene Anschlussbahnen sind nicht vollständig abgedeckt.

## Datenqualität und Einschränkungen

- GeoNetz-Koordinaten und Streckenlängen beruhen auf dem bereitgestellten Datenstand 12/2024.
- Für GeoNetz-Korridore fehlen in diesem Import Höhenprofile; der Simulator verwendet dafür ein flaches Ersatzprofil auf 300 m. Höhenverlauf, Tunnel, Geschwindigkeiten und Fahrzeiten sind daher nicht betrieblich realistisch.
- Zugnummern und Zugkategorien werden zufällig für den Simulator erzeugt und sind keine echten ÖBB-Fahrplanangaben.
- Der Simulator ist ein Spiel und keine Betriebs- oder Navigationssoftware.

## Prüfungen

- Alle lokalen JavaScript-Dateien mit `node --check` geprüft.
- Alle Inline-JavaScript-Blöcke in `index.html` mit `node --check` geprüft.
- Streckendaten programmatisch geprüft: 128 Einträge, davon 100 `oebb_net_*`; Pflichtfelder, Strecken-km und Haltestellenreihenfolge geprüft.
- Ein vollständiger interaktiver Browser-Test konnte in dieser Umgebung nicht zuverlässig ausgeführt werden. Bitte nach dem Entpacken im Browser testen und bei verbleibenden Fehlern die Browser-Konsole (F12 → Konsole) mitteilen.

## Quelle

ÖBB Open Data, „Geo Netz / GeoNetz_12-2024“, bereitgestellt vom Nutzer. Bitte die Lizenz- und Namensnennungsvorgaben der Originalquelle bei Weitergabe beachten.
