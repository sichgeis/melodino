import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateLyrics,selectedVerses,lyricPosition} from '../../docs/lyric-timing.js';
import {ScoreClock} from '../../docs/score-clock.js';
const read=path=>JSON.parse(readFileSync(new URL(`../../docs/${path}`,import.meta.url)));
const data=read('lyrics/schlaf-kindlein-schlaf.json'),source=read('arrangements/schlaf-kindlein-schlaf-klarinette-researched-source.json');
test('Moorhexe keeps its opening rest, both howls and confirmed later-stanza syllables',()=>{
  const text=read('lyrics/die-alte-moorhexe.json'),score=read('assets/die-alte-moorhexe/playback.json');
  assert.equal(validateLyrics(text,score),text);
  assert.equal(text.verses.length,3);assert.equal(score.quarters,48.5);assert.equal(score.notes.length,71);
  for(const verse of text.verses){
    assert.deepEqual(verse.lines.map(l=>l.cues[0].at),[.5,5,9,13,17,21,25,29,33,41]);
    assert.equal(lyricPosition([verse],48.5,{state:'playing',quarter:.49}).cueIndex,-1);
    assert.equal(lyricPosition([verse],48.5,{state:'playing',quarter:.5}).cueIndex,0);
  }
  assert.deepEqual(text.verses[0].lines.slice(-2).map(l=>l.cues.map(c=>[c.at,c.duration])),[[[33,8]],[[41,7.5]]]);
  for(const verse of text.verses.slice(1)){
    assert.deepEqual(verse.lines.slice(4,6).map(l=>[l.cues.at(-1).at,l.cues.at(-1).duration]),[[20,1],[24,1]]);
    assert.deepEqual(verse.lines.slice(-2).map(l=>l.cues.length),[7,7]);
    assert.equal(verse.lines.at(-1).cues.at(-1).duration,2.5);
    assert.ok(verse.performance_note.includes('gemeinsam'));
  }
  const combined=text.verses.slice(1).map(v=>v.lines.slice(2,4).map(l=>l.cues.at(-1).text));
  assert.deepEqual(combined,[['Schlangen,','langen'],['strickte','schickte,']]);
  assert.throws(()=>validateLyrics(text)); // A delayed first syllable requires the actual score.
  const skipped=structuredClone(text);const line=skipped.verses[0].lines[0];line.cues.shift();line.text='alte Moorhexe hext,';
  assert.throws(()=>validateLyrics(skipped,score)); // Never hide an actual opening note.
  const acrossRest=structuredClone(text);acrossRest.verses[0].lines[0].cues[0].at=0;acrossRest.verses[0].lines[0].cues[0].duration=1;
  assert.throws(()=>validateLyrics(acrossRest,score));
});
test('three historical text verses each match all 30 melody notes, including pickups within lines',()=>{
  assert.equal(validateLyrics(data,source),data);
  assert.deepEqual(data.verses.map(v=>v.historical_number),[1,2,4]);
  for(const v of data.verses){
    assert.equal(v.lines.flatMap(l=>l.cues).length,30);
    assert.deepEqual(v.lines.map(l=>l.cues[0].at),[0,7,15,23,32]);
    assert.deepEqual(v.lines.flatMap(l=>l.cues).map(c=>[c.at,c.duration]),source.notes.map(n=>[n.at,n.duration]));
  }
});
test('syllable/line highlight changes on musical positions and holds the final word to the end',()=>{
  const verses=data.verses;
  const at=q=>lyricPosition(verses,40,{state:'playing',verse:1,quarter:q});
  assert.deepEqual([at(0).lineIndex,at(0).cueIndex],[0,0]);
  assert.deepEqual([at(2).lineIndex,at(2).cueIndex],[0,1]);
  assert.deepEqual([at(6.99).lineIndex,at(6.99).cueIndex],[0,3]);
  assert.deepEqual([at(7).lineIndex,at(7).cueIndex],[1,0]);
  assert.deepEqual([at(15).lineIndex,at(15).cueIndex],[2,0]);
  assert.deepEqual([at(23).lineIndex,at(23).cueIndex],[3,0]);
  assert.deepEqual([at(39.99).lineIndex,at(39.99).cueIndex],[4,3]);
  const pause=lyricPosition(verses,40,{state:'paused',verse:1,quarter:7});assert.equal(pause.cueIndex,0);
  const gap=lyricPosition(verses,40,{state:'playing',verse:1,quarter:40,inGap:true});
  assert.equal(gap.cueIndex,-1);assert.deepEqual(gap.next,{verseIndex:1,lineIndex:0});
  const finished=lyricPosition(verses,40,{state:'finished'});assert.equal(finished.verseIndex,2);assert.equal(finished.lineIndex,4);assert.equal(finished.cueIndex,-1);
});
test('selected verses define the musical queue, not their printed numbers',()=>{
  const queue=selectedVerses(data,['bell','home']);assert.deepEqual(queue.map(v=>v.id),['home','bell']);
  assert.equal(lyricPosition(queue,40,{state:'playing',verse:2,quarter:15}).verseIndex,1);
  assert.equal(queue[1].historical_number,4);
  assert.equal(lyricPosition([],40),null);
  assert.deepEqual(selectedVerses(data,[]),[]);
  assert.throws(()=>selectedVerses(data,['home','home']));assert.throws(()=>selectedVerses(data,['missing']));
});
test('actual clock repeats exactly for selected texts, with pauses and tempo changes still on the same quarter',()=>{
  const score=read('arrangements/schlaf-kindlein-schlaf-klarinette-researched-gentle.json');
  for(const ids of [['home'],['home','bell'],['home','sky','bell']]){
    const queue=selectedVerses(data,ids),starts=[],notifications=[];
    const synth={stopAllChannels(){},programChange(){},controllerChange(){},process(){},noteOff(){},noteOn(channel,midi){if(channel===0)starts.push([clock.frame,midi]);}};
    const clock=new ScoreClock(synth,44100,e=>notifications.push(e));clock.load(score,undefined,88,queue.length,4);clock.play();
    const render=()=>clock.render(new Float32Array(128),new Float32Array(128));
    render();clock.pause();const frame=clock.frame,q=clock.quarter;render();assert.equal(clock.frame,frame);
    clock.setTempo(104);assert.equal(clock.quarter,q);clock.play();while(clock.state==='playing')render();
    assert.equal(starts.length,30*queue.length);
    for(let v=1;v<queue.length;v++)assert.equal(starts[v*30][0],clock.frameAt(v*44));
    assert.equal(clock.frame,clock.frameAt(queue.length*40+(queue.length-1)*4));
    assert.equal(notifications.at(-1).verse,queue.length);
  }
});
test('bad or stale alignment is rejected before singing starts',()=>{
  for(const mutate of [
    d=>d.verses[0].lines[1].cues[0].at=8,
    d=>d.verses[0].lines[0].text='wrong',
    d=>d.verses[0].lines[0].cues[0].duration=NaN,
    d=>d.verses[0].id='other/path',
    d=>d.verses.push(d.verses[0])
  ]){const copy=structuredClone(data);mutate(copy);assert.throws(()=>validateLyrics(copy,source));}
  const stale=structuredClone(source);stale.notes[0].duration=1;assert.throws(()=>validateLyrics(data,stale));
});

