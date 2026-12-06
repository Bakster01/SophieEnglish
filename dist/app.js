import {attachWordReorder,moveWord} from './reorder.js?v=day13-20261205';
import {getLesson} from './lessons.js?v=lesson-catalog-3';
import {tokenize,checkOrder,loadProgress,saveProgress} from './core.js?v=day13-20261205';
import {createPlayer} from './player.js?v=day13-20261205';
const $=id=>document.getElementById(id);
const requestedLesson=new URLSearchParams(location.search).get('lesson');
const lesson=await getLesson(requestedLesson);
const {blocks,progressKey}=lesson;
let playingScene=false;
const familySceneArt = $('family-scene-art');
document.title=lesson.title+' — Софи Инглиш';
$('lesson-title').textContent=lesson.title;
$('lesson-source').href='https://www.youtube.com/watch?v='+lesson.videoId;
$('lesson-source').textContent=lesson.sourceTitle;
document.body.classList.toggle('family-weekend',lesson.id==='family-weekend');
document.body.classList.toggle('family-night',lesson.id==='family-night');
document.body.classList.toggle('school-morning',lesson.id==='school-morning');
$('lesson-tag').textContent=lesson.title.toUpperCase()+' · ПРАКТИКА РЕЧИ';
$('lesson-description').textContent=lesson.subtitle;
$('audio-title').textContent='Easy English with Sophie';
$('audio-description').textContent='Оригинальная аудиодорожка · '+lesson.duration;
$('lesson-audio').dataset.audioSrc=lesson.audioSrc;
$('lesson-audio').dataset.audioSize=lesson.audioSize;
$('reset-title').textContent='Сбросить прогресс урока «'+lesson.title+'»?';

