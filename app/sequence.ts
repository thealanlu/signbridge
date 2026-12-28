import {stream} from './streams';
import { localMedia } from './localSigns';
import { cslMedia,cslWord } from './csl';
import { media,gloss } from './catalog';

export type OnlineClip = {label:string; url:string};
// Leading and trailing neutral frames, checked against these specific clips.
// Only skip idle time between signs. Preserve the full standalone recordings.
const rest: Record<number, [number, number]> = {
  299:[6,12], 1712:[3,4], 398:[7,12], 1425:[4,9],
  1416:[2,4], 426:[7,9], 399:[7,10], 300:[6,10]
};

export function makeTrack(ids:number[], online:Record<number,OnlineClip>={},durations:Record<number,number>={}, trim=true) {
  let total=0;
  const items=ids.map((id,i)=>{
    const csl=cslMedia(id);
    const local=localMedia(id);
    const file=local || csl || media[id];
    const [head,tail]=(trim && file && rest[id]) || [0,0];
    const start=i && file ? head/file.fps : 0;
    const end=file ? file.seconds-(i===ids.length-1?0:tail/file.fps) : durations[id];
    const seconds=end ? end-start : 0;
    const item={id,start,seconds,offset:total, label:local?local.label:csl?cslWord(id).title:file?gloss(id):stream(id)?.label??online[id].label,
      fps:file?.fps, last:file?Math.min((file.count-1)/file.fps-start,seconds-1/file.fps):Math.max(0,seconds-.1)};
    total+=seconds;
    return item;
  });
  return {items,total,complete:items.every(t=>t.seconds>0)};
}

export function bufferWindow(index:number,visible:number,count:number,loop:boolean){
  const upcoming=[index,index+1,index+2].filter(i=>i<count);
  if(loop && index>=count-2)upcoming.push(0);
  if(visible>=0&&visible<count)upcoming.push(visible);
  return [...new Set(upcoming)];
}
