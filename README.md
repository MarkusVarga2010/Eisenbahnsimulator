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

## Benutzerkonten und Stellwerksbetrieb (Supabase)

1. Im Supabase-Dashboard das Projekt öffnen und unter **SQL Editor** die Datei `supabase-stellwerk.sql` vollständig ausführen.
2. Unter **Authentication → Providers → Email** den E-Mail-Anbieter aktivieren. Für echte Konten sollte die E-Mail-Bestätigung eingeschaltet bleiben. In **Authentication → URL Configuration** die URL deiner veröffentlichten Simulator-Seite als Site URL und Redirect URL eintragen.
3. Die bestehende Supabase-Projekt-URL und den **Publishable/anon Key** in `multiplayer.js` konfigurieren. Niemals den `service_role`- oder Secret-Key in die Webseite schreiben.
4. Die Website neu laden. Spieler registrieren sich mit E-Mail und Passwort, melden sich an und können ein freies Stellwerk übernehmen. Ein Stellwerk kann gleichzeitig nur von einem Konto besetzt werden. Der Besitzer kann es wieder freigeben.
5. Stellwerksbefehle werden serverseitig geprüft und in `stellwerk_commands` gespeichert. Andere angemeldete Spieler sehen Änderungen über Supabase Realtime.

### Rollen und aktueller Funktionsumfang

- Supabase Auth verwaltet Konten und Passwörter; die Anwendung speichert keine Passwörter selbst.
- Jeder angemeldete Spieler kann derzeit ein freies Stellwerk übernehmen. Die eindeutige Datenbank-Constraint verhindert Doppelbesetzungen.
- Nur der aktuell eingetragene Fahrdienstleiter kann Befehle für sein Stellwerk speichern.
- Die Befehlsoberfläche ist zunächst ein gemeinsamer Stellwerks-Datenkanal (Signal/Weiche, Element-ID und Stellung). Die direkte Kopplung an die konkreten 3D-Signal- und Weichenobjekte des Simulators ist noch nicht umgesetzt.
- Der Startknopf ist bis zur Anmeldung gesperrt.

Falls die Supabase-URL oder der Publishable Key geändert werden, muss die Seite mit den neuen Werten ausgeliefert werden. SQL-Migration nur einmal pro Supabase-Projekt ausführen.

## Stellwerksmodus – erste Live-Übersicht

Im Führerstandsmodus erscheint rechts oben die Schaltfläche **Stellwerk**. Sie öffnet eine separate Übersicht mit schematischem Streckenverlauf, aktuellen Positionen des eigenen Zuges und der simulierten Gegenzüge, vorhandenen Signalzuständen sowie den in der Streckendefinition vorhandenen Weichenbereichen. Über **Zurück zum Führerstand** kehrt man in die bisherige Ansicht zurück.

Die Signaltafel bietet lokale Bedienung für Einfahr- und Blocksignale: **Halt** setzt das Signal auf Halt, **Fahrt** fordert die Fahrtstellung an und **Auto** gibt die Steuerung an die automatische Signalbeeinflussung zurück. Bei Fahrtanforderung wird der Abschnitt vom Signal bis zum nächsten Hauptsignal laufend auf die Positionen des eigenen Zuges und der simulierten Gegenzüge geprüft. Ist dieser Abschnitt belegt, bleibt das Signal auf Halt. Die Stellung wirkt auf die Signal- und Bremslogik dieser Browser-Sitzung. Vorsignale und Ausfahrsignale bleiben automatisch geregelt.

Wichtige Einschränkungen: Das ist eine vereinfachte Spielmechanik, keine echte Stellwerkslogik. Es gibt keine abschnittsgenaue Achszählung/Freimeldeanlage, keine vollständige Fahrstraßenbildung, keine Flankenschutzprüfung und keine sichere Auflösung von Fahrstraßen. Die Belegungsanzeige wird weiterhin aus Zugpositionen angenähert. Weichenbereiche zeigen nur den in der Streckendefinition hinterlegten Fahrweg und sind nicht manuell umstellbar. Die lokale Signalbedienung wird noch nicht mit den Supabase-Stellwerksbefehlen synchronisiert und steuert keine anderen Spieler-Sitzungen. Die Blockprüfung ist eine vereinfachte Positionsprüfung mit Sicherheitszuschlag, keine technische Gleisfreimeldung; Zuglängen und reale Freimeldegrenzen werden nicht exakt modelliert. Die Strecken-/Höhen-/Infrastrukturdaten sind laut Streckenverzeichnis teilweise stilisiert/geschätzt und nicht für realen Bahnbetrieb geeignet.


