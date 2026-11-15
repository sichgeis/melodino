# Die alte Moorhexe

Einzelauftrag vom 15.11.2026: Melodie und alle drei Textstrophen aus dem
bereitgestellten Foto als Singalong auf der Hauptseite veröffentlichen.
Musik: Wolfgang Jehn; Text: Margarete Jehn. Verlagsangabe der Vorlage:
Autorenverlag Worpsweder Musikwerkstatt. Keine Gemeinfreiheit behaupten;
Foto, Illustration und Buchgestaltung bleiben privat.

## Noten und Form

Violinschlüssel, e-Moll (ein Fis), 2/4. Keine Wiederholungszeichen oder
zusätzlichen Vorzeichen. 24 vollständige Takte und ein kurzer Schlusstakt
mit einer Achtel; insgesamt 48,5 Viertel. Beginn mit einer Achtelpause.
Der letzte Takt des vierten Systems geht im fünften System weiter:
E4 Viertel auf „rum“, dann E4/G4 Achtel auf den ersten „Hu!“-Bogen.

Tonfolge pro Takt (ohne Dauerangabe Achtel):

1. Achtelpause, E4 E4 G4
2. B4 (1), E4 G4
3. B4 (1), E4 G4
4. B4 A4 F#4 G4
5. E4 (1), E4 G4
6. B4 B4 E4 G4
7. B4 (1), E4 G4
8. B4 B4 E4 G4
9. B4 (1), B4 B4
10. A4 A4 C5 C5
11. A4 A4 A4 A4
12. G4 G4 B4 B4
13. G4 G4 G4 G4
14. F#4 F#4 A4 A4
15. F#4 (1), F#4 G4
16. A4 (1), G4 F#4
17. E4 (1), E4 G4
18. B4 (1), E5 (1)
19. B4 (1), A4 (1)
20. B4 (2), Haltebindung nach Takt 21
21. B4 (1), E4 G4
22. B4 (1), A4 (1)
23. G4 (1), F#4 (1)
24. E4 (2), Haltebindung nach Takt 25
25. E4 (0,5)

Zwei Melismenbögen von Takt 17, zweiter Note, bis Takt 21, erster Note,
und von Takt 21, zweiter Note, bis Takt 25. Sie sind von den beiden
Haltebindungen zu unterscheiden. 73 notierte Tonköpfe, nach Zusammenführen
der Haltebindungen 71 klingende Noten. Deutsches H entspricht B4;
die Fis stammen aus der Tonart, keine Dis-/Dominantton-Ergänzung in der Melodie.
MusicXML ohne Wiederholungszeichen wird ohne unnötige Wiederholungsexpansion
importiert, damit music21 die Endpunkte der Melismenbögen beim Kopieren erhält.

## Text und Gestaltung

Alle drei Strophen mit sichtbarer Autorenangabe. Strophe 1 hat zwei lange
„Hu!“-Melismen, Strophen 2/3 die gedruckte Silbenfolge „Huhuhu-u-u-u-uh“
jeweils über sieben klingende Töne. Keine synthetische Gesangsstimme.

Vom Nutzer ausdrücklich bestätigte Mitsing-Zuordnung für Strophe 2/3:
„Schlan-gen“/„lan-gen“ bzw. „strick-te“/„schick-te“ jeweils gemeinsam auf
dem gehaltenen Ton; „Stall“/„all“ bzw. „drin“/„hin“ jeweils über zwei
gleiche Töne. Kurzer Strophenhinweis; Melodie und Downloads unverändert.

104 Viertel/Minute, Klarinette, Originaltonhöhe. Ein zusätzlicher 2/4-Takt
Atemzeit zwischen Strophen (`--verse-gap-bars 1`): Der lange Schlussruf
wird durchgesungen und enthält keine notierte Atempause. Zusatzpause nur
im Browser. Keine Pause vor der ersten oder nach der letzten Strophe.

Textvertrag: Ein erstes gesungenes Cue darf nach Viertelposition null
beginnen, wenn die zugeordnete Melodie davor ausschließlich Pause enthält.
Ohne Melodie bleibt der bisherige Beginn bei null zwingend. Alle gesungenen
Noten weiterhin genau einmal zuordnen; keine Pausen mit Text überdecken.

Optionale eigene Begleitung separat nach Em, H-Dur (B), Am und D aus
der Vorlage; H-Dur nur in den Begleitspuren. Reproduzieren mit
`node scripts/prepare-moorhexe-lyrics.mjs` und
`node scripts/prepare-library-arrangements.mjs`.

Prüfung: Takte, Tonfolge, Bindungen, MIDI/XML/Playback, alle drei Texte,
führende Pause und Textanpassungen, mindestens zwei Strophen im Browser,
mobile Ansichten, Python-/JS-Tests sowie Pages-Deployment und HTTPS-Prüfung.
