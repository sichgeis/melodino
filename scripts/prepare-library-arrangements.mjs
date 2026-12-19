import {curated} from './chord-plans.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {arrange} from './arrangement-tools.mjs';
const read=path=>JSON.parse(readFileSync(path,'utf8'));
const write=(path,data)=>writeFileSync(path,JSON.stringify(data,null,2)+'\n');
const output='docs/arrangements';mkdirSync(output,{recursive:true});
const established={'schlaf-kindlein-schlaf-klarinette':'sleep','was-muessen-das-fuer-baeume-sein-glocke':'trees'};
const labels={reference:'Solo · ohne Begleitung',warm:'Pur und warm',gentle:'Sanft begleitet',lively:'Lebhaft begleitet'};
const descriptions={reference:'Nur die Melodie, mit eurem Wunschinstrument.',warm:'Sanfte Phrasendynamik und dezenter Raumklang.',gentle:'Klarinette mit leisen Klavierakkorden und akustischem Bass.',lively:'Flöte mit Nylongitarre, Bass und einem leisen Holzpuls.'};
const catalog={schema_version:1,songs:[]};
for(const song of read('docs/library.json')){
  const score=read(`docs/${song.files.playback}`),settings=curated[song.slug],experiment=established[song.slug];
  if(!settings&&!experiment)continue; // New songs remain fully usable as solo melodies.
  const versions=[['original','Übertragene Melodie',score]];
  if(experiment==='sleep'){
    const s=read('docs/experiments/data/sleep-standard-reference.json');
    versions.push(['researched','Recherchierte Melodie',{...score,notes:s.tracks[0].notes}]);
  }
  const entry={slug:song.slug,versions:[]};
  for(const [id,label,source] of versions){
    const version={id,label,variants:[]};
    if(id==='researched'){
      // Its own exported source allows playback validation independently of the old melody.
      const path=`${song.slug}-researched-source.json`;
      write(`${output}/${path}`,source);version.source=`arrangements/${path}`;
    }
    for(const variant of Object.keys(labels)){
      let data;
      if(experiment){
        const key=id==='researched'?'sleep-standard':experiment;
        data=read(`docs/experiments/data/${key}-${variant}.json`);
      }else data=arrange(source,{...settings,defaultInstrument:song.instrument==='bell'?'glockenspiel':'clarinet'},variant);
      settings?.shape?.(data,variant);
      data.title=song.title;
      // Distinguish percussion so its switch works independently of harmonic backing.
      data.tracks=data.tracks.map(t=>({...t,role:t.instrument==='woodblock'?'rhythm':t.role}));
      const path=`${song.slug}-${id}-${variant}.json`;
      write(`${output}/${path}`,data);
      const description=settings?.descriptions?.[variant]??descriptions[variant];
      version.variants.push({id:variant,label:labels[variant],description,url:`arrangements/${path}`});
    }
    entry.versions.push(version);
  }
  catalog.songs.push(entry);
}
write(`${output}/catalog.json`,catalog);
