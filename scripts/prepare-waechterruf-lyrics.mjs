import {readFileSync,writeFileSync} from 'node:fs';
import {validateLyrics} from '../docs/lyric-timing.js';

const score=JSON.parse(readFileSync('docs/assets/waechterruf/playback.json','utf8'));
const verses=[
  {id:'waechter',label:'Der Wächter auf dem Turme',lines:[
    'Der Wäch|ter auf dem Tur|me saß',
    'und rief mit hel|ler Stim|me:',
    'Ist noch ei|ner da, der in Schlum|mer leit,',
    'er steh nur auf, es ist nun Zeit,',
    'der Tag hat sich ge|zei|get, ge|zei|get.']},
  {id:'tagwerk',label:'Drum fangt das Tagwerk hurtig an',lines:[
    'Drum fangt das Tag|werk hur|tig an,',
    'ihr Leu|te al|ler Or|ten!',
    'Be|gin|net es mit Fröh|lich|keit',
    'und seid zu gu|tem Tun be|reit,',
    'bis dass die Sonn sich nei|get, sich nei|get.']}
];

const credit='Nach einem Volkslied aus Thüringen · Liederbuch, S. 17';
const data={schema_version:1,title:score.title,quarters:score.quarters,credit,
  source:credit+' · Beide Strophen nach der fotografierten Buchseite.',
  verses:verses.map((verse,i)=>{
    const pairs=new Set([6,8,12,13,25,36,38,40,41,44,45]);
    if(verse.id==='tagwerk'){
      pairs.add(20);
      pairs.add(24);
    }
    let index=0;
    const lines=verse.lines.map(line=>({
      text:line.replaceAll('|',''),
      cues:line.split(' ').flatMap(word=>word.split('|').map((text,j,parts)=>{
        const note=score.notes[index++];
        const duration=note.duration+(pairs.has(note.at)?score.notes[index++].duration:0);
        return {at:note.at,duration,text,spaceAfter:j===parts.length-1};
      }))
    }));
    if(lines.some((line,j)=>line.cues[0].at!==[0,8,20,28.5,36][j]))throw Error(verse.id);
    return {...verse,historical_number:i+1,lines};
  })};
validateLyrics(data,score);
writeFileSync('docs/lyrics/waechterruf.json',JSON.stringify(data,null,2)+'\n');