test('five photographed Mond verses match the unchanged melody and leave its rest unmarked',()=>{
  const text=read('lyrics/der-mond-ist-aufgegangen.json'),melody=read('assets/der-mond-ist-aufgegangen/playback.json');
  assert.equal(validateLyrics(text,melody),text);
  assert.deepEqual(text.verses.map(v=>v.historical_number),[1,2,3,4,5]);
  for(const verse of text.verses){
    assert.equal(verse.lines.length,6);
    assert.deepEqual(verse.lines.map(l=>l.cues[0].at),[0,8,16,24,32,40]);
    assert.deepEqual(verse.lines.flatMap(l=>l.cues).map(c=>[c.at,c.duration]),melody.notes.map(n=>[n.at,n.duration]));
  }
  const at=q=>lyricPosition(text.verses,48,{state:'playing',verse:1,quarter:q});
  assert.equal(at(22.99).lineIndex,2);assert.ok(at(22.99).cueIndex>=0);
  assert.equal(at(23).cueIndex,-1);assert.equal(at(23.99).cueIndex,-1);
  assert.equal(at(24).lineIndex,3);assert.equal(at(24).cueIndex,0);
  const queue=selectedVerses(text,['moon','night']);
  assert.equal(queue.length,2);assert.equal(queue[1].historical_number,5);
  assert.equal(lyricPosition(queue,48,{state:'playing',verse:2,quarter:0}).verseIndex,1);
  assert.equal(text.verses[2].lines[5].text,'weil unsre Augen sie nicht sehen.');
  assert.equal(text.verses[4].lines[5].text,'und unsern kranken Nachbarn auch.');
  const stale=structuredClone(text);stale.verses[0].lines[2].cues.at(-1).duration++;
  assert.throws(()=>validateLyrics(stale,melody));
  const overlap=structuredClone(text);overlap.verses[0].lines[1].cues[0].at--;
  assert.throws(()=>validateLyrics(overlap,melody));
  const tooMany=structuredClone(text);tooMany.verses=Array(21).fill(text.verses[0]);
  assert.throws(()=>validateLyrics(tooMany,melody));
});

