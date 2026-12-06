import {blocks as familyMorningBlocks} from './lesson-family-morning.js?v=full-episode-1';
export const lesson = {id:'family-morning',day:'family-morning',title:'Семейное утро',sourceTitle:'Family Morning Routine',subtitle:'Все реплики выпуска с переводом и оригинальным звуком, от подъёма до выхода из дома.',topics:familyMorningBlocks.map(block=>block.label),videoId:'KdZKeTZY5ms',audioSrc:'./audio/family-morning.json',audioSize:'9,4 МБ',duration:'10:11',durationSeconds:611.01,progressKey:'english-shadowing-family-morning-v1',blocks:familyMorningBlocks};

export async function getLesson(id){
  if(id==='school'){
    const {schoolMorningLesson}=await import('./lesson-school-morning.js?v=1');
    return schoolMorningLesson;
  }
  if(id==='night'){
    const {nightLesson}=await import('./lesson-family-night.js?v=1');
    return nightLesson;
  }
  if(id!=='weekend')return lesson;
  const {weekendLesson}=await import('./lesson-family-weekend.js?v=1');
  return weekendLesson;
}
