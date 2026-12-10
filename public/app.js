
(function(){
var cfg=null;
function normalize(c){
  if(!('audio' in c)) c.audio=null;
  c.photos=(c.photos||[]).map(function(p){ return {src:p.src,caption:p.caption||'',type:p.type==='video'?'video':'photo'}; });
  c.moments=c.moments||[]; c.letter=c.letter||[]; c.theme=c.theme||{};
  if(!c.theme.env||c.theme.env==='#d77a8b') c.theme.env='#c4838c';
  if(c.theme.bg==='#fbe3ea'&&c.theme.bg2==='#f7cfda'){ c.theme.bg='#fcdee8'; c.theme.bg2='#fee8ef'; }
  if(c.replyEnabled==null) c.replyEnabled=true;
  if(!c.replyTitle) c.replyTitle='عايزة تقوليلي حاجة؟';
  return c;
}
function getJSON(u){ return fetch(u,{cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }); }
function loadCfg(){
  return getJSON('/api/config').then(function(d){ if(!
(function(){
var cfg=null;
function normalize(c){
  if(!('audio' in c)) c.audio=null;
  c.photos=(c.photos||[]).map(function(p){ return {src:p.src,caption:p.caption||'',type:p.type==='video'?'video':'photo'}; });
  c.moments=c.moments||[]; c.letter=c.letter||[]; c.theme=c.theme||{};
  if(!c.theme.env||c.theme.env==='#d77a8b') c.theme.env='#c4838c';
  if(c.theme.bg==='#fbe3ea'&&c.theme.bg2==='#f7cfda'){ c.theme.bg='#fcdee8'; c.theme.bg2='#fee8ef'; }
  if(c.replyEnabled==null) c.replyEnabled=true;
  if(!c.replyTitle) c.replyTitle='عايزة تقوليلي حاجة؟';
  return c;
}
function getJSON(u){ return fetch(u,{cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }); }
function loadCfg(){
  return getJSON('/api/config').then(function(d){ if(!d.cfg) throw new Error('empty'); return d.cfg; })
    .catch(function(){ return getJSON('/seed.json'); }).then(normalize);
}
var PW_KEY='gift-dash-pw';
function pwGet(){ try{ return sessionStorage.getItem(PW_KEY)||''; }catch(e){ return ''; } }
function pwSet(v){ try{ if(v) sessionStorage.setItem(PW_KEY,v); else sessionStorage.removeItem(PW_KEY); }catch(e){} }
function api(path,opt){
  opt=opt||{}; var hd=opt.headers||{}; if(opt.pw) hd['x-password']=opt.pw;
  return fetch('/api'+path,{method:opt.method||'GET',headers:hd,body:opt.body,cache:'no-store'});
}

function h(tag,props){
  var e=document.createElement(tag);
  for(var k in (props||{})){ var v=props[k];
    if(k==='class')e.className=v;
    else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);
    else e.setAttribute(k,v); }
  Array.prototype.slice.call(arguments,2).forEach(function add(c){
    if(c==null||c===false)return;
    if(Array.isArray(c))return c.forEach(add);
    e.append(c.nodeType?c:document.createTextNode(c)); });
  return e;
}

/* ---------- build the document that gets published ---------- */
function buildDoc(){
  var css=document.getElementById('css').textContent;
  var tpl=document.getElementById('tpl-gift').innerHTML;
  var src=document.getElementById('code-src').textContent;
  var json=JSON.stringify(cfg).replace(/</g,'\\u003c');
  return '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>'+RESET+'</style></head><body>'
   +HEAD+'<style id="css">'+css+'</style>\n\n<template id="tpl-gift">'+tpl+'</template>\n\n<div id="app"></div>\n\n'
   +'<script id="cfg" type="application/json">'+json+END+'\n\n'
   +'<script id="code-src" type="text/plain">'+src+END+'\n\n'
   +'<script id="boot">'+BOOT+END+'\n\n</body></html>';
}

/* ---------- gift page ---------- */
function applyTheme(el,t){
  el.style.setProperty('--bg',t.bg); el.style.setProperty('--bg2',t.bg2);
  el.style.setProperty('--rose',t.accent); el.style.setProperty('--ink',t.text); if(t.env) el.style.setProperty('--env',t.env);
}
function mountGift(host,c,overlay){
  var root=h('div',{class:'giftroot'+(overlay?' overlay':'')});
  root.innerHTML=document.getElementById('tpl-gift').innerHTML;
  host.append(root); applyTheme(root,c.theme);
  var r=function(n){return root.querySelector('[data-r="'+n+'"]');};
  var timers=[];
  var audio=null, snd=r('snd');
  if(c.audio&&c.audio.src){ audio=new Audio(c.audio.src); audio.loop=true; audio.preload='auto'; }
  function syncSnd(){ snd.classList.toggle('off',!audio||audio.paused); }
  if(audio){
    snd.addEventListener('click',function(){ if(audio.paused){ audio.play().catch(function(){}); } else { audio.pause(); } });
    audio.addEventListener('play',syncSnd); audio.addEventListener('pause',syncSnd);
  }
  if(c.theme.petals!==false){ var p=r('petals');
    for(var i=0;i<14;i++){ var e=document.createElement('i');
      e.style.left=Math.random()*100+'%'; e.style.fontSize=(10+Math.random()*12)+'px'; e.style.animationDuration=(11+Math.random()*12)+'s'; e.style.animationDelay=(-Math.random()*20)+'s';
      p.appendChild(e);} }
  r('gateTitle').textContent=c.gateTitle; r('gateSub').textContent=c.gateSub;
  r('to').textContent=c.to;
  c.letter.forEach(function(t){ r('letter').appendChild(h('p',null,t)); });
  r('final').textContent=c.final; r('again').textContent=c.againBtn;
  r('photosTitle').textContent=c.photosTitle; r('tap').textContent=c.tapHint;
  r('countTitle').textContent=c.countTitle; r('momentsTitle').textContent=c.momentsTitle;

  /* moments */
  if(!c.moments.length) r('momentsSec').hidden=true;
  c.moments.forEach(function(m){
    var box=h('div',{class:'box'},h('div',{class:'t'},m.title));
    if(m.date) box.append(h('div',{class:'d'},'— '+m.date));
    r('tl').append(h('li',null,box));
  });

  /* photos (and video) */
  if(!c.photos.length) r('photosSec').hidden=true;
  var stack=r('stack'), order=c.photos.map(function(_,i){return i;});
  var cards=c.photos.map(function(ph){
    var img;
    if(ph.type==='video'&&ph.src){ img=h('video',{muted:'',loop:'',playsinline:'',autoplay:'',preload:'auto'}); img.src=ph.src; img.play().catch(function(){}); }
    else { img=h('div',{class:'img'}); if(ph.src) img.style.backgroundImage='url("'+ph.src+'")'; else img.textContent='♥'; }
    var card=h('div',{class:'photo'},img,h('div',{class:'cap'},ph.caption||'')); stack.append(card); return card; });
  function layout(){ order.forEach(function(idx,pos){ var cd=cards[idx], rot=pos===0?0:(pos%2?4:-4)*Math.min(pos,2)*.7;
    cd.style.zIndex=cards.length-pos; cd.style.transform='translateY('+(pos*6)+'px) rotate('+rot+'deg)'; cd.style.opacity=pos>2?0:1; }); }
  stack.addEventListener('click',function(){ order.push(order.shift()); layout(); }); layout();
  if(cards.length<2) r('tap').hidden=true;

  /* counter */
  var since=new Date(c.since);
  if(isNaN(since)) r('countSec').hidden=true;
  else {
    r('since').textContent='since '+since.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+(c.sinceNote?' — '+c.sinceNote:'');
    var box=r('count'); for(var k=0;k<4;k++) box.append(h('div'));
    var tick=function(){ var s=Math.max(0,Math.floor((Date.now()-since)/1000));
      var d=Math.floor(s/86400); s%=86400; var hh=Math.floor(s/3600); s%=3600; var m=Math.floor(s/60); s%=60;
      [[d,'يوم'],[hh,'ساعة'],[m,'دقيقة'],[s,'ثانية']].forEach(function(v,i){ box.children[i].innerHTML='<b>'+v[0]+'</b><span>'+v[1]+'</span>'; }); };
    tick(); timers.push(setInterval(tick,1000));
  }

  /* reply */
  if(!c.replyEnabled){ r('replySec').hidden=true; }
  else {
    r('replyTitle').textContent=c.replyTitle;
    var sentFlag=false;
    try{ sentFlag=sessionStorage.getItem('gift_replied')==='1'; }catch(e){}
    var rf=r('replyForm'), rt=r('replyText'), rb=r('replyBtn'), rn=r('replyNote');
    if(sentFlag){ rf.hidden=true; rn.textContent='اتبعت ♥ شكراً.'; }
    rf.addEventListener('submit',function(ev){
      ev.preventDefault();
      var val=rt.value.trim(); if(!val) return;
      rb.disabled=true; rn.textContent='بيتبعت…';
      api('/replies',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:val})})
        .then(function(r){ rb.disabled=false;
          if(!r.ok){ rn.textContent='حصلت مشكلة. جرب تاني.'; return; }
          rf.hidden=true; rn.textContent='اتبعت ♥ شكراً.';
          try{ sessionStorage.setItem('gift_replied','1'); }catch(e){}
        }).catch(function(){ rb.disabled=false; rn.textContent='مفيش اتصال بالسيرفر دلوقتي.'; });
    });
  }

  /* gate */
  var tries=0, scroller=overlay?root:window;
  r('f').addEventListener('submit',function(ev){
    ev.preventDefault();
    var val=r('w').value.trim().toLowerCase();
    if(val===String(c.secret).trim().toLowerCase()){
      r('hint').textContent=''; r('env').classList.add('open');
      if(audio){ audio.currentTime=0; audio.play().catch(function(){}); snd.hidden=false; syncSnd(); }
      setTimeout(function(){ r('gate').classList.add('out'); r('main').classList.add('show'); scroller.scrollTo(0,0);
        setTimeout(function(){ r('gate').style.display='none'; },700); },1300);
    } else {
      tries++; var f=r('f'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
      r('hint').textContent= tries>=2 ? c.hint : c.wrongMsg;
    }
  });
  r('again').addEventListener('click',function(){
    r('main').classList.remove('show'); r('gate').style.display='';
    requestAnimationFrame(function(){ r('gate').classList.remove('out'); r('env').classList.remove('open'); r('w').value=''; scroller.scrollTo(0,0); });
  });
  return {root:root,destroy:function(){ timers.forEach(clearInterval); if(audio){ audio.pause(); audio.removeAttribute('src'); audio.load(); } root.remove(); }};
}

/* ---------- dashboard ---------- */
function compress(file,max){
  return new Promise(function(res,rej){
    var u=URL.createObjectURL(file), im=new Image();
    im.onload=function(){
      var w=im.naturalWidth, hh=im.naturalHeight, k=Math.min(1,max/Math.max(w,hh)); w=Math.round(w*k); hh=Math.round(hh*k);
      var cv=document.createElement('canvas'); cv.width=w; cv.height=hh; cv.getContext('2d').drawImage(im,0,0,w,hh);
      URL.revokeObjectURL(u); res(cv.toDataURL('image/jpeg',.82)); };
    im.onerror=function(){ URL.revokeObjectURL(u); rej(new Error('bad image')); };
    im.src=u; });
}
function mountDash(host,pw,onLogout){
  var wrap=h('div',{class:'dashwrap'}); host.append(wrap);
  var dirtyFlag=false, saving=false, preview=null;
  var SAVE_LABEL='حفظ ونشر';
  var st=h('div',{class:'st'}), saveBtn=h('button',{class:'btn pri',onclick:save},SAVE_LABEL);
  function setSt(t){ st.textContent=t; }
  function sizeNote(){ return ''; }
  function dirty(){ dirtyFlag=true; setSt('فيه تعديلات لسه متحفظتش.'); saveBtn.textContent=SAVE_LABEL+' •'; }

  function txt(label,key,o){ o=o||{};
    var i=h('input',{type:'text',dir:o.ltr?'ltr':'auto'}); if(o.ltr) i.classList.add('ltr'); i.value=cfg[key];
    i.addEventListener('input',function(){ cfg[key]=i.value; dirty(); });
    return h('label',{class:'fld'},h('span',{class:'lab'},label),i,o.hint?h('small',null,o.hint):null); }

  /* photos list */
  var photoList=h('div');
  function renderPhotos(){
    photoList.innerHTML='';
    if(!cfg.photos.length) photoList.append(h('div',{class:'empty'},'لسه مفيش صور أو فيديو. اضغط "إضافة". لو سيبتها فاضية القسم هيختفي.'));
    cfg.photos.forEach(function(ph,i){
      var th; if(ph.type==='video'){ th=h('div',{class:'thumb vid'},'🎬'); } else { th=h('div',{class:'thumb'}); if(ph.src) th.style.backgroundImage='url("'+ph.src+'")'; }
      var cap=h('input',{type:'text',placeholder:'تعليق تحت الصورة أو الفيديو'}); cap.value=ph.caption||'';
      cap.addEventListener('input',function(){ ph.caption=cap.value; dirty(); });
      var mv=function(d){ return function(){ var j=i+d; if(j<0||j>=cfg.photos.length)return; var t=cfg.photos[i]; cfg.photos[i]=cfg.photos[j]; cfg.photos[j]=t; dirty(); renderPhotos(); }; };
      photoList.append(h('div',{class:'row'},th,h('div',{class:'cols'},cap),
        h('div',{class:'acts'},h('button',{class:'mini',type:'button','aria-label':'فوق',onclick:mv(-1)},'↑'),h('button',{class:'mini',type:'button','aria-label':'تحت',onclick:mv(1)},'↓'),
          h('button',{class:'mini del',type:'button','aria-label':'احذف',onclick:function(){ cfg.photos.splice(i,1); dirty(); renderPhotos(); }},'✕'))));
    });
  }
  var fileIn=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime',multiple:'',hidden:'',id:'photoFiles'});
  fileIn.addEventListener('change',async function(){
    var files=Array.prototype.slice.call(fileIn.files); fileIn.value='';
    for(var n=0;n<files.length;n++){
      var f=files[n], isVideo=/^video\//.test(f.type);
      if(isVideo&&f.size>4*1048576){ setSt('الفيديو "'+f.name+'" كبير ('+(f.size/1048576).toFixed(1)+' MB). الحد الأقصى 4 MB.'); continue; }
      setSt('بيجهز '+(isVideo?'الفيديو':'الصورة')+' '+(n+1)+' من '+files.length+'…');
      try{
        if(isVideo){
          var src=await new Promise(function(res,rej){ var fr=new FileReader(); fr.onload=function(){ res(String(fr.result)); }; fr.onerror=function(){ rej(new Error('read')); }; fr.readAsDataURL(f); });
          cfg.photos.push({src:src,caption:'',type:'video'});
        } else { var src2=await compress(f,1100); cfg.photos.push({src:src2,caption:'',type:'photo'}); }
      } catch(e){ setSt('الملف "'+f.name+'" مش مدعوم.'); }
    }
    dirty(); renderPhotos();
  });

  /* moments list */
  var momList=h('div');
  function renderMoments(){
    momList.innerHTML='';
    if(!cfg.moments.length) momList.append(h('div',{class:'empty'},'مفيش لحظات. القسم هيختفي.'));
    cfg.moments.forEach(function(m,i){
      var t=h('input',{type:'text',placeholder:'اللحظة (مثلاً: أول خروجة لينا)'}); t.value=m.title;
      var d=h('input',{type:'text',dir:'ltr',placeholder:'التاريخ (مثلاً: 8 October 2025)'}); d.classList.add('ltr'); d.value=m.date||'';
      t.addEventListener('input',function(){ m.title=t.value; dirty(); }); d.addEventListener('input',function(){ m.date=d.value; dirty(); });
      var mv=function(dd){ return function(){ var j=i+dd; if(j<0||j>=cfg.moments.length)return; var x=cfg.moments[i]; cfg.moments[i]=cfg.moments[j]; cfg.moments[j]=x; dirty(); renderMoments(); }; };
      momList.append(h('div',{class:'row'},h('div',{class:'cols'},t,d),
        h('div',{class:'acts'},h('button',{class:'mini',type:'button','aria-label':'فوق',onclick:mv(-1)},'↑'),h('button',{class:'mini',type:'button','aria-label':'تحت',onclick:mv(1)},'↓'),
          h('button',{class:'mini del',type:'button','aria-label':'احذف',onclick:function(){ cfg.moments.splice(i,1); dirty(); renderMoments(); }},'✕'))));
    });
  }

  var audioBox=h('div');
  function renderAudio(){
    audioBox.innerHTML='';
    if(cfg.audio&&cfg.audio.src){
      var pl=h('audio',{controls:'',preload:'metadata'}); pl.src=cfg.audio.src; pl.style.width='100%';
      audioBox.append(h('div',{class:'row'},h('div',{class:'cols'},h('div',null,'🎵 '+cfg.audio.name+' ('+(cfg.audio.size/1048576).toFixed(1)+' MB)'),pl),
        h('div',{class:'acts'},h('button',{class:'mini del',type:'button','aria-label':'احذف الصوت',onclick:function(){ cfg.audio=null; dirty(); renderAudio(); }},'✕'))));
    } else audioBox.append(h('div',{class:'empty'},'مفيش صوت. الهدية هتفتح من غير موسيقى.'));
  }
  var audioIn=h('input',{type:'file',accept:'.mp3,.mp4,.m4a,.aac,.wav,.ogg,audio/*,video/mp4',hidden:'',id:'audioFile'});
  audioIn.addEventListener('change',function(){
    var f=audioIn.files[0]; audioIn.value=''; if(!f) return;
    if(f.size>4*1048576){ setSt('الملف كبير ('+(f.size/1048576).toFixed(1)+' MB). الحد الأقصى 4 MB. اقصّه أو صغّره وجرب تاني.'); return; }
    setSt('بيجهز الصوت…');
    var fr=new FileReader();
    fr.onload=function(){ var src=String(fr.result);
      if(/^data:(;|application\/octet-stream)/.test(src)) src=src.replace(/^data:[^;]*;/,/\.mp4$/i.test(f.name)?'data:video/mp4;':'data:audio/mpeg;');
      cfg.audio={src:src,name:f.name,size:f.size}; dirty(); renderAudio(); };
    fr.onerror=function(){ setSt('مقدرتش أقرا الملف.'); };
    fr.readAsDataURL(f);
  });

  var letter=h('textarea',{id:'letterText'}); letter.value=cfg.letter.join('\n');
  letter.addEventListener('input',function(){ cfg.letter=letter.value.split('\n').map(function(s){return s.trim();}).filter(Boolean); dirty(); });
  var since=h('input',{type:'datetime-local',dir:'ltr',id:'sinceAt'}); since.classList.add('ltr'); since.value=cfg.since;
  since.addEventListener('input',function(){ cfg.since=since.value; dirty(); });

  var replyOn=h('input',{type:'checkbox',id:'replyOn'}); replyOn.checked=cfg.replyEnabled!==false;
  replyOn.addEventListener('change',function(){ cfg.replyEnabled=replyOn.checked; dirty(); });
  var replyTitleInp=txt('السؤال اللي هي هتشوفه','replyTitle');
  var replyList=h('div',{class:'empty'},'بيتحمّل…');
  function renderReplies(){
    api('/replies',{pw:pw}).then(function(r){
      replyList.innerHTML='';
      if(r.status===401){ replyList.append(h('div',{class:'empty'},'لازم تدخل تاني عشان تشوف الردود.')); return; }
      if(!r.ok){ replyList.append(h('div',{class:'empty'},'معرفتش أجيب الردود.')); return; }
      return r.json().then(function(d){
        replyList.innerHTML='';
        if(!d.replies.length){ replyList.append(h('div',{class:'empty'},'لسه مفيش ردود.')); return; }
        d.replies.forEach(function(row){
          var when=new Date(row.at).toLocaleString('ar-EG',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
          replyList.append(h('div',{class:'row'},h('div',{class:'cols'},h('div',null,row.text),h('small',null,when)),
            h('div',{class:'acts'},h('button',{class:'mini del',type:'button','aria-label':'احذف',onclick:function(){
              api('/replies?id='+encodeURIComponent(row.id),{method:'DELETE',pw:pw}).then(renderReplies); }},'✕'))));
        });
      });
    }).catch(function(){ replyList.innerHTML=''; replyList.append(h('div',{class:'empty'},'مفيش اتصال.')); });
  }

  function color(label,key){ var i=h('input',{type:'color'}); i.value=cfg.theme[key];
    i.addEventListener('input',function(){ cfg.theme[key]=i.value; dirty(); }); return h('label',null,i,label); }
  var pet=h('input',{type:'checkbox',id:'petalsOn'}); pet.checked=cfg.theme.petals!==false;
  pet.addEventListener('change',function(){ cfg.theme.petals=pet.checked; dirty(); });

  var linkUrl=location.origin+'/';
  var copyBtn=h('button',{class:'btn',type:'button',onclick:function(){
    var done=function(){ copyBtn.textContent='اتنسخ ✓'; setTimeout(function(){ copyBtn.textContent='نسخ'; },1500); };
    try{ navigator.clipboard.writeText(linkUrl).then(done,function(){ setSt('انسخ الرابط يدوي من الخانة.'); }); }catch(e){ setSt('انسخ الرابط يدوي من الخانة.'); } }},'نسخ');

  function card(title,desc){ return h('section',{class:'dcard'},h('h2',null,title),desc?h('p',{class:'dd'},desc):null); }
  function add(c){ var kids=Array.prototype.slice.call(arguments,1); kids.forEach(function(k){ c.append(k); }); return c; }

  wrap.append(h('div',{class:'bar'},h('h1',null,'لوحة التحكم'),
      h('button',{class:'btn',type:'button',onclick:openPreview},'معاينة'),saveBtn,h('button',{class:'btn',type:'button',onclick:function(){ pwSet(''); onLogout(); }},'خروج'),st),
    h('div',{class:'dwrap'},
      add(card('رابط الموقع','ده الرابط اللي بتبعته. اللي بيفتحه بيشوف الهدية بس. أي تعديل بتحفظه هنا بيظهر على طول لأي حد يفتح الرابط أو يعمل تحديث للصفحة.'),
        h('div',{class:'linkbox'},h('code',null,linkUrl),copyBtn)),
      add(card('الظرف (الشاشة الأولى)'),
        h('div',{class:'grid2'},txt('العنوان فوق الظرف','gateTitle',{ltr:true}),txt('الجملة تحت العنوان','gateSub')),
        h('div',{class:'grid2'},txt('الكلمة السرية','secret',{ltr:true,hint:'مش بتفرق بين الحروف الكبيرة والصغيرة'}),txt('رسالة لما تغلط','wrongMsg')),
        txt('تلميح (بيظهر بعد غلطتين)','hint')),
      add(card('الموسيقى','ارفع MP3 أو MP4. بتشتغل أول ما الظرف يتفتح وبتتكرر، وفيه زرار صغير في الصفحة يوقفها. الحد الأقصى 4 MB للملف.'),
        h('div',{class:'fld'},h('button',{class:'btn',type:'button',onclick:function(){ audioIn.click(); }},'اختيار ملف صوت'),audioIn),audioBox),
      add(card('الرسالة','كل سطر جديد = فقرة جديدة.'),
        txt('اللقب فوق الرسالة','to',{ltr:true}),
        h('label',{class:'fld'},h('span',{class:'lab'},'نص الرسالة'),letter)),
      add(card('الصور والفيديو','بتتصغر تلقائي عشان الصفحة تفضل خفيفة. الفيديو لحد 4 MB للملف.'),
        txt('عنوان القسم','photosTitle'),txt('جملة تحت الصور','tapHint'),
        h('div',{class:'fld'},h('button',{class:'btn',type:'button',onclick:function(){ fileIn.click(); }},'إضافة صورة أو فيديو'),fileIn),photoList),
      add(card('العداد'),
        h('div',{class:'grid2'},h('label',{class:'fld'},h('span',{class:'lab'},'بدايتكم (تاريخ ووقت)'),since),txt('عنوان القسم','countTitle')),
        txt('الجملة جنب التاريخ','sinceNote')),
      add(card('اللحظات'),
        txt('عنوان القسم','momentsTitle'),momList,
        h('div',{class:'fld'},h('button',{class:'btn',type:'button',onclick:function(){ cfg.moments.push({title:'',date:''}); dirty(); renderMoments(); }},'إضافة لحظة'))),
      add(card('ردّها عليك','تقدر تفتحلها مكان صغير تكتب فيه رد وإنت تشوفه هنا تحت.'),
        h('label',{class:'chk',for:'replyOn'},replyOn,'تفعيل مكان الرد'),replyTitleInp,replyList),
      add(card('النهاية'),
        h('div',{class:'grid2'},txt('الجملة الأخيرة','final'),txt('كلمة زرار الإعادة','againBtn',{ltr:true}))),
      add(card('الشكل'),
        h('div',{class:'colors'},color('خلفية فوق','bg'),color('خلفية تحت','bg2'),color('اللون الأساسي','accent'),color('لون الظرف','env'),color('لون الكلام','text')),
        h('label',{class:'chk',for:'petalsOn'},pet,'قلوب صغيرة بتطفو في الخلفية')),
      passCard()
    ));
  function passCard(){
    var c2=card('باسورد لوحة التحكم','غيّر الباسورد اللي بتدخل بيه هنا. لازم 6 حروف على الأقل.');
    var np=h('input',{type:'password',autocomplete:'new-password',dir:'ltr'}); np.classList.add('ltr');
    var msg=h('small',null,'');
    var go=h('button',{class:'btn',type:'button',onclick:async function(){
      if(np.value.length<6){ msg.textContent='الباسورد لازم يكون 6 حروف على الأقل.'; return; }
      go.disabled=true;
      try{ var r=await api('/password',{method:'POST',pw:pw,headers:{'content-type':'application/json'},body:JSON.stringify({password:np.value})});
        if(r.ok){ pw=np.value; pwSet(pw); np.value=''; msg.textContent='اتغيّر ✓'; }
        else if(r.status===400) msg.textContent='الباسورد ده متثبت من إعدادات Netlify ومينفعش يتغيّر من هنا.';
        else msg.textContent='معرفتش أغيّره. جرب تاني.';
      }catch(e){ msg.textContent='مفيش اتصال. جرب تاني.'; }
      go.disabled=false; }},'تغيير');
    add(c2,h('label',{class:'fld'},h('span',{class:'lab'},'الباسورد الجديد'),np),h('div',{class:'fld'},go,msg));
    return c2;
  }
  renderPhotos(); renderMoments(); renderAudio(); renderReplies(); setSt('');

  function openPreview(){
    if(preview) return;
    preview=mountGift(document.body,cfg,true);
    var x=h('button',{class:'closeprev',type:'button',onclick:closePreview},'إغلاق المعاينة'); preview.root.append(x); preview.x=x;
  }
  function closePreview(){ if(preview){ preview.destroy(); preview=null; } }

  async function upload(dataUrl){
    var blob=await (await fetch(dataUrl)).blob();
    var r=await api('/media',{method:'POST',pw:pw,headers:{'content-type':blob.type||'application/octet-stream'},body:blob});
    if(r.status===401){ var e=new Error('auth'); e.code='auth'; throw e; }
    if(r.status===413){ var e2=new Error('big'); e2.code='big'; throw e2; }
    if(!r.ok){ var e3=new Error('up'); e3.code='up'; throw e3; }
    return (await r.json()).url;
  }
  async function save(){
    if(saving) return; saving=true; saveBtn.disabled=true; setSt('بيتحفظ…');
    try{
      var todo=cfg.photos.filter(function(p){ return p.src&&p.src.indexOf('data:')===0; });
      var hasAud=cfg.audio&&cfg.audio.src&&cfg.audio.src.indexOf('data:')===0, total=todo.length+(hasAud?1:0), n=0;
      for(var i=0;i<todo.length;i++){ setSt('بيرفع الصور… '+(++n)+' من '+total); todo[i].src=await upload(todo[i].src); }
      if(hasAud){ setSt('بيرفع الصوت…'); cfg.audio.src=await upload(cfg.audio.src); }
      if(todo.length) renderPhotos(); if(hasAud) renderAudio();
      setSt('بيحفظ…');
      var r=await api('/config',{method:'PUT',pw:pw,headers:{'content-type':'application/json'},body:JSON.stringify(cfg)});
      if(r.status===401){ var e=new Error('auth'); e.code='auth'; throw e; }
      if(r.status===413){ var e2=new Error('big'); e2.code='cfgbig'; throw e2; }
      if(!r.ok) throw new Error('save');
      dirtyFlag=false; saveBtn.textContent=SAVE_LABEL; setSt('اتحفظ ✓ والموقع اتحدّث دلوقتي.');
    }catch(e){
      var m={auth:'الباسورد مش مظبوط أو الجلسة خلصت. اخرج وادخل تاني.',
        big:'ملف من الملفات كبير على الرفع. صغّر الصورة أو الصوت (الصوت لحد 4 MB).',
        cfgbig:'النصوص كتير أوي. اختصر شوية وجرب تاني.'}[e&&e.code];
      setSt(m||'حصلت مشكلة في الحفظ. اتأكد إن فيه نت وجرب تاني.');
    }
    saving=false; saveBtn.disabled=false;
  }
  return {destroy:function(){ closePreview(); wrap.remove(); }};
}

/* ---------- login ---------- */
function mountAuth(host){
  var box=h('div',{class:'dashwrap'}); host.append(box); var inner=null, dead=false;
  function enter(pw){ if(dead) return; if(inner) inner.destroy(); box.innerHTML='';
    loadCfg().then(function(c){ if(dead) return; cfg=c; inner=mountDash(box,pw,function(){ route(); }); }); }
  function form(setup,note){
    box.innerHTML='';
    var pw=h('input',{type:'password',autocomplete:setup?'new-password':'current-password',dir:'ltr',autofocus:''}); pw.classList.add('ltr');
    var pw2=setup?h('input',{type:'password',autocomplete:'new-password',dir:'ltr'}):null; if(pw2) pw2.classList.add('ltr');
    var msg=h('small',null,note||''), go=h('button',{class:'btn pri',type:'submit'},setup?'إنشاء الباسورد':'دخول');
    var f=h('form',{class:'dcard'},h('h2',null,setup?'أول مرة: اعمل باسورد للوحة التحكم':'لوحة التحكم'),
      h('p',{class:'dd'},setup?'اختار باسورد (6 حروف على الأقل). هتدخل بيه كل مرة وتقدر تغيّره بعدين.':'اكتب الباسورد عشان تدخل.'),
      h('label',{class:'fld'},h('span',{class:'lab'},'الباسورد'),pw),
      pw2?h('label',{class:'fld'},h('span',{class:'lab'},'أكّد الباسورد'),pw2):null,
      h('div',{class:'fld'},go,msg));
    f.addEventListener('submit',async function(ev){
      ev.preventDefault();
      if(setup&&pw.value.length<6){ msg.textContent='الباسورد لازم يكون 6 حروف على الأقل.'; return; }
      if(setup&&pw.value!==pw2.value){ msg.textContent='الباسوردين مش زي بعض.'; return; }
      go.disabled=true; msg.textContent='';
      try{
        var r=await api(setup?'/setup':'/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password:pw.value})});
        if(r.ok){ pwSet(pw.value); enter(pw.value); return; }
        msg.textContent=r.status===401?'الباسورد غلط.':'حصلت مشكلة. جرب تاني.';
      }catch(e){ msg.textContent='مفيش اتصال بالسيرفر.'; }
      go.disabled=false; });
    box.append(h('div',{class:'dwrap'},f));
  }
  api('/status').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(s){
    var saved=pwGet();
    if(s.setup&&saved){ api('/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password:saved})})
      .then(function(r){ if(r.ok) enter(saved); else { pwSet(''); form(false); } }).catch(function(){ form(false); }); }
    else form(!s.setup);
  }).catch(function(){ box.append(h('div',{class:'dwrap'},h('section',{class:'dcard'},h('h2',null,'السيرفر مش متاح'),h('p',{class:'dd'},'لوحة التحكم بتشتغل بس لما الموقع يكون مرفوع على Netlify مع الـ Functions.')))); });
  return {destroy:function(){ dead=true; if(inner) inner.destroy(); box.remove(); }};
}

/* ---------- router ---------- */
var app=document.getElementById('app'), current=null, routeId=0;
function route(){
  var id=++routeId;
  if(current){ current.destroy(); current=null; }
  app.innerHTML='';
  var dash=location.hash==='#dashboard';
  document.body.classList.toggle('dash',dash);
  if(dash){ current=mountAuth(app); window.scrollTo(0,0); return; }
  app.innerHTML='<div class="boot">♥</div>';
  loadCfg().then(function(c){ if(id!==routeId) return; cfg=c; app.innerHTML=''; current=mountGift(app,cfg,false); })
    .catch(function(){ if(id===routeId) app.innerHTML='<div class="boot" style="font-size:1rem">مفيش اتصال. حدّث الصفحة.</div>'; });
}
window.addEventListener('hashchange',route);
route();
})();
d.cfg) throw new Error('empty'); return d.cfg; })
    .catch(function(){ return getJSON('/seed.json'); }).then(normalize);
}
var PW_KEY='gift-dash-pw';
function pwGet(){ try{ return sessionStorage.getItem(PW_KEY)||''; }catch(e){ return ''; } }
function pwSet(v){ try{ if(v) sessionStorage.setItem(PW_KEY,v); else sessionStorage.removeItem(PW_KEY); }catch(e){} }
function api(path,opt){
  opt=opt||{}; var hd=opt.headers||{}; if(opt.pw) hd['x-password']=opt.pw;
  return fetch('/api'+path,{method:opt.method||'GET',headers:hd,body:opt.body,cache:'no-store'});
}

function h(tag,props){
  var e=document.createElement(tag);
  for(var k in (props||{})){ var v=props[k];
    if(k==='class')e.className=v;
    else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);
    else e.setAttribute(k,v); }
  Array.prototype.slice.call(arguments,2).forEach(function add(c){
    if(c==null||c===false)return;
    if(Array.isArray(c))return c.forEach(add);
    e.append(c.nodeType?c:document.createTextNode(c)); });
  return e;
}

