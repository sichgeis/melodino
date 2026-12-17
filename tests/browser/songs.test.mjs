import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateArrangements,configureScore} from '../../docs/song-options.js';
import {validatePlayback,instruments} from '../../docs/score-clock.js';
import {validateTextCatalog} from '../../docs/strophe-panel.js';
import {validateLyrics} from '../../docs/lyric-timing.js';
const read=path=>JSON.parse(readFileSync(new URL(`../../docs/${path}`,import.meta.url)));
const library=read('library.json'),catalog=read('arrangements/catalog.json');
const identity=notes=>notes.map(({at,duration,midi})=>({at,duration,midi}));
test('every library song has four source-checked variants; alternative remains explicitly separate',()=>{
  validateArrangements(catalog,library);assert.equal(catalog.songs.length,library.length);
  for(const entry of catalog.songs){
    const song=library.find(s=>s.slug===entry.slug);
    for(const version of entry.versions){
      const source=read(version.source??song.files.playback);
      for(const v of version.variants){
        const score=read(v.url);validatePlayback(score);configureScore(score,undefined,source);
        assert.deepEqual(identity(score.tracks[0].notes),identity(source.notes));
        assert.equal(score.quarters,source.quarters);
        if(v.id==='lively')assert.ok(score.tracks.some(t=>t.role==='rhythm'));
        for(const track of score.tracks)assert.ok(Object.hasOwn(instruments,track.instrument));
      }
    }
  }
  const sleep=catalog.songs.find(s=>s.slug==='schlaf-kindlein-schlaf-klarinette');
  assert.deepEqual(sleep.versions.map(v=>v.id),['original','researched']);
});

test('main text catalog refers only to known songs and rhythm-checked versions',()=>{
  const lyrics=read('lyrics/catalog.json');
  assert.equal(validateTextCatalog(lyrics,library),lyrics);
  for(const e of lyrics.songs){
    const song=library.find(s=>s.slug===e.slug),versions=catalog.songs.find(s=>s.slug===e.slug).versions;
    assert.ok(versions.some(v=>v.id===e.preferredVersion));
    for(const v of versions)validateLyrics(read(e.url),read(v.source??song.files.playback));
  }
});
