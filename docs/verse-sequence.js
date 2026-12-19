// Ausgeschriebene Strophen verwenden absolute Positionen in der Partitur.
// Der Player spielt die gewählten Abschnitte gemeinsam in einem Durchgang.
export function verseSequence(verses, gap, withBacking) {
  let quarters = 0;
  const sections = verses.map(({start, end, lines, interludeAt}, i) => {
    const first = lines[0].cues[0].at;
    if (!withBacking) start = first;
    if (!withBacking || i === verses.length - 1) end = interludeAt ?? end;
    const at = quarters;
    quarters += end - start + (i < verses.length - 1 ? gap : 0);
    return {start, end, at, first, interludeAt};
  });
  return {sections, quarters};
}

export function sequencePosition({sections}, quarter) {
  const index = sections.findLastIndex(section => section.at <= quarter);
  const {at, start, end, first, interludeAt} = sections[index];
  const q = start + (quarter - at);
  const inGap = q >= end;
  const passage = inGap ? '' : q < first ? 'Vorspiel' : interludeAt !== undefined && q >= interludeAt ? 'Zwischenspiel' : '';
  return {verse:index + 1, quarter:Math.min(q, end), inGap, passage};
}

export function sequenceScore(score, {sections, quarters}) {
  const collect = notes => sections.flatMap(({start, end, at}) =>
    notes.filter(n => n.at >= start && n.at < end).map(n => ({
      ...n, at:at + (n.at - start), duration:Math.min(n.duration, end - n.at)
    })));
  if (score.schema_version === 1) return {...score, quarters, notes:collect(score.notes)};
  const tracks = score.tracks.map(t => ({...t, notes:collect(t.notes)})).filter(t => t.notes.length);
  return {...score, quarters, tracks};
}
