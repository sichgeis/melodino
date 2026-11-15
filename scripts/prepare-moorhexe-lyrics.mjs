// Text from the user's photo, requested for this song; syllable adaptations confirmed.
import {readFileSync,writeFileSync} from 'node:fs';
import {validateLyrics} from '../docs/lyric-timing.js';
const score=JSON.parse(readFileSync('docs/assets/die-alte-moorhexe/playback.json','utf8'));
const refrain=['hält die gan|ze Welt für dumm,','hext he|rum, hext he|rum.'];
const howls='Hu|hu|hu|-u|-u|-u|-uh!';
const verses=[
  {id:'witch',label:'Die Moorhexe',lines:[
    'Die al|te Moor|he|xe hext,','hext im Teu|fels|moor he|rum,',
    'dreht sich wild im Tan|ze um,','lacht sich schief und lacht sich krumm,',
    'wenn die Tie|re ängst|lich wit|tern','und die Kin|der al|le zit|tern,',
    ...refrain,'Hu!','Hu!'
  ]},
  {id:'midnight',label:'Gegen Mitternacht',performance_note:'Mitsing-Zuordnung: „Schlan-gen“ und „lan-gen“ jeweils gemeinsam auf dem gehaltenen Ton singen. „Stall“ und „all“ jeweils über zwei gleiche Töne halten (doppelt unterstrichen).',lines:[
    'Ge|gen Mit|ter|nacht je|doch','fährt sie in ihr He|xen|loch,',
    'füt|tert ih|re sie|ben Schlangen,','bringt den schnel|len, star|ken, langen',
    'He|xen|be|sen aus dem Stall,','scharrt und ra|schelt ü|ber|all,',
    ...refrain,howls,howls
  ]},
  {id:'stocking',label:'Der Ringelstrumpf',performance_note:'Mitsing-Zuordnung: „strick-te“ und „schick-te“ jeweils gemeinsam auf dem gehaltenen Ton singen. „drin“ und „hin“ jeweils über zwei gleiche Töne halten (doppelt unterstrichen).',lines:[
    'Bei dem Spuk um fünf im Sumpf','ging ver|lorn ihr Rin|gel|strumpf.',
    'Je|ner ro|te, links|ge|strickte','Strumpf, den ih|re Schwes|ter schickte,',
    'hängt in ei|ner Bir|ke drin,','flat|tert ein|sam vor sich hin;',
    ...refrain,howls,howls
  ]}
];
const data={schema_version:1,title:score.title,quarters:score.quarters,
  credit:'Musik: Wolfgang Jehn · Text: Margarete Jehn · Vorlage: Autorenverlag Worpsweder Musikwerkstatt.',
  source:'Alle drei Strophen aus dem bereitgestellten Notenfoto auf ausdrücklichen Nutzerauftrag übertragen. Mitsing-Zuordnung der Strophen 2 und 3 vom Nutzer bestätigt. Foto und Illustration bleiben privat.',
  verses:verses.map((verse,i)=>{
    let index=0;
    const lines=verse.lines.map((line,lineIndex)=>{
      const syllables=line.split(' ').flatMap(word=>word.split('|').map((text,j,parts)=>({text,spaceAfter:j===parts.length-1})));
      const cues=syllables.map(({text,spaceAfter},syllableIndex)=>{
      const first=score.notes[index++];if(!first)throw Error(`Zu viele Silben: ${verse.id}`);
      // Stanza 1 prints a single Hu! under each seven-note slur.
      // Later stanzas have one fewer syllable in lines 5/6: hold the final word.
      const heldEnding=i>0&&[4,5].includes(lineIndex)&&syllableIndex===syllables.length-1;
      const count=i===0&&lineIndex>=8?7:heldEnding?2:1;
      let duration=first.duration;
      for(let n=1;n<count;n++){
        const next=score.notes[index++];
        if(!next||next.at!==first.at+duration)throw Error(`Unterbrochenes Melisma: ${verse.id}`);
        duration+=next.duration;
      }
      return {at:first.at,duration,text,spaceAfter};
      });
      return {text:line.replaceAll('|',''),cues};
    });
    if(index!==score.notes.length)throw Error(`Fehlende Silben: ${verse.id} (${index}/${score.notes.length})`);
    return {...verse,historical_number:i+1,lines};
  })};
validateLyrics(data,score);
writeFileSync('docs/lyrics/die-alte-moorhexe.json',JSON.stringify(data,null,2)+'\n');