/* ---------- build the document that gets published ---------- */
function buildDoc(){
  var css=document.getElementById('css').textContent;
  var tpl=document.getElementById('tpl-gift').innerHTML;
  var src=document.getElementById('code-src').textContent;
  var json=JSON.stringify(cfg).replace(/</g,'\\u003c');
  return '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>'+RESET+'</style></head><body>'
   +HEAD+'<style id="css">'+css+'</style>\n\n<template id="tpl-gift">'+tpl+'</template>\n\n<div id="app"></div>\n\n'
   +'<script id="cfg" type="application/json">'+json+END+'\n\n'
   +'<script id="code-src" type="text/plain">'+src+END+'\n\n'
   +'<script id="boot">'+BOOT+END+'\n\n</body></html>';
}

/* ---------- gift page ---------- */
function applyTheme(el,t){
  el.style.setProperty('--bg',t.bg); el.style.setProperty('--bg2',t.bg2);
  el.style.setProperty('--rose',t.accent); el.style.setProperty('--ink',t.text); if(t.env) el.style.setProperty('--env',t.env);
}
function mountGift(host,c,overlay){
  var root=h('div',{class:'giftroot'+(overlay?' overlay':'')});
  root.innerHTML=document.getElementById('tpl-gift').innerHTML;
  host.append(root); applyTheme(root,c.theme);
  var r=function(n){return root.querySelector('[data-r="'+n+'"]');};
  var timers=[];
  var audio=null, snd=r('snd');
  if(c.audio&&c.audio.src){ audio=new Audio(c.audio.src); audio.loop=true; audio.preload='auto'; }
  function syncSnd(){ snd.classList.toggle('off',!audio||audio.paused); }
  if(audio){
    snd.addEventListener('click',function(){ if(audio.paused){ audio.play().catch(function(){}); } else { audio.pause(); } });
    audio.addEventListener('play',syncSnd); audio.addEventListener('pause',syncSnd);
  }
  if(c.theme.petals!==false){ var p=r('petals');
    for(var i=0;i<14;i++){ var e=document.createElement('i');
      e.style.left=Math.random()*100+'%'; e.style.fontSize=(10+Math.random()*12)+'px'; e.style.animationDuration=(11+Math.random()*12)+'s'; e.style.animationDelay=(-Math.random()*20)+'s';
      p.appendChild(e);} }
  r('gateTitle').textContent=c.gateTitle; r('gateSub').textContent=c.gateSub;
  r('to').textContent=c.to;
  c.letter.forEach(function(t){ r('letter').appendChild(h('p',null,t)); });
  r('final').textContent=c.final; r('again').textContent=c.againBtn;
  r('photosTitle').textContent=c.photosTitle; r('tap').textContent=c.tapHint;
  r('countTitle').textContent=c.countTitle; r('momentsTitle').textContent=c.momentsTitle;

  /* moments */
  if(!c.moments.length) r('momentsSec').hidden=true;
  c.moments.forEach(function(m){
    var box=h('div',{class:'box'},h('div',{class:'t'},m.title));
    if(m.date) box.append(h('div',{class:'d'},'— '+m.date));
    r('tl').append(h('li',null,box));
  });

  /* photos (and video) */
  if(!c.photos.length) r('photosSec').hidden=true;
  var stack=r('stack'), order=c.photos.map(function(_,i){return i;});
  var cards=c.photos.map(function(ph){
    var img;
    if(ph.type==='video'&&ph.src){ img=h('video',{muted:'',loop:'',playsinline:'',preload:'metadata'}); img.src=ph.src;
      img.addEventListener('click',function(ev){ ev.stopPropagation(); if(img.paused) img.play().catch(function(){}); else img.pause(); }); }
    else { img=h('div',{class:'img'}); if(ph.src) img.style.backgroundImage='url("'+ph.src+'")'; else img.textContent='♥'; }
    var card=h('div',{class:'photo'},img,h('div',{class:'cap'},ph.caption||'')); stack.append(card); return card; });
  function layout(){ order.forEach(function(idx,pos){ var cd=cards[idx], rot=pos===0?0:(pos%2?4:-4)*Math.min(pos,2)*.7;
    cd.style.zIndex=cards.length-pos; cd.style.transform='translateY('+(pos*6)+'px) rotate('+rot+'deg)'; cd.style.opacity=pos>2?0:1; }); }
  stack.addEventListener('click',function(){ order.push(order.shift()); layout(); }); layout();
  if(cards.length<2) r('tap').hidden=true;

  /* counter */
  var since=new Date(c.since);
  if(isNaN(since)) r('countSec').hidden=true;
  else {
    r('since').textContent='since '+since.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+(c.sinceNote?' — '+c.sinceNote:'');
    var box=r('count'); for(var k=0;k<4;k++) box.append(h('div'));
    var tick=function(){ var s=Math.max(0,Math.floor((Date.now()-since)/1000));
      var d=Math.floor(s/86400); s%=86400; var hh=Math.floor(s/3600); s%=3600; var m=Math.floor(s/60); s%=60;
      [[d,'يوم'],[hh,'ساعة'],[m,'دقيقة'],[s,'ثانية']].forEach(function(v,i){ box.children[i].innerHTML='<b>'+v[0]+'</b><span>'+v[1]+'</span>'; }); };
    tick(); timers.push(setInterval(tick,1000));
  }

  /* reply */
  if(!c.replyEnabled){ r('replySec').hidden=true; }
  else {
    r('replyTitle').textContent=c.replyTitle;
    var sentFlag=false;
    try{ sentFlag=sessionStorage.getItem('gift_replied')==='1'; }catch(e){}
    var rf=r('replyForm'), rt=r('replyText'), rb=r('replyBtn'), rn=r('replyNote');
    if(sentFlag){ rf.hidden=true; rn.textContent='اتبعت ♥ شكراً.'; }
    rf.addEventListener('submit',function(ev){
      ev.preventDefault();
      var val=rt.value.trim(); if(!val) return;
      rb.disabled=true; rn.textContent='بيتبعت…';
      api('/replies',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:val})})
        .then(function(r){ rb.disabled=false;
          if(!r.ok){ rn.textContent='حصلت مشكلة. جرب تاني.'; return; }
          rf.hidden=true; rn.textContent='اتبعت ♥ شكراً.';
          try{ sessionStorage.setItem('gift_replied','1'); }catch(e){}
        }).catch(function(){ rb.disabled=false; rn.textContent='مفيش اتصال بالسيرفر دلوقتي.'; });
    });
  }

  /* gate */
  var tries=0, scroller=overlay?root:window;
  r('f').addEventListener('submit',function(ev){
    ev.preventDefault();
    var val=r('w').value.trim().toLowerCase();
    if(val===String(c.secret).trim().toLowerCase()){
      r('hint').textContent=''; r('env').classList.add('open');
      if(audio){ audio.currentTime=0; audio.play().catch(function(){}); snd.hidden=false; syncSnd(); }
      setTimeout(function(){ r('gate').classList.add('out'); r('main').classList.add('show'); scroller.scrollTo(0,0);
        setTimeout(function(){ r('gate').style.display='none'; },700); },1300);
    } else {
      tries++; var f=r('f'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
      r('hint').textContent= tries>=2 ? c.hint : c.wrongMsg;
    }
  });
  r('again').addEventListener('click',function(){
    r('main').classList.remove('show'); r('gate').style.display='';
    requestAnimationFrame(function(){ r('gate').classList.remove('out'); r('env').classList.remove('open'); r('w').value=''; scroller.scrollTo(0,0); });
  });
  return {root:root,destroy:function(){ timers.forEach(clearInterval); if(audio){ audio.pause(); audio.removeAttribute('src'); audio.load(); } root.remove(); }};
}

