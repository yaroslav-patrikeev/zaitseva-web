'use strict';
(()=>{
 const choiceKey='zaitsev-storage-choice',holidayKey='zaitsev-holiday-2027';
 const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
 const remove=k=>{try{localStorage.removeItem(k)}catch{}};
 let choice=get(choiceKey);
 if(!['necessary','preferences'].includes(choice))choice=null;
 if(choice!=='preferences')remove(holidayKey);
 window.zaitsevPrivacy={
  readHoliday:()=>choice==='preferences'?get(holidayKey):null,
  saveHoliday:v=>{if(choice==='preferences')put(holidayKey,v)}
 };
 const banner=document.createElement('section');
 banner.className='cookie-panel';banner.id='cookie-settings';banner.setAttribute('aria-label','Настройки cookie и локального хранения');banner.hidden=true;
 banner.innerHTML='<div class="cookie-copy"><strong>Cookie и настройки сайта</strong><p>Запоминаем только твой выбор. По желанию — настройку праздничного оформления. Аналитические и рекламные счётчики в коде сайта не подключены. <a href="privacy.html">Подробнее</a></p></div><div class="cookie-actions"><button type="button" class="btn outline" data-choice="necessary">Только необходимые</button><button type="button" class="btn primary" data-choice="preferences">Разрешить настройки</button></div>';
 document.body.append(banner);
 let trigger=null;
 const open=()=>{banner.hidden=false;banner.querySelector('button').focus({preventScroll:true})};
 const close=()=>{banner.hidden=true;if(trigger?.isConnected)trigger.focus({preventScroll:true});trigger=null};
 banner.querySelectorAll('button[data-choice]').forEach(button=>button.addEventListener('click',()=>{
  choice=button.dataset.choice;put(choiceKey,choice);if(choice==='necessary')remove(holidayKey);
  window.dispatchEvent(new Event('zaitsev-storage-change'));close();
 }));
 document.querySelectorAll('[data-cookie-open]').forEach(button=>button.addEventListener('click',()=>{trigger=button;open()}));
 if(!choice)banner.hidden=false;
})();
