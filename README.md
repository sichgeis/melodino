# Melodino

**Foto im Codex-Chat → bestätigte Noten → Browser-Instrumente → GitHub Pages.**
Du fotografierst eine Liederbuchseite mit dem Telefon und lädst sie im Codex-Chat hoch.
Codex liest die Noten visuell, klärt unsichere Stellen und führt die Python-Pipeline aus.
Ein hochgeladenes Notenfoto beauftragt auch die Veröffentlichung nach erfolgreicher Prüfung,
ohne weitere Freigaberückfrage, sofern du nichts anderes dazusagst.
Die statische Seite spielt die Melodie mit Instrumenten-Samples direkt im Browser, ihr singt dazu.
Wählt Klarinette, Glockenspiel, Klavier oder Flöte. Bei hinterlegtem Liedtext bestimmt die Auswahl der Textstrophen automatisch die Zahl der Musikdurchgänge; sonst 1–4 Durchgänge oder endlose Wiederholung.
Zwischen Strophen wählt ihr keine Pause, einen oder zwei Takte Atemzeit.

- [Abspielseite](https://sichgeis.github.io/melodino/)
- [Spezifikation](specs/001-melodino.md) · [Anleitung für Codex](AGENTS.md)

Der ausführende Chat braucht Zugriff auf dieses Repository und eine Python-Umgebung
mit GitHub-Schreibrechten. Die Ausführung findet dort statt; das Telefon dient für
Foto, Chat und Wiedergabe. Ein isolierter Chat ohne Projektzugang kann nicht deployen.
Kein eigener Upload, keine automatische Fotoerkennung, keine KI-API und kein MCP-Server.

## Einrichtung auf macOS

Zuerst prüfen, was bereits da ist:

```sh
python3.11 --version
command -v ffmpeg
command -v fluidsynth
command -v gh
```

Falls nötig mit Homebrew installieren:

```sh
brew install python@3.11 ffmpeg fluidsynth gh
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install -e '.[test]'
```

Python 3.11 oder neuer. Getestete Python-Pakete stehen in requirements-tested.txt.
FFmpeg erzeugt MP3. Ohne FFmpeg bleibt WAV verfügbar; der Katalog bietet dann kein MP3 an.
Klarinette benötigt FluidSynth **und eine GM-SF2-Soundbank mit Programm 72**.
Die mit FluidSynth mitgelieferte kleine Beispielbank ist keine vollständige GM-Bank.

Für diese Hörprobe wurde FluidR3 GM aus dem offiziellen Debian-Archiv verwendet
([Paketinhalt](https://packages.debian.org/bookworm/all/fluid-soundfont-gm/filelist)).
Die vollständige GM-Bank bleibt lokal. Sieben daraus isolierte Presets liegen als gemeinsam
genutzte Browser-Klänge mit Lizenznachweis unter docs/samples/. Reproduzierbare Beschaffung:

```sh
mkdir -p work/soundfonts
curl -fL https://deb.debian.org/debian/pool/main/f/fluid-soundfont/fluid-soundfont-gm_3.1-5.3_all.deb -o work/soundfonts/fluid.deb
(cd work/soundfonts && ar -x fluid.deb && tar -xf data.tar.xz)
export MELODINO_SOUNDFONT="$PWD/work/soundfonts/usr/share/sounds/sf2/FluidR3_GM.sf2"
```

Alternativ `--soundfont /pfad/GM.sf2`. Auf Linux z. B.
`sudo apt-get install ffmpeg fluidsynth fluid-soundfont-gm`.
FluidR3: Frank Wen und Mitwirkende, MIT-Lizenz; siehe THIRD_PARTY_NOTICES.md.
Keine vollständige GM-Soundbank und keine absoluten lokalen Pfade werden veröffentlicht.

## CLI

Alle Befehle aus dem Projektordner mit aktivierter virtueller Umgebung ausführen:

```sh
notenstimme render examples/lied.json --output work/lied --bpm 88
notenstimme add examples/lied.json --slug mein-lied --bpm 104 --instrument clarinet --no-audio
notenstimme render examples/lied.json --output work/tiefer --bpm 88 --transpose -2
notenstimme render partitur.musicxml --output work/partitur --instrument clarinet --soundfont /pfad/GM.sf2
```

`render` erzeugt nur lokale Dateien. `add` erzeugt Dateien in `docs/assets/<slug>/`,
aktualisiert `docs/library.json` und damit automatisch die Liedkarten.
**add veröffentlicht nicht.** Ein vorhandener Slug wird ersetzt; verschiedene Fassungen
bekommen verschiedene Slugs. Erlaubt: Kleinbuchstaben a–z, Ziffern und einzelne Bindestriche,
maximal 80 Zeichen. Optional `--docs anderer/ordner` für einen anderen Katalog.

Pro Fassung immer playback.json (Viertelposition, Dauer und klingende MIDI-Tonhöhe),
melody.mid, score.musicxml, notes.csv und info.json. Mit `--no-audio` wird keine Aufnahme erzeugt;
für den Browserplayer sind FluidSynth, SF2 und FFmpeg dann nicht nötig.
Ohne diese Option zusätzlich melody.mp3 (mit FFmpeg) und melody.wav.

CSV enthält Takt, absoluten Beginn in Vierteln ab Liedanfang,
Ton und Dauer; Akkorde haben eine Zeile je Ton. info.json enthält Titel, Quelle,
BPM, Instrument, musikalische und tatsächliche Audiodauer, Viertelsumme, klingende
Tonanzahl, Transposition, Dateiverweise und ggf. den Soundbank-Dateinamen.
Die Audiodauer enthält die Ausklingzeit; sie kann länger sein als die Notendauer.

## Weitere Notenfotos

Beispielauftrag im mit diesem Projekt verbundenen Codex-Chat:

> Übertrage dieses Notenfoto gemäß AGENTS.md. Kläre unlesbare Stellen mit mir.
> Exportiere nach bestätigter Übertragung mit --no-audio eine Fassung mit 104 BPM,
> füge sie als „mein-lied“ hinzu und veröffentliche sie auf Melodino.
> Prüfe anschließend den Browserplayer und gib mir den Link zur Abspielseite.

Schlüssel, Vorzeichen, Notenlinien bei Schräglage, Rhythmus, Pausen, Bindungen,
Wiederholungen und Taktlängen werden vor der Klanggestaltung geprüft. Nur die
bestätigten Noten veröffentlichen; Buchfoto, Liedtext und Illustrationen bleiben draußen.

Einfache Melodie als JSON (Dauern in Vierteln):

```json
{
  "title": "Beispiel", "source": "Im Codex-Chat aus einem Notenfoto übertragen",
  "key": "F", "meter": "4/4", "bpm": 88,
  "measures": [
    [["A4", 2], ["G4", 1], ["G4", 1]],
    [["F4", 3], ["rest", 1]]
  ]
}
```

1 = Viertel, 2 = Halbe, 3 = punktierte Halbe, 0.5 = Achtel, 4 = Ganze.
`B-4` = deutsches B/B♭4, `B4` = H, `rest` = Pause.
Jeder JSON-Takt muss vollständig sein, Wiederholungen werden ausgeschrieben.
Für Auftakte, Akkorde, mehrere Stimmen und Bindungen MusicXML verwenden.
MusicXML-Wiederholungen werden durch music21 expandiert; komplexe Sprunganweisungen
müssen anschließend musikalisch kontrolliert werden. Transponierende Instrumente
in der Eingabe werden in klingende Tonhöhen umgerechnet.

## Beispiel und musikalische Grenzen

„Schlaf, Kindlein, schlaf“: F-Dur, 4/4, zehn Takte, 40 Viertel, 30 Noten.
**Takt 5 ist B♭–B♭–G–G.** Die überprüfte Folge liegt in examples/lied.json
und identisch in examples/schlaf-kindlein-schlaf.json.

Veröffentlicht ist die bisherige Fassung 2 mit Klarinette und 104 Vierteln/Minute
(GM 72, nullbasiert 71). Das Melodieinstrument ist unter „Klang & Einstellungen“ frei wählbar.

Die Sammlung bietet bestätigte Melodien mit separat erstellten, optionalen Begleitstimmen.
Melodie, Begleitung und Rhythmus sind einzeln schaltbar. Es gibt keinen Gesang. Beim Python-Audioexport sind Glocken synthetisch und Klarinette ein Sample-Instrument.
Im Browser verwenden alle vier Instrumente SoundFont-Samples. Instrumentenwahl ändert keine klingenden Tonhöhen;
die Ausgabe ist keine geschriebene B-Klarinettenstimme. Nur `--transpose` ändert die Tonhöhe.
Kurze Abstände in der Klarinetten-Audiodatei trennen wiederholte Töne; MIDI und MusicXML
behalten die vollen notierten Dauern und Bindungen. Einheitliches Exporttempo überschreibt
alle Tempoänderungen. Ganzzahlige MIDI-Tonhöhen 0–127, keine Mikrotonalität.
JSON-Vorzeichen werden explizit am Ton angegeben; `key` ergänzt keine impliziten Alterationen.

## Browserplayer

Der Browser lädt die Melodie oder ein geprüftes Arrangement und spielt MIDI-Note-On/Off-Ereignisse
mit SpessaSynth Core 4.3.22 und originalen FluidR3-GM-Samples. Ein kleiner AudioWorklet-
Sequenzer plant die Noten auf absoluten Samplepositionen; kein JavaScript-Timer startet
Strophen neu. Auftakt und verkürzter Schluss bleiben erhalten; die wählbare Strophenpause kommt nur zwischen Durchgängen hinzu.
Klänge dürfen über die Strophengrenze ausklingen. Details: specs/003-browser-player.md.

Instrumente ändern keine Tonhöhen. Tempo: 40–200 Viertel/Minute, auch während der
Wiedergabe änderbar; Schnellwahl 75/100/125 %. Bei Instrumentalliedern Strophenzahl 1, 2, 3, 4 oder endlos; bei Textliedern zählt die Textauswahl.
Pause friert Noten und Samples ein; Fortsetzen setzt an derselben Stelle fort.
Instrument/Strophenzahl wechseln setzt die Wiedergabe zurück; danach erneut starten.
Nur ein Player spielt. Ein Tippen aktiviert Audio auf iPhone/Safari; kein Autoplay.
Bei Betriebssystemunterbrechungen ggf. erneut auf Fortsetzen tippen. Hintergrundbetrieb
und gesperrter Bildschirm werden nicht von allen mobilen Browsern zuverlässig unterstützt.

Die Klänge werden pro Instrument einmal pro Sitzung bei Bedarf geladen:
Klarinette ca. 0,6 MB, Glockenspiel 0,6 MB, Flöte 1,3 MB, Klavier 7,8 MB.
Alle Dateien werden über dieselbe GitHub-Pages-Seite geladen, ohne CDN oder API.
Der Browsercache kann erneute Downloads vermeiden. Samples enthalten echte Sustain-Loops,
so dass auch lange Noten bei langsamem Tempo gehalten werden.

### iPhone und Safari: stumme Wiedergabe

WebKit kann Web Audio im Stummmodus anders behandeln als Audio-/Videoplayer.
Melodino setzt deshalb vor Start und Fortsetzen die optionale AudioSession auf
`playback`. Der AudioContext und ein lautloser Startbuffer werden direkt beim
Tippen aktiviert, bevor Noten oder Instrumente heruntergeladen werden.
Auf älteren iPhones/iPads ohne diese API läuft die tatsächliche Synthesizer-Ausgabe
über ein im Klick gestartetes HTML-Audioelement mit MediaStream; Mikrofonzugriff ist
nicht nötig. Andere Browser behalten den direkten Ausgabepfad. Eine blockierte Audiofreischaltung
meldet nach spätestens acht Sekunden eine erneut versuchbare Fehlermeldung.

Falls das iPhone dennoch stumm bleibt: Medienlautstärke und Bluetooth-Ausgabe prüfen,
Seite direkt in Safari öffnen und neu laden. Auf älteren iOS-Versionen gegebenenfalls
den Stummmodus ausschalten. Unter „Kein Ton auf dem iPhone?“ stehen dieselben Hinweise;
vorhandene Aufnahmen lassen sich auch im separaten Audioplayer abspielen.
Die Änderung ist durch simulierte iOS-API-/Ausgabetests sowie Browser-/Engine-Tests
abgesichert; ein physischer iPhone-Test wird dadurch nicht ersetzt.

Hintergrund: [WebKit 251532](https://bugs.webkit.org/show_bug.cgi?id=251532),
[AudioSession](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession).
Details: specs/004-ios-audio.md.

Bestehende Aufnahmen bleiben unter „Downloads & Aufnahme“ verfügbar. Sie behalten
ursprüngliches Instrument und Tempo; für taktgenaue Loops den Hauptplayer verwenden.
Neue Lieder brauchen mit --no-audio keine MP3/WAV-Dateien. Downloads für MIDI,
MusicXML und Notenliste bleiben erhalten. Bibliothek und Texte werden als Text ausgegeben;
Notendaten und relative Pfade werden validiert. Ladefehler werden sichtbar gemeldet.

### Entwicklung und Klangdaten reproduzieren

Die fertige Seite benötigt keinen Build. JavaScript-Tests laufen mit Node.js 20+:

```sh
npm test
```

Nur um das vendorte Synthesizer-Bundle oder die Klangdaten neu zu erzeugen:

```sh
npm ci
npm run vendor
node scripts/prepare-soundbanks.mjs work/soundfonts/usr/share/sounds/sf2/FluidR3_GM.sf2
```

Versionen sind in package-lock.json festgelegt. Die erzeugten Browserdateien werden
committed; node_modules/ bleibt ignoriert. Lizenznachweise: docs/samples/NOTICE.txt,
docs/vendor/ und THIRD_PARTY_NOTICES.md. Die SF2-Presets wurden isoliert, nicht klanglich verändert.
Tests prüfen u. a. 60 Strophen ohne Rundungsdrift, Pause/Tempo/Stop, alle vier echten
Soundbanks und lange gehaltene Windinstrument-Töne.

## Zweites Lied aus einem Chat-Foto

„Was müssen das für Bäume sein“ liegt als MusicXML in examples/:
G-Dur, 2/4, Achtelauftakt, 60 Töne und 36 Viertel. Der verkürzte Schluss
ergänzt den Auftakt. Der erste Systemwechsel unterbricht einen Takt;
dieser bleibt in der Übertragung zusammen. Die bestätigte Quelle enthält nur die Melodie; optionale Begleitungen sind eigene Arrangements.
Veröffentlicht ist die bisherige Fassung 3 mit Glockenklang und 88 BPM.
Das Melodieinstrument ist unter „Klang & Einstellungen“ frei wählbar.
Details und Prüfkriterien: [Liedspezifikation](specs/002-baeume.md).

## Tests und lokale Seite

„Die alte Moorhexe“ ist mit allen drei Strophen aus dem Nutzerfoto als
Singalong verfügbar: Musik Wolfgang Jehn, Text Margarete Jehn. Die bestätigte
Mitsing-Zuordnung der Strophen 2/3 ist im Player erklärt. e-Moll, 2/4,
104 BPM und ein Takt Atemzeit zwischen Strophen; siehe
[Liedspezifikation](specs/015-die-alte-moorhexe.md).

```sh
pytest -q
python -m http.server 8000 --directory docs
# http://localhost:8000 öffnen (nicht file://)
```

Tests prüfen Takte und Takt 5, MIDI-Tonhöhen/-Dauern, Tempo, Transposition,
Klarinettenprogramm und klingende Tonhöhen, WAV/MP3-Decodierung und Signalpegel,
MusicXML mit Akkorden/Bindungen und transponierender Stimme, fehlendes FFmpeg,
Slug-Sicherheit, Hinzufügen/Ersetzen, Fehlererhalt und Katalogdateien.
Klarinetten-Audiotest benötigt FluidSynth und GM-SF2, sonst expliziter Skip.
GitHub CI installiert diese Abhängigkeiten und führt den vollständigen Test sowie `npm test` aus.

## GitHub Pages

Repository: [sichgeis/melodino](https://github.com/sichgeis/melodino).
Workflow `.github/workflows/pages.yml` testet main und veröffentlicht ausschließlich docs/.
Repository Settings → Pages → Source: **GitHub Actions**. Alternativ mit vorhandenem Admin-Zugang:

```sh
gh api repos/sichgeis/melodino/pages --method POST -f build_type=workflow
# Wenn Pages bereits existiert: --method PUT statt POST.
```

Neues Lied nach Kontrolle gezielt committen und pushen:

```sh
git add examples/ docs/
git commit -m "Add new instrumental song"
git push origin main
gh run list --workflow pages.yml --limit 1
gh run watch RUN_ID --exit-status
```

Danach https://sichgeis.github.io/melodino/, die Browser-Wiedergabe und Notendateien prüfen;
bei Audioexporten zusätzlich den direkten MP3-Link.
Alle Ressourcenpfade sind relativ und funktionieren unter `/melodino/`.
Keine Secrets ins Repository schreiben; Zugang über vorhandene GitHub-Anmeldung.

### Strophenpause zum Mitsingen

Pro Lied: keine / 1 Takt / 2 Takte. Die Pause folgt dem Schluss vor dem nächsten
Auftakt, zählt im aktuellen Tempo und entfällt nach der letzten Strophe. Ausklingende
Klänge bleiben hörbar. Änderungen setzen die Wiedergabe zurück. „Bäume“ startet mit
einem Takt; die anderen bestehenden Fassungen behalten zunächst keine Zusatzpause.
Neue Exporte verwenden `--verse-gap-bars 1` als Arbeitsstandard; nach Prüfung des
Schlusses ausdrücklich 0, 1 oder 2 wählen (AGENTS.md). Kein allgemeines musikalisches
Gesetz: bereits notierte Atempausen berücksichtigen. Einzelaufnahmen und Noten ändern
sich dadurch nicht. Die CLI speichert den Vorschlag in info.json und im Katalog.


## Klanglabor / Experimente

[Hörvarianten auf GitHub Pages](https://sichgeis.github.io/melodino/experiments.html).
Drei Vergleichskarten: Bäume, bisherige Schlaf-Melodie und separat recherchierte
Schlaf-Melodie. Je vier Einstellungen: ursprüngliches Solo, warmes Solo mit Dynamik,
sanfte Klarinette/Klavier/Bass-Begleitung und Flöte/Nylongitarre/Bass/Holzblock.
Melodie an/aus und Begleitlautstärke lassen sich während der Wiedergabe regeln.
Alle Stimmen teilen eine samplegenaue Uhr, auch bei Tempoänderungen und Strophenpausen.
Die reguläre Sammlung und ihre Noten wurden nicht ersetzt.

Das sind selbst erstellte Begleitvorschläge, keine rekonstruierten Bucharrangements.
Bäume verwendet die Akkordwechsel der Fotovorlage; Schlaf verwendet eine eigene einfache
Harmonisierung. Die warmen Fassungen verändern Anschlagsstärken und Raummischung,
nicht Tonhöhen, Einsatzpositionen oder notierte Dauern. Die vorhandenen FluidR3-Samples
bleiben die Klangbasis: kein neues professionelles Orchester-Samplepaket. Neue
Klangfarben: Nylongitarre ca. 1,7 MB, akustischer Bass 0,9 MB und Holzblock 0,05 MB.

Reproduzierbar mit `node scripts/prepare-experiments.mjs` (keine Systemaudio-Tools).
Die Daten liegen getrennt unter docs/experiments/. Das erweiterte Browserformat
unterstützt mehrere Instrumentenspuren mit Lautstärke/Panorama und Anschlagsstärken;
die CLI und das bestehende schema_version 1 bleiben kompatibel.
Siehe [Spezifikation](specs/007-experiments.md).

Die Melodierecherche fand Abweichungen in Takt 2, 3, 4 und 9; der korrigierte Takt 5
stimmt. Die Quellen stimmen nach Transposition miteinander überein. Ob das Buch eine
andere Variante druckt oder die frühere Übertragung abwich, lässt sich ohne dessen
Foto nicht entscheiden. Details und Quellen: [Recherche](research/schlaf-kindlein-schlaf.md).
Die neue Vergleichsmelodie liegt unter examples/schlaf-kindlein-schlaf-vergleich.json.
Keine fremden PDFs, Bilder, Liedtexte oder Tonaufnahmen sind enthalten.


## Klangvarianten in der Sammlung

Alle fünf vorhandenen Lieder bieten „Solo“, „Pur und warm“, „Sanft begleitet“ und
„Lebhaft begleitet“. Standard ist sanfte Begleitung. Nur Klangwahl, Strophen und
Wiedergabe sind ständig sichtbar. Unter „Klang & Einstellungen“ lassen sich Tempo,
Instrument, Strophenpause, Begleitlautstärke und die Schalter für Melodie, Begleitung
und Rhythmus bedienen. Instrument „Automatisch“ wählt Klarinette oder
Flöte; ein manuelles Instrument ersetzt nur die Melodiestimme.

„Schlaf, Kindlein, schlaf“ hat dort auch die ausdrücklich bezeichnete recherchierte
Melodiefassung. Die ursprüngliche bleibt Standard. MIDI/XML/CSV/MP3/WAV-Downloads
beziehen sich weiterhin auf die ursprünglichen Exporte; Browser-Arrangements und die
alternative Melodie verändern diese Dateien nicht.

Begleitungen reproduzieren: `node scripts/prepare-library-arrangements.mjs`.
Akkordpläne sind pro Lied gesetzt und als Gestaltung zu prüfen. Das gemeinsame
Rendern steht in scripts/arrangement-tools.mjs. Für weitere Lieder zuerst exportieren,
dann einen passenden Plan aufnehmen und das Skript ausführen. Neue Lieder ohne Plan
bleiben als Solo bedienbar. Nach Ersetzen der Quelle verhindert der Player, dass
veraltete Arrangements andere Melodien spielen. Falls der Arrangementkatalog nicht
lädt, bleiben die Solomelodien mit sichtbarem Hinweis verfügbar.
Spezifikation: [Klangvarianten auf der Hauptseite](specs/008-main-arrangements.md).


## Mitsing-Labor: Text und Musik

[Am Telefon ausprobieren](https://sichgeis.github.io/melodino/singalong.html), auch
im Experimentbereich verlinkt. Drei Ansichten: Strophenblatt mit Zeilenmarkierung,
Karaoke mit Silbenmarkierung und nächste-Zeile-Vorschau, Lauftext mit abschaltbarer
automatischer Folge innerhalb des Textbereichs. Ansichten wechseln ohne Musikneustart.

Drei historische Textstrophen aus „Des Knaben Wunderhorn“ (1808), Nr. 1, 2 und 4,
als drei ausgewählte Strophen angezeigt. Nur die angehakten Texte werden gesungen:
Musik und Strophenzahl ergeben sich daraus automatisch. Keine unabhängige Anzahl
und keine endlose Wiederholung bei Textliedern. Die bevorzugte Strophenansicht ist
jetzt auch auf der Hauptseite verfügbar. Kein Gesang aus dem Computer; ihr singt zur Begleitung.

Default: recherchierte Melodie, sanfte Begleitung, 88 Viertel/Minute, keine zusätzliche
Strophenpause wegen der langen Schlussnote. Tempo und Strophenpause sind veränderbar.
Die Noten werden im bestehenden MIDI-Sequenzer wiederholt; weder MP3-Verkettung noch
zusätzliche große Audioexporte. Zeilen/Silben sind ausdrücklich in Vierteln zugeordnet,
auch die Einsätze auf Position 7, 15 und 23 vor dem nächsten Taktanfang.
Der AudioWorklet meldet für dieses Experiment bis zu 30 Positionen pro Sekunde;
die Anzeige nutzt diese musikalische Uhr. Pause und Tempo bleiben synchron.
Geräte-Ausgabelatenz kann einen kleinen sicht-/hörbaren Versatz verursachen.

Daten: docs/lyrics/schlaf-kindlein-schlaf.json. Reproduzieren mit
`node scripts/prepare-lyrics.mjs`. Änderungen der Rhythmik müssen erneut gegen die
Silben geprüft werden; die Seite lehnt unpassende Zuordnungen ab. Texte werden über
DOM-textContent ausgegeben. Die Textfreigabe gilt gezielt für diese gemeinfreie
Überlieferung; keine modernen Buchtexte oder Bilder wurden veröffentlicht.
Quellen/Entscheidungen: research/singalong.md; Vertrag: specs/009-singalong.md.

## Mitsingen auf der Hauptseite

„Schlaf, Kindlein, schlaf“ zeigt die aktuelle Textstrophe und markiert die aktive
Zeile anhand der Audio-Uhr. Unter „Strophen & Klang“ wählt ihr die drei vorhandenen
Textstrophen einzeln aus. Auswahl 1+3 spielt zwei Durchgänge, mit den passenden
Texten; keine Auswahl deaktiviert den Start. Die Gesamtdauer folgt Auswahl, Tempo
und Strophenpause. Pause hält auch die Textposition an. Die recherchierte Melodie
ist hier vorbelegt, beide Fassungen bleiben auswählbar. Downloads enthalten weiterhin
die ursprüngliche Fassung. Der Laborvergleich bleibt zum Experimentieren erhalten.

Zuordnung in `docs/lyrics/catalog.json`; Daten müssen gegen alle angebotenen
Melodiefassungen validiert sein. Bei Lade-/Zuordnungsfehlern bleibt Instrumental
mit sichtbarem Hinweis möglich. Lieder ohne hinterlegten Text behalten ihre
Wiederholungswahl. Vertrag: specs/010-main-strophes.md.

„Schilf bleicht · Kiefern im Wind“ ist als instrumentale AB-Singfassung der alten
schwedischen Melodie ergänzt (G-Moll, 3/4, 92 BPM). Vier Klangvarianten, ein Takt
Atemzeit zwischen Durchgängen, MIDI/XML/Notenliste. Der moderne deutsche Text
ist noch nicht enthalten; Recherche und Formentscheidung: research/schilf-bleicht.md.

Alle HTML-Seiten enthalten `noindex, nofollow`. Das bittet Suchmaschinen, sie nicht
zu indexieren, macht aber weder GitHub Pages noch das öffentliche Repository privat.
Eine robots.txt-Sperre würde das Auslesen der Meta-Angabe verhindern und wird
deshalb nicht verwendet.

„Der Mond ist aufgegangen“ ist aus dem Notenfoto als instrumentale Melodie
übertragen: F-Dur, 4/4 mit Viertelauftakt, 42 Töne, 88 BPM. Vier Klangvarianten
und ein Takt Atemzeit zwischen Strophen; Originaldownloads ohne Begleitung.
Übertragung und Prüfkriterien: [Liedspezifikation](specs/011-der-mond-ist-aufgegangen.md).

Die fünf abgebildeten Textstrophen von „Der Mond ist aufgegangen“ sind auf
Folgeauftrag als Mitsingtext integriert. Aktive Zeile und frei wählbare
Strophen folgen der Musik; während der notierten Pause bleibt die Markierung aus.
Textdaten reproduzieren: `node scripts/prepare-mond-lyrics.mjs`.

## Meine Biber haben Fieber

Fünf auswählbare Textstrophen aus dem auf ausdrücklichen Auftrag bereitgestellten
Foto, mit Klarinette und optionalen Begleitungen. F-Dur, 2/4, 88 BPM, ein Takt
Atemzeit zwischen Strophen. Aktive Textteile folgen der Musik; „Gra-“ in Strophe 3
wird über zwei Töne gesungen und doppelt unterstrichen. Die Textanpassung in
Strophe 5 ist direkt beim Text erklärt. Autorenangabe bleibt sichtbar; Foto und
Illustrationen werden nicht veröffentlicht. [Details](specs/012-meine-biber-haben-fieber.md).

## In einem Harung, jung und stramm

Aus dem Nutzerfoto übertragene Volksliedfassung in G-Dur und 4/4 mit allen fünf
abgebildeten Textstrophen. Der erste Teil ist zweimal ausgeschrieben; pro Strophe
64 Viertel und 68 klingende Töne. Der gebundene Schlusston bleibt erhalten, die
vorletzte Textsilbe wird über vier Töne gezogen und entsprechend markiert.
104 Viertel/Minute, Klarinette und ein Takt zusätzliche Atemzeit zwischen Strophen.
Strophenauswahl und synchrone Textmarkierung auf der Hauptseite; eigene optionale
Begleitungen nach den gedruckten Akkorden. Foto und Illustrationen bleiben privat.
Reproduzieren: CLI-Export gemäß specs/013-in-einem-harung.md, danach
`node scripts/prepare-harung-lyrics.mjs` und `node scripts/prepare-library-arrangements.mjs`.

## Hab ’ne Tante aus Marokko

Die vollständig notierte erste Strophe aus dem Foto ist als Melodie mit synchronem
Mitsingtext verfügbar: G-Dur, 4/4 mit Achtelauftakt, 104 BPM. „Hipp–hopp“
wird gesprochen; das Melodieinstrument bleibt dort still. Ein Takt Atemzeit
zwischen Durchgängen, vier optionale Klangvarianten. Weitere kumulative Strophen
enthalten nicht ausnotierte Sprechzusätze und sind noch nicht enthalten.
Reproduzieren: CLI-Export gemäß specs/014-tante-aus-marokko.md, danach
`node scripts/prepare-tante-lyrics.mjs` und `node scripts/prepare-library-arrangements.mjs`.
