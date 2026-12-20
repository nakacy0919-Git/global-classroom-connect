// TimePalette-style lyric timing + center-follow behavior, with the cue data
// derived separately from the Unity Will Shine recording.
import {verses} from './lyrics.js';
import {alignment} from './alignment.js';
export const lyricLines=verses.flatMap((v,section)=>v.lines.map((text,line)=>({text,section,line})));
export const cues=alignment.cues;
export function lyricAt(time){
 if(!Number.isFinite(time)||!cues.length||time<cues[0].start)return {index:-1,progress:0,singing:false};
 if(time>=cues.at(-1).end)return {index:cues.length,progress:1,singing:false};
 let lo=0,hi=cues.length-1;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(cues[mid].start<=time)lo=mid;else hi=mid-1}
 const c=cues[lo];return {index:lo,progress:Math.max(0,Math.min(1,(time-c.start)/(c.end-c.start))),singing:time<c.end};
}
export function centeredScrollTarget(scrollTop,rowTop,rowHeight,height,scrollHeight){return Math.max(0,Math.min(Math.max(0,scrollHeight-height),scrollTop+rowTop+rowHeight/2-height/2))}
export function edgeSpacerHeight(height,rowHeight){return Math.max(0,Math.ceil((height-rowHeight)/2))}