## Live-Stellwerk: streckenbezogene Signal- und Weichenbefehle

- Hauptsignalbefehle und vorhandene Weichenbereiche verwenden jetzt streckenbezogene Element-IDs (`ROUTE_ID|signal|S<n>` bzw. `ROUTE_ID|weiche|W<n>`).
- Ein Fahrdienstleiter mit übernommenem Stellwerk kann Signal- und Weichenstellungen direkt aus der Stellwerksansicht speichern. Andere angemeldete Clients laden Realtime-Änderungen für dieselbe Strecke und wenden sie auf ihre lokalen Signal-/Fahrwegobjekte an.
- Weichenstellungen `gerade`/`abzweig` werden getrennt von der Verfügbarkeit einer im Streckenmodell vorhandenen Schleifen-Geometrie gehalten. Nicht modellierte Weichen bleiben deaktiviert.
- Eine Fahrtstellung reserviert den vereinfachten Abschnitt bis zum nächsten Hauptsignal. Überlappende Fahrstraßen werden abgewiesen; Weichen in gesicherten Abschnitten oder belegten Bereichen können nicht umgestellt werden.
- Dafür ist einmalig `supabase-stellwerk-live-migration.sql` im Supabase SQL Editor auszuführen. Die Migration erweitert den zulässigen Wertebereich der vorhandenen Befehlstabelle und ersetzt die RPC-Funktion `stellwerk_befehl`.
- Diese Synchronisierung ist für Clients derselben Strecken-ID gedacht. Das Projekt hat weiterhin keine vollständige österreichweite, reale Weichen-/Signal-Topologie und überträgt keine KI-Züge aus anderen Browser-Sitzungen als globale Betriebsdaten. Die Sicherungsprüfung ist eine Spielvereinfachung, keine reale Zugsicherung.


## Österreichweite Live-Betriebsübersicht

Die Stellwerksoberfläche enthält zusätzlich eine österreichweite Live-Liste der aktiven Simulationszüge. Angemeldete Fahrer melden Strecken-ID, Kilometerposition, Geschwindigkeit, Richtung und Fahrzeugtyp an Supabase. Die Betriebsübersicht fragt diese Meldungen regelmäßig ab und ordnet sie dem modellierten Blockbereich der jeweiligen Strecke zu. Inaktive bzw. veraltete Meldungen werden nach 90 Sekunden ausgeblendet.

Einmalig zusätzlich `supabase-betriebsnetz-migration.sql` im Supabase SQL Editor ausführen. Die Tabelle `betriebs_zuege` ist per Row Level Security geschützt: angemeldete Benutzer dürfen alle Live-Meldungen lesen, aber nur eigene Zugmeldungen schreiben/ändern/löschen.

**Grenzen:** Die Übersicht zeigt nur Züge von angemeldeten Spielern, die diese Version des Simulators geöffnet und eine Fahrt gestartet haben. Sie erzeugt keine KI-Züge und importiert keine ÖBB-Echtzeitdaten. Die Blockbereich-Zuordnung verwendet die vereinfachten `blk`-Kilometerpunkte der jeweiligen Streckendefinition. Das ist keine echte Gleisfreimeldung. Flankenschutz, Durchrutschwege, Fahrstraßenauflösung, signaltechnische Abhängigkeiten und eine vollständige österreichweite Weichenverknüpfung benötigen eine belastbare Infrastruktur-Topologie (Gleisabschnitte, Weichenlagen, Signalstandorte, Schutzräume und Fahrstraßen) – diese Daten sind im Projekt nicht vollständig vorhanden und werden daher nicht künstlich ergänzt.

