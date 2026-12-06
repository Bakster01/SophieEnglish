import {Clip} from './clip.js?v=day13-20261205';
export function createAudioPlayer(audio,{onStatus,onReady,onEnd},clock={}) {
 let ready=false,failed=false,frame=null,pendingSeek=null,playId=0;
 const schedule=clock.schedule??(callback=>{const timer=setTimeout(callback,20);timer.unref?.();return timer;});
 const cancel=clock.cancel??clearTimeout;
 function stopClock(){if(frame!==null){cancel(frame);frame=null;}}
 function watch(){stopClock();if(clip.end===null)return;frame=schedule(()=>{frame=null;clip.tick();if(clip.end!==null&&!audio.paused)watch();});}
 function cancelPending(){playId++;if(pendingSeek){audio.removeEventListener('seeked',pendingSeek);pendingSeek=null;}stopClock();}
 const clip=new Clip({getCurrentTime:()=>audio.currentTime,pauseVideo:()=>audio.pause()},onEnd);
 function loaded(){ready=true;failed=false;onReady([0.5,0.75,1,1.25,1.5]);onStatus('Аудио готово. Нажмите «Слушать отрывок».');}
 audio.addEventListener('loadedmetadata',loaded);
 audio.addEventListener('timeupdate',()=>clip.tick());
 audio.addEventListener('playing',()=>{onStatus('Слушайте ритм и интонацию.');watch();});
 audio.addEventListener('pause',stopClock);
 audio.addEventListener('ended',()=>{cancelPending();clip.cancel();onEnd();});
 audio.addEventListener('error',()=>{failed=true;cancelPending();clip.cancel();onStatus('Не удалось загрузить аудио. Обновите страницу. Текстовые упражнения доступны.',true);});
 if(audio.readyState>=1)loaded();
 return {
  playClip(start,end,rate){
   if(!ready||failed){onStatus('Аудио пока не загрузилось. Подождите немного и нажмите номер фразы ещё раз.',true);return;}
   cancelPending();const id=playId;clip.cancel();audio.pause();
   const offset=Math.max(0,Math.min(start,audio.duration));
   audio.currentTime=offset;audio.playbackRate=rate;clip.start(offset,Math.min(end,audio.duration));
   const begin=()=>{
    if(id!==playId)return;pendingSeek=null;clip.tick();
    audio.play()?.catch(error=>{if(id===playId&&error.name!=='AbortError'){stopClock();clip.cancel();onStatus('Нажмите воспроизведение в аудиоплеере. Браузер пока не разрешил запуск звука.',true);}});
    watch();
   };
   if(audio.seeking){pendingSeek=begin;audio.addEventListener('seeked',begin,{once:true});onStatus('Переходим к началу фразы…');}else begin();
  },
  stop(){cancelPending();clip.cancel();audio.pause();},
  setRate(rate){audio.playbackRate=rate;}
 };
}
export async function loadAudioFile(audio,source,fetcher=fetch){
 const options={credentials:'same-origin',cache:'force-cache'};
 const response=await fetcher(source,options);
 if(!response.ok)throw Error('Audio HTTP '+response.status);
 let blob;
 if(source.endsWith('.json')){
  const {parts}=await response.json();
  if(!Array.isArray(parts)||parts.length===0)throw Error('Audio parts unavailable');
  const folder=source.slice(0,source.lastIndexOf('/')+1);
  const chunks=await Promise.all(parts.map(async name=>{
   if(typeof name!=='string'||!/^[a-z0-9.-]+\.part\d+$/i.test(name))throw Error('Invalid audio part');
   const part=await fetcher(folder+name,options);
   if(!part.ok)throw Error('Audio part HTTP '+part.status);
   const chunk=await part.blob();
   if(!chunk.size||chunk.type.includes('text/html'))throw Error('Audio part unavailable');
   return chunk;
  }));
  blob=new Blob(chunks,{type:'audio/mp4'});
 }else{
  blob=await response.blob();
 }
 if(!blob.size||blob.type.includes('text/html'))throw Error('Audio unavailable');
 const objectUrl=URL.createObjectURL(new Blob([blob],{type:'audio/mp4'}));
 audio.src=objectUrl;audio.load();return objectUrl;
}
export function createPlayer(callbacks){
 const audio=document.getElementById('lesson-audio');const api=createAudioPlayer(audio,callbacks);
 callbacks.onStatus('Загружаем аудио ('+(audio.dataset.audioSize||'полная дорожка')+'). После загрузки можно повторять любые отрывки.');
 loadAudioFile(audio,audio.dataset.audioSrc).catch(()=>callbacks.onStatus('Аудио не загрузилось. Проверьте соединение и обновите страницу. Текстовые упражнения доступны.',true));
 return api;
}