test('all five Mond texts play through with exact verse starts and no final gap',()=>{
  const text=read('lyrics/der-mond-ist-aufgegangen.json'),melody=read('assets/der-mond-ist-aufgegangen/playback.json');
  const starts=[];
  const synth={stopAllChannels(){},programChange(){},controllerChange(){},process(){},noteOff(){},noteOn(channel,midi){starts.push([clock.frame,midi]);}};
  const clock=new ScoreClock(synth,8000);clock.load(melody,'clarinet',200,text.verses.length,4);clock.play();
  while(clock.state==='playing')clock.render(new Float32Array(128),new Float32Array(128));
  assert.equal(starts.length,210);
  for(let verse=0;verse<5;verse++)assert.equal(starts[verse*42][0],clock.frameAt(verse*52));
  assert.equal(clock.frame,clock.frameAt(256));
  for(const invalid of [0,21,1.5,NaN,'5'])assert.throws(()=>clock.load(melody,'clarinet',88,invalid));
});

test('Biber texts cover all original notes; melisma holds across its note boundary',()=>{
  const text=read('lyrics/meine-biber-haben-fieber.json'),score=read('assets/meine-biber-haben-fieber/playback.json');
  validateLyrics(text,score);
  assert.equal(score.quarters,32);assert.equal(score.notes.length,55);
  assert.deepEqual(text.verses.map(v=>v.lines.map(l=>l.cues[0].at)),Array(5).fill([0,8,16,20,24,28]));
  const hares=text.verses[2],cue=hares.lines[3].cues[1];
  assert.deepEqual([cue.text,cue.at,cue.duration],['Gra',20.75,1]);
  for(const q of [20.75,21,21.749])assert.equal(lyricPosition([hares],32,{state:'playing',quarter:q}).cueIndex,1);
  assert.equal(lyricPosition([hares],32,{state:'playing',quarter:21.75}).cueIndex,2);
  for(const q of [7,7.99,15,15.99])assert.equal(lyricPosition(text.verses,32,{state:'playing',quarter:q}).cueIndex,-1);
  const bad=structuredClone(text);bad.verses[2].lines[3].cues[1].duration=.5;assert.throws(()=>validateLyrics(bad,score));
  const acrossRest=structuredClone(text);acrossRest.verses[0].lines[0].cues.at(-1).duration=2;assert.throws(()=>validateLyrics(acrossRest,score));
  const missing=structuredClone(text);missing.verses[0].lines[0].cues.shift();assert.throws(()=>validateLyrics(missing,score));
});