## Neues Stellwerk, KI-Züge, Leitstelle
1. `supabase-leitstelle.sql` im Supabase SQL Editor ausführen (nach dem bisherigen Stellwerk-Setup).
2. In der App ein eigenes Konto registrieren.
3. Die auskommentierte `insert`-Zeile am Ende der SQL-Datei mit dessen E-Mail ausführen, dann neu anmelden.

KI-Züge auf der eigenen Strecke fahren in deiner Richtung, sind in 3D sichtbar und belegen Blöcke. Auf anderen Strecken erscheinen sie nur vereinfacht in der Liste „Alle Züge“. KI-Züge werden nicht zwischen Spielern synchronisiert.

## Startbildschirm: Fahrdienstleiter oder Gast

Beim Start erscheint zuerst die Auswahl **Als Fahrdienstleiter anmelden** oder **Als Gast fortfahren** (`fahrdienstleiter.js`).

**Fahrdienstleiter**
- Anmeldung mit E-Mail und Passwort (Supabase), danach Stellwerk wählen und übernehmen. Danach geht es direkt ins Stellwerk, es gibt keinen Führerstand und keinen eigenen Zug.
- Alle Hauptsignale stehen zu Dienstbeginn auf Halt, alle Züge der Strecke stehen vor einem Signal. **Ohne deine Freigabe fährt kein Zug.**
- Ein Zug fährt nur, wenn (a) sein Signal auf **Fahrt** steht, (b) er im Reiter *Alle Züge* auf **Automatik** gesetzt ist oder (c) **Alle Züge automatisch** eingeschaltet ist. Nach der Vorbeifahrt fällt das Signal wieder auf Halt.
- Gegenzüge in Überholgleisen: im Reiter *Alle Züge* **Einfahrt freigeben** und **Abfahrt freigeben** (oder Automatik).
- Du stellst alle Signale und Weichen der Strecke, siehst alle Züge im Gleisbild, in der Österreichkarte und in der Zugliste. **Dienst beenden** gibt das Stellwerk wieder frei.
- Befehle werden wie bisher über Supabase an andere Sitzungen derselben Strecke verteilt.

**Gast**
- Normales Fahren als Lokführer ohne Konto. Die Zuglenkung arbeitet automatisch (alle Züge automatisch gesteuert).
- Das Stellwerk ist nur eine Ansicht. Stellen darf nur der Fahrdienstleiter. Befehle eines angemeldeten Fahrdienstleiters derselben Strecke gelten auch für Gäste.

**Übernahme durch den Fahrdienstleiter:** Sobald auf einer Strecke ein Fahrdienstleiter im Dienst ist, stellt der Lokführer (Gast) nichts mehr. Dessen Signale stehen dann auf Halt und folgen dem Stand des Fahrdienstleiters, die Weichen ebenfalls. Der Fahrdienstleiter meldet sich dazu über einen Supabase-Realtime-Kanal je Strecke (`fdl-dienst-<Strecke>`) an und sendet jede Sekunde seinen Stand. Dafür ist keine SQL-Änderung nötig. Verlässt er den Dienst, arbeitet die Zuglenkung des Gastes wieder automatisch.

**Strecken des Stellwerks:** Jedes Stellwerk steuert die Strecken, die durch seinen Bereich führen (Zuordnung über die Bahnhofsnamen, siehe `GEBIET` in `fahrdienstleiter.js`). Nach der Übernahme wählt der Fahrdienstleiter eine dieser Strecken, die Seite lädt sie und setzt den Dienst automatisch fort. Im Stellwerksfenster wechselt er mit dem Auswahlfeld neben „Dienst beenden“ zwischen den Strecken seines Stellwerks. Es läuft immer eine Strecke gleichzeitig.

Grenzen: Es gibt keine Aufteilung einer Strecke in Stellbereiche. KI-Züge werden nicht zwischen Browser-Sitzungen synchronisiert. Der Modus wurde bisher nur per Syntaxprüfung und einem Test des Anmeldeablaufs geprüft, nicht im Browser mit 3D.

## Stellwerk, Stellpult und Funk (Erweiterung)

