/* Public content layer: reads what the admin portal saved and applies it to the page. */
(function(){
  var root=document.documentElement;
  function done(){root.classList.remove('cms-loading')}
  if(!window.SB||!SB.ready){done();return}
  setTimeout(done,1800);

  var S={settings:{},overrides:{},pages:[],gallery:[],events:[],resources:[],careers:[],highlights:[],testimonials:[],loaded:false};
  var wantEdit=/[?&]edit=1/.test(location.search)&&!!SB.session();
  var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var TYPES={video:'Video',audio:'Audio',pdf:'PDF',article:'Article',link:'Link'},PLURAL={video:'videos',audio:'audios',pdf:'PDFs',article:'articles',link:'links'},KINDS={internship:'Internship',job:'Job',volunteer:'Volunteer'};

  /* ---------- small helpers ---------- */
  function h(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
  function clean(html){var t=document.createElement('template');t.innerHTML=String(html||'');
    [].forEach.call(t.content.querySelectorAll('script,object,embed,link,meta,base'),function(n){n.remove()});
    [].forEach.call(t.content.querySelectorAll('iframe'),function(n){if(!/^https:\/\/(www\.youtube(-nocookie)?\.com|player\.vimeo\.com)\//.test(n.getAttribute('src')||''))n.remove()});
    [].forEach.call(t.content.querySelectorAll('*'),function(n){[].slice.call(n.attributes).forEach(function(a){if(/^on/i.test(a.name)||(/^(href|src|xlink:href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value)))n.removeAttribute(a.name)})});
    return t.innerHTML}
  function fmtDate(d){if(!d)return'';var p=String(d).slice(0,10).split('-');return (+p[2])+' '+MONTHS[+p[1]-1]+' '+p[0]}
  function embed(url){url=String(url||'').trim();var m;
    if((m=url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{6,})/)))return {t:'iframe',src:'https://www.youtube-nocookie.com/embed/'+m[1]};
    if((m=url.match(/vimeo\.com\/(?:video\/)?(\d+)/)))return {t:'iframe',src:'https://player.vimeo.com/video/'+m[1]};
    if(/\.(mp4|webm|ogg)(\?|$)/i.test(url))return {t:'video',src:url};
    return null}
  function videoEl(url,cls){var e=embed(url);if(!e)return null;var w=h('div',cls),x;
    if(e.t==='iframe'){x=h('iframe');x.src=e.src;x.title='Video';x.loading='lazy';x.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';x.allowFullscreen=true}
    else{x=h('video');x.src=e.src;x.controls=true;x.preload='metadata'}
    w.appendChild(x);return w}
  function safeUrl(u){u=String(u||'').trim();return /^(https?:|mailto:|tel:|#|\/|[\w.\-]+\/)/i.test(u)&&!/^\s*javascript:/i.test(u)?u:'#'}

  /* ---------- keys for built-in sections and their editable text ---------- */
  var SKIP='script,style,svg,canvas,form,select,textarea,input,iframe,video,[data-dyn],[data-custom],.cms-ui';
  function scan(rootEl,prefix){var units=[],imgs=[];
    (function walk(el){
      if(el.nodeType!==1||el.matches(SKIP))return;
      if(el.tagName==='IMG'){imgs.push(el);return}
      var direct=false;for(var i=0;i<el.childNodes.length;i++){var n=el.childNodes[i];if(n.nodeType===3&&n.nodeValue.trim()){direct=true;break}}
      if(direct&&el!==rootEl){units.push(el);[].forEach.call(el.querySelectorAll('img'),function(g){imgs.push(g)});return}
      for(var c=el.firstElementChild;c;c=c.nextElementSibling)walk(c);
    })(rootEl);
    units.forEach(function(el,i){el.setAttribute('data-ct',prefix+'|'+i)});
    imgs.forEach(function(el,i){el.setAttribute('data-ci',prefix+'|img'+i)});
    return units.length+imgs.length}
  ['ev-upcoming','ev-past','res-grid','car-list','hl-track','hl-dots','tm-grid','hcal','hev-list','gal','mp-body','dt-body','cp-body','words','lb'].forEach(function(id){var e=document.getElementById(id);if(e)e.setAttribute('data-dyn','')});
  var views={};
  [].forEach.call(document.querySelectorAll('.view'),function(v){var name=v.getAttribute('data-view');views[name]=v;
    if(/^(member|detail|custom)$/.test(name))return;
    var i=0;for(var c=v.firstElementChild;c;c=c.nextElementSibling){var k=name+':'+(c.id||('s'+i));c.setAttribute('data-ck',k);scan(c,k);i++}});
  var foot=document.querySelector('footer.foot');if(foot)scan(foot,'footer');

  function applyOverrides(scope){scope=scope||document;
    [].forEach.call(scope.querySelectorAll('[data-ct]'),function(el){var v=S.overrides[el.getAttribute('data-ct')];if(v!=null){el.innerHTML=clean(v);el.removeAttribute('data-count')}});
    [].forEach.call(scope.querySelectorAll('[data-ci]'),function(el){var v=S.overrides[el.getAttribute('data-ci')];if(v){el.src=safeUrl(v);el.removeAttribute('srcset')}})}

  /* ---------- custom sections ---------- */
  function head(wrap,d,big){if(d.eyebrow)wrap.appendChild(h('span','eyebrow',d.eyebrow));if(d.heading)wrap.appendChild(h('h2','cb-h',d.heading))}
  function rich(html){var r=h('div','rich');r.innerHTML=clean(html);return r}
  function renderBlock(it){var d=it.data||{},sec=h('section','sec'+(d.style==='band'?' band':d.style==='tint'?' tint':'')),w=h('div','wrap');
    sec.setAttribute('data-custom',it.k);sec.appendChild(w);
    if(it.type==='text'){head(w,d);w.appendChild(rich(d.body))}
    else if(it.type==='image_text'){var g=h('div','cb-split'+(d.side==='right'?' rev':'')),a=h('div','cb-img'),b=h('div');
      if(d.image){var im=h('img');im.src=safeUrl(d.image);im.alt=d.alt||'';im.loading='lazy';a.appendChild(im)}
      head(b,d);b.appendChild(rich(d.body));g.appendChild(a);g.appendChild(b);w.appendChild(g)}
    else if(it.type==='cards'){head(w,d);var cg=h('div','cb-cards');(d.cards||[]).forEach(function(c){var x=h('div','cb-card');x.appendChild(h('b',null,c.title));x.appendChild(h('p',null,c.text));cg.appendChild(x)});w.appendChild(cg)}
    else if(it.type==='cta'){sec.className='sec band cta-band';w.className='wrap cta-in';var l=h('div');l.appendChild(h('h2',null,d.heading||''));if(d.text){var p=h('p','lead',d.text);p.style.marginTop='14px';l.appendChild(p)}w.appendChild(l);
      if(d.button){var bt=h('a','btn btn-primary',d.button);bt.href=safeUrl(d.link||'#contact');w.appendChild(bt)}}
    else if(it.type==='video'){head(w,d);var v=videoEl(d.url,'cb-video');if(v)w.appendChild(v);else w.appendChild(h('p','lead','Add a YouTube or Vimeo link to show a video here.'))}
    else if(it.type==='images'){head(w,d);var ig=h('div','cb-imgs');(d.images||[]).forEach(function(u){var i2=h('img');i2.src=safeUrl(u);i2.alt='';i2.loading='lazy';ig.appendChild(i2)});w.appendChild(ig)}
    else if(it.type==='html'){w.innerHTML=clean(d.html)}
    return sec}

  function applyLayout(name,list,container){container=container||views[name];if(!container||!list)return;
    var built={};[].forEach.call(container.children,function(c){var k=c.getAttribute('data-ck');if(k)built[k]=c});
    [].forEach.call(container.querySelectorAll(':scope > [data-custom]'),function(c){c.remove()});
    var used={};
    list.forEach(function(it){var el=it.type?renderBlock(it):built[it.k];if(!el)return;used[it.k]=1;el.classList.toggle('cms-off',!!it.hidden);container.appendChild(el)});
    Object.keys(built).forEach(function(k){if(!used[k])container.appendChild(built[k])})}
  function applyAllLayouts(){var L=S.settings.layout||{};Object.keys(L).forEach(function(n){if(views[n]&&!/^(member|detail|custom)$/.test(n))applyLayout(n,L[n])})}

  /* ---------- menu, contact details, hero words ---------- */
  function hiddenPages(){return S.settings.hidden_pages||[]}
  function applyMenu(){var m=S.settings.menu;if(!m||!m.length)return;var nav=document.getElementById('nav'),fl=document.querySelector('.foot-links'),hp=hiddenPages();
    var items=m.filter(function(i){return !i.hidden&&hp.indexOf(String(i.href||'').replace(/^#/,''))<0});
    nav.textContent='';if(fl){fl.textContent='';var ho=h('a',null,'Home');ho.href='#home';fl.appendChild(ho)}
    items.forEach(function(i){var a=h('a',i.btn?'btn btn-primary':null,i.label);a.href=safeUrl(i.href);if(/^#/.test(i.href))a.setAttribute('data-v',i.href.slice(1));else{a.target='_blank';a.rel='noopener'}nav.appendChild(a);
      if(fl){var b=h('a',null,i.label);b.href=a.href;if(a.target){b.target='_blank';b.rel='noopener'}fl.appendChild(b)}})}
  function applyContact(){var c=S.settings.contact||{};
    function set(id,lid,label,val,href){var e=document.getElementById(id),l=document.getElementById(lid);if(!e||!val)return;e.textContent='';var a=h('a',null,val);a.href=href;a.style.color='inherit';e.appendChild(a);if(l)l.textContent=label;var box=e.closest('.ci');if(box)box.classList.remove('ph-ci')}
    set('ct-email','ct-email-l','Email',c.email,'mailto:'+c.email);
    set('ct-phone','ct-phone-l','Phone',c.phone,'tel:'+String(c.phone||'').replace(/[^\d+]/g,''));
    var st=document.getElementById('cf-status');if(st)st.textContent=''}
  function applyWords(){var w=S.settings.hero_words;if(w&&w.length&&window.__heroWords){window.__heroWords.length=0;w.forEach(function(x){window.__heroWords.push(x)})}}

  /* ---------- gallery ---------- */
  function applyGallery(){var gal=document.getElementById('gal');if(!gal||!S.gallery.length)return;var dc={};[].forEach.call(gal.querySelectorAll('.g-item[data-cap]'),function(b){var m=(b.getAttribute('data-full')||'').match(/g\d\d\.jpg$/);if(m)dc[m[0]]=b.getAttribute('data-cap')});
    S.gallery.forEach(function(g){if(!g.caption){var m=String(g.url||'').match(/g\d\d\.jpg$/);if(m&&dc[m[0]])g.caption=dc[m[0]]}});gal.textContent='';
    S.gallery.forEach(function(g,i){var b=h('button','g-item');b.type='button';b.setAttribute('data-full',safeUrl(g.url));if(g.caption)b.setAttribute('data-cap',g.caption);b.setAttribute('aria-label','Open photo '+(i+1)+' of '+S.gallery.length);
      var im=h('img');im.src=safeUrl(g.thumb||g.url);im.alt=g.caption||'';im.loading='lazy';im.decoding='async';b.appendChild(im);
      if(g.caption){var c=h('span','gc');c.appendChild(h('b',null,g.caption));b.appendChild(c)}
      gal.appendChild(b)});
    if(window.__galInit)window.__galInit()}

  /* ---------- events and resources ---------- */
  var ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/></svg>';
  function cover(url){var c=h('div','c-cover');if(url){var im=h('img');im.src=safeUrl(url);im.alt='';im.loading='lazy';c.appendChild(im)}else{var p=h('span','ph-ic');p.innerHTML=ICON;c.appendChild(p)}return c}
  function eventCard(ev){var a=h('a','ev-card');a.href='#event/'+ev.id;var c=cover(ev.cover);
    if(ev.event_date){var p=String(ev.event_date).slice(0,10).split('-'),d=h('span','c-date');d.appendChild(h('b',null,String(+p[2])));d.appendChild(h('small',null,MONTHS[+p[1]-1]+' '+p[0]));c.appendChild(d)}
    var t=h('div','c-tx');if(ev.location)t.appendChild(h('span','c-meta',ev.location));t.appendChild(h('h3',null,ev.title));if(ev.summary)t.appendChild(h('p',null,ev.summary));t.appendChild(h('span','c-more','Read more →'));
    a.appendChild(c);a.appendChild(t);return a}
  function renderEvents(){var up=document.getElementById('ev-upcoming'),past=document.getElementById('ev-past');if(!up||!past)return;
    var today=new Date().toISOString().slice(0,10),U=[],P=[];
    S.events.forEach(function(e){(e.event_date&&String(e.event_date).slice(0,10)>=today?U:P).push(e)});
    U.sort(function(a,b){return a.event_date<b.event_date?-1:1});
    up.textContent='';past.textContent='';U.forEach(function(e){up.appendChild(eventCard(e))});P.forEach(function(e){past.appendChild(eventCard(e))});
    document.getElementById('events-upcoming').hidden=!U.length;
    document.getElementById('ev-empty').hidden=!!P.length}
  var resFilter='all';
  var RIC={video:'<path d="M4 6h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM17 10l5-3v10l-5-3"/>',audio:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="14" width="4.5" height="6" rx="1.5"/><rect x="17" y="14" width="4.5" height="6" rx="1.5"/>',pdf:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',article:'<path d="M4 5h16M4 10h16M4 15h10M4 20h7"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'};
  function isAudio(u){return /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac)(\?|$)/i.test(String(u||''))}
  function resCard(r){var a=h('a','res-card'),out=r.type==='link'&&r.link;a.href=out?safeUrl(r.link):'#resource/'+r.id;if(out){a.target='_blank';a.rel='noopener'}
    var c=cover(r.cover);if(!r.cover&&RIC[r.type]){var ph=c.querySelector('.ph-ic');if(ph)ph.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+RIC[r.type]+'</svg>'}
    c.appendChild(h('span','c-type',TYPES[r.type]||r.type));if(r.type==='video'&&r.cover)c.appendChild(h('span','play'));
    var t=h('div','c-tx');if(r.published_on)t.appendChild(h('span','c-meta',fmtDate(r.published_on)));t.appendChild(h('h3',null,r.title));if(r.summary)t.appendChild(h('p',null,r.summary));
    t.appendChild(h('span','c-more',{video:'Watch →',audio:'Listen →',pdf:'Read or download →',link:'Open link ↗'}[r.type]||'Read →'));a.appendChild(c);a.appendChild(t);return a}
  function renderResources(){var g=document.getElementById('res-grid');if(!g)return;g.textContent='';
    var list=S.resources.filter(function(r){return resFilter==='all'||r.type===resFilter});
    list.forEach(function(r){g.appendChild(resCard(r))});
    var em=document.getElementById('res-empty');em.hidden=!!list.length;
    if(S.resources.length&&!list.length){em.querySelector('b').textContent='Nothing here yet';em.querySelector('p').textContent='There are no '+(PLURAL[resFilter]||'items')+' to show yet. Try another type.'}}
  var tabs=document.getElementById('res-tabs');
  if(tabs)tabs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;resFilter=b.getAttribute('data-t');[].forEach.call(tabs.children,function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});renderResources()});

  /* ---------- home: carousel and testimonials ---------- */
  var HK={news:'News',activity:'Activity',photo:'Photo'};
  function renderHighlights(){var tr=document.getElementById('hl-track');if(!tr||!S.highlights.length)return;tr.textContent='';
    S.highlights.forEach(function(x){var a=h(x.link?'a':'div','hl-slide');if(x.link){a.href=safeUrl(x.link);if(!/^#/.test(x.link)){a.target='_blank';a.rel='noopener'}}
      if(x.image){var im=h('img');im.src=safeUrl(x.image);im.alt='';im.loading='lazy';im.decoding='async';a.appendChild(im)}
      var t=h('span','hl-tx');t.appendChild(h('span','hl-tag '+x.kind,HK[x.kind]||x.kind));if(x.title)t.appendChild(h('b',null,x.title));if(x.summary)t.appendChild(h('span','hl-sum',x.summary));if(x.link)t.appendChild(h('span','hl-more','Read more →'));a.appendChild(t);tr.appendChild(a)});
    if(window.__carInit)window.__carInit()}
  function renderTestimonials(){var g=document.getElementById('tm-grid');if(!g||!S.testimonials.length)return;g.textContent='';
    S.testimonials.forEach(function(x){var f=h('figure','tm');f.appendChild(h('blockquote',null,x.quote));var c=h('figcaption');
      if(x.photo){var im=h('img');im.src=safeUrl(x.photo);im.alt='';im.loading='lazy';c.appendChild(im)}else{var av=h('span','av');av.setAttribute('aria-hidden','true');c.appendChild(av)}
      var w=h('span');w.appendChild(h('b',null,x.name));if(x.role)w.appendChild(h('small',null,x.role));c.appendChild(w);f.appendChild(c);g.appendChild(f)})}

  /* ---------- careers ---------- */
  var carFilter='all';
  function today(){return new Date().toISOString().slice(0,10)}
  function carOpen(c){return !c.deadline||String(c.deadline).slice(0,10)>=today()}
  function carMeta(c){return [c.location,c.duration,c.deadline?'Apply by '+fmtDate(c.deadline):''].filter(Boolean).join('  ·  ')}
  function renderCareers(){var g=document.getElementById('car-list');if(!g)return;g.textContent='';
    var open=S.careers.filter(carOpen),list=open.filter(function(c){return carFilter==='all'||c.kind===carFilter});
    list.forEach(function(c){var a=h('a','car-card');a.href='#career/'+c.id;var d=h('div'),top=h('div','car-top');top.appendChild(h('span','car-chip '+c.kind,KINDS[c.kind]||c.kind));var m=carMeta(c);if(m)top.appendChild(h('span','c-meta',m));
      d.appendChild(top);d.appendChild(h('h3',null,c.title));if(c.summary)d.appendChild(h('p',null,c.summary));a.appendChild(d);a.appendChild(h('span','c-more','View and apply →'));g.appendChild(a)});
    var em=document.getElementById('car-empty');em.hidden=!!list.length;
    if(open.length&&!list.length){em.querySelector('b').textContent='Nothing of this type right now';em.querySelector('p').textContent='Try another type, or send a general application with the form below.'}
    fillPositions()}
  function fillPositions(keep){var k=document.getElementById('af-kind'),p=document.getElementById('af-pos');if(!k||!p)return;var cur=keep||p.value;p.textContent='';var o=h('option',null,'General application');o.value='';p.appendChild(o);
    S.careers.filter(function(c){return carOpen(c)&&c.kind===k.value}).forEach(function(c){var x=h('option',null,c.title);x.value=c.id;p.appendChild(x)});p.value=cur;if(p.selectedIndex<0)p.value=''}
  var ctabs=document.getElementById('car-tabs');
  if(ctabs)ctabs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;carFilter=b.getAttribute('data-t');[].forEach.call(ctabs.children,function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});renderCareers()});
  var afk=document.getElementById('af-kind');if(afk)afk.addEventListener('change',function(){fillPositions()});
  window.__cmsApplyReset=function(){fillPositions()};
  window.__cmsApply=function(row,cv){return (cv?SB.uploadCv(cv).catch(function(e){var x=new Error('cv');x.userMessage='Sorry, your CV could not be uploaded. Check that it is a PDF or Word file of 5 MB or less, then try again.';throw x}):Promise.resolve(null)).then(function(path){if(path)row.cv=path;return SB.insert('applications',row,true)})};
  function careerDetail(id){var it=null;S.careers.forEach(function(x){if(String(x.id)===id)it=x});if(!it)return null;
    var back=document.getElementById('dt-back'),body=document.getElementById('dt-body');body.textContent='';back.href='#careers';back.textContent='Careers';
    document.getElementById('dt-title').textContent=it.title;document.getElementById('dt-sub').textContent=it.summary||'';
    document.getElementById('dt-kick').textContent=[KINDS[it.kind]||it.kind,carMeta(it)].filter(Boolean).join('  ·  ');
    if(it.body)body.appendChild(rich(it.body));
    var act=h('div','dt-actions');
    if(carOpen(it)){var ap=h('a','btn btn-primary','Apply for this role');ap.href='#apply';ap.addEventListener('click',function(){var k=document.getElementById('af-kind');if(k){k.value=it.kind;fillPositions(it.id)}});act.appendChild(ap)}
    else act.appendChild(h('p','form-note','Applications for this role have closed.'));
    var bk=h('a','btn btn-navy','← Back to careers');bk.href='#careers';act.appendChild(bk);body.appendChild(act);
    if(window.__titles)window.__titles.detail=it.title;return 'detail'}

  function detail(kind,id){var list=kind==='event'?S.events:S.resources,it=null;list.forEach(function(x){if(String(x.id)===id)it=x});if(!it)return null;
    var back=document.getElementById('dt-back'),body=document.getElementById('dt-body');body.textContent='';
    back.href=kind==='event'?'#events':'#resources';back.textContent=kind==='event'?'Events':'Resources';
    document.getElementById('dt-title').textContent=it.title;document.getElementById('dt-sub').textContent=it.summary||'';
    document.getElementById('dt-kick').textContent=kind==='event'?[fmtDate(it.event_date),it.location].filter(Boolean).join('  ·  '):[TYPES[it.type]||it.type,fmtDate(it.published_on)].filter(Boolean).join('  ·  ');
    var res=kind==='resource',media=null,used={};
    if(res&&it.type==='video'){if(it.file){media=h('div','dt-video');var v=h('video');v.src=safeUrl(it.file);v.controls=true;v.preload='metadata';v.setAttribute('playsinline','');if(it.cover)v.poster=safeUrl(it.cover);media.appendChild(v);used.file=1;used.cover=1}else if(it.link){media=videoEl(it.link,'dt-video');if(media)used.link=1}}
    else if(res&&it.type==='audio'){var src=it.file||(isAudio(it.link)?it.link:'');if(src){media=h('audio','dt-audio');media.src=safeUrl(src);media.controls=true;media.preload='metadata';if(it.file)used.file=1;else used.link=1}else if(it.link){media=videoEl(it.link,'dt-video');if(media)used.link=1}}
    else if(res&&it.link)media=videoEl(it.link,'dt-video'),used.link=media?1:0;
    if(it.cover&&!used.cover&&!(media&&media.className==='dt-video')){var im=h('img','dt-cover');im.src=safeUrl(it.cover);im.alt='';body.appendChild(im)}
    if(media)body.appendChild(media);
    if(res&&it.type==='pdf'&&it.file){var pf=h('iframe','dt-pdf');pf.src=safeUrl(it.file);pf.title=it.title;pf.loading='lazy';body.appendChild(pf)}
    if(it.body)body.appendChild(rich(it.body));
    if(kind==='event'&&it.photos&&it.photos.length){var pg=h('div','dt-photos');it.photos.forEach(function(u){var a=h('a');a.href=safeUrl(u);a.target='_blank';a.rel='noopener';var i2=h('img');i2.src=safeUrl(u);i2.alt='';i2.loading='lazy';a.appendChild(i2);pg.appendChild(a)});body.appendChild(pg)}
    var act=h('div','dt-actions');
    if(res&&it.file){var d=h('a','btn btn-primary',it.type==='pdf'?'Open or download the PDF':'Download');d.href=safeUrl(it.file);d.target='_blank';d.rel='noopener';if(it.type!=='pdf')d.setAttribute('download','');act.appendChild(d)}
    if(res&&it.link&&!used.link){var o=h('a','btn btn-navy',it.type==='article'?'Read the original':'Open link');o.href=safeUrl(it.link);o.target='_blank';o.rel='noopener';act.appendChild(o)}
    var bk=h('a','btn btn-navy','← Back to '+(kind==='event'?'events':'resources'));bk.href=back.getAttribute('href');act.appendChild(bk);body.appendChild(act);
    if(window.__titles)window.__titles.detail=it.title;return 'detail'}

  function customPage(slug){var pg=null;S.pages.forEach(function(p){if(p.slug===slug)pg=p});if(!pg||(!pg.published&&!root.classList.contains('cms-editing')))return null;
    document.getElementById('cp-title').textContent=pg.title;document.getElementById('cp-crumb').textContent=pg.title;document.getElementById('cp-sub').textContent=pg.subtitle||'';
    var body=document.getElementById('cp-body');body.textContent='';applyLayout('custom',pg.layout||[],body);
    views.custom.setAttribute('data-slug',slug);if(window.__titles)window.__titles.custom=pg.title;return 'custom'}

  /* ---------- hooks used by the page router ---------- */
  window.__cmsRoute=function(hh){if(!S.loaded)return null;var m;
    if((m=hh.match(/^event\/(.+)$/)))return detail('event',m[1]);
    if((m=hh.match(/^resource\/(.+)$/)))return detail('resource',m[1]);
    if((m=hh.match(/^career\/(.+)$/)))return careerDetail(m[1]);
    if((m=hh.match(/^p\/([\w-]+)$/)))return customPage(m[1]);
    return null};
  window.__cmsAfterRoute=function(name){if(S.loaded&&hiddenPages().indexOf(name)>=0&&!root.classList.contains('cms-editing'))location.hash='#home'};
  window.__cmsMember=function(id){var v=views.member;if(!v)return;[].forEach.call(v.querySelectorAll('[data-ct],[data-ci]'),function(e){e.removeAttribute('data-ct');e.removeAttribute('data-ci')});
    var mb=document.getElementById('mp-body');mb.removeAttribute('data-dyn');scan(v,'member/'+id);mb.setAttribute('data-dyn','');
    if(S.loaded)applyOverrides(v);if(window.CMS&&CMS.onMember)CMS.onMember(v)};
  window.__cmsSend=function(row){return SB.insert('messages',row,true)};

  /* ---------- load and apply ---------- */
  function q(t,qs,auth){return SB.select(t,qs,!auth).catch(function(){return []})}
  Promise.all([q('settings','select=key,value'),q('overrides','select=key,html'),q('pages','select=*&order=title',wantEdit),q('gallery','select=*&order=sort,created_at'),
    q('events','select=*&order=event_date.desc.nullslast',wantEdit),q('resources','select=*&order=published_on.desc.nullslast,created_at.desc',wantEdit),q('careers','select=*&order=deadline.asc.nullslast,created_at.desc'),q('highlights','select=*&order=sort,created_at.desc'),q('testimonials','select=*&order=sort,created_at.desc')]).then(function(r){
    r[0].forEach(function(x){S.settings[x.key]=x.value});r[1].forEach(function(x){S.overrides[x.key]=x.html});
    S.pages=r[2];S.gallery=r[3];S.events=wantEdit?r[4]:r[4].filter(function(e){return e.published!==false});S.resources=wantEdit?r[5]:r[5].filter(function(e){return e.published!==false});S.careers=r[6].filter(function(e){return e.published!==false});S.highlights=r[7].filter(function(e){return e.published!==false});S.testimonials=r[8].filter(function(e){return e.published!==false});S.loaded=true;
    applyOverrides();applyAllLayouts();applyMenu();applyContact();applyWords();applyGallery();renderEvents();renderResources();renderCareers();renderHighlights();renderTestimonials();if(window.__calSet)window.__calSet(S.events.filter(function(e){return e.published!==false}));
    var mv=views.member;if(mv&&!mv.hidden)applyOverrides(mv);
    if(window.__route)window.__route();
    done();
    if(wantEdit)SB.rpc('is_admin').then(function(ok){if(ok===true){var s=document.createElement('script');s.src='cms-edit.js';document.body.appendChild(s)}}).catch(function(){});
  }).catch(done);

  window.CMS={S:S,views:views,h:h,clean:clean,scan:scan,renderBlock:renderBlock,applyLayout:applyLayout,applyAllLayouts:applyAllLayouts,applyMenu:applyMenu,applyOverrides:applyOverrides,customPage:customPage};
})();
