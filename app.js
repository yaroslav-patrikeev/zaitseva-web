'use strict';
const $=(s,root=document)=>root.querySelector(s); const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const create=(tag,cls,text)=>{const e=document.createElement(tag); if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const num=v=>v.toLocaleString('ru-RU',{maximumFractionDigits:2});
function lifts(c){const wrap=create('div','lifts'); const max=Math.max(...c.lifts.flatMap(x=>[x[1]||0,x[2]]),1); for(const [name,old,v] of c.lifts){let row=create('div','lift'),line=create('div','line');line.append(create('span','',name),create('b','',`${old!==null?num(old)+' → ':''}${num(v)} кг`));let bar=create('div','bar');bar.setAttribute('aria-hidden','true');if(old!==null&&old<=v){let b=create('span','initial');b.style.width=`${old/max*100}%`;bar.append(b);let g=create('span','current');g.style.width=`${(v-old)/max*100}%`;bar.append(g)}else{let g=create('span','current');g.style.width=`${v/max*100}%`;bar.append(g)}row.append(line,bar);wrap.append(row)}return wrap}
let filter='all',expanded=false,previousTrigger;
const grid=$('#casegrid'),more=$('#morecases'),dialog=$('#case-dialog');
const assetsNew='assets/new/';
const compactHome=document.body.classList.contains('compact-home');
function mediaFigure(v,author){
 const f=create('figure','videofigure');
 const video=document.createElement('video');video.controls=true;video.preload='none';video.playsInline=true;video.poster=assetsNew+v.file+'.jpg';video.src=assetsNew+v.file+'.mp4';video.setAttribute('aria-label',(author?author+' — ':'')+v.title);
 video.addEventListener('play',()=>$$('video').filter(x=>x!==video).forEach(x=>x.pause()));
 const caption=create('figcaption');caption.append(create('strong','',v.title));if(author)caption.append(create('span','',author));
 f.append(video,caption);return f;
}
function casePhoto(c){const img=create('img','casephoto');img.src=assetsNew+c.photo;img.alt=c.name+' — фотография';img.loading='lazy';return img}
function card(c){
 const art=create('article','case');
 if(compactHome){
  const summary={
   'Самсонов Алексей':{tag:'6 месяцев · с перерывами',stat:'+137,5 кг',label:'Прирост суммы тренировочных максимумов в трёх упражнениях.',context:'Серебро московского первенства по жиму — 115 кг.'},
   'Велес':{tag:'Жим лёжа · Тренировки',stat:'+40 кг',label:'Прирост результата в жиме',context:'По данным тренера и тренировочному дневнику.'},
   'Любомудрова Татьяна':{tag:'Онлайн · Подготовка к соревнованиям',stat:'315 кг',label:'+ КМС в троеборье',context:'1-е место на первенстве Москвы по жиму — 67,5 кг.'},
   'Коньякова Анна':{tag:'Год · очно',stat:'7 призовых мест',label:'+ I взрослый разряд',context:'Освоила присед с нуля. Бронза в троеборье — 297,5 кг.'}
  }[c.name];
  art.append(create('p','casetag',summary.tag),create('h3','',c.name));
  if(c.photo)art.append(casePhoto(c));
  else if(c.name==='Велес'){
   const metric=create('div','casephoto case-lift-visual');metric.append(lifts(c));art.append(metric);
  }
  art.append(create('div','bigstat',summary.stat),create('p','statlabel'+(c.rank==='label'?' rank-highlight':''),summary.label),create('p','casecontext',summary.context));
 }else{
  art.append(create('div','casetag',c.tag),create('h3','',c.name+(c.age?' · '+c.age:'')));if(c.subtitle)art.append(create('p','case-subtitle',c.subtitle));if(c.category)art.append(create('span','category',c.category));if(c.photo)art.append(casePhoto(c));art.append(create('div','bigstat'+(c.rank==='stat'?' rank-stat':''),c.stat),create('p','statlabel'+(c.rank==='label'?' rank-highlight':''),c.label),lifts(c),create('p','casecontext',c.preview||c.context));if(c.reviews.length)art.append(create('blockquote','',c.reviews[0].text));if(c.videos?.some(v=>typeof v==='object'&&v.file))art.append(create('span','video-note','Видео в подробной истории'));
 }
 const button=create('button','btn darkbtn','Подробнее о кейсе');button.type='button';button.addEventListener('click',()=>openCase(c,button));art.append(button);return art;
}
function render(){
 if(!grid)return;
 const shown=compactHome?[CASES[0],CASES[1],CASES[2],CASES[3]]:CASES.filter(c=>filter==='all'||c.filters.includes(filter));
 grid.replaceChildren(...shown.map(card));
}
$$('.filter').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.filter;$$('.filter').forEach(x=>{x.classList.toggle('active',x===button);x.setAttribute('aria-pressed',String(x===button))});render()}));
function openCase(c,trigger){previousTrigger=trigger;const body=$('#dialog-body');body.replaceChildren(create('p','eyebrow',c.tag));const title=create('h2','dialog-title',c.name+(c.age?' · '+c.age:''));title.id='dialog-title';body.append(title);if(c.subtitle)body.append(create('p','case-subtitle',c.subtitle));if(c.category)body.append(create('p','muted',c.category));if(c.photo)body.append(casePhoto(c));body.append(create('div','dialog-stat'+(c.rank==='stat'?' rank-stat':''),c.stat),create('p','statlabel'+(c.rank==='label'?' rank-highlight':''),c.label));const ll=create('div','dialog-lifts');ll.append(lifts(c));body.append(ll);const story=create('div','dialog-block');story.append(create('h3','','История спортсмена'),create('p','',c.history),create('p','',c.context));body.append(story);if(c.photos?.length){const pp=create('div','dialog-block');pp.append(create('h3','','Фотогалерея'));const gallery=create('div','case-gallery');for(const photo of c.photos){const f=create('figure'),i=create('img');i.src=assetsNew+photo.file;i.alt=photo.title;i.loading='lazy';f.append(i,create('figcaption','',photo.title));gallery.append(f)}pp.append(gallery);body.append(pp)}if(c.reviews.length){const rr=create('div','dialog-block');rr.append(create('h3','','Отзывы'));for(const r of c.reviews){let b=create('blockquote','','«'+r.text+'»');b.append(create('p','muted',r.source));rr.append(b)}body.append(rr)}if(c.videos?.length){const vv=create('div','dialog-block');vv.append(create('h3','','Видео'));for(const v of c.videos){if(typeof v==='object'&&v.file){vv.append(mediaFigure(v,c.name))}else{const s=create('div','video-slot');let div=create('div');div.append(create('span','',typeof v==='string'?v:v.title),create('small','','Видео будет добавлено'));s.append(div);vv.append(s)}}body.append(vv)}const go=create('a','btn primary','Обсудить свою цель');go.href=compactHome?'#signup':'index.html#signup';go.addEventListener('click',()=>dialog.close());body.append(go);dialog.showModal();document.body.classList.add('dialog-open');$('#close-dialog').focus()}
$('#close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});dialog.addEventListener('close',()=>{$$('video',dialog).forEach(v=>v.pause());document.body.classList.remove('dialog-open');if(previousTrigger?.isConnected)previousTrigger.focus({preventScroll:true})});
const allReviews=REVIEWS;
const seenQuotes=new Set();
for(const review of allReviews){if(seenQuotes.has(review.text))continue;seenQuotes.add(review.text);const a=create('article');if(review.date.includes('Профи.ру'))a.append(create('div','stars','★★★★★'));a.append(create('p','','«'+review.text+'»'));if(review.note)a.append(create('p','review-note',review.note));a.append(create('span','reviewauthor',review.name),create('span','muted',review.date));$('#reviews')?.append(a)}
const videoGallery=$('#teamvideos');
for(const c of CASES){for(const v of c.videos||[]){if(videoGallery&&typeof v==='object'&&v.file)videoGallery.append(mediaFigure(v,c.name))}}
if(videoGallery)videoGallery.append(mediaFigure({title:'Тренировочные подходы',file:'training'},'Команда'));
for(const button of $$('[data-scroll]')){button.addEventListener('click',()=>{const el=document.getElementById(button.dataset.scroll);const child=el.firstElementChild;if(!child)return;const step=child.getBoundingClientRect().width+16;el.scrollBy({left:Number(button.dataset.dir)*step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})})}
for(const v of $$('video')){v.addEventListener('play',()=>$$('video').filter(x=>x!==v).forEach(x=>x.pause()))}

const menu=$('.menu-toggle'),nav=$('.sitehead nav');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Закрыть':'Меню'});$$('a',nav).forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Меню'}));
$$('.plan').forEach(button=>button.addEventListener('click',()=>{$('#format').value=button.dataset.plan;$('#signup').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});$('#format').focus({preventScroll:true})}));
const signupForm=$('#signup-form'),prepareDraft=$('#prepare-draft');
if(signupForm&&prepareDraft){
 signupForm.addEventListener('submit',e=>e.preventDefault());
 prepareDraft.disabled=false;
 prepareDraft.addEventListener('click',()=>{if(!signupForm.reportValidity())return;$('#draft-text').value=`Здравствуйте! Хочу записаться на тренировку.\nЦель: ${$('#goal').value}\nФормат: ${$('#format').value}`;$('#draft').hidden=false;$('#copy-status').textContent='';$('#draft-text').focus()});
 signupForm.addEventListener('change',()=>{$('#draft').hidden=true});
}
$('#copy-draft')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#draft-text').value);$('#copy-status').textContent='Текст скопирован.'}catch(e){$('#draft-text').select();$('#copy-status').textContent='Выделили текст. Скопируй его вручную.'}});render();