const all=blocks.flatMap(b=>b.phrases);
let storage;try{storage=window.localStorage;}catch{}
let progress=loadProgress(storage,all.map(p=>p.id),progressKey);
let block=blocks[0],phrase=block.phrases[0],mode='echo',hardOnly=false,hideEnglish=false,hideTranslation=false;
let selected=[],bank=[];
const player=createPlayer({onStatus:(text,error=false)=>{$('player-status').textContent=text;$('player-status').classList.toggle('error',error);},onReady:rates=>{const speed=$('speed');speed.replaceChildren(...rates.filter(r=>r>=0.5&&r<=1.5).map(r=>new Option(r+'×'+(r===1?' · обычная':''),r)));speed.value='1';speed.disabled=false;},onEnd:()=>{if(playingScene){playingScene=false;$('player-status').textContent='Сцена закончилась. Выберите реплику для повтора.';return;}$('player-status').textContent=mode==='shadow'?'Отрывок завершён. Повторите ещё раз, чтобы поймать ритм.':'Теперь ваша очередь: повторите фразу вслух.';}});
function persist(){const ok=saveProgress(storage,progress,progressKey);$('storage-status').textContent=ok?'':'Сохранение в браузере недоступно. Прогресс сохранится только до закрытия страницы.';}
if(!storage)$('storage-status').textContent='Хранилище браузера недоступно. Можно заниматься без сохранения.';
function visiblePhrases(){return hardOnly?all.filter(p=>progress.hard.includes(p.id)):block.phrases;}
function changePhrase(p){playingScene=false;player.stop();phrase=p;block=blocks.find(b=>b.phrases.some(item=>item.id===p.id));resetWords();render();}
function makeButton(text,className,handler){const el=document.createElement('button');el.textContent=text;el.className=className;el.addEventListener('click',handler);return el;}
function resetWords(){selected=[];bank=tokenize(phrase.en).map((text,index)=>({text,index}));for(let i=bank.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bank[i],bank[j]]=[bank[j],bank[i]];}if(bank.every((word,i)=>word.index===i)&&bank.length>1)bank.push(bank.shift());$('answer-feedback').textContent='';renderWords();}
function renderWords(focusAnswerIndex=null){const activeKey=document.activeElement?.dataset.focusKey;const answer=$('answer-zone'),words=$('word-bank');answer.replaceChildren();if(!selected.length){const hint=document.createElement('span');hint.className='answer-placeholder';hint.textContent='Нажимайте слова в нужном порядке';answer.append(hint);}selected.forEach((word,i)=>{const button=makeButton(word.text,'word selected-word',()=>{selected.splice(i,1);$('answer-feedback').textContent='';renderWords();});button.lang='en';button.dataset.focusKey='answer-'+word.index;button.dataset.wordIndex=String(word.index);button.setAttribute('aria-describedby','word-order-help');button.setAttribute('aria-label','Вернуть слово '+word.text);answer.append(button);});words.replaceChildren(...bank.map(word=>{const button=makeButton(word.text,'word',()=>{selected.push(word);$('answer-feedback').textContent='';renderWords();});button.lang='en';button.dataset.focusKey='word-'+word.index;button.disabled=selected.some(item=>item.index===word.index);return button;}));if(focusAnswerIndex!==null){[...answer.children].find(el=>el.dataset.wordIndex===String(focusAnswerIndex))?.focus();return;}if(activeKey && /^(answer|word)-/.test(activeKey)){let wanted=activeKey.startsWith('answer-')?activeKey.replace('answer-','word-'):activeKey;let target=[...words.querySelectorAll('button')].find(b=>b.dataset.focusKey===wanted&&!b.disabled)||words.querySelector('button:not(:disabled)')||$('check-answer');target.focus();}}
function render(){const activeKey=document.activeElement?.dataset.focusKey;const items=visiblePhrases(),index=items.findIndex(p=>p.id===phrase.id);$('block-nav').replaceChildren(...blocks.map((b,i)=>{const button=makeButton('', 'block-button'+(!hardOnly&&b.id===block.id?' active':''),()=>{hardOnly=false;block=b;changePhrase(b.phrases[0]);});button.innerHTML='<span class="nav-symbol" aria-hidden="true">'+(['◌','◍','◎','◉'][i]??'◌')+'</span><span class="nav-copy"><strong>'+b.label+'</strong><small>'+b.phrases.length+' фраз</small></span><span class="nav-progress">'+b.phrases.filter(p=>progress.done.includes(p.id)).length+'/'+b.phrases.length+'</span>';button.dataset.focusKey='block-'+b.id;button.setAttribute('aria-current',!hardOnly&&b.id===block.id?'step':'false');return button;}));
$('hard-count').textContent=progress.hard.length;$('hard-filter').setAttribute('aria-pressed',String(hardOnly));$('hard-filter').classList.toggle('active',hardOnly);
if (familySceneArt) {
  familySceneArt.hidden = !block.illustration;
  familySceneArt.dataset.scene = block.id;
  familySceneArt.setAttribute('aria-label', block.illustration || '');
}
$('block-eyebrow').textContent=hardOnly?'ПОВТОРЕНИЕ':block.label.toUpperCase();$('block-title').textContent=hardOnly?'Ваши трудные фразы':block.title;$('block-description').textContent=hardOnly?'Вернитесь к фразам, которые хочется отработать ещё раз.':block.description;$('block-level').textContent=hardOnly?'Личная подборка':'A2';
$('done-total').textContent=progress.done.length;$('total-phrases').textContent='из '+all.length+' фраз';$('progress-ring').style.setProperty('--progress',Math.round(progress.done.length/all.length*100)+'%');
const empty=items.length===0;document.querySelector('.phrase-card').hidden=empty;$('empty-state').hidden=!empty;$('play-clip').disabled=empty;$('stop-clip').disabled=empty;
$('clip-timing').textContent='Фрагмент: '+formatClipTime(phrase.start)+' — '+formatClipTime(phrase.end);$('phrase-position').textContent='▶ Фраза '+(index+1)+' из '+items.length;$('phrase-position').setAttribute('aria-label','Слушать отрывок: фраза '+(index+1)+' из '+items.length);$('english-phrase').textContent=hideEnglish?'Текст скрыт — попробуйте на слух':phrase.en;$('english-phrase').classList.toggle('concealed',hideEnglish);$('translation').textContent=hideTranslation?'Перевод скрыт':phrase.ru;$('translation').classList.toggle('concealed',hideTranslation);$('words-translation').textContent=phrase.ru;
$('toggle-english').textContent=hideEnglish?'Показать текст':'Скрыть текст';$('toggle-english').setAttribute('aria-pressed',String(hideEnglish));$('toggle-translation').textContent=hideTranslation?'Показать перевод':'Скрыть перевод';$('toggle-translation').setAttribute('aria-pressed',String(hideTranslation));
$('speech-panel').hidden=mode==='words';$('words-panel').hidden=mode!=='words';$('mode-tip').textContent=mode==='echo'?'Сначала слушайте. После паузы повторите фразу вслух.':'Повторяйте вместе с диктором или с небольшой задержкой. Копируйте ритм и интонацию.';
document.querySelectorAll('[data-mode]').forEach(button=>{const active=button.dataset.mode===mode;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
const hard=progress.hard.includes(phrase.id);$('mark-hard').textContent=hard?'★':'☆';$('mark-hard').setAttribute('aria-pressed',String(hard));$('mark-hard').setAttribute('aria-label',hard?'Убрать фразу из трудных':'Добавить фразу в трудные');
const done=progress.done.includes(phrase.id);$('mark-done').textContent=done?'✓ Пройдено':'Отметить пройденной';$('mark-done').setAttribute('aria-pressed',String(done));$('mark-done').classList.toggle('is-done',done);$('previous').disabled=index<=0&&(hardOnly||blocks.indexOf(block)===0);$('next').disabled=index<0||(index>=items.length-1&&(hardOnly||blocks.indexOf(block)===blocks.length-1));$('play-scene').disabled=hardOnly;
$('list-title').textContent=hardOnly?'Фразы для повторения':'Все фразы блока';$('list-count').textContent=items.length+' фраз';$('phrase-list').replaceChildren(...items.map((p,i)=>{
 const row=document.createElement('div');row.className='phrase-list-item'+(p.id===phrase.id?' selected':'');
 const no=makeButton('','phrase-number',()=>{changePhrase(p);playCurrent();});
 no.innerHTML='<span aria-hidden="true">▶</span><span>'+String(i+1).padStart(2,'0')+'</span>';
 no.setAttribute('aria-label','Слушать фразу '+(i+1));no.dataset.focusKey='play-'+p.id;
 const text=makeButton(p.en,'phrase-select',()=>changePhrase(p));text.lang='en';text.dataset.focusKey='phrase-'+p.id;text.setAttribute('aria-current',String(p.id===phrase.id));
 const status=document.createElement('span');status.className='list-star';status.textContent=(progress.done.includes(p.id)?'✓ ':'')+(progress.hard.includes(p.id)?'★':'');status.setAttribute('aria-label',progress.done.includes(p.id)?'Пройдено':'');
 row.append(no,text,status);return row;
}));if(activeKey){const target=[...document.querySelectorAll('[data-focus-key]')].find(b=>b.dataset.focusKey===activeKey);target?.focus();}}
function toggleProgress(key){const ids=progress[key];const i=ids.indexOf(phrase.id);if(i===-1)ids.push(phrase.id);else ids.splice(i,1);persist();if(hardOnly&&!progress.hard.includes(phrase.id)){const next=visiblePhrases()[0];if(next){changePhrase(next);return;}player.stop();}render();}
$('mark-hard').addEventListener('click',()=>toggleProgress('hard'));$('mark-done').addEventListener('click',()=>toggleProgress('done'));
$('hard-filter').addEventListener('click',()=>{hardOnly=!hardOnly;const first=visiblePhrases()[0];if(first)changePhrase(first);else{player.stop();render();}});
$('toggle-english').addEventListener('click',()=>{hideEnglish=!hideEnglish;render();});$('toggle-translation').addEventListener('click',()=>{hideTranslation=!hideTranslation;render();});
document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{player.stop();mode=button.dataset.mode;resetWords();render();}));
function stepPhrase(direction){
 const items=visiblePhrases();
 const index=items.findIndex(item=>item.id===phrase.id);
 const next=items[index+direction];
 if(next){changePhrase(next);return;}
 const adjacent=blocks[blocks.indexOf(block)+direction];
 if(!hardOnly&&adjacent) changePhrase(direction<0?adjacent.phrases.at(-1):adjacent.phrases[0]);
}
$('previous').addEventListener('click',()=>stepPhrase(-1));
$('next').addEventListener('click',()=>stepPhrase(1));
function formatClipTime(time){const minutes=Math.floor(time/60);return minutes+':'+(time%60).toFixed(2).padStart(5,'0').replace('.',',');}
function playCurrent(){playingScene=false;player.playClip(phrase.start,phrase.end,Number($('speed').value));}
$('play-scene').addEventListener('click',()=>{playingScene=true;player.playClip(block.start,block.end,Number($('speed').value));});
$('play-phrase').addEventListener('click',playCurrent);$('phrase-position').addEventListener('click',playCurrent);$('play-clip').addEventListener('click',playCurrent);$('stop-clip').addEventListener('click',()=>{player.stop();$('player-status').textContent='Пауза. Повторите фразу вслух или прослушайте ещё раз.';});$('speed').addEventListener('change',()=>player.setRate(Number($('speed').value)));
$('check-answer').addEventListener('click',()=>{const ok=checkOrder(phrase.en,selected.map(w=>w.text));$('answer-feedback').textContent=ok?'Верно! Теперь произнесите фразу вслух.':selected.length<bank.length?'Добавьте все слова, затем проверьте ответ.':'Пока не совсем. Измените порядок слов и попробуйте ещё раз.';$('answer-feedback').classList.toggle('correct',ok);});$('reset-answer').addEventListener('click',resetWords);
$('help-open').addEventListener('click',()=>$('help-dialog').showModal());for(const id of ['help-close','help-start'])$(id).addEventListener('click',()=>$('help-dialog').close());for(const id of ['reset-progress','reset-progress-mobile'])$(id).addEventListener('click',()=>$('reset-dialog').showModal());$('reset-cancel').addEventListener('click',()=>$('reset-dialog').close());$('reset-confirm').addEventListener('click',()=>{progress={done:[],hard:[]};hardOnly=false;persist();$('reset-dialog').close();changePhrase(blocks[0].phrases[0]);});
attachWordReorder($('answer-zone'),(from,to)=>{selected=moveWord(selected,from,to);$('answer-feedback').textContent='';$('answer-feedback').classList.remove('correct');renderWords(selected[to].index);$('word-order-status').textContent='Слово «'+selected[to].text+'» на позиции '+(to+1)+' из '+selected.length;});
resetWords();render();

window.addEventListener('pagehide',()=>player.stop());
