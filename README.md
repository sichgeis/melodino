# Melodino

Melodino macht Noten aus Liederbüchern hörbar und mitsingbar. Ziele und Abwägungen:
[GOALS.md](GOALS.md).

**[Abspielseite](https://sichgeis.github.io/melodino/)**: Die statische Seite spielt
die bestätigten Melodien mit Instrumenten-Samples direkt im Browser. Klarinette,
Glockenspiel, Klavier oder Flöte sind wählbar, dazu optionale eigene Begleitungen,
Tempo, Strophenzahl und eine Atempause zwischen Strophen. Bei Liedern mit
freigegebenem Text bestimmt die Auswahl der Textstrophen die Durchgänge, und die
aktive Zeile läuft mit. Es gibt keinen Gesang aus dem Computer; ihr singt dazu.

## So kommt ein Lied hinein

Christian fotografiert eine Liederbuchseite und lädt das Foto in einen Agent-Chat
(Codex, Claude Code oder Antigravity), der Zugriff auf dieses Repository, die
Python-Umgebung und GitHub hat. Der Agent überträgt die Noten visuell, klärt
unsichere Stellen, exportiert mit der CLI, prüft und veröffentlicht über einen
Pull Request. Das Telefon dient nur für Foto, Chat und Wiedergabe; ein Chat ohne
Projektzugang kann nichts veröffentlichen. Es gibt keine automatische Notenerkennung,
keine KI-API und keinen eigenen MCP-Server. Arbeitsregeln: [AGENTS.md](AGENTS.md).

Beispielauftrag:

> Übertrage dieses Notenfoto gemäß AGENTS.md. Kläre unlesbare Stellen mit mir.
> Füge es mit 104 BPM als „mein-lied“ hinzu, veröffentliche es und schick mir den Link.

## Einrichtung auf macOS

```sh
python3.11 --version; command -v ffmpeg fluidsynth gh   # vorhandene Werkzeuge prüfen
brew install python@3.11 ffmpeg fluidsynth gh           # nur falls nötig
python3.11 -m venv .venv
.venv/bin/python -m pip install -e '.[test]'
```

Python 3.11 oder neuer; getestete Paketstände stehen in `requirements-tested.txt`.
FFmpeg und FluidSynth sind nur für zusätzliche Audioexporte nötig (MP3 bzw.
Klarinette). Klarinette braucht außerdem eine vollständige GM-SF2-Soundbank mit
Programm 72. Die kleine FluidSynth-Beispielbank genügt nicht. Verwendet wird FluidR3 GM
aus Debian (MIT, siehe `THIRD_PARTY_NOTICES.md`); die vollständige Bank bleibt lokal:

```sh
mkdir -p work/soundfonts
curl -fL https://deb.debian.org/debian/pool/main/f/fluid-soundfont/fluid-soundfont-gm_3.1-5.3_all.deb -o work/soundfonts/fluid.deb
(cd work/soundfonts && ar -x fluid.deb && tar -xf data.tar.xz)
export MELODINO_SOUNDFONT="$PWD/work/soundfonts/usr/share/sounds/sf2/FluidR3_GM.sf2"
```

Alternativ `--soundfont /pfad/GM.sf2`. Auf Linux: `sudo apt-get install ffmpeg fluidsynth fluid-soundfont-gm`.

## CLI

```sh
notenstimme add examples/lied.json --slug mein-lied --bpm 104 --instrument clarinet --verse-gap-bars 1 --no-audio
notenstimme render examples/lied.json --output work/tiefer --bpm 88 --transpose -2
```

`render` erzeugt nur lokale Dateien. `add` schreibt nach `docs/assets/<slug>/` und
aktualisiert `docs/library.json`; **`add` veröffentlicht nicht**. Ein vorhandener Slug
wird ersetzt, verschiedene Fassungen bekommen verschiedene Slugs (a–z, Ziffern,
einzelne Bindestriche, höchstens 80 Zeichen). Pro Fassung entstehen `playback.json`,
`melody.mid`, `score.musicxml`, `notes.csv` und `info.json`; ohne `--no-audio`
zusätzlich `melody.wav` und, mit FFmpeg, `melody.mp3`. Instrumentenwahl ändert keine
Tonhöhen und erzeugt keine geschriebene B♭-Stimme; nur `--transpose` transponiert.
`--verse-gap-bars 0|1|2` speichert die vorgeschlagene Strophenpause für den Browser.

Einfache Melodie als JSON (Dauern in Vierteln):

```json
{
  "title": "Beispiel", "source": "Aus einem Notenfoto übertragen",
  "key": "F", "meter": "4/4", "bpm": 88,
  "measures": [
    [["A4", 2], ["G4", 1], ["G4", 1]],
    [["F4", 3], ["rest", 1]]
  ]
}
```

1 = Viertel, 2 = Halbe, 3 = punktierte Halbe, 0.5 = Achtel, 4 = Ganze.
`B-4` = deutsches B (B♭4), `B4` = H, `rest` = Pause. Vorzeichen stehen explizit am
Ton; `key` ergänzt keine. Jeder Takt ist vollständig, Wiederholungen sind
ausgeschrieben. Für Auftakte, Akkorde, mehrere Stimmen und Bindungen MusicXML
verwenden; Wiederholungen expandiert music21, transponierende Stimmen werden in
klingende Tonhöhen umgerechnet.

Referenz: `examples/lied.json` („Schlaf, Kindlein, schlaf“, F-Dur, 4/4, zehn Takte,
30 Noten; **Takt 5 ist B♭–B♭–G–G**).

## Browserplayer

SpessaSynth Core 4.3.22 synthetisiert originale FluidR3-GM-Samples in einem
AudioWorklet. Ein kleiner Sequenzer plant MIDI-Ereignisse auf absoluten
Samplepositionen, so dass Strophen auch endlos ohne Drift laufen. Auftakt und
verkürzter Schluss bleiben erhalten, die Strophenpause kommt nur zwischen den
Durchgängen hinzu. Tempo 40–200 Viertel/Minute, auch während der Wiedergabe.
Klänge werden pro Instrument bei Bedarf vom selben Pages-Host geladen, ohne CDN
oder API. Lieddaten, Texte und Pfade werden validiert, Fehler sichtbar gemeldet.

Begleitungen (`docs/arrangements/`) sind eigene Vorschläge, getrennt von der
bestätigten Melodie; Downloads enthalten immer die Originalnoten. Freigegebene
Texte liegen unter `docs/lyrics/` (Zuordnung in `catalog.json`) und werden gegen
die Noten geprüft. Das Klanglabor (`experiments.html`) und das Mitsing-Labor
(`singalong.html`) bleiben als Vergleichsseiten erhalten.

### Kein Ton auf dem iPhone?

Melodino setzt vor dem Start die AudioSession auf `playback` und aktiviert Audio
direkt beim Tippen; ältere iOS-Versionen nutzen einen HTML-Audioweg. Falls es
trotzdem still bleibt: Medienlautstärke und Bluetooth-Ausgabe prüfen, die Seite
direkt in Safari öffnen und neu laden, auf älteren iOS-Versionen den Stummmodus
ausschalten. Hintergrundbetrieb und Sperrbildschirm unterstützen nicht alle
mobilen Browser zuverlässig. Hintergrund:
[WebKit 251532](https://bugs.webkit.org/show_bug.cgi?id=251532),
[AudioSession](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession).

## Entwicklung

```sh
npm run check:songs                         # kurze Datenprüfung für Lieder
.venv/bin/pytest -q
npm test                                   # Node.js 20+
python -m http.server 8000 --directory docs  # http://localhost:8000, nicht file://
```

Die Seite braucht keinen Build. Erzeugte Browserdaten werden committet und lassen
sich reproduzieren:

```sh
npm ci && npm run vendor                                  # Synthesizer-Bundle
node scripts/prepare-soundbanks.mjs "$MELODINO_SOUNDFONT"  # SF2-Presets unter docs/samples/
node scripts/prepare-library-arrangements.mjs             # Begleitungen
node scripts/prepare-experiments.mjs                      # Klanglabor
node scripts/prepare-<lied>-lyrics.mjs                    # Liedtexte (prepare-lyrics.mjs: Schlaf, Kindlein)
```

Lizenznachweise: `THIRD_PARTY_NOTICES.md`, `docs/samples/NOTICE.txt` und `docs/vendor/`.

## Veröffentlichung

Für ein neues Lied genügt ein Durchlauf mit `add --no-audio`. Nach dem Abgleich
mit dem Foto und dem Erzeugen von Begleitung und ggf. Text prüft
`npm run check:songs` die Kataloge, Melodien und Silbenpositionen lokal.
Reine Lied-PRs können dann direkt per Squash zusammengeführt werden.
Bei Codeänderungen laufen die vollständigen Tests einmal am PR
(`.github/workflows/tests.yml`).

Bei Änderungen unter `docs/` auf `main` veröffentlicht
`.github/workflows/pages.yml` die fertige Seite direkt auf GitHub Pages.
Mit erfolgreichem Deployment ist die Veröffentlichung abgeschlossen.
Ein erneuter Upload lässt sich bei Bedarf manuell auslösen.

Alle Pfade sind relativ und funktionieren unter `/melodino/`. Die HTML-Seiten tragen
`noindex, nofollow`. Das ist nur eine Bitte an Suchmaschinen. Seite und Repository
bleiben öffentlich.

## Dokumentation

| Datei | Inhalt |
| --- | --- |
| [GOALS.md](GOALS.md) | Zweck, Qualitäten, Abwägungen |
| [AGENTS.md](AGENTS.md) | Arbeitsregeln für Coding-Agents |
| [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) | Lizenzen für Klangdaten und Code |
