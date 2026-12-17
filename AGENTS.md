# Arbeiten an Melodino

Melodino macht Noten aus Liederbüchern im Browser hörbar und mitsingbar. Die
Python-CLI `notenstimme` (src/notenstimme) exportiert bestätigte Noten; die
statische Seite in `docs/` spielt sie mit selbst gehosteten SoundFont-Samples ab
und wird über GitHub Pages veröffentlicht.

## Aufgabe beginnen

Lies [README](README.md) zur Orientierung und [GOALS](GOALS.md) für Zweck und
Abwägungen. Beabsichtigtes Verhalten ergibt sich aus GitHub-Issue, Quellcode, Tests
und `notenstimme --help`. Git-Status prüfen und fremde Änderungen erhalten.
Benutze die virtuelle Umgebung `.venv`; Systemwerkzeuge vor Installationen prüfen.

## Leitplanken

- **Referenzlied:** In „Schlaf, Kindlein, schlaf“ ist Takt 5 B-4, B-4, G4, G4 – niemals C5, C5, A4, A4.
- **Keine stille Korrektur:** Bestätigte Übertragungen nie anhand von Webquellen oder anderen Ausgaben ändern. Abweichende Fassungen nur getrennt und bezeichnet anlegen (z. B. `examples/schlaf-kindlein-schlaf-vergleich.json`).
- **Nur bestätigte Noten:** Eigene Begleitungen, Tempo, Instrument und Strophenpausen sind Gestaltung in getrennten Spuren bzw. Browser-Metadaten. Originalnoten und Originaldownloads (MIDI/MusicXML/CSV/Audio) ändern sich dadurch nicht.
- **Fotos und Buchinhalte:** Notenfotos, Illustrationen und Buchgestaltung nie committen oder unter `docs/` ablegen; temporär höchstens im ignorierten `private/`. Liedtexte nur auf ausdrücklichen Auftrag für das jeweilige Lied, mit sichtbarer Quellenangabe; ein Auftrag gilt nicht für andere Lieder.
- **Selbst gehostet:** Keine Laufzeit-CDNs, APIs, Keys oder externen Dienste auf der Seite. Lizenznachweise für Klangdaten und Vendor-Code (`THIRD_PARTY_NOTICES.md`, `docs/samples/NOTICE.txt`) mitpflegen.
- **Indexierung:** Alle HTML-Seiten tragen `noindex, nofollow`. Bewusst keine robots.txt-Sperre, weil Crawler die Meta-Angabe sonst nicht lesen.

## Notenfoto → Abspielseite

Christian lädt ein Notenfoto in den Agent-Chat (Codex, Claude Code oder
Antigravity). Ein hochgeladenes Notenfoto ist zugleich der Auftrag zur vollständigen
Übertragung, Prüfung, Katalogaufnahme und Veröffentlichung; dafür nicht erneut nach
Freigabe fragen. Eine ausdrücklich abweichende Anweisung geht vor. Unlesbare oder
musikalisch unsichere Stellen vor der Veröffentlichung klären. Ohne Zugriff auf
Repository, Python und GitHub nicht behaupten, etwas ausgeführt oder veröffentlicht
zu haben; den fehlenden Zugang nennen.

### Übertragung prüfen

- Schlüssel, Tonart, Vorzeichen (auch Auflösungen und Geltung im Takt), Taktart, Tonhöhen, Oktaven, Dauern, Pausen, Bindungen und Wiederholungen am Foto prüfen.
- Bei schiefen Fotos jede Notenlinie lokal entlang des Systems verfolgen, keine bildweite Zuordnung von Bildhöhe zu Ton.
- Unlesbare Stellen mit Takt und Position benennen und klären, statt Töne zu erfinden. Unsichere Übertragungen nicht als bestätigt veröffentlichen.
- Jeden Takt nachzählen. Auftakte, Mehrstimmigkeit und Bindungen in MusicXML ausdrücken.
- JSON für einfache einstimmige Melodien, Wiederholungen ausgeschrieben; Dauer in Vierteln; `B-4` = deutsches B (B♭), `B4` = H, `rest` = Pause. MusicXML für Akkorde und komplexere Notation; exportiert werden klingende Tonhöhen. Klarinettenwahl erzeugt keine geschriebene B♭-Stimme.
- Erst nach bestätigten Noten Tempo, Instrument und ausdrücklich gewünschte Transposition wählen. Keine Begleitung, keinen Gesang und keine zusätzlichen Töne in die Übertragung erfinden.

### Strophenpause

Für jedes neue Lied `--verse-gap-bars 0|1|2` ausdrücklich wählen und kurz begründen
(keine Rückfrage nötig): 1 Takt, wenn kein ausreichender Atemraum erkennbar ist;
0 bei notierten Schlusspausen oder bewusst nahtlosem Anschluss; 2 nur bei begründetem
Bedarf. Ein Auftakt allein begründet keine Pause. `measure_quarters`/`verse_gap_bars`
steuern nur den Browser (bei wechselnder Taktart gilt der letzte Takt); keine Pausen
in die Partitur schreiben.

### Begleitung und Texte

