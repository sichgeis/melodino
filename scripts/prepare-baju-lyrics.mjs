import {readFileSync,writeFileSync} from 'node:fs';
import {validateLyrics} from '../docs/lyric-timing.js';

const slug='baju-bajuschki-baju';
const score=JSON.parse(readFileSync(`docs/assets/${slug}/playback.json`,'utf8'));
const credit='Russisches Wiegenlied, traditionell · Deutsche Aussprachehilfe nach Elena Danko, „Wiegenlieder aus aller Welt“ (Liederprojekt, Carus / SWR2).';
const ah='Ah …', moon='Tí|chij més|sjaz-|pa|stu|schók.', night='Djen u|gás, na|stá|la notsch.';
const cradle='Bú|du ja teb|já ka|tschát.';
const verses=[
  {id:'abend',label:'Abend',start:0,end:36,performance_note:'Der Akzent zeigt die Betonung. Singt „j“ wie in „ja“ und „y“ wie ein dunkles i.',lines:[
    'Bá|ju, bá|jusch|ki, bá|ju!', 'Wa la|sór|je|wam kra|jú',
    'són|ze sjé|la, skrý|las protsch,', 'djen u|gás, na|stá|la notsch.',ah,night,ah,night]},
  {id:'sterne',label:'Sterne',start:36,interludeAt:60,end:68,performance_note:'Bindet das einzelne w an das nächste Wort. Sprecht „sh“ wie das J in „Journal“.',lines:[
    'Ti|schi|ná w lu|gách, w les|sách,', 'swjós|dy chó|djat w ne|bes|sách,',
    'i du|dít im wa ra|shók', 'tí|chij més|sjaz-|pa|stu|schók.',ah,moon]},
  {id:'haeschen',label:'Häschen',start:68,interludeAt:84,end:100,performance_note:'Zieht „sín“ und „rín“ jeweils über zwei Töne.',lines:[
    'Bá|ju, bá|ju, sá-|in-|ka,','nje pa|rá li bá-|in-|ki?',
    'Sáj|ke pad as|sín|ku,','djét|ke na pe|rín|ku.']},
  {id:'schlaf',label:'Schlaf, mein Kind',start:100,end:132,performance_note:'Singt das s in „spi“ und „spat“ wie in „Wasser“.',lines:[
    'Slát|ka spi, reb|jó|nak moj,','glás|ki pas|ka|réj sa|krój.',
    'Bá|ju, bá|ju, ptjén|tschik, spat!',cradle,ah,cradle,'Bá|ju, baj, bá|ju, baj!',cradle]},
  {id:'woelfchen',label:'Wölfchen',start:132,end:148,performance_note:'Sprecht „s-ch“ getrennt.',lines:[
    'Bá|ju, bá|jusch|ki, bá|ju,','nje la|shís|sja na kra|jú.',
    'Pri|djót sjé|ren|kij wal|tschók,','teb|já s-chwá|tit sa ba|tschók.']},
  {id:'taeubchen',label:'Täubchen',start:148,end:176,performance_note:'Singt „spit“ zweimal kurz mit scharfem s. Summt dann viermal leise mit.',lines:[
    'Ljú|li, ljú|li, ljúl|jusch|ki,','sle|té|lis|sja gú|ljusch|ki,','sjé|li na wa|ró|tusch|ki.',
    'A wa|ró|tusch|ki skrip, skrip,','a moj mál|tschik spit, spit.',...Array(4).fill('Mmm …')]}
];

let index=0;
for(const verse of verses){
  let at=verse.start===0?4:verse.start;
  verse.lines=verse.lines.map(line=>{
    const syllables=line.endsWith('…')?[line]:line.replaceAll(' w ',' w~').split(' ');
    const cues=syllables.flatMap(word=>word.split('|').map((syllable,j,parts)=>{
      const count=syllable===ah?4:syllable==='Mmm …'?3:['sín','rín'].includes(syllable)?2:1;
      const note=score.notes[index];
      index+=count;
      const last=score.notes[index-1];
      return {at:note.at,duration:last.at+last.duration-note.at,text:syllable.replace('~',' '),spaceAfter:j===parts.length-1};
    }));
    if(cues[0].at!==at)throw Error(line);
    at+=line==='Mmm …'?2:4;
    return {text:line.replaceAll('|',''),cues};
  });
}
const data={schema_version:1,title:score.title,quarters:score.quarters,credit,verses};
validateLyrics(data,score);
writeFileSync(`docs/lyrics/${slug}.json`,JSON.stringify(data,null,2)+'\n');
