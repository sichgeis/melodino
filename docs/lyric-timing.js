export function validateLyrics(data, score) {
  if(!data||data.schema_version!==1||typeof data.title!=='string'||!Number.isFinite(data.quarters)||data.quarters<=0||
      !Array.isArray(data.verses)||!data.verses.length||data.verses.length>20)throw Error('Ungültiger Liedtext.');
  const ids=new Set();
  if(data.credit!==undefined&&(typeof data.credit!=='string'||data.credit.length>500))throw Error('Ungültige Quellenangabe.');
  const written=data.verses.some(v=>v?.start!==undefined||v?.end!==undefined||v?.interludeAt!==undefined);
  let boundary=0, index=0;
  for(const verse of data.verses){
    if(!verse||typeof verse.id!=='string'||!/^[a-z]+$/.test(verse.id)||ids.has(verse.id)||typeof verse.label!=='string'||
        !Array.isArray(verse.lines)||!verse.lines.length||verse.lines.length>20)throw Error('Ungültige Textstrophe.');
    if(written){
      if(!score||verse.start!==boundary||!Number.isFinite(verse.end)||verse.end<=boundary||verse.end>data.quarters)
        throw Error('Ungültiger Strophenabschnitt.');
      boundary=verse.end;
    }else index=0;
    ids.add(verse.id);let end=written?verse.start:0,count=0;
    if(verse.performance_note!==undefined&&(typeof verse.performance_note!=='string'||verse.performance_note.length>500))throw Error('Ungültiger Strophenhinweis.');
    for(const line of verse.lines){
      if(typeof line.text!=='string'||!line.text.length||line.text.length>500||!Array.isArray(line.cues)||!line.cues.length)throw Error('Ungültige Textzeile.');
      let text='';
      for(const cue of line.cues){
        if(!cue||!Number.isFinite(cue.at)||cue.at<end-1e-7||(count===0&&!score&&cue.at!==0)||!Number.isFinite(cue.duration)||cue.duration<=0||
            cue.at+cue.duration>(written?verse.end:data.quarters)+1e-7||typeof cue.text!=='string'||!cue.text.length||cue.text.length>80||typeof cue.spaceAfter!=='boolean'||
            (cue.kind!==undefined&&cue.kind!=='spoken'))throw Error('Ungültige Silbenposition.');
        text+=cue.text+(cue.spaceAfter?' ':'');end=cue.at+cue.duration;count++;
      }
      if(text.trimEnd()!==line.text)throw Error('Text und Silben stimmen nicht überein.');
    }
    if(verse.interludeAt!==undefined&&(!Number.isFinite(verse.interludeAt)||verse.interludeAt<end||verse.interludeAt>=verse.end))
      throw Error('Ungültiger Beginn des Zwischenspiels.');
    if((!score&&Math.abs(end-data.quarters)>1e-7)||count>1000)throw Error('Unvollständige Textzuordnung.');
    if(score){
      const cues=verse.lines.flatMap(l=>l.cues);
      const mismatch=()=>{throw Error('Text und Melodierhythmus passen nicht zusammen.');};
      if(score.schema_version!==1||score.quarters!==data.quarters)mismatch();
      for(const cue of cues){
        let at=cue.at;
        const end=cue.at+cue.duration;
        if(cue.kind==='spoken'){
          // Speech has timing but no melody pitch. It must fit entirely in silence.
          if(score.notes.some(note=>note.at<end&&note.at+note.duration>at))mismatch();
          continue;
        }
        do {
          const note=score.notes[index++];
          if(!note||note.at!==at||note.at+note.duration>end)mismatch();
          at=note.at+note.duration;
        } while(at<end);
      }
      if(!written&&index!==score.notes.length)mismatch();
    }
  }
  if(written&&(boundary!==data.quarters||index!==score.notes.length))throw Error('Unvollständige Strophenfolge.');
  return data;
}
export function selectedVerses(data, ids) {
  if(!Array.isArray(ids)||ids.some(id=>!data.verses.some(v=>v.id===id))||new Set(ids).size!==ids.length)throw Error('Ungültige Strophenauswahl.');
  return data.verses.filter(v=>ids.includes(v.id));
}
export function lyricPosition(verses, quarters, {verse=1,quarter=0,state='idle',inGap=false}={}) {
  if(!verses.length)return null;
  const index=state==='finished'?verses.length-1:Math.max(0,Math.min(verses.length-1,verse-1));
  const textVerse=verses[index],q=state==='finished'?quarters:Math.max(0,Math.min(quarters,quarter));
  let lineIndex=0;
  textVerse.lines.forEach((line,i)=>{if(line.cues[0].at<=q)lineIndex=i;});
  lineIndex=Math.max(0,lineIndex);
  const line=textVerse.lines[lineIndex];
  const cueIndex=inGap||!['playing','paused'].includes(state)?-1:line.cues.findIndex(c=>q>=c.at&&q<c.at+c.duration);
  const next=lineIndex+1<textVerse.lines.length?{verseIndex:index,lineIndex:lineIndex+1}:
    index+1<verses.length?{verseIndex:index+1,lineIndex:0}:null;
  return {verseIndex:index,lineIndex,cueIndex,next,inGap,finished:state==='finished'};
}
