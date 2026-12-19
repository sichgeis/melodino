import {shapeBaju} from './baju-arrangement.mjs';

const baju={
  measure:4,pickup:20,
  shape:shapeBaju,
  descriptions:{gentle:'Klarinette mit leisem Klaviervorspiel, zwei Zwischenspielen und einem ausklingenden Summmotiv.'},
  plan:[],
};
for(let bar=6;bar<=42;bar++){
  const q=(bar-1)*4;
  const response=[6,8,14,16,22,24,30,32].includes(bar);
  const cadence=bar===42||bar%2===1;
  const chords=response?['Fm','Bbm6','Fm','C7']:
    cadence?['Fm','C7','Fm7',null]:['Fm7',null,'Fm','Bbm6'];
  chords.forEach((name,i)=>{if(name)baju.plan.push([q+i,name]);});
}
for(let q=168;q<176;q+=2)baju.plan.push([q,'Fm'],[q+1,'C7']);

export const curated={
  'baju-bajuschki-baju':baju,
  // Wechsel zwischen 3/4 und 2/4. Je 21 Viertel pro Abschnitt, Taktanfänge im Plan.
  'singt-ein-vogel':{measure:21,pickup:1,plan:[
    [1,'D'],[4,'D'],[7,'A'],[9,'D'],[12,'G'],[15,'D'],[18,'A'],[20,'D'],
    [22,'D'],[24,'G'],[25,'D'],[27,'G'],[28,'D'],[31,'A'],[33,'D'],[36,'G'],[39,'D'],[40,'A'],[41,'D'],
    [43,'D'],[45,'G'],[46,'D'],[48,'G'],[49,'D'],[52,'A'],[54,'D'],[57,'G'],[60,'D'],[61,'A'],[62,'D']
  ]},
  'waechterruf':{measure:4,pickup:1,plan:[[1,'F'],[3,'C'],[5,'F'],[11,'Bb'],[13,'C'],[17,'F'],[21,'F'],[25,'C'],[29,'F'],[33,'C'],[37,'F'],[39,'C'],[41,'F'],[47,'C'],[48,'C7'],[49,'F']]},
  'die-alte-moorhexe':{measure:2,pickup:2,plan:[[2,'Em'],[6,'B'],[8,'Em'],[16,'Em'],[18,'Am'],[22,'Em'],[24,'Em'],[26,'B'],[32,'Em'],[33,'Em'],[36,'D'],[38,'Em']]},
  'hab-ne-tante-aus-marokko':{measure:4,pickup:1,plan:[[1,'G'],[5,'G'],[9,'G'],[13,'D'],[17,'G'],[21,'C'],[25,'D'],[29,'G']]},
  'ging-ein-weiblein':{measure:2,pickup:0,plan:[[0,'G'],[1,'C'],[2,'G'],[4,'D'],[6,'G'],[8,'G'],[9,'C'],[10,'G'],[12,'D'],[14,'G'],[16,'G'],[17,'C'],[18,'G'],[20,'D'],[22,'G'],[24,'G'],[25,'C'],[26,'G'],[28,'D'],[30,'G']]},
  'in-einem-harung':{measure:4,pickup:1.5,plan:[[1.5,'G'],[5.5,'D'],[9.5,'D'],[13.5,'G'],[17.5,'G'],[21.5,'D'],[25.5,'D'],[29.5,'G'],[33.5,'C'],[37.5,'G'],[41.5,'D'],[45.5,'G'],[49.5,'C'],[53.5,'G'],[57.5,'D7'],[61.5,'G']]},
  'meine-biber-haben-fieber':{measure:2,pickup:1,plan:[[1,'F'],[11,'C'],[17,'F'],[19,'F7'],[21,'Bb'],[23,'G'],[25,'C'],[31,'F']]},
  'der-mond-ist-aufgegangen':{measure:4,pickup:1,plan:[[0,'F'],[1,'C'],[2,'Dm'],[3,'Gm'],[4,'F'],[5,'C'],[7,'F'],[9,'Dm'],[10,'Am'],[11,'Bb'],[12,'F'],[13,'Gm'],[15,'F'],[17,'Dm'],[18,'Am'],[19,'Bb'],[20,'F'],[21,'C'],[24,'F'],[25,'C'],[26,'Dm'],[27,'Gm'],[28,'F'],[29,'C'],[31,'F'],[33,'Dm'],[34,'Am'],[35,'Bb'],[36,'F'],[37,'Gm'],[39,'F'],[41,'Dm'],[42,'Am'],[43,'Bb'],[44,'F'],[45,'C'],[47,'F']]},
  'schilf-bleicht':{measure:3,pickup:0,plan:[[0,'Gm'],[3,'Bb'],[6,'D7'],[9,'Gm'],[10,'D7'],[12,'Gm'],[15,'Bb'],[18,'D7'],[21,'Gm'],[24,'Bb'],[27,'F'],[30,'Gm'],[33,'D7'],[36,'Gm'],[39,'Bb'],[42,'D7'],[45,'Gm']]},
  'schlaf-kindlein-suesse':{measure:3,pickup:0,plan:[[0,'F'],[3,'F'],[6,'C7'],[9,'F'],[12,'C'],[15,'F'],[18,'C'],[21,'F'],[24,'F'],[27,'C7'],[28.5,'F']]},
  'die-kuh-die-sass-im-schwalbennest':{measure:2,pickup:.5,plan:[[.5,'G'],[4.5,'D'],[6.5,'G'],[12.5,'D'],[14.5,'G'],[16.5,'G'],[17.5,'Em'],[18.5,'G'],[20.5,'D'],[22.5,'G'],[24.5,'G'],[25.5,'Em'],[26.5,'G'],[28.5,'D'],[30.5,'G']]},
  'viel-glueck-und-viel-segen':{measure:3,pickup:1,plan:[[1,'D'],[2,'A'],[3,'Bm'],[4,'D'],[5,'A'],[7,'G'],[10,'D'],[13,'G'],[16,'D'],[19,'G'],[20,'A'],[22,'D'],[24,'A'],[25,'D'],[26,'A'],[27,'Bm'],[28,'D'],[29,'A'],[31,'G'],[34,'D'],[37,'G'],[40,'D'],[43,'G'],[44,'A'],[46,'D']]}
};