/* ---------- dashboard ---------- */
function compress(file,max){
  return new Promise(function(res,rej){
    var u=URL.createObjectURL(file), im=new Image();
    im.onload=function(){
      var w=im.naturalWidth, hh=im.naturalHeight, k=Math.min(1,max/Math.max(w,hh)); w=Math.round(w*k); hh=Math.round(hh*k);
      var cv=document.createElement('canvas'); cv.width=w; cv.height=hh; cv.getContext('2d').drawImage(im,0,0,w,hh);
      URL.revokeObjectURL(u); res(cv.toDataURL('image/jpeg',.82)); };
    im.onerror=function(){ URL.revokeObjectURL(u); rej(new Error('bad image')); };
    im.src=u; });
}
function mountDash(host,pw,onLogout){
  var wrap=h('div',{class:'dashwrap'}); host.append(wrap);
  var dirtyFlag=false, saving=false, preview=null;
  var SAVE_LABEL='حفظ ونشر';
  var st=h('div',{class:'st'}), saveBtn=h('button',{class:'btn pri',onclick:save},SAVE_LABEL);
  function setSt(t){ st.textContent=t; }
  function sizeNote(){ return ''; }
  function dirty(){ dirtyFlag=true; setSt('فيه تعديلات لسه متحفظتش.'); saveBtn.textContent=SAVE_LABEL+' •'; }

  function txt(label,key,o){ o=o||{};
    var i=h('input',{type:'text',dir:o.ltr?'ltr':'auto'}); if(o.ltr) i.classList.add('ltr'); i.value=cfg[key];
    i.addEventListener('input',function(){ cfg[key]=i.value; dirty(); });
    return h('label',{class:'fld'},h('span',{class:'lab'},label),i,o.hint?h('small',null,o.hint):null); }

  /* photos list */
  var photoList=h('div');
  function renderPhotos(){
    photoList.innerHTML='';
    if(!cfg.photos.length) photoList.append(h('div',{class:'empty'},'لسه مفيش صور أو فيديو. اضغط "إضافة". لو سيبتها فاضية القسم هيختفي.'));
    cfg.photos.forEach(function(ph,i){
      var th; if(ph.type==='video'){ th=h('div',{class:'thumb vid'},'🎬'); } else { th=h('div',{class:'thumb'}); if(ph.src) th.style.backgroundImage='url("'+ph.src+'")'; }
      var cap=h('input',{type:'text',placeholder:'تعليق تحت الصورة أو الفيديو'}); cap.value=ph.caption||'';
      cap.addEventListener('input',function(){ ph.caption=cap.value; dirty(); });
      var mv=function(d){ return function(){ var j=i+d; if(j<0||j>=cfg.photos.length)return; var t=cfg.photos[i]; cfg.photos[i]=cfg.photos[j]; cfg.photos[j]=t; dirty(); renderPhotos(); }; };
      photoList.append(h('div',{class:'row'},th,h('div',{class:'cols'},cap),
        h('div',{class:'acts'},h('button',{class:'mini',type:'button','aria-label':'فوق',onclick:mv(-1)},'↑'),h('button',{class:'mini',type:'button','aria-label':'تحت',onclick:mv(1)},'↓'),
          h('button',{class:'mini del',type:'button','aria-label':'احذف',onclick:function(){ cfg.photos.splice(i,1); dirty(); renderPhotos(); }},'✕'))));
    });
  }
  var fileIn=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime',multiple:'',hidden:'',id:'photoFiles'});
  fileIn.addEventListener('change',async function(){
    var files=Array.prototype.slice.call(fileIn.files); fileIn.value='';
    for(var n=0;n<files.length;n++){
      var f=files[n], isVideo=/^video\//.test(f.type);
      if(isVideo&&f.size>4*1048576){ setSt('الفيديو "'+f.name+'" كبير ('+(f.size/1048576).toFixed(1)+' MB). الحد الأقصى 4 MB.'); continue; }
      setSt('بيجهز '+(isVideo?'الفيديو':'الصورة')+' '+(n+1)+' من '+files.length+'…');
      try{
        if(isVideo){
          var src=await new Promise(function(res,rej){ var fr=new FileReader(); fr.onload=function(){ res(String(fr.result)); }; fr.onerror=function(){ rej(new Error('read')); }; fr.readAsDataURL(f); });
          cfg.photos.push({src:src,caption:'',type:'video'});
        } else { var src2=await compress(f,1100); cfg.photos.push({src:src2,caption:'',type:'photo'}); }
      } catch(e){ setSt('الملف "'+f.name+'" مش مدعوم.'); }
    }
    dirty(); renderPhotos();
  });

  /* moments list */
  var momList=h('div');
  function renderMoments(){
    momList.innerHTML='';
    if(!cfg.moments.length) momList.append(h('div',{class:'empty'},'مفيش لحظات. القسم هيختفي.'));
    cfg.moments.forEach(function(m,i){
      var t=h('input',{type:'text',placeholder:'اللحظة (مثلاً: أول خروجة لينا)'}); t.value=m.title;
      var d=h('input',{type:'text',dir:'ltr',placeholder:'التاريخ (مثلاً: 8 October 2025)'}); d.classList.add('ltr'); d.value=m.date||'';
      t.addEventListener('input',function(){ m.title=t.value; dirty(); }); d.addEventListener('input',function(){ m.date=d.value; dirty(); });
      var mv=function(dd){ return function(){ var j=i+dd; if(j<0||j>=cfg.moments.length)return; var x=cfg.moments[i]; cfg.moments[i]=cfg.moments[j]; cfg.moments[j]=x; dirty(); renderMoments(); }; };
      momList.append(h('div',{class:'row'},h('div',{class:'cols'},t,d),
        h('div',{class:'acts'},h('button',{class:'mini',type:'button','aria-label':'فوق',onclick:mv(-1)},'↑'),h('button',{class:'mini',type:'button','aria-label':'تحت',onclick:mv(1)},'↓'),
          h('button',{class:'mini del',type:'button','aria-label':'احذف',onclick:function(){ cfg.moments.splice(i,1); dirty(); renderMoments(); }},'✕'))));
    });
  }

  var audioBox=h('div');
  function renderAudio(){
    audioBox.innerHTML='';
    if(cfg.audio&&cfg.audio.src){
      var pl=h('audio',{controls:'',preload:'metadata'}); pl.src=cfg.audio.src; pl.style.width='100%';
      audioBox.append(h('div',{class:'row'},h('div',{class:'cols'},h('div',null,'🎵 '+cfg.audio.name+' ('+(cfg.audio.size/1048576).toFixed(1)+' MB)'),pl),
        h('div',{class:'acts'},h('button',{class:'mini del',type:'button','aria-label':'احذف الصوت',onclick:function(){ cfg.audio=null; dirty(); renderAudio(); }},'✕'))));
    } else audioBox.append(h('div',{class:'empty'},'مفيش صوت. الهدية هتفتح من غير موسيقى.'));
  }
  var audioIn=h('input',{type:'file',accept:'.mp3,.mp4,.m4a,.aac,.wav,.ogg,audio/*,video/mp4',hidden:'',id:'audioFile'});
  audioIn.addEventListener('change',function(){
    var f=audioIn.files[0]; audioIn.value=''; if(!f) return;
    if(f.size>4*1048576){ setSt('الملف كبير ('+(f.size/1048576).toFixed(1)+' MB). الحد الأقصى 4 MB. اقصّه أو صغّره وجرب تاني.'); return; }
    setSt('بيجهز الصوت…');
    var fr=new FileReader();
    fr.onload=function(){ var src=String(fr.result);
      if(/^data:(;|application\/octet-stream)/.test(src)) src=src.replace(/^data:[^;]*;/,/\.mp4$/i.test(f.name)?'data:video/mp4;':'data:audio/mpeg;');
      cfg.audio={src:src,name:f.name,size:f.size}; dirty(); renderAudio(); };
    fr.onerror=function(){ setSt('مقدرتش أقرا الملف.'); };
    fr.readAsDataURL(f);
  });

  var letter=h('textarea',{id:'letterText'}); letter.value=cfg.letter.join('\n');
  letter.addEventListener('input',function(){ cfg.letter=letter.value.split('\n').map(function(s){return s.trim();}).filter(Boolean); dirty(); });
  var since=h('input',{type:'datetime-local',dir:'ltr',id:'sinceAt'}); since.classList.add('ltr'); since.value=cfg.since;
  since.addEventListener('input',function(){ cfg.since=since.value; dirty(); });

  var replyOn=h('input',{type:'checkbox',id:'replyOn'}); replyOn.checked=cfg.replyEnabled!==false;
  replyOn.addEventListener('change',function(){ cfg.replyEnabled=replyOn.checked; dirty(); });
  var replyTitleInp=txt('السؤال اللي هي هتشوفه','replyTitle');
  var replyList=h('div',{class:'empty'},'بيتحمّل…');
  function renderReplies(){
    api('/replies',{pw:pw}).then(function(r){
      replyList.innerHTML='';
      if(r.status===401){ replyList.append(h('div',{class:'empty'},'لازم تدخل تاني عشان تشوف الردود.')); return; }
      if(!r.ok){ replyList.append(h('div',{class:'empty'},'معرفتش أجيب الردود.')); return; }
      return r.json().then(function(d){
        replyList.innerHTML='';
        if(!d.replies.length){ replyList.append(h('div',{class:'empty'},'لسه مفيش ردود.')); return; }
        d.replies.forEach(function(row){
          var when=new Date(row.at).toLocaleString('ar-EG',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
          replyList.append(h('div',{class:'row'},h('div',{class:'cols'},h('div',null,row.text),h('small',null,when)),
            h('div',{class:'acts'},h('button',{class:'mini del',type:'button','aria-label':'احذف',onclick:function(){
              api('/replies?id='+encodeURIComponent(row.id),{method:'DELETE',pw:pw}).then(renderReplies); }},'✕'))));
        });
      });
    }).catch(function(){ replyList.innerHTML=''; replyList.append(h('div',{class:'empty'},'مفيش اتصال.')); });
  }

  function color(label,key){ var i=h('input',{type:'color'}); i.value=cfg.theme[key];
    i.addEventListener('input',function(){ cfg.theme[key]=i.value; dirty(); }); return h('label',null,i,label); }
  var pet=h('input',{type:'checkbox',id:'petalsOn'}); pet.checked=cfg.theme.petals!==false;
  pet.addEventListener('change',function(){ cfg.theme.petals=pet.checked; dirty(); });

  var linkUrl=location.origin+'/';
  var copyBtn=h('button',{class:'btn',type:'button',onclick:function(){
    var done=function(){ copyBtn.textContent='اتنسخ ✓'; setTimeout(function(){ copyBtn.textContent='نسخ'; },1500); };
    try{ navigator.clipboard.writeText(linkUrl).then(done,function(){ setSt('انسخ الرابط يدوي من الخانة.'); }); }catch(e){ setSt('انسخ الرابط يدوي من الخانة.'); } }},'نسخ');

  function card(title,desc){ return h('section',{class:'dcard'},h('h2',null,title),desc?h('p',{class:'dd'},desc):null); }
  function add(c){ var kids=Array.prototype.slice.call(arguments,1); kids.forEach(function(k){ c.append(k); }); return c; }

  wrap.append(h('div',{class:'bar'},h('h1',null,'لوحة التحكم'),
      h('button',{class:'btn',type:'button',onclick:openPreview},'معاينة'),saveBtn,h('button',{class:'btn',type:'button',onclick:function(){ pwSet(''); onLogout(); }},'خروج'),st),
    h('div',{class:'dwrap'},
      add(card('رابط الموقع','ده الرابط اللي بتبعته. اللي بيفتحه بيشوف الهدية بس. أي تعديل بتحفظه هنا بيظهر على طول لأي حد يفتح الرابط أو يعمل تحديث للصفحة.'),
        h('div',{class:'linkbox'},h('code',null,linkUrl),copyBtn)),
      add(card('الظرف (الشاشة الأولى)'),
        h('div',{class:'grid2'},txt('العنوان فوق الظرف','gateTitle',{ltr:true}),txt('الجملة تحت العنوان','gateSub')),
        h('div',{class:'grid2'},txt('الكلمة السرية','secret',{ltr:true,hint:'مش بتفرق بين الحروف الكبيرة والصغيرة'}),txt('رسالة لما تغلط','wrongMsg')),
        txt('تلميح (بيظهر بعد غلطتين)','hint')),
      add(card('الموسيقى','ارفع MP3 أو MP4. بتشتغل أول ما الظرف يتفتح وبتتكرر، وفيه زرار صغير في الصفحة يوقفها. الحد الأقصى 4 MB للملف.'),
        h('div',{class:'fld'},h('button',{class:'btn',type:'button',onclick:function(){ audioIn.click(); }},'اختيار ملف صوت'),audioIn),audioBox),
      add(card('الرسالة','كل سطر جديد = فقرة جديدة.'),
        txt('اللقب فوق الرسالة','to',{ltr:true}),
        h('label',{class:'fld'},h('span',{class:'lab'},'نص الرسالة'),letter)),
      add(card('الصور والفيديو','بتتصغر تلقائي عشان الصفحة تفضل خفيفة. الفيديو لحد 4 MB للملف.'),
        txt('عنوان القسم','photosTitle'),txt('جملة تحت الصور','tapHint'),
        h('div',{class:'fld'},h('button',{class:'btn',type:'button',onclick:function(){ fileIn.click(); }},'إضافة صورة أو فيديو'),fileIn),photoList),
      add(card('العداد'),
        h('div',{class:'grid2'},h('label',{class:'fld'},h('span',{class:'lab'},'بدايتكم (تاريخ ووقت)'),since),txt('عنوان القسم','countTitle')),
        txt('الجملة جنب التاريخ','sinceNote')),
      add(card('اللحظات'),
        txt('عنوان القسم','momentsTitle'),momList,
        h('div',{class:'fld'},h('button',{class:'btn',type:'button',onclick:function(){ cfg.moments.push({title:'',date:''}); dirty(); renderMoments(); }},'إضافة لحظة'))),
      add(card('ردّها عليك','تقدر تفتحلها مكان صغير تكتب فيه رد وإنت تشوفه هنا تحت.'),
        h('label',{class:'chk',for:'replyOn'},replyOn,'تفعيل مكان الرد'),replyTitleInp,replyList),
      add(card('النهاية'),
        h('div',{class:'grid2'},txt('الجملة الأخيرة','final'),txt('كلمة زرار الإعادة','againBtn',{ltr:true}))),
      add(card('الشكل'),
        h('div',{class:'colors'},color('خلفية فوق','bg'),color('خلفية تحت','bg2'),color('اللون الأساسي','accent'),color('لون الظرف','env'),color('لون الكلام','text')),
        h('label',{class:'chk',for:'petalsOn'},pet,'قلوب صغيرة بتطفو في الخلفية')),
      passCard()
    ));
  function passCard(){
    var c2=card('باسورد لوحة التحكم','غيّر الباسورد اللي بتدخل بيه هنا. لازم 6 حروف على الأقل.');
    var np=h('input',{type:'password',autocomplete:'new-password',dir:'ltr'}); np.classList.add('ltr');
    var msg=h('small',null,'');
    var go=h('button',{class:'btn',type:'button',onclick:async function(){
      if(np.value.length<6){ msg.textContent='الباسورد لازم يكون 6 حروف على الأقل.'; return; }
      go.disabled=true;
      try{ var r=await api('/password',{method:'POST',pw:pw,headers:{'content-type':'application/json'},body:JSON.stringify({password:np.value})});
        if(r.ok){ pw=np.value; pwSet(pw); np.value=''; msg.textContent='اتغيّر ✓'; }
        else if(r.status===400) msg.textContent='الباسورد ده متثبت من إعدادات Netlify ومينفعش يتغيّر من هنا.';
        else msg.textContent='معرفتش أغيّره. جرب تاني.';
      }catch(e){ msg.textContent='مفيش اتصال. جرب تاني.'; }
      go.disabled=false; }},'تغيير');
    add(c2,h('label',{class:'fld'},h('span',{class:'lab'},'الباسورد الجديد'),np),h('div',{class:'fld'},go,msg));
    return c2;
  }
  renderPhotos(); renderMoments(); renderAudio(); renderReplies(); setSt('');

  function openPreview(){
    if(preview) return;
    preview=mountGift(document.body,cfg,true);
    var x=h('button',{class:'closeprev',type:'button',onclick:closePreview},'إغلاق المعاينة'); preview.root.append(x); preview.x=x;
  }
  function closePreview(){ if(preview){ preview.destroy(); preview=null; } }

  async function upload(dataUrl){
    var blob=await (await fetch(dataUrl)).blob();
    var r=await api('/media',{method:'POST',pw:pw,headers:{'content-type':blob.type||'application/octet-stream'},body:blob});
    if(r.status===401){ var e=new Error('auth'); e.code='auth'; throw e; }
    if(r.status===413){ var e2=new Error('big'); e2.code='big'; throw e2; }
    if(!r.ok){ var e3=new Error('up'); e3.code='up'; throw e3; }
    return (await r.json()).url;
  }
  async function save(){
    if(saving) return; saving=true; saveBtn.disabled=true; setSt('بيتحفظ…');
    try{
      var todo=cfg.photos.filter(function(p){ return p.src&&p.src.indexOf('data:')===0; });
      var hasAud=cfg.audio&&cfg.audio.src&&cfg.audio.src.indexOf('data:')===0, total=todo.length+(hasAud?1:0), n=0;
      for(var i=0;i<todo.length;i++){ setSt('بيرفع الصور… '+(++n)+' من '+total); todo[i].src=await upload(todo[i].src); }
      if(hasAud){ setSt('بيرفع الصوت…'); cfg.audio.src=await upload(cfg.audio.src); }
      if(todo.length) renderPhotos(); if(hasAud) renderAudio();
      setSt('بيحفظ…');
      var r=await api('/config',{method:'PUT',pw:pw,headers:{'content-type':'application/json'},body:JSON.stringify(cfg)});
      if(r.status===401){ var e=new Error('auth'); e.code='auth'; throw e; }
      if(r.status===413){ var e2=new Error('big'); e2.code='cfgbig'; throw e2; }
      if(!r.ok) throw new Error('save');
      dirtyFlag=false; saveBtn.textContent=SAVE_LABEL; setSt('اتحفظ ✓ والموقع اتحدّث دلوقتي.');
    }catch(e){
      var m={auth:'الباسورد مش مظبوط أو الجلسة خلصت. اخرج وادخل تاني.',
        big:'ملف من الملفات كبير على الرفع. صغّر الصورة أو الصوت (الصوت لحد 4 MB).',
        cfgbig:'النصوص كتير أوي. اختصر شوية وجرب تاني.'}[e&&e.code];
      setSt(m||'حصلت مشكلة في الحفظ. اتأكد إن فيه نت وجرب تاني.');
    }
    saving=false; saveBtn.disabled=false;
  }
  return {destroy:function(){ closePreview(); wrap.remove(); }};
}

/* ---------- login ---------- */
function mountAuth(host){
  var box=h('div',{class:'dashwrap'}); host.append(box); var inner=null, dead=false;
  function enter(pw){ if(dead) return; if(inner) inner.destroy(); box.innerHTML='';
    loadCfg().then(function(c){ if(dead) return; cfg=c; inner=mountDash(box,pw,function(){ route(); }); }); }
  function form(setup,note){
    box.innerHTML='';
    var pw=h('input',{type:'password',autocomplete:setup?'new-password':'current-password',dir:'ltr',autofocus:''}); pw.classList.add('ltr');
    var pw2=setup?h('input',{type:'password',autocomplete:'new-password',dir:'ltr'}):null; if(pw2) pw2.classList.add('ltr');
    var msg=h('small',null,note||''), go=h('button',{class:'btn pri',type:'submit'},setup?'إنشاء الباسورد':'دخول');
    var f=h('form',{class:'dcard'},h('h2',null,setup?'أول مرة: اعمل باسورد للوحة التحكم':'لوحة التحكم'),
      h('p',{class:'dd'},setup?'اختار باسورد (6 حروف على الأقل). هتدخل بيه كل مرة وتقدر تغيّره بعدين.':'اكتب الباسورد عشان تدخل.'),
      h('label',{class:'fld'},h('span',{class:'lab'},'الباسورد'),pw),
      pw2?h('label',{class:'fld'},h('span',{class:'lab'},'أكّد الباسورد'),pw2):null,
      h('div',{class:'fld'},go,msg));
    f.addEventListener('submit',async function(ev){
      ev.preventDefault();
      if(setup&&pw.value.length<6){ msg.textContent='الباسورد لازم يكون 6 حروف على الأقل.'; return; }
      if(setup&&pw.value!==pw2.value){ msg.textContent='الباسوردين مش زي بعض.'; return; }
      go.disabled=true; msg.textContent='';
      try{
        var r=await api(setup?'/setup':'/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password:pw.value})});
        if(r.ok){ pwSet(pw.value); enter(pw.value); return; }
        msg.textContent=r.status===401?'الباسورد غلط.':'حصلت مشكلة. جرب تاني.';
      }catch(e){ msg.textContent='مفيش اتصال بالسيرفر.'; }
      go.disabled=false; });
    box.append(h('div',{class:'dwrap'},f));
  }
  api('/status').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(s){
    var saved=pwGet();
    if(s.setup&&saved){ api('/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password:saved})})
      .then(function(r){ if(r.ok) enter(saved); else { pwSet(''); form(false); } }).catch(function(){ form(false); }); }
    else form(!s.setup);
  }).catch(function(){ box.append(h('div',{class:'dwrap'},h('section',{class:'dcard'},h('h2',null,'السيرفر مش متاح'),h('p',{class:'dd'},'لوحة التحكم بتشتغل بس لما الموقع يكون مرفوع على Netlify مع الـ Functions.')))); });
  return {destroy:function(){ dead=true; if(inner) inner.destroy(); box.remove(); }};
}

/* ---------- router ---------- */
var app=document.getElementById('app'), current=null, routeId=0;
function route(){
  var id=++routeId;
  if(current){ current.destroy(); current=null; }
  app.innerHTML='';
  var dash=location.hash==='#dashboard';
  document.body.classList.toggle('dash',dash);
  if(dash){ current=mountAuth(app); window.scrollTo(0,0); return; }
  app.innerHTML='<div class="boot">♥</div>';
  loadCfg().then(function(c){ if(id!==routeId) return; cfg=c; app.innerHTML=''; current=mountGift(app,cfg,false); })
    .catch(function(){ if(id===routeId) app.innerHTML='<div class="boot" style="font-size:1rem">مفيش اتصال. حدّث الصفحة.</div>'; });
}
window.addEventListener('hashchange',route);
route();
})();