- **Gleisbild** im Stil eines modernen ESTW: Kopfleiste mit Bahnhof und Uhrzeit, Gleis 1 und 2 mit Bahnsteig, Farblegende. Lokführer (gelb) und Gegenzüge (rosa) erscheinen live; ein Klick auf einen Lokführer oben links springt zu seinem Bahnhof.
- **Stellpult** (Knopf im Stellwerk): eigenständiger Übungsbahnhof mit Start-Ziel-Bedienung, Fahrstraßen und Zuglenkung. Nicht mit der 3D-Welt gekoppelt.
- **Zugriff:** Nur der Fahrdienstleiter im Dienst erreicht das Stellwerk. `supabase-fdl-freischaltung.sql` begrenzt die Übernahme eines Stellwerks serverseitig auf freigeschaltete Konten.
- **Strecken:** Der Fahrdienstleiter kann jede Strecke wählen; die Liste zeigt, wo gerade Lokführer fahren.
- **Funk:** Kurzmeldungen vom Stellwerk an Lokführer mit Quittung, Alarm bei Halt vor Signal, Verspätungsanzeige.
- **Zweite Gleise:** Jeder Bahnhof mit Bahnsteig (außer Endbahnhöfen und Doppelspur) bekommt automatisch eine Kreuzungsstelle.
- **Standanzeige:** KI-Züge zeigen, warum sie stehen (Signal, Aufenthalt, Vordermann).

## Dateiaufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Seitengerüst, Styles, Reihenfolge der Skripte (die Reihenfolge ist wichtig) |
| `spiel-kern.js` | Welt, Fahrphysik, HUD, Fahrplan |
| `streckenzuweisung.js` | Menütexte und Abschnittsliste der Strecken |
| `grafik-ausbau.js` | Gleise, Oberleitung, Landschaft, Fahrzeuge, Licht, Kameras |
| `stellwerk.js` | KI-Züge, Gleisbild, Zuglenkung, Bildfahrplan, Fahrdienstleiter-Modus |
| `stellpult.html` | Eigenständiges Übungsstellpult |
| `multiplayer.js` | Anmeldung, Radar, Funk |
| `fahrdienstleiter.js` | Zugang zum Fahrdienstleiter-Dienst |
| `gluecksrad.js` | Glücksrad bei neu zugewiesener Strecke |

Hinweis: Das Spiel überschreibt an einigen Stellen bewusst Funktionen späterer Dateien. Neue Dateien daher am Ende der Skriptliste einfügen.


## Neues Design (ui-neu.css / ui-neu.js)

Startscreen, Anmeldung und Stellwerk wurden optisch und in der Bedienung neu aufgebaut. Die Spiellogik bleibt unverändert: `ui-neu.js` baut die vorhandenen Elemente nur um (IDs und Ereignisse bleiben erhalten) und wird als letztes Skript geladen.

- **Anmeldung:** Landing-Seite mit Bergkulisse und zwei großen Auswahlkarten (Fahrdienstleiter / Gast).
- **Startscreen:** Hero mit Strecke, Kennzahlen und Linienband, Höhenprofil, Einstellungen in Reitern (Fahrt, Fahrzeug, Strecke & Wetter, Zugsicherung, Grafik & Ton), Schnellauswahl Einsteiger / Realistisch / Profi, Zusammenfassung der Fahrt und feststehende Startleiste unten.
- **Stellwerk:** Kopfleiste mit Reitern und Live-Kennzahlen (Züge, stehende Züge, gestellte Fahrstraßen, Weichen), Uhr, farbcodierte Bedienleiste (Fahrt grün, Halt rot, Automatik blau), Nothalt hervorgehoben, Gleisbild mit leuchtenden Signalen und Freimeldeabschnitten, Zugtabelle mit Zustands-Pillen, eingefärbtes Protokoll, dunkle Österreichkarte.

Stand der Prüfung: Syntax und der Umbau des Startscreens bzw. der Stellwerk-Leiste wurden in einem simulierten DOM getestet. Ein Test im echten Browser mit 3D-Szene und Supabase steht aus – bitte nach dem Entpacken ansehen und bei Auffälligkeiten Screenshot oder Konsolenausgabe (F12) schicken.