// Сезон в Зеленограде, независимо от часового пояса посетителя.
// Декабрь — наступающий год; январь — текущий; февраль–ноябрь — спортивный декор.
function seasonalTheme(date=new Date()){
 const parts=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',year:'numeric',month:'numeric'}).formatToParts(date);
 const year=Number(parts.find(p=>p.type==='year').value);
 const month=Number(parts.find(p=>p.type==='month').value);
 return month===12?{mode:'winter',greeting:`С наступающим ${year+1} годом!`}:month===1?{mode:'winter',greeting:`С ${year} годом!`}:{mode:'sport',greeting:'К новым личным рекордам!'};
}
const holidayToggle=document.getElementById('holiday-toggle');
let holidayEnabled=window.zaitsevPrivacy?.readHoliday()!=='off';
function setHoliday(enabled,save=false){
 holidayEnabled=enabled;document.body.classList.toggle('holiday-off',!enabled);holidayToggle?.setAttribute('aria-pressed',String(enabled));
 if(save)window.zaitsevPrivacy?.saveHoliday(enabled?'on':'off');
}
let lastSeason='';
function refreshSeason(){
 const season=seasonalTheme();const key=season.mode+season.greeting;
 if(key===lastSeason)return;
 lastSeason=key;document.body.classList.toggle('season-sport',season.mode==='sport');
 const greeting=document.querySelector('.holiday-greeting');if(greeting)greeting.textContent=season.greeting;
 const symbols=season.mode==='sport'?['🥕','🏅','🥕']:['✦','❄','✦'];
 document.querySelectorAll('.holiday-divider,.mascot-holiday').forEach(el=>el.querySelectorAll('span').forEach((span,i)=>span.textContent=symbols[i]||''));
}
refreshSeason();setHoliday(holidayEnabled);
holidayToggle?.addEventListener('click',()=>setHoliday(!holidayEnabled,true));
window.addEventListener('zaitsev-storage-change',()=>window.zaitsevPrivacy?.saveHoliday(holidayEnabled?'on':'off'));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshSeason()});
setInterval(refreshSeason,30000);