Eigene instrumentale Begleitungen sind für Hauptseite und Klanglabor beauftragt.
Akkordpläne in `scripts/chord-plans.mjs` pflegen und
`node scripts/prepare-library-arrangements.mjs` ausführen. Freigegebene Texte über das jeweilige `scripts/prepare-*-lyrics.mjs`
erzeugen; Silben gegen die Notenpositionen prüfen.

### Lied direkt hinzufügen

1. Bestätigte Eingabe unter `examples/<lied>.json` oder `.musicxml` speichern.
2. Einmal exportieren, z. B. mit `.venv/bin/notenstimme add examples/<lied>.json --slug <slug> --bpm 104 --instrument clarinet --verse-gap-bars 1 --no-audio`. Ein Slug steht für eine Fassung. `add` erzeugt alle Browserdaten und Downloads lokal. Ein separater `render`-Lauf entfällt. WAV/MP3 nur auf Wunsch.
3. Noten und Taktlängen im erzeugten `docs/assets/<slug>/notes.csv` am Foto abgleichen. Begleitungen und ggf. freigegebene Texte erzeugen und in die Kataloge aufnehmen.
4. `npm run check:songs` prüft Begleitungen und Textpositionen gegen die Melodien. Änderungen auf unbeabsichtigte Dateien prüfen und den Lied-PR erstellen.

## Code, Tests und Dokumentation

- **Ziele:** [GOALS.md](GOALS.md) ist der Maßstab. Nur mit Christians ausdrücklicher Freigabe des genauen Wortlauts ändern.
- **Verhalten:** Code und fokussierte Tests sind die Quelle der Wahrheit. Kleinste nutzbare Einheit umsetzen.
- **`docs/` ist die veröffentlichte Seite.** Projektdokumentation gehört nicht dorthin.
- **Optionale Dokumente (nur bei echtem Bedarf, nie als leere Platzhalter, auf oberster Ebene statt unter `docs/`):** `DECISIONS.md` erst, wenn Christian eine nicht offensichtliche Leitplanke festlegt, die nicht in diese Datei passt; `ARCHITECTURE.md` erst, wenn eine echte Systemgrenze ohne kurze Karte mit Links in den Code wiederholt missverstanden wird. Kurze Leitplanken stehen oben unter „Leitplanken“.
- **Kein Prozessballast in Git:** Keine Prosa-Spezifikationen, `FEATURES.md`, Pläne, Recherche-Notizen oder Laufprotokolle. Issue und Pull Request tragen Plan, Quellen und Nachweise. Der letzte spec-getriebene Stand ist als Tag `pre-lean-balance` erhalten.
- **Kommentare:** Standardmäßig keine; 1–4 Zeilen nur für Einschränkungen, die der Code nicht zeigt.
- **Sprache:** Dokumentation und Oberfläche auf Deutsch.

## Issues, PRs und Veröffentlichung

- **Issues:** GitHub-Issues für geparkte Ideen, Fehler, mehrstufige Arbeit oder offene Entscheidungen. Kleine, klare Änderungen brauchen kein Issue. Verknüpfte Issues mit `Closes #N` schließen. Keine Jira-Referenzen.
- **Branches und PRs:** Auf einem Branch arbeiten, PR gegen `main` mit kurzer Zusammenfassung (was, warum, was geprüft oder übersprungen wurde). Squash-Merge hält `main` linear.
- **Lieder:** Für reine Liedänderungen samt Akkordplan, Textskript und Katalogen genügt die Prüfung oben. Kein zusätzliches Review, keine vollständigen Tests, kein Probespielen. Der Lied-PR hat regulär keine CI-Prüfung und kann direkt per Squash gemergt werden.
- **Code:** Bei Änderungen an Player, CLI, gemeinsamer Logik oder Workflows (auch zusammen mit Liedern) lokal gezielt prüfen, unabhängiges Review durch ein anderes Modell oder einen frischen Agenten einholen und Befunde beheben. Die vollständigen Tests laufen einmal am PR. Vor dem Squash-Merge grüne CI abwarten. Reine Markdown-Änderungen brauchen keine Tests.
- **Abschluss:** Standardmäßig bis zum Merge liefern. Am PR anhalten, wenn Christian nur einen PR wünscht, eine Änderung zurückhält oder eine Entscheidung fehlt. Änderungen unter `docs/` werden auf `main` direkt über `.github/workflows/pages.yml` veröffentlicht. Den Deployment-Status verfolgen. Sobald GitHub Pages Erfolg meldet, den Link `https://sichgeis.github.io/melodino/#<slug>` teilen. Keine nachgelagerten Live-, Browser- oder Smoke-Tests. Bei Fehlern den Workflow untersuchen. Rollback per Revert-PR.

## Privatsphäre und Zugangsdaten

Nie Fotos, `.venv`, `node_modules/`, `work/`, `private/`, vollständige GM-Soundbanks
oder Zugangsdaten committen. Ausnahme: die kuratierten SF2-Presets unter
`docs/samples/` mit Lizenznachweis. Zugangsdaten nie ausgeben, speichern oder als
Kommandozeilenargument übergeben; GitHub-Zugang über die vorhandene Anmeldung
(Ziel: `sichgeis/melodino`).