## Zweite Ausbaustufe (Stellwerk, Streckenwahl, Profil)

**Stellwerk (`stellwerk.js`, `ui-extras.js`)**
- Gleisbild neu gezeichnet: Streckenband über die ganze Linie (anklickbar, zeigt Züge), große Klickflächen, Hover-Hinweise, Legende.
- Zustände sind nicht nur Farbe: gesichert = gestrichelt, belegt = gepunktet, Signal Halt = Querbalken, Fahrt = Längsbalken. Button **Kontrast** schaltet auf Blau/Orange (Farbenblind-Modus, wird gemerkt).
- Abweisungen erscheinen als Sprechblase direkt am Signal bzw. an der Weiche, mit Grund und betroffenem Zug.
- Fahrstraßen-Vorschau: Ist ein Startsignal gewählt, zeigt der Mauszeiger über dem Zielsignal die reservierten Abschnitte, Weichen und ob sie frei sind.
- Tastenkürzel (Hilfe mit `?`), Mausrad-Zoom, Verschieben durch Ziehen, Doppelklick = Ansicht zurücksetzen.
- Meldungen (Abweisung, Störung, Konflikt) als Einblendung mit Ton; ein Klick springt zum betroffenen Zug.
- Bildfahrplan: Zugarten farbig, dicke Linie = Halt, Uhrzeitachse, gestrichelter Sollfahrplan der Strecke (Abweichung nach rechts = Verspätung), Hover zeigt Zugnummer und Position.
- Handy: Reiter scrollen, Bedienleiste als Raster mit großen Tippflächen, Gleisbild startet verkleinert.

**Startscreen**
- **Strecke wählen**: Dialog mit Österreichkarte und Liste aller Strecken, Suche, Filter nach Bundesland und Länge, „nur noch nicht befahrene“, Richtung wählbar. Der Zufallsknopf bleibt.
- Einstellungen werden gespeichert (außer Szenario und Richtung).
- **Fahrerprofil**: Fahrten, Ø Punkte, Bestwert, befahrene Strecken, Abzeichen und letzte Fahrten. Details einer Fahrt (Strecke, Haltegenauigkeit, Verspätung, Zwangsbremsungen) speichert `spiel-kern.js` ab jetzt unter `pyhrn-stats`.

**Technik**
- `startansage.js` entfernt: Die Datei wurde nie ausgeführt (sie sucht ein Element, das `fuehrerstand.js` entfernt). Die Zugnummer wird jetzt in `start.js` erzeugt.
- Altes Gleisbild und alter Bildfahrplan in `stellwerk.js` ersetzt statt überlagert.
- `strecken.js`: GeoNetz-Koordinaten auf 5 Nachkommastellen (ca. 1 m) gerundet, 199 KB → 160 KB.
- `sw.js`: Cache für three.js, Leaflet und Schriften (nur über https oder localhost).
- Ladereihenfolge am Ende von `index.html`: `ui-neu.js`, `ui-extras.js`.

Nicht umgesetzt: eine vollständige Entflechtung der übrigen Dateien, die sich gegenseitig überschreiben (`upgrade.js`, `upgrade2.js`, `design.js`, `extras.js`). Das ließ sich ohne Browser-Test nicht gefahrlos machen.


## Dritte Ausbaustufe (Startscreen-Konfigurator, Stellwerk-Feinschliff)

**Startscreen**
- Die Einstellungen sind keine Reiter und Listen mehr, sondern fünf nummerierte Karten: Zug & Fahrt, Wetter & Tageszeit, Betrieb, Sicherung & Hilfen, Grafik & Ton (zugeklappt).
- Zugart, Fahrzeug und Zugsicherung sind große Auswahlkarten mit Symbol, Wetter, Jahreszeit und Tageslicht Symbol-Chips, kurze Optionen segmentierte Schalter. Jede Zeile hat eine Erklärung.
- Felder, die erst später Optionen bekommen (z. B. Zuggewicht), erscheinen automatisch.
- Schwierigkeit und „Deine Fahrt“ bleiben beim Scrollen rechts sichtbar.
- Die originalen Auswahlfelder bleiben im Dokument (das Spiel liest sie) und werden synchron gehalten.