test('Harung repeats the printed opening and aligns all five texts including rest, slur and tied ending',()=>{
  const text=read('lyrics/in-einem-harung.json'),melody=read('assets/in-einem-harung/playback.json');
  assert.equal(validateLyrics(text,melody),text);
  assert.equal(melody.quarters,64);assert.equal(melody.notes.length,68);
  assert.deepEqual(melody.notes.filter(n=>n.at<16).map(n=>[n.at,n.duration,n.midi]),
    melody.notes.filter(n=>n.at>=16&&n.at<32).map(n=>[n.at-16,n.duration,n.midi]));
  assert.equal(melody.notes.filter(n=>n.at>=32&&n.at<32.5).length,0);
  assert.deepEqual(melody.notes.slice(-5).map(n=>[n.at,n.duration,n.midi]),
    [[57.5,1,71],[58.5,1,69],[59.5,1,72],[60.5,1,66],[61.5,2.5,67]]);
  assert.equal(text.verses.length,5);
  for(const verse of text.verses){
    assert.deepEqual(verse.lines.map(l=>l.cues[0].at),[0,6.5,16,22.5,32.5,40,48.5]);
    assert.equal(verse.lines.at(-1).cues.at(-2).at,57.5);
    assert.equal(verse.lines.at(-1).cues.at(-2).duration,4);
  }
  assert.equal(lyricPosition(text.verses,64,{state:'playing',verse:1,quarter:32.1}).cueIndex,-1);
});

test('Weiblein aligns three texts to both canon sections and leaves written closing rests silent',()=>{
  const text=read('lyrics/ging-ein-weiblein.json'),melody=read('assets/ging-ein-weiblein/playback.json');
  assert.equal(validateLyrics(text,melody),text);
  assert.equal(text.verses.length,3);assert.equal(melody.quarters,32);assert.equal(melody.notes.length,58);
  for(const verse of text.verses){
    assert.deepEqual(verse.lines.map(l=>l.cues[0].at),[0,4,8,12,16,20,24,28]);
    assert.deepEqual(verse.lines.flatMap(l=>l.cues).map(c=>[c.at,c.duration]),melody.notes.map(n=>[n.at,n.duration]));
    assert.deepEqual(verse.lines.slice(0,4).map(l=>l.text),verse.lines.slice(4).map(l=>l.text));
  }
  for(const quarter of [15,15.99,31,31.99])assert.equal(lyricPosition(text.verses,32,{state:'playing',quarter}).cueIndex,-1);
  assert.equal(lyricPosition(text.verses,32,{state:'playing',quarter:16}).lineIndex,4);
  assert.throws(()=>validateLyrics(text)); // A closing gap needs the actual melody as evidence.
  const missing=structuredClone(text);missing.verses[0].lines.at(-1).cues.pop();
  missing.verses[0].lines.at(-1).text='halfen rütteln,';
  assert.throws(()=>validateLyrics(missing,melody));
  const acrossRest=structuredClone(text);acrossRest.verses[0].lines.at(-1).cues.at(-1).duration=2;
  assert.throws(()=>validateLyrics(acrossRest,melody));
});

test('Tante preserves six unpitched speech beats without inventing melody notes',()=>{
  const text=read('lyrics/hab-ne-tante-aus-marokko.json'),score=read('assets/hab-ne-tante-aus-marokko/playback.json');
  assert.equal(validateLyrics(text,score),text);
  assert.equal(score.quarters,32);assert.equal(score.notes.length,49);
  const cues=text.verses[0].lines.flatMap(l=>l.cues),spoken=cues.filter(c=>c.kind==='spoken');
  assert.deepEqual(spoken.map(c=>[c.at,c.duration]),[6,7,14,15,30,31].map(at=>[at,1]));
  assert.deepEqual(cues.filter(c=>!c.kind).map(c=>[c.at,c.duration]),score.notes.map(n=>[n.at,n.duration]));
  assert.deepEqual(score.notes.filter(n=>n.at>=21&&n.at<25).map(n=>n.midi),[64,64,64,64,69,67,66,64]);
  for(const quarter of [6,7.5,14.2,15.9,30,31.9]){
    const pos=lyricPosition(text.verses,32,{state:'playing',quarter});
    assert.equal(text.verses[0].lines[pos.lineIndex].cues[pos.cueIndex].kind,'spoken');
  }
  const pitched=structuredClone(score);pitched.notes.push({at:6,duration:1,midi:67});pitched.notes.sort((a,b)=>a.at-b.at);
  assert.throws(()=>validateLyrics(text,pitched));
  const missing=structuredClone(text);delete missing.verses[0].lines[0].cues.find(c=>c.kind).kind;
  assert.throws(()=>validateLyrics(missing,score));
  const hidden=structuredClone(text);hidden.verses[0].lines[0].cues[0].kind='spoken';
  assert.throws(()=>validateLyrics(hidden,score));
});
