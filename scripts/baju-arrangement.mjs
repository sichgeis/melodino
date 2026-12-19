// Eigene Begleitung. Die ersten vier gesungenen Zeilen bleiben frei.
export function shapeBaju(data, variant) {
  const [lead, keys, bass, pulse] = data.tracks;
  if (variant === 'reference') return;
  for (const n of lead.notes) {
    const beat = n.at % 4;
    const phrase = n.at < 20 ? 70 : n.at < 68 ? 78 : n.at < 100 ? 69 : n.at < 132 ? 81 : 73;
    const hum = n.at >= 168;
    n.velocity = hum ? 60 - 6 * Math.floor((n.at-168)/2) - Math.round(5 * (n.at%2))
      : phrase + [4,-3,1,-4,4,0,-3,-5][Math.floor(beat*2)];
  }
  if (!keys) return;
  const gentle = variant === 'gentle';
  const bridge = at => (at >= 60 && at < 68) || (at >= 84 && at < 100);
  const intro = [];
  for (const at of [0,2]) {
    [68,65,72].forEach((midi,i) => intro.push({
      at:at+i*.5, duration:[.48,.8,.44][i], midi, velocity:[45,56,42][i]+at*5
    }));
  }
  // Im Zwischenspiel tritt die Oberstimme über den gebrochenen Akkorden hervor.
  const answers = [
    [60,[72,70,68,67,68,67,65]],
    [84,[68,67,65,64,65,67,68,67]],
    [92,[72,70,68,67,68,67,65]]
  ];
  const upper = answers.flatMap(([start,pitches]) => pitches.map((midi,i) => ({
    at:start+i,duration:i===6&&pitches.length===7?1.86:.94,midi,velocity:gentle?75:81
  })));
  for (const track of [keys,bass,pulse].filter(Boolean)) {
    track.notes = track.notes.filter(n => n.at < 164 || n.at >= 168 && track !== pulse);
    for (const n of track.notes) {
      if (n.at >= 168) n.velocity -= 12 + 6 * Math.floor((n.at-168)/2);
      else if (bridge(n.at)) n.velocity += 4;
      else if (n.at < 36 || n.at >= 148) n.velocity -= 9;
    }
  }
  keys.notes = [...intro,...keys.notes,...upper].sort((a,b)=>a.at-b.at);
}