**Stellwerk**
- Bedienleiste: links eine Auswahlkarte mit Zustand (Halt/Fahrt, Fahrstraße, Abschnitt frei/belegt, Weiche gerade/Abzweig, verriegelt), daneben die Gruppen Signal und Weiche mit Tastenkürzel-Hinweis.
- Gleisbild: Zugleiste oben (Zugnummer, Tempo, km; Klick springt zum Zug), gestörte Weichen werden angezeigt.
- Alle Züge: Kennzahlen, Filter (Alle/Fahrend/Wartend/Andere Strecken), Zugkarten mit Positionsbalken über die Strecke, Zustand und Freigabe-Knöpfen. Andere Strecken als kompakte Tabelle (40 Zeilen, „Alle anzeigen“).
- Bildfahrplan: Zeitfenster 15/30/60 Minuten wählbar.
- Karte: Legende, „Meine Strecke“ / „Ganz Österreich“, „Zug folgen“, Haltestellen der eigenen Strecke, Zugliste mit Klick-zum-Zug.
- Protokoll lässt sich per Klick vergrößern.

**Startscreen vereinfacht:** Die Karten „Schwierigkeit“ und „Deine Fahrt“ sind entfernt. Der Startscreen ist einspaltig: Kopfbereich, Höhenprofil, fünf Einstellungs-Abschnitte als Ziehharmonika (nur einer offen, die Überschrift zeigt die aktuelle Auswahl) und unten die feste Startleiste. Fahrerprofil, Fahrtenbuch, Tastenbelegung und Mehrspieler stehen zugeklappt unter „Fahrerprofil, Fahrtenbuch & mehr“.

**Korrektur Startscreen:** Die „Fortsetzen“-Knöpfe (eine Zeile je gespeicherter Strecke) stehen jetzt in einem Menü „Fahrt fortsetzen (n)“ in der Startleiste. Einstellungszeilen stehen immer untereinander (Beschriftung oben, Auswahl darunter) und passen sich jeder Fensterbreite an. Die Stylesheet- und Skript-Dateien tragen `?v=5`, damit der Browser keine alte Version aus dem Zwischenspeicher verwendet.

**Schwierigkeit:** Die Schnellauswahl Einsteiger / Realistisch / Profi steht wieder zur Verfügung, jetzt als erste Zeile im Abschnitt „Zug & Fahrt“ (keine eigene Karte mehr). Sie setzt Zugsicherung, Fahrverhalten, Fahrhilfe, Störungen, rote Signale, Gegenverkehr, Wetter, Anfangsverspätung und KI-Züge; danach lässt sich jede Einstellung einzeln ändern, und die Markierung erlischt dann. Alle 21 Einstellungen des Spiels sind weiterhin in den fünf Abschnitten erreichbar.

**Stellwerk aufgeräumt (Stufe 4):**
- Kopfleiste: Stellwerksname (mit Strecke darunter), vier Reiter (Gleisbild, Fahrplan, Züge, Karte), Automatik, Nothalt, Uhr und ein Menü „⋯“. Zoom, Stellpult, Farbenblind-Modus, Tastenkürzel, Streckenwahl des Stellwerks und „Zum Führerstand“ stehen im Menü. Die Statuschips sind entfernt (Zahlen stehen im Reiter „Züge“).
- Gleisbild: keine Kontrolllampen, keine Uhr, keine Fußzeile mehr; Legende in einer Zeile; Signale tragen nur ihre Kennung (Zustand zeigen Farbe und Balken); Züge zeigen nur Tempo bzw. den Halt-Grund.
- Bedienleiste: zeigt nur die Knöpfe zur Auswahl (Signal → Fahrstraße/Halt/Automatik/Start→Ziel, Weiche → Umstellen/Störung); ohne Auswahl nur ein Hinweis.
- Protokoll: eine Zeile mit der neuesten Meldung, Klick klappt es auf.
