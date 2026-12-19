import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lyricPosition,validateLyrics} from '../../docs/lyric-timing.js';
import {verseSequence,sequencePosition,sequenceScore} from '../../docs/verse-sequence.js';
import {validatePlayback} from '../../docs/score-clock.js';

const read = path => JSON.parse(readFileSync(new URL('../../docs/'+path,import.meta.url)));
const slug = 'baju-bajuschki-baju';
const data = read(`lyrics/${slug}.json`);
const solo = read(`assets/${slug}/playback.json`);
const gentle = read(`arrangements/${slug}-original-gentle.json`);
const {verses} = data;

test('Baju plays one continuous score with six different verses',()=>{
  validateLyrics(data,solo);
  const sequence = verseSequence(verses,0,true);
  assert.equal(sequence.quarters,176);
  assert.deepEqual(sequenceScore(gentle,sequence),gentle);
  assert.deepEqual(verses.map(v=>v.lines.length),[8,6,4,8,4,9]);
  assert.deepEqual(verses.map(v=>v.lines[0].cues[0].at),[4,36,68,100,132,148]);
  for(const [at,end] of [[0,4],[60,68],[84,100]]) {
    assert.equal(sequencePosition(sequence,at).passage,at?'Zwischenspiel':'Vorspiel');
    assert.ok(!solo.notes.some(n=>n.at>=at&&n.at<end));
    for(let beat=at;beat<end;beat++)
      assert.ok(gentle.tracks[1].notes.some(n=>n.at<=beat&&n.at+n.duration>beat));
  }
  assert.deepEqual(solo.notes.filter(n=>n.at>=168).map(n=>n.midi),Array(4).fill([68,65,72]).flat());
  for(const at of [168,170,172,174]){
    const pos = q=>lyricPosition(verses,176,{state:'playing',...sequencePosition(sequence,q)});
    assert.equal(pos(at+1).cueIndex,0);
    assert.equal(pos(at+1.5).cueIndex,-1);
  }
});

test('selection maps music, gap and syllables to the same positions, including solo',()=>{
  const chosen=[verses[1],verses[3]];
  const sequence=verseSequence(chosen,2,true);
  assert.equal(sequence.quarters,66);
  assert.equal(sequencePosition(sequence,31).passage,'Zwischenspiel');
  assert.equal(sequencePosition(sequence,32).inGap,true);
  const start=sequencePosition(sequence,34);
  assert.deepEqual(start,{verse:2,quarter:100,passage:'',inGap:false});
  assert.equal(lyricPosition(chosen,176,{...start,state:'playing'}).cueIndex,0);
  const score=sequenceScore(gentle,sequence);
  validatePlayback(score);
  for(const track of score.tracks)assert.ok(track.notes.every(n=>n.at+n.duration<=32||n.at>=34));
  assert.equal(score.tracks[0].notes.find(n=>n.at>=32).at,34);
  assert.equal(verseSequence([verses[2]],0,true).quarters,16);
  const plain=sequenceScore(solo,verseSequence(verses,0,false));
  assert.equal(plain.quarters,148);
  assert.equal(plain.notes[0].at,0);
  assert.equal(plain.notes.length,solo.notes.length);
  assert.equal(solo.notes[0].at,4);
});

test('all nonempty combinations retain exactly the selected melody',()=>{
  for(let mask=1;mask<64;mask++){
    const chosen=verses.filter((v,i)=>mask&(1<<i));
    const sequence=verseSequence(chosen,0,true);
    const score=validatePlayback(sequenceScore(gentle,sequence));
    const expected=solo.notes.filter(n=>chosen.some(v=>n.at>=v.start&&n.at<v.end));
    const actual=score.tracks[0].notes.map(({at,duration,midi})=>({
      at:sequencePosition(sequence,at).quarter,duration,midi
    }));
    assert.deepEqual(actual,expected);
  }
});

test('written verses reject uncovered notes, overlapping sections and invalid interludes',()=>{
  for(const mutate of [
    v=>v[1].start--, v=>v[1].end--, v=>v[0].lines.pop(), v=>v.at(-1).end--,
    v=>v[2].interludeAt=80, v=>v[1].interludeAt=68, v=>delete v[4].start
  ]){
    const copy=structuredClone(data);
    mutate(copy.verses);
    assert.throws(()=>validateLyrics(copy,solo));
  }
});
