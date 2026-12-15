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


## Supabase-Konten und Stellwerksdienst (konsolidierte Migration)

Die Datei `supabase-stellwerk.sql` ist die passende Datenbankmigration für die RPC-Aufrufe in `multiplayer.js`.

### Installation
1. Im Supabase-Dashboard das richtige Projekt öffnen.
2. SQL Editor → New query.
3. Den vollständigen Inhalt von `supabase-stellwerk.sql` einfügen und einmal ausführen.
4. Authentication → Providers → Email aktivieren; URL Configuration für die veröffentlichte Website konfigurieren.
5. Website-Dateien vollständig hochladen und Seite neu laden.

Die bestehende `multiplayer.js` enthält die Supabase-Projekt-URL und den Publishable Key. Niemals einen `service_role`- oder Secret-Key in Browsercode eintragen.

### Datenbankvertrag (muss exakt so bleiben)
- `stellwerk_besetzen(p_station_code text, p_station_name text)`
- `stellwerk_freigeben(p_station_code text)`
- `stellwerk_befehl(p_station_code text, p_element_id text, p_element_type text, p_value text)`

`stellwerk_commands` verwendet `element_id`, `element_type`, `value`, `updated_by`, `updated_at`. Die Migration richtet sich genau nach diesen Spalten und RPC-Argumenten. Direkte Schreibrechte der angemeldeten Browsernutzer werden entzogen; Änderungen laufen ausschließlich über die serverseitig geprüften RPC-Funktionen.

### Aktueller Funktionsumfang und wichtige Grenze
Die Anmeldung, Stellwerksübernahme/Freigabe, Liste der Besetzungen und Speicherung/Live-Aktualisierung der Beispielbefehle sind implementiert. Die Stellwerksoberfläche sendet derzeit generische IDs (z. B. `S1`). Die Befehle sind im Datenbankkanal gespeichert, aber noch nicht mit den tatsächlichen 3D-Signal- und Weichenobjekten der Simulation verdrahtet. Dafür ist eine separate Zuordnung der realen Streckenobjekte und eine sichere Synchronisierung der Zug-/Fahrstraßenlogik erforderlich. Die aktuelle Oberfläche darf daher nicht als betriebssichere Stellwerkssimulation verstanden werden.
