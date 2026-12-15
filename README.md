# Eisenbahnsimulator Österreich

## Änderungen in dieser Überarbeitung

- Doppelte Einbindung von `strecken.js` und `multiplayer.js` entfernt.
- Nicht vorhandene Skriptdateien aus `index.html` entfernt, damit keine 404-Ladevorgänge entstehen.
- `startansage.js`, `landmarken.js` und `multiplayer.js` werden nach dem Hauptskript geladen, das die benötigten Spielobjekte initialisiert.
- Für jede Spielrunde wird eine simulierte Zugnummer und eine passende Zugkategorie zugewiesen und im Startbildschirm angezeigt.
- Die Startansage nennt Zugnummer und Zugkategorie.

## Datenumfang und Einschränkungen

Das mitgelieferte `strecken.js` enthält derzeit 15 modellierte Strecken. Es ist **kein vollständiges Abbild des österreichischen Eisenbahnnetzes**. Die Datei weist außerdem ausdrücklich darauf hin, dass Werte außerhalb der Pyhrnbahn stilisiert bzw. geschätzt sind und nicht für den Bahnbetrieb gedacht sind.

Die angezeigte Zugnummer ist eine zufällig erzeugte Simulator-Nummer. Sie ist kein Nachweis eines realen ÖBB-Zuges oder eines aktuellen Fahrplans.

## Prüfung

Alle eingebundenen lokalen JavaScript-Dateien und alle drei Inline-Skripte in `index.html` wurden mit `node --check` auf Syntaxfehler geprüft. Ein echter Browser-Laufzeittest war in dieser Umgebung nicht möglich.
