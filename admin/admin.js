/* ASCA admin portal */
(function(){
  var app=document.getElementById('app'),SB=window.SB,me='';
  var BUILTIN=[['home','Home'],['about','About'],['work','Our work'],['academy','Academy'],['people','People'],['gallery','Gallery'],['events','Events'],['resources','Resources'],['careers','Careers'],['contact','Contact us']];
  var DEFAULT_MENU=[{label:'About',href:'#about'},{label:'Our work',href:'#work'},{label:'Academy',href:'#academy'},{label:'People',href:'#people'},{label:'Gallery',href:'#gallery'},{label:'Events',href:'#events'},{label:'Resources',href:'#resources'},{label:'Careers',href:'#careers'},{label:'Contact us',href:'#contact',btn:true}];
  var DEFAULT_WORDS=['Safe AI for Children','Research & Innovation','AI Literacy','Digital Safety','Responsible AI at Work','Safe AI for Consumers','Mental Health & Well-being','Deception and Crime','Environment & Resources','AI Policy & Governance'];
  var TYPES=[['video','Video'],['audio','Audio'],['pdf','PDF'],['article','Article'],['link','Link']];
  var KINDS=[['internship','Internship'],['job','Job'],['volunteer','Volunteer']],STATUSES=[['new','New'],['reviewed','Reviewed'],['shortlisted','Shortlisted'],['declined','Declined']];
  function nameOf(list,v){var n=v;list.forEach(function(t){if(t[0]===v)n=t[1]});return n}
  var NAV=[['dashboard','Dashboard'],['messages','Messages'],['pages','Pages and sections'],['menu','Menu'],['highlights','Home carousel'],['testimonials','Testimonials'],['gallery','Gallery'],['events','Events'],['resources','Resources'],['careers','Careers'],['applications','Applications'],['settings','Settings']];
  var HKINDS=[['news','News'],['activity','Activity'],['photo','Photo']];

  /* ---------- helpers ---------- */
  function el(tag,props,kids){var e=document.createElement(tag);if(props)Object.keys(props).forEach(function(k){var v=props[k];if(v==null||v===false)return;
      if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);else if(k in e&&k!=='list'&&k!=='type'&&k!=='for')e[k]=v;else e.setAttribute(k,v===true?'':v)});
    (kids||[]).forEach(function(c){if(c!=null)e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
  function toast(msg,err){[].forEach.call(document.querySelectorAll('.toast'),function(x){x.remove()});var t=el('div',{class:'toast'+(err?' err':''),role:'status',text:msg});document.body.appendChild(t);setTimeout(function(){t.remove()},err?6500:2600)}
  function fail(e){if(e&&(e.status===401||e.status===403)){toast('Your session has ended. Please sign in again.',true);SB.signOut().then(boot);return}toast((e&&e.message)||'Something went wrong',true)}
  function btn(label,cls,fn,extra){var p={class:'btn '+(cls||''),type:'button',text:label,onclick:fn};if(extra)Object.keys(extra).forEach(function(k){p[k]=extra[k]});return el('button',p)}
  function field(parent,label,type,val,opts){opts=opts||{};var id='f'+Math.random().toString(36).slice(2,9),i;
    if(type==='textarea'){i=el('textarea',{id:id});i.value=val||''}
    else if(type==='select'){i=el('select',{id:id},(opts.options||[]).map(function(o){return el('option',{value:o[0],text:o[1]})}));if(val!=null)i.value=val}
    else{i=el('input',{id:id,type:type||'text'});i.value=val||''}
    if(opts.placeholder)i.placeholder=opts.placeholder;if(opts.required)i.required=true;if(opts.autocomplete)i.setAttribute('autocomplete',opts.autocomplete);if(opts.maxlength)i.maxLength=opts.maxlength;
    var l=el('label',{class:'f',for:id,text:label});parent.appendChild(l);parent.appendChild(i);if(opts.hint)parent.appendChild(el('p',{class:'hint',text:opts.hint}));return i}
  function check(parent,label,val){var i=el('input',{type:'checkbox'});i.checked=!!val;parent.appendChild(el('label',{class:'check'},[i,label]));return i}
  function clean(html){var t=document.createElement('template');t.innerHTML=String(html||'');
    [].forEach.call(t.content.querySelectorAll('script,style,object,embed,link,meta,base,iframe,form'),function(n){n.remove()});
    [].forEach.call(t.content.querySelectorAll('*'),function(n){[].slice.call(n.attributes).forEach(function(a){if(/^on/i.test(a.name)||a.name==='style'||a.name==='class'||(/^(href|src)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value)))n.removeAttribute(a.name)})});
    return t.innerHTML.trim()}
  function rte(parent,label,html){parent.appendChild(el('label',{class:'f',text:label}));var ed=el('div',{class:'rte',role:'textbox','aria-multiline':'true','aria-label':label});ed.contentEditable='true';ed.innerHTML=clean(html);
    var tb=el('div',{class:'rtb'});[['Bold','bold'],['Italic','italic'],['Heading','formatBlock','h3'],['Paragraph','formatBlock','p'],['• List','insertUnorderedList'],['1. List','insertOrderedList'],['Quote','formatBlock','blockquote'],['Link','link'],['Clear format','removeFormat']].forEach(function(x){
      var b=el('button',{type:'button',text:x[0]});b.addEventListener('mousedown',function(e){e.preventDefault()});
      b.addEventListener('click',function(){ed.focus();if(x[1]==='link'){var u=prompt('Link address (for example https://…)');if(u)document.execCommand('createLink',false,u)}else document.execCommand(x[1],false,x[2]||null)});tb.appendChild(b)});
    ed.addEventListener('paste',function(e){e.preventDefault();var t=(e.clipboardData||window.clipboardData).getData('text/plain');document.execCommand('insertText',false,t)});
    parent.appendChild(tb);parent.appendChild(ed);return {get:function(){var v=clean(ed.innerHTML);return ed.textContent.trim()?v:''}}}
  function imageField(parent,label,val,folder){parent.appendChild(el('label',{class:'f',text:label}));var cur=val||'',box=el('div',{class:'up'}),img=el('img',{alt:''}),inp=el('input',{type:'file',accept:'image/*','aria-label':label}),rm=btn('Remove','red sm',function(){cur='';draw()});
    function draw(){img.hidden=!cur;rm.hidden=!cur;if(cur)img.src=cur}
    inp.addEventListener('change',function(){var f=inp.files[0];inp.value='';if(!f)return;toast('Uploading…');SB.uploadImage(f,1600,folder||'images').then(function(u){cur=u;draw();toast('Image uploaded')}).catch(fail)});
    box.appendChild(img);box.appendChild(inp);box.appendChild(rm);parent.appendChild(box);draw();return {get:function(){return cur}}}
  function imagesField(parent,label,val,folder){parent.appendChild(el('label',{class:'f',text:label}));var list=(val||[]).slice(),th=el('div',{class:'thumbs'}),inp=el('input',{type:'file',accept:'image/*',multiple:true,'aria-label':label});
    function draw(){th.textContent='';list.forEach(function(u,i){th.appendChild(el('div',null,[el('img',{src:u,alt:''}),el('button',{type:'button',text:'×','aria-label':'Remove photo',onclick:function(){list.splice(i,1);draw()}})]))})}
    inp.addEventListener('change',function(){var fs=[].slice.call(inp.files);inp.value='';if(!fs.length)return;toast('Uploading '+fs.length+' photo'+(fs.length>1?'s':'')+'…');
      fs.reduce(function(p,f){return p.then(function(){return SB.uploadImage(f,1600,folder||'images').then(function(u){list.push(u);draw()})})},Promise.resolve()).then(function(){toast('Uploaded')}).catch(fail)});
    parent.appendChild(inp);parent.appendChild(th);draw();return {get:function(){return list}}}
  function fmt(d,time){if(!d)return'';var x=new Date(String(d).length<=10?d+'T00:00:00':d);if(isNaN(x))return String(d);return x.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+(time?', '+x.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'')}
  function page(title,sub,actions){var m=document.getElementById('main');m.textContent='';var hd=el('header',null,[el('div',null,[el('h1',{text:title,tabindex:'-1'}),sub?el('p',{text:sub}):null]),el('div',{class:'actions'},actions||[])]);m.appendChild(hd);return m}
  function empty(title,text){return el('div',{class:'empty'},[el('b',{text:title}),el('span',{text:text})])}
  function setting(key){return SB.select('settings','select=value&key=eq.'+key).then(function(r){return r&&r[0]?r[0].value:null})}
  function saveSetting(key,value){return SB.upsert('settings',[{key:key,value:value,updated_at:new Date().toISOString()}],'key')}
  var UDOM='@users.asaa.invalid';
  function toEmail(u){u=String(u||'').trim().toLowerCase();return u.indexOf('@')>=0?u:u+UDOM}
  function showUser(e){e=String(e||'');return e.slice(-UDOM.length)===UDOM?e.slice(0,-UDOM.length):e}
  var QS=['What was the name of your first school?','In which town or village were you born?','What is the first name of your oldest cousin?','What was the name of your first pet?','What was your childhood nickname?','What is the name of the street you grew up on?'];
  function slugify(s){return String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)}

  /* ---------- sign in ---------- */
  function authScreen(mode,note){app.textContent='';var card=el('div',{class:'auth-card'});app.appendChild(el('div',{class:'auth'},[card]));
    card.appendChild(el('img',{src:'/img/logo.png',alt:'AI Safety Coalition Africa'}));
    var err=el('p',{class:'err',role:'alert'});
    if(!SB||!SB.ready){card.appendChild(el('h1',{text:'Admin portal'}));card.appendChild(el('p',{class:'sub',text:'The site is not connected to its database yet.'}));return}
    if(mode==='setup'){
      card.appendChild(el('h1',{text:'Set your password'}));card.appendChild(el('p',{class:'sub',text:'Enter your username, the one-time setup code you were given, and the password you want.'}));
      var f=el('form');var em=field(f,'Username','text','',{required:true,autocomplete:'username'}),co=field(f,'Setup code','text','',{required:true,autocomplete:'off'}),p1=field(f,'New password','password','',{required:true,autocomplete:'new-password',hint:'At least 10 characters.'}),p2=field(f,'Repeat the new password','password','',{required:true,autocomplete:'new-password'});
      var go=el('button',{class:'btn green',type:'submit',text:'Set password and sign in'});f.appendChild(el('div',{class:'formrow'},[go]));f.appendChild(err);
      f.addEventListener('submit',function(e){e.preventDefault();err.textContent='';if(p1.value.length<10){err.textContent='Choose a password of at least 10 characters.';return}if(p1.value!==p2.value){err.textContent='The two passwords do not match.';return}
        go.disabled=true;SB.rpc('claim_admin',{p_email:toEmail(em.value),p_code:co.value.trim().toUpperCase(),p_password:p1.value}).then(function(){return SB.signIn(toEmail(em.value),p1.value)}).then(boot).catch(function(x){go.disabled=false;err.textContent=x.message})});
      card.appendChild(f);card.appendChild(el('p',{style:'margin-top:18px'},[el('button',{class:'linkbtn',type:'button',text:'Back to sign in',onclick:function(){authScreen()}})]));em.focus();return}
    if(mode==='reset'){
      card.appendChild(el('h1',{text:'Reset your password'}));var sub=el('p',{class:'sub',text:'Enter your username. You will then answer your security questions.'});card.appendChild(sub);
      var fa=el('form'),un=field(fa,'Username','text','',{required:true,autocomplete:'username'}),ga=el('button',{class:'btn',type:'submit',text:'Continue'});fa.appendChild(el('div',{class:'formrow'},[ga]));fa.appendChild(err);card.appendChild(fa);
      var back=el('p',{style:'margin-top:18px'},[el('button',{class:'linkbtn',type:'button',text:'Back to sign in',onclick:function(){authScreen()}})]);card.appendChild(back);
      fa.addEventListener('submit',function(e){e.preventDefault();err.textContent='';ga.disabled=true;var user=un.value;
        SB.rpc('reset_questions',{p_user:user}).then(function(qs){ga.disabled=false;
          if(!qs||!qs.length){err.textContent='No security questions are set for this username. Ask another admin for a setup code instead.';return}
          fa.remove();sub.textContent='Answer all three questions, then choose a new password.';var fb=el('form'),ans=qs.map(function(q){return field(fb,q,'text','',{required:true,autocomplete:'off'})});
          var n1=field(fb,'New password','password','',{required:true,autocomplete:'new-password',hint:'At least 10 characters.'}),n2=field(fb,'Repeat the new password','password','',{required:true,autocomplete:'new-password'}),gb=el('button',{class:'btn green',type:'submit',text:'Reset password and sign in'});
          fb.appendChild(el('div',{class:'formrow'},[gb]));fb.appendChild(err);card.insertBefore(fb,back);ans[0].focus();
          fb.addEventListener('submit',function(e2){e2.preventDefault();err.textContent='';if(n1.value.length<10){err.textContent='Choose a password of at least 10 characters.';return}if(n1.value!==n2.value){err.textContent='The two passwords do not match.';return}
            gb.disabled=true;SB.rpc('reset_password',{p_user:user,p_answers:ans.map(function(a){return a.value}),p_password:n1.value}).then(function(r){if(!r||!r.ok){gb.disabled=false;err.textContent=(r&&r.message)||'Those answers do not match';return}return SB.signIn(toEmail(user),n1.value).then(boot)}).catch(function(x){gb.disabled=false;err.textContent=x.message})})
        }).catch(function(x){ga.disabled=false;err.textContent=x.message})});
      un.focus();return}
    card.appendChild(el('h1',{text:'Admin portal'}));card.appendChild(el('p',{class:'sub',text:'Sign in to manage the ASCA website.'}));
    var f2=el('form'),e2=field(f2,'Username','text','',{required:true,autocomplete:'username'}),pw=field(f2,'Password','password','',{required:true,autocomplete:'current-password'});
    var go2=el('button',{class:'btn',type:'submit',text:'Sign in'});f2.appendChild(el('div',{class:'formrow'},[go2]));f2.appendChild(err);if(note)err.textContent=note;
    f2.addEventListener('submit',function(e){e.preventDefault();err.textContent='';go2.disabled=true;SB.signIn(toEmail(e2.value),pw.value).then(boot).catch(function(x){go2.disabled=false;err.textContent=/invalid/i.test(x.message)?'That username and password do not match.':x.message})});
    card.appendChild(f2);card.appendChild(el('p',{style:'margin-top:18px'},[el('button',{class:'linkbtn',type:'button',text:'Forgot your password?',onclick:function(){authScreen('reset')}})]));card.appendChild(el('p',{style:'margin-top:8px'},[el('button',{class:'linkbtn',type:'button',text:'I have a setup code',onclick:function(){authScreen('setup')}})]));e2.focus()}

  function boot(){if(!SB||!SB.ready){authScreen();return}var s=SB.session();if(!s){authScreen();return}
    SB.rpc('is_admin').then(function(ok){if(ok!==true){SB.signOut().then(function(){authScreen(null,'This account is not allowed to manage the website.')});return}me=(SB.session()||{}).email||'';shell();route()}).catch(function(){SB.signOut().then(function(){authScreen()})})}

  /* ---------- shell ---------- */
  var badge=null,abadge=null;
  function shell(){app.textContent='';var sh=el('div',{class:'shell'});
    var nav=el('nav',{'aria-label':'Admin sections'});NAV.forEach(function(n){var a=el('a',{class:'nl',href:'#'+n[0],'data-n':n[0]},[el('span',{text:n[1]})]);if(n[0]==='messages'){badge=el('span',{class:'badge',hidden:true});a.appendChild(badge)}if(n[0]==='applications'){abadge=el('span',{class:'badge',hidden:true});a.appendChild(abadge)}nav.appendChild(a)});
    var side=el('aside',{class:'side',id:'side'},[el('div',{class:'brand'},[el('img',{src:'/img/mark.png',alt:''}),el('div',null,['ASCA website',el('small',{text:'Admin portal'})])]),nav,
      el('div',{class:'foot'},[el('a',{class:'nl',href:'/?edit=1',text:'Edit the website'}),el('a',{class:'nl',href:'/',target:'_blank',rel:'noopener',text:'View the website'}),el('p',{class:'who',text:'Signed in as '+showUser(me)}),el('button',{class:'nl',type:'button',text:'Sign out',onclick:function(){SB.signOut().then(function(){authScreen()})}})])]);
    var top=el('div',{class:'topbar'},[el('b',{text:'ASCA admin'}),el('button',{type:'button',text:'Menu','aria-controls':'side','aria-expanded':'false',onclick:function(e){var o=sh.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)}})]);
    var main=el('main',{class:'main',id:'main'});
    sh.appendChild(side);sh.appendChild(el('div',null,[top,main]));app.appendChild(sh);
    side.addEventListener('click',function(e){if(e.target.closest('a,button'))sh.classList.remove('open')});
    main.addEventListener('click',function(){sh.classList.remove('open')});
    refreshBadge()}
  function refreshBadge(){SB.select('messages','select=id&is_read=eq.false&archived=eq.false').then(function(r){if(!badge)return;badge.hidden=!r.length;badge.textContent=r.length}).catch(function(){});
    SB.select('applications','select=id&status=eq.new').then(function(r){if(!abadge)return;abadge.hidden=!r.length;abadge.textContent=r.length}).catch(function(){})}
  var VIEWS={};
  function route(){if(!document.getElementById('main'))return;var hsh=location.hash.slice(1)||'dashboard',name=hsh.split('/')[0];if(!VIEWS[name])name='dashboard';
    [].forEach.call(document.querySelectorAll('.side a[data-n]'),function(a){if(a.getAttribute('data-n')===name)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    VIEWS[name](hsh.split('/').slice(1).join('/'));window.scrollTo(0,0)}
  addEventListener('hashchange',route);

  /* ---------- dashboard ---------- */
  VIEWS.dashboard=function(){var m=page('Dashboard','Everything on the ASCA website is managed from here.',[el('a',{class:'btn green',href:'/?edit=1',text:'Edit the website'})]);
    var nudge=el('div');m.appendChild(nudge);SB.rpc('my_security_questions').then(function(q){if(!q||!q.length)nudge.appendChild(el('div',{class:'note'},[el('b',{text:'Set your security questions. '}),'They are the only way to reset your password yourself if you forget it. ',el('a',{href:'#settings',text:'Open Settings'})]))}).catch(function(){});
    var stats=el('div',{class:'grid stats'}),latest=el('div',{class:'card'},[el('h2',{text:'Latest messages'}),el('p',{text:'Sent through the Contact us form.'})]);m.appendChild(stats);m.appendChild(latest);
    m.appendChild(el('div',{class:'card'},[el('h2',{text:'How it works'}),el('p',{text:'Two places do everything.'}),
      el('p',{},[el('b',{text:'Edit the website '}),'opens the live site in edit mode. Click any text to change it, click an image to replace it, and use the small toolbar on each section to move, hide, add or delete sections. Press Save changes when you are done.']),
      el('p',{style:'margin-top:10px'},[el('b',{text:'This portal '}),'holds everything else: messages, pages, the menu, the home page carousel, testimonials, gallery photos, events, resources, careers, applications and settings.'])]));
    Promise.all([SB.select('messages','select=id,name,email,message,is_read,created_at&archived=eq.false&order=created_at.desc'),SB.select('events','select=id'),SB.select('resources','select=id'),SB.select('gallery','select=id'),SB.select('pages','select=id'),SB.select('applications','select=id&status=eq.new').catch(function(){return []}),SB.select('careers','select=id').catch(function(){return []})]).then(function(r){
      var unread=r[0].filter(function(x){return !x.is_read}).length;
      [[unread,'Unread messages','messages',unread>0],[r[5].length,'New applications','applications',r[5].length>0],[r[6].length,'Career openings','careers'],[r[1].length,'Events','events'],[r[2].length,'Resources','resources'],[r[3].length,'Gallery photos','gallery'],[r[4].length,'Extra pages','pages']].forEach(function(s){stats.appendChild(el('a',{class:'stat'+(s[3]?' hot':''),href:'#'+s[2]},[el('b',{text:String(s[0])}),el('span',{text:s[1]})]))});
      if(!r[0].length)latest.appendChild(empty('No messages yet','Messages from the Contact us form will appear here.'));
      else{var rows=el('div',{class:'rows'});r[0].slice(0,5).forEach(function(x){rows.appendChild(el('div',{class:'row'},[el('div',{class:'t'},[el('b',{text:x.name+(x.is_read?'':'  •  new')}),el('small',{text:x.message.slice(0,120)})]),el('small',{text:fmt(x.created_at,true)})]))});latest.appendChild(rows);latest.appendChild(el('div',{class:'formrow'},[el('a',{class:'btn ghost sm',href:'#messages',text:'Open all messages'})]))}
    }).catch(fail)};

  /* ---------- messages ---------- */
  VIEWS.messages=function(){var arch=false,m=page('Messages','Messages people send through the Contact us form.');
    var tabs=el('div',{class:'tabs',role:'group','aria-label':'Message folder'}),card=el('div',{class:'card'});m.appendChild(tabs);m.appendChild(card);
    [['Inbox',false],['Archived',true]].forEach(function(t){tabs.appendChild(el('button',{type:'button',text:t[0],'aria-pressed':String(t[1]===arch),onclick:function(e){arch=t[1];[].forEach.call(tabs.children,function(b){b.setAttribute('aria-pressed',String(b===e.currentTarget))});load()}}))});
    function load(){SB.select('messages','select=*&archived=eq.'+arch+'&order=created_at.desc').then(function(list){card.textContent='';
      if(!list.length){card.appendChild(empty(arch?'Nothing archived':'No messages yet',arch?'Messages you archive are kept here.':'When someone sends the Contact us form, the message arrives here.'));return}
      list.forEach(function(x){var box=el('div',{class:'msg'+(x.is_read?' read':'')}),body=el('div',{class:'body',hidden:true});
        var head=el('button',{type:'button','aria-expanded':'false'},[el('span',{class:'dot','aria-hidden':'true'}),el('span',{class:'mh'},[el('b',{text:x.name+(x.is_read?'':' (new)')}),el('span',{text:x.message})]),el('time',{text:fmt(x.created_at,true)})]);
        head.addEventListener('click',function(){var open=body.hidden;body.hidden=!open;head.setAttribute('aria-expanded',String(open));
          if(open&&!x.is_read){x.is_read=true;box.classList.add('read');head.querySelector('b').textContent=x.name;SB.update('messages','id=eq.'+x.id,{is_read:true}).then(refreshBadge).catch(fail)}});
        var dl=el('dl');[['From',x.name],['Email',x.email],['Organisation',x.organisation],['Interested in',x.interest],['Received',fmt(x.created_at,true)]].forEach(function(d){if(d[1]){dl.appendChild(el('dt',{text:d[0]}));dl.appendChild(el('dd',{text:d[1]}))}});
        body.appendChild(dl);body.appendChild(el('p',{class:'text',text:x.message}));
        body.appendChild(el('div',{class:'formrow'},[el('a',{class:'btn sm',href:'mailto:'+encodeURIComponent(x.email)+'?subject='+encodeURIComponent('Re: your message to AI Safety Coalition Africa'),text:'Reply by email'}),
          btn(x.is_read?'Mark as unread':'Mark as read','ghost sm',function(){SB.update('messages','id=eq.'+x.id,{is_read:!x.is_read}).then(function(){refreshBadge();load()}).catch(fail)}),
          btn(arch?'Move back to inbox':'Archive','ghost sm',function(){SB.update('messages','id=eq.'+x.id,{archived:!arch,is_read:true}).then(function(){toast(arch?'Moved to inbox':'Archived');refreshBadge();load()}).catch(fail)}),
          btn('Delete','red sm',function(){if(confirm('Delete this message for good?'))SB.remove('messages','id=eq.'+x.id).then(function(){toast('Message deleted');refreshBadge();load()}).catch(fail)})]));
        box.appendChild(head);box.appendChild(body);card.appendChild(box)})}).catch(fail)}
    load()};

  /* ---------- pages ---------- */
  VIEWS.pages=function(arg){if(arg==='new'||arg.indexOf('edit/')===0)return pageForm(arg==='new'?null:arg.slice(5));
    var m=page('Pages and sections','Show or hide pages, add your own pages, and open any page to edit its sections.',[el('a',{class:'btn green',href:'#pages/new',text:'+ New page'})]);
    var c1=el('div',{class:'card'},[el('h2',{text:'Main pages'}),el('p',{text:'A hidden page disappears from the menu and cannot be opened by visitors.'})]),c2=el('div',{class:'card'},[el('h2',{text:'Your pages'}),el('p',{text:'Pages you create. Build them from sections in the visual editor, then add them to the menu.'})]);m.appendChild(c1);m.appendChild(c2);
    Promise.all([setting('hidden_pages'),SB.select('pages','select=*&order=title'),setting('menu')]).then(function(r){var hidden=r[0]||[],menu=r[2];
      var rows=el('div',{class:'rows'});BUILTIN.forEach(function(b){var off=hidden.indexOf(b[0])>=0;
        rows.appendChild(el('div',{class:'row'},[el('div',{class:'t'},[el('b',{text:b[1]}),el('small',{text:b[0]==='home'?'/':'/#'+b[0]})]),el('span',{class:'pill'+(off?' off':''),text:off?'Hidden':'Visible'}),
          el('a',{class:'btn sm',href:'/?edit=1#'+b[0],text:'Edit sections'}),
          b[0]==='home'?null:btn(off?'Show':'Hide','ghost sm',function(){var h=hidden.filter(function(x){return x!==b[0]});if(!off)h.push(b[0]);saveSetting('hidden_pages',h).then(function(){toast(off?b[1]+' is visible again':b[1]+' is now hidden');VIEWS.pages('')}).catch(fail)})]))});c1.appendChild(rows);
      if(!r[1].length){c2.appendChild(empty('No extra pages yet','Use New page to create one.'));return}
      var rows2=el('div',{class:'rows'});r[1].forEach(function(p){
        rows2.appendChild(el('div',{class:'row'},[el('div',{class:'t'},[el('b',{text:p.title}),el('small',{text:'/#p/'+p.slug})]),el('span',{class:'pill'+(p.published?'':' off'),text:p.published?'Published':'Draft'}),
          el('a',{class:'btn sm',href:'/?edit=1#p/'+p.slug,text:'Edit sections'}),el('a',{class:'btn ghost sm',href:'#pages/edit/'+p.id,text:'Details'}),
          btn('Add to menu','ghost sm',function(){var mn=(menu&&menu.length?menu:DEFAULT_MENU).slice();if(mn.some(function(i){return i.href==='#p/'+p.slug})){toast('This page is already in the menu');return}
            var at=mn.length;mn.forEach(function(i,n){if(i.btn&&at===mn.length)at=n});mn.splice(at,0,{label:p.title,href:'#p/'+p.slug});saveSetting('menu',mn).then(function(){menu=mn;toast('Added to the menu')}).catch(fail)}),
          btn('Delete','red sm',function(){if(!confirm('Delete the page "'+p.title+'" and all its sections?'))return;SB.remove('pages','id=eq.'+p.id).then(function(){if(menu){var mn=menu.filter(function(i){return i.href!=='#p/'+p.slug});if(mn.length!==menu.length)return saveSetting('menu',mn)}}).then(function(){toast('Page deleted');VIEWS.pages('')}).catch(fail)})]))});c2.appendChild(rows2)}).catch(fail)};
  function pageForm(id){(id?SB.select('pages','select=*&id=eq.'+id):Promise.resolve([{}])).then(function(r){var p=r[0]||{},m=page(id?'Page details':'New page',id?'Change the title, address or visibility of this page.':'Give the page a title. You will add its sections next.');
      var f=el('form',{class:'card'}),t=field(f,'Page title','text',p.title,{required:true,maxlength:200}),s=field(f,'Address','text',p.slug,{required:true,maxlength:60,hint:'Lowercase letters, numbers and dashes. The page opens at /#p/address'}),sub=field(f,'Short introduction under the title (optional)','textarea',p.subtitle),pub=check(f,'Published (visitors can open it)',id?p.published:true);
      sub.style.minHeight='70px';var touched=!!id;s.addEventListener('input',function(){touched=true});t.addEventListener('input',function(){if(!touched)s.value=slugify(t.value)});
      f.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn green',type:'submit',text:id?'Save':'Create page'}),el('a',{class:'btn ghost',href:'#pages',text:'Cancel'})]));
      f.addEventListener('submit',function(e){e.preventDefault();var row={title:t.value.trim(),slug:slugify(s.value),subtitle:sub.value.trim()||null,published:pub.checked,updated_at:new Date().toISOString()};
        if(!row.slug){toast('Please give the page an address',true);return}
        (id?SB.update('pages','id=eq.'+id,row):SB.insert('pages',row)).then(function(){toast(id?'Saved':'Page created');if(!id&&confirm('Page created. Open it in the visual editor now to add sections?')){location.href='/?edit=1#p/'+row.slug;return}location.hash='#pages'}).catch(function(x){if(/duplicate|unique/i.test(x.message))toast('Another page already uses that address',true);else fail(x)})});
      m.appendChild(f);t.focus()}).catch(fail)}

  /* ---------- menu ---------- */
  VIEWS.menu=function(){var m=page('Menu','Choose which links appear in the top menu and the footer, and in what order.');var card=el('div',{class:'card'});m.appendChild(card);
    Promise.all([setting('menu'),SB.select('pages','select=slug,title&order=title')]).then(function(r){var items=(r[0]&&r[0].length?r[0]:DEFAULT_MENU).map(function(i){return {label:i.label,href:i.href,btn:!!i.btn,hidden:!!i.hidden}}),pages=r[1];
      var dests=BUILTIN.map(function(b){return ['#'+b[0],b[1]]}).concat(pages.map(function(p){return ['#p/'+p.slug,'Page: '+p.title]})).concat([['custom','Another address (link)…']]);
      var list=el('div');card.appendChild(list);
      function draw(){list.textContent='';if(!items.length)list.appendChild(empty('The menu is empty','Add an item below.'));
        items.forEach(function(it,i){var known=dests.some(function(d){return d[0]===it.href});
          var up=el('button',{class:'iconbtn',type:'button',text:'↑','aria-label':'Move '+it.label+' up',disabled:i===0,onclick:function(){items.splice(i-1,0,items.splice(i,1)[0]);draw()}}),dn=el('button',{class:'iconbtn',type:'button',text:'↓','aria-label':'Move '+it.label+' down',disabled:i===items.length-1,onclick:function(){items.splice(i+1,0,items.splice(i,1)[0]);draw()}});
          var lab=el('input',{type:'text','aria-label':'Menu label',value:it.label});lab.addEventListener('input',function(){it.label=lab.value});
          var sel=el('select',{'aria-label':'Where it goes'},dests.map(function(d){return el('option',{value:d[0],text:d[1]})}));sel.value=known?it.href:'custom';
          var url=el('input',{type:'text','aria-label':'Link address',placeholder:'https://…',value:known?'':it.href,hidden:known});url.addEventListener('input',function(){it.href=url.value.trim()});
          sel.addEventListener('change',function(){if(sel.value==='custom'){url.hidden=false;it.href=url.value.trim();url.focus()}else{url.hidden=true;it.href=sel.value}});
          var dest=el('div',{class:'dest'},[sel,url]);url.style.marginTop='6px';
          var show=el('input',{type:'checkbox'});show.checked=!it.hidden;show.addEventListener('change',function(){it.hidden=!show.checked});
          var hi=el('input',{type:'checkbox'});hi.checked=it.btn;hi.addEventListener('change',function(){it.btn=hi.checked});
          list.appendChild(el('div',{class:'mrow'},[el('div',{class:'mv'},[up,dn]),lab,dest,el('span'),el('div',{class:'mo'},[el('label',{class:'check'},[show,'Show in menu']),el('label',{class:'check'},[hi,'Show as a button']),btn('Remove','red sm',function(){items.splice(i,1);draw()})])]))})}
      draw();
      card.appendChild(el('div',{class:'formrow'},[btn('Save menu','green',function(){var bad=items.filter(function(i){return !i.label.trim()||!i.href});if(bad.length){toast('Every menu item needs a label and a destination',true);return}
          saveSetting('menu',items.map(function(i){var o={label:i.label.trim(),href:i.href};if(i.btn)o.btn=true;if(i.hidden)o.hidden=true;return o})).then(function(){toast('Menu saved. It is live.')}).catch(fail)}),
        btn('+ Add item','ghost',function(){items.push({label:'New item',href:'#home',btn:false,hidden:false});draw()}),
        btn('Reset to the original menu','ghost',function(){if(confirm('Put the original menu back?')){items=DEFAULT_MENU.map(function(i){return {label:i.label,href:i.href,btn:!!i.btn,hidden:false}});draw();toast('Original menu restored. Press Save menu to keep it.')}})]))}).catch(fail)};

  /* ---------- gallery ---------- */
  VIEWS.gallery=function(){var inp=el('input',{type:'file',accept:'image/*',multiple:true,hidden:true}),m=page('Gallery','Photos shown on the Gallery page. Add, caption, reorder or remove them.',[btn('+ Upload photos','green',function(){inp.click()})]);
    var grid=el('div',{class:'gal'});m.appendChild(inp);m.appendChild(grid);var list=[];
    inp.addEventListener('change',function(){var fs=[].slice.call(inp.files);inp.value='';if(!fs.length)return;var n=0,base=list.reduce(function(a,g){return Math.max(a,g.sort)},0);
      toast('Uploading '+fs.length+' photo'+(fs.length>1?'s':'')+'. Please keep this page open…');
      fs.reduce(function(p,f){return p.then(function(){return Promise.all([SB.uploadImage(f,1600,'gallery'),SB.uploadImage(f,760,'gallery')]).then(function(u){n++;return SB.insert('gallery',{url:u[0],thumb:u[1],sort:base+n})})})},Promise.resolve()).then(function(){toast(n+' photo'+(n>1?'s':'')+' added');load()}).catch(function(e){fail(e);load()})});
    function reorder(){return Promise.all(list.map(function(g,i){if(g.sort===i+1)return null;g.sort=i+1;return SB.update('gallery','id=eq.'+g.id,{sort:i+1})}))}
    function draw(){grid.textContent='';if(!list.length){grid.appendChild(empty('No photos yet','Use Upload photos to add some.'));return}
      list.forEach(function(g,i){var cap=el('input',{type:'text',placeholder:'Caption (optional)','aria-label':'Caption for photo '+(i+1),value:g.caption||''});
        cap.addEventListener('change',function(){var v=cap.value.trim()||null;SB.update('gallery','id=eq.'+g.id,{caption:v}).then(function(){g.caption=v;toast('Caption saved')}).catch(fail)});
        grid.appendChild(el('div',{class:'gcard'},[el('img',{src:g.thumb||g.url,alt:g.caption||'Photo '+(i+1),loading:'lazy'}),el('div',{class:'gi'},[cap,el('div',{class:'gb'},[
          btn('←','ghost',function(){list.splice(i-1,0,list.splice(i,1)[0]);draw();reorder().catch(fail)},{'aria-label':'Move photo '+(i+1)+' earlier',disabled:i===0}),
          btn('→','ghost',function(){list.splice(i+1,0,list.splice(i,1)[0]);draw();reorder().catch(fail)},{'aria-label':'Move photo '+(i+1)+' later',disabled:i===list.length-1}),
          btn('Delete','red',function(){if(confirm('Remove this photo from the gallery?'))SB.remove('gallery','id=eq.'+g.id).then(function(){toast('Photo removed');load()}).catch(fail)})])])]))})}
    function load(){SB.select('gallery','select=*&order=sort,created_at').then(function(r){list=r;draw()}).catch(fail)}
    load()};

  /* ---------- events ---------- */
  VIEWS.events=function(arg){if(arg==='new'||arg.indexOf('edit/')===0)return eventForm(arg==='new'?null:arg.slice(5));
    var m=page('Events','Events with a date in the past appear under Past events. Future dates appear under Upcoming events.',[el('a',{class:'btn green',href:'#events/new',text:'+ New event'})]);var card=el('div',{class:'card'});m.appendChild(card);
    SB.select('events','select=*&order=event_date.desc.nullslast').then(function(list){if(!list.length){card.appendChild(empty('No events yet','Use New event to add your first one.'));return}
      var today=new Date().toISOString().slice(0,10),rows=el('div',{class:'rows'});
      list.forEach(function(x){var up=x.event_date&&x.event_date>=today;rows.appendChild(el('div',{class:'row'},[x.cover?el('img',{class:'th',src:x.cover,alt:''}):el('span',{class:'th'}),el('div',{class:'t'},[el('b',{text:x.title}),el('small',{text:[fmt(x.event_date)||'No date',x.location].filter(Boolean).join(' · ')})]),
        el('span',{class:'pill'+(up?' new':''),text:up?'Upcoming':'Past'}),x.published?null:el('span',{class:'pill off',text:'Draft'}),el('a',{class:'btn sm',href:'#events/edit/'+x.id,text:'Edit'}),
        btn('Delete','red sm',function(){if(confirm('Delete the event "'+x.title+'"?'))SB.remove('events','id=eq.'+x.id).then(function(){toast('Event deleted');VIEWS.events('')}).catch(fail)})]))});card.appendChild(rows)}).catch(fail)};
  function eventForm(id){(id?SB.select('events','select=*&id=eq.'+id):Promise.resolve([{}])).then(function(r){var x=r[0]||{},m=page(id?'Edit event':'New event','Fill in what you have. Only the title is required.');
      var f=el('form',{class:'card'}),t=field(f,'Event title','text',x.title,{required:true,maxlength:300}),two=el('div',{class:'two'}),a=el('div'),b=el('div');two.appendChild(a);two.appendChild(b);f.appendChild(two);
      var d=field(a,'Date','date',x.event_date),loc=field(b,'Place','text',x.location,{placeholder:'For example: Kampala, Uganda'}),sum=field(f,'Short summary','textarea',x.summary,{hint:'One or two sentences shown on the event card.'});sum.style.minHeight='70px';
      var body=rte(f,'Full write-up',x.body),cover=imageField(f,'Cover photo',x.cover,'events'),photos=imagesField(f,'More photos from the event',x.photos,'events'),pub=check(f,'Published (visible on the website)',id?x.published:true);
      f.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn green',type:'submit',text:id?'Save event':'Add event'}),el('a',{class:'btn ghost',href:'#events',text:'Cancel'})]));
      f.addEventListener('submit',function(e){e.preventDefault();var row={title:t.value.trim(),event_date:d.value||null,location:loc.value.trim()||null,summary:sum.value.trim()||null,body:body.get()||null,cover:cover.get()||null,photos:photos.get(),published:pub.checked};
        (id?SB.update('events','id=eq.'+id,row):SB.insert('events',row)).then(function(){toast('Event saved');location.hash='#events'}).catch(fail)});
      m.appendChild(f);t.focus()}).catch(fail)}

  /* ---------- resources ---------- */
  var resType='all';
  VIEWS.resources=function(arg){if(arg==='new'||arg.indexOf('edit/')===0)return resForm(arg==='new'?null:arg.slice(5));
    var m=page('Resources','Videos, audios, PDFs, articles and links for visitors to watch, listen to, read or download.',[el('a',{class:'btn green',href:'#resources/new',text:'+ New resource'})]);
    var tabs=el('div',{class:'tabs',role:'group','aria-label':'Filter by type'}),card=el('div',{class:'card'});m.appendChild(tabs);m.appendChild(card);
    SB.select('resources','select=*&order=published_on.desc.nullslast,created_at.desc').then(function(all){
      function draw(){card.textContent='';var list=all.filter(function(x){return resType==='all'||x.type===resType});
        if(!list.length){card.appendChild(empty(all.length?'Nothing of this type yet':'No resources yet','Use New resource to add one.'));return}
        var rows=el('div',{class:'rows'});list.forEach(function(x){
          rows.appendChild(el('div',{class:'row'},[x.cover?el('img',{class:'th',src:x.cover,alt:''}):el('span',{class:'th'}),el('div',{class:'t'},[el('b',{text:x.title}),el('small',{text:[fmt(x.published_on),x.file?'Has a file':'',x.link?'Has a link':''].filter(Boolean).join(' · ')})]),
            el('span',{class:'pill',text:nameOf(TYPES,x.type)}),x.published?null:el('span',{class:'pill off',text:'Draft'}),el('a',{class:'btn sm',href:'#resources/edit/'+x.id,text:'Edit'}),
            btn('Delete','red sm',function(){if(confirm('Delete "'+x.title+'"?'))SB.remove('resources','id=eq.'+x.id).then(function(){toast('Resource deleted');VIEWS.resources('')}).catch(fail)})]))});card.appendChild(rows)}
      [['all','All'],['video','Videos'],['audio','Audios'],['pdf','PDFs'],['article','Articles'],['link','Links']].forEach(function(t){tabs.appendChild(el('button',{type:'button',text:t[1],'aria-pressed':String(t[0]===resType),onclick:function(e){resType=t[0];[].forEach.call(tabs.children,function(b){b.setAttribute('aria-pressed',String(b===e.currentTarget))});draw()}}))});draw()}).catch(fail)};
  var MB=1024*1024,RES={
    video:{file:'Video file (.mp4, up to 300 MB)',accept:'.mp4,video/mp4',ext:/\.mp4$/i,bad:'Choose an .mp4 video file.',max:300,link:'Or a video link',linkHint:'Paste a YouTube or Vimeo address, or a direct link to an .mp4 file. If you add both a file and a link, the file is played.',text:'Description (optional)',need:'Add a video file or a video link.'},
    audio:{file:'Audio file (.mp3, .m4a, .wav or .ogg, up to 50 MB)',accept:'.mp3,.m4a,.wav,.ogg,audio/*',ext:/\.(mp3|m4a|wav|ogg)$/i,bad:'Choose an .mp3, .m4a, .wav or .ogg audio file.',max:50,link:'Or an audio link',linkHint:'A direct link to an audio file plays on the website. Any other link opens in a new tab.',text:'Description (optional)',need:'Add an audio file or an audio link.'},
    pdf:{file:'PDF file (up to 50 MB)',accept:'.pdf,application/pdf',ext:/\.pdf$/i,bad:'Choose a .pdf file.',max:50,text:'Description (optional)',need:'Add the PDF file.'},
    article:{link:'Link to the original (optional)',linkHint:'If this was published elsewhere, paste its address.',text:'Article text',need:''},
    link:{link:'Link',linkHint:'The web address this resource opens.',text:'Description (optional)',need:'Add the link.'}};
  function resForm(id){(id?SB.select('resources','select=*&id=eq.'+id):Promise.resolve([{}])).then(function(r){var x=r[0]||{},m=page(id?'Edit resource':'New resource','Choose the type first. The fields below adjust to it.');
      var f=el('form',{class:'card'}),two=el('div',{class:'two'}),a=el('div'),b=el('div');two.appendChild(a);two.appendChild(b);f.appendChild(two);
      var ty=field(a,'Type','select',x.type||(resType!=='all'?resType:'video'),{options:TYPES}),d=field(b,'Date published','date',x.published_on||new Date().toISOString().slice(0,10));
      var t=field(f,'Title','text',x.title,{required:true,maxlength:300}),sum=field(f,'Short summary','textarea',x.summary,{hint:'One or two sentences shown on the card.'});sum.style.minHeight='70px';
      var fileWrap=el('div'),fileLab=el('label',{class:'f'}),file=x.file||'',busy=false,fileNow=el('p',{class:'hint'}),fin=el('input',{type:'file','aria-label':'File'}),frm=btn('Remove file','red sm',function(){file='';drawFile()}),bar=el('progress',{max:100,value:0,hidden:true,'aria-label':'Upload progress'});
      fileLab.htmlFor=fin.id='rf'+Math.random().toString(36).slice(2,8);fileWrap.appendChild(fileLab);
      function drawFile(){fileNow.textContent='';frm.hidden=!file;if(file){fileNow.appendChild(document.createTextNode('Current file: '));fileNow.appendChild(el('a',{href:file,target:'_blank',rel:'noopener',text:decodeURIComponent(file.split('/').pop())}))}}
      fin.addEventListener('change',function(){var fl=fin.files[0],c=RES[ty.value];fin.value='';if(!fl||!c.file)return;
        if(!c.ext.test(fl.name)){toast(c.bad,true);return}if(fl.size>c.max*MB){toast('That file is larger than '+c.max+' MB',true);return}
        busy=true;bar.hidden=false;bar.value=0;fin.disabled=true;fileNow.textContent='Uploading '+fl.name+' ('+(fl.size/MB).toFixed(1)+' MB). Keep this page open.';
        SB.uploadBig(fl,ty.value==='video'?'videos':ty.value==='audio'?'audio':'files',function(p){bar.value=Math.round(p*100)}).then(function(u){file=u;toast('File uploaded')},function(e){if(e&&e.tooBig)toast('This file is larger than your storage plan allows (50 MB on the free Supabase plan). Use a link instead, or upgrade the plan.',true);else fail(e)}).then(function(){busy=false;bar.hidden=true;fin.disabled=false;drawFile()})});
      fileWrap.appendChild(el('div',{class:'up'},[fin,frm]));fileWrap.appendChild(bar);fileWrap.appendChild(fileNow);f.appendChild(fileWrap);drawFile();
      var linkWrap=el('div'),link=field(linkWrap,'Link','url',x.link,{placeholder:'https://…'}),linkHint=el('p',{class:'hint'});linkWrap.appendChild(linkHint);f.appendChild(linkWrap);
      var textWrap=el('div'),body=rte(textWrap,'Text',x.body);f.appendChild(textWrap);var textLab=textWrap.querySelector('label');
      var cover=imageField(f,'Cover image (optional)',x.cover,'resources'),pub=check(f,'Published (visible on the website)',id?x.published:true);
      function adapt(){var c=RES[ty.value];fileWrap.hidden=!c.file;if(c.file){fileLab.textContent=c.file;fin.accept=c.accept}linkWrap.hidden=!c.link;if(c.link){link.previousSibling.textContent=c.link;linkHint.textContent=c.linkHint}textLab.textContent=c.text}
      ty.addEventListener('change',adapt);adapt();
      f.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn green',type:'submit',text:id?'Save resource':'Add resource'}),el('a',{class:'btn ghost',href:'#resources',text:'Cancel'})]));
      f.addEventListener('submit',function(e){e.preventDefault();var v=ty.value,c=RES[v];if(busy){toast('Wait for the upload to finish',true);return}
        var row={type:v,title:t.value.trim(),published_on:d.value||null,summary:sum.value.trim()||null,link:c.link?(link.value.trim()||null):null,file:c.file&&file&&c.ext.test(file.split('?')[0])?file:null,body:body.get()||null,cover:cover.get()||null,published:pub.checked};
        if(!row.title){toast('Add a title',true);t.focus();return}
        if(row.link&&!/^https?:\/\//i.test(row.link)){toast('The link must start with http:// or https://',true);link.focus();return}
        if((v==='video'||v==='audio')&&!row.file&&!row.link||v==='pdf'&&!row.file||v==='link'&&!row.link){toast(c.need,true);return}
        (id?SB.update('resources','id=eq.'+id,row):SB.insert('resources',row)).then(function(){toast('Resource saved');location.hash='#resources'}).catch(fail)});
      m.appendChild(f);t.focus()}).catch(fail)}

  /* ---------- home carousel ---------- */
  function sortBtns(table,list,i,again){function sw(j){var a=list[i],b=list[j];Promise.all([SB.update(table,'id=eq.'+a.id,{sort:j}),SB.update(table,'id=eq.'+b.id,{sort:i})]).then(again).catch(fail)}
    return [btn('↑','ghost sm',function(){sw(i-1)},{'aria-label':'Move up',disabled:i===0}),btn('↓','ghost sm',function(){sw(i+1)},{'aria-label':'Move down',disabled:i===list.length-1})]}
  function renumber(table,list){var bad=list.some(function(x,i){return x.sort!==i});return bad?Promise.all(list.map(function(x,i){x.sort=i;return SB.update(table,'id=eq.'+x.id,{sort:i})})):Promise.resolve()}
  VIEWS.highlights=function(arg){if(arg==='new'||arg.indexOf('edit/')===0)return hlForm(arg==='new'?null:arg.slice(5));
    var m=page('Home carousel','The sliding news, activities and photos near the top of the home page. Until you add slides here, the site shows photos from the gallery.',[el('a',{class:'btn green',href:'#highlights/new',text:'+ New slide'})]);var card=el('div',{class:'card'});m.appendChild(card);
    SB.select('highlights','select=*&order=sort,created_at.desc').then(function(list){if(!list.length){card.appendChild(empty('No slides yet','Use New slide to add a news brief, an activity or a photo.'));return}
      return renumber('highlights',list).then(function(){var rows=el('div',{class:'rows'});
      list.forEach(function(x,i){rows.appendChild(el('div',{class:'row'},[x.image?el('img',{class:'th',src:x.image,alt:''}):el('span',{class:'th'}),el('div',{class:'t'},[el('b',{text:x.title||'(photo only)'}),el('small',{text:x.summary||''})]),
        el('span',{class:'pill',text:nameOf(HKINDS,x.kind)}),x.published?null:el('span',{class:'pill off',text:'Draft'})].concat(sortBtns('highlights',list,i,function(){VIEWS.highlights('')}),[el('a',{class:'btn sm',href:'#highlights/edit/'+x.id,text:'Edit'}),
        btn('Delete','red sm',function(){if(confirm('Delete this slide?'))SB.remove('highlights','id=eq.'+x.id).then(function(){toast('Slide deleted');VIEWS.highlights('')}).catch(fail)})])))});card.appendChild(rows)})}).catch(fail)};
  function hlForm(id){(id?SB.select('highlights','select=*&id=eq.'+id):Promise.resolve([{}])).then(function(r){var x=r[0]||{},m=page(id?'Edit slide':'New slide','A slide needs a photo, a title, or both.');
      var f=el('form',{class:'card'}),k=field(f,'Type','select',x.kind||'news',{options:HKINDS}),t=field(f,'Title','text',x.title,{maxlength:160,placeholder:'For example: Teachers trained in Kampala'}),sum=field(f,'Brief','textarea',x.summary,{maxlength:400,hint:'One or two sentences. Optional.'});sum.style.minHeight='70px';
      var img=imageField(f,'Photo',x.image,'highlights'),link=field(f,'Link (optional)','text',x.link,{placeholder:'https://… or #events',hint:'Where the slide goes when clicked. Use #events, #gallery, #resources and so on for pages of this site.'}),pub=check(f,'Published (visible on the website)',id?x.published:true);
      f.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn green',type:'submit',text:id?'Save slide':'Add slide'}),el('a',{class:'btn ghost',href:'#highlights',text:'Cancel'})]));
      f.addEventListener('submit',function(e){e.preventDefault();var row={kind:k.value,title:t.value.trim()||null,summary:sum.value.trim()||null,image:img.get()||null,link:link.value.trim()||null,published:pub.checked};
        if(!row.title&&!row.image){toast('Add a photo or a title',true);return}if(row.link&&!/^(https?:\/\/|#)/i.test(row.link)){toast('The link must start with https:// or #',true);link.focus();return}
        if(!id)row.sort=9999;(id?SB.update('highlights','id=eq.'+id,row):SB.insert('highlights',row)).then(function(){toast('Slide saved');location.hash='#highlights'}).catch(fail)});
      m.appendChild(f);t.focus()}).catch(fail)}

  /* ---------- testimonials ---------- */
  VIEWS.testimonials=function(arg){if(arg==='new'||arg.indexOf('edit/')===0)return tmForm(arg==='new'?null:arg.slice(5));
    var m=page('Testimonials','What people say about ASCA, shown on the home page. Only add words a real person gave you and agreed to publish.',[el('a',{class:'btn green',href:'#testimonials/new',text:'+ New testimonial'})]);var card=el('div',{class:'card'});m.appendChild(card);
    SB.select('testimonials','select=*&order=sort,created_at.desc').then(function(list){if(!list.length){card.appendChild(empty('No testimonials yet','Until you add one, the home page shows placeholder cards.'));return}
      return renumber('testimonials',list).then(function(){var rows=el('div',{class:'rows'});
      list.forEach(function(x,i){rows.appendChild(el('div',{class:'row'},[x.photo?el('img',{class:'th',src:x.photo,alt:''}):el('span',{class:'th'}),el('div',{class:'t'},[el('b',{text:x.name+(x.role?', '+x.role:'')}),el('small',{text:x.quote.slice(0,140)})]),
        x.published?null:el('span',{class:'pill off',text:'Draft'})].concat(sortBtns('testimonials',list,i,function(){VIEWS.testimonials('')}),[el('a',{class:'btn sm',href:'#testimonials/edit/'+x.id,text:'Edit'}),
        btn('Delete','red sm',function(){if(confirm('Delete the testimonial from '+x.name+'?'))SB.remove('testimonials','id=eq.'+x.id).then(function(){toast('Testimonial deleted');VIEWS.testimonials('')}).catch(fail)})])))});card.appendChild(rows)})}).catch(fail)};
  function tmForm(id){(id?SB.select('testimonials','select=*&id=eq.'+id):Promise.resolve([{}])).then(function(r){var x=r[0]||{},m=page(id?'Edit testimonial':'New testimonial','');
      var f=el('form',{class:'card'}),qt=field(f,'What they said','textarea',x.quote,{required:true,maxlength:700}),two=el('div',{class:'two'}),a=el('div'),b=el('div');two.appendChild(a);two.appendChild(b);f.appendChild(two);
      var nm=field(a,'Name','text',x.name,{required:true,maxlength:120}),ro=field(b,'Role or organisation (optional)','text',x.role,{maxlength:160,placeholder:'For example: Teacher, Kampala'}),ph=imageField(f,'Photo (optional)',x.photo,'testimonials'),pub=check(f,'Published (visible on the website)',id?x.published:true);
      f.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn green',type:'submit',text:id?'Save testimonial':'Add testimonial'}),el('a',{class:'btn ghost',href:'#testimonials',text:'Cancel'})]));
      f.addEventListener('submit',function(e){e.preventDefault();var row={quote:qt.value.trim(),name:nm.value.trim(),role:ro.value.trim()||null,photo:ph.get()||null,published:pub.checked};
        if(!row.quote||!row.name){toast('Add what they said and their name',true);return}
        if(!id)row.sort=9999;(id?SB.update('testimonials','id=eq.'+id,row):SB.insert('testimonials',row)).then(function(){toast('Testimonial saved');location.hash='#testimonials'}).catch(fail)});
      m.appendChild(f);qt.focus()}).catch(fail)}

  /* ---------- careers ---------- */
  var carKind='all';
  VIEWS.careers=function(arg){if(arg==='new'||arg.indexOf('edit/')===0)return careerForm(arg==='new'?null:arg.slice(5));
    var m=page('Careers','Internships, jobs and volunteer roles people can apply for. An opening closes by itself after its deadline.',[el('a',{class:'btn green',href:'#careers/new',text:'+ New opening'})]);
    var tabs=el('div',{class:'tabs',role:'group','aria-label':'Filter by type'}),card=el('div',{class:'card'});m.appendChild(tabs);m.appendChild(card);
    SB.select('careers','select=*&order=created_at.desc').then(function(all){var today=new Date().toISOString().slice(0,10);
      function draw(){card.textContent='';var list=all.filter(function(x){return carKind==='all'||x.kind===carKind});
        if(!list.length){card.appendChild(empty(all.length?'Nothing of this type yet':'No openings yet','Use New opening to add one. People can still send general applications.'));return}
        var rows=el('div',{class:'rows'});list.forEach(function(x){var closed=x.deadline&&x.deadline<today;
          rows.appendChild(el('div',{class:'row'},[el('div',{class:'t'},[el('b',{text:x.title}),el('small',{text:[x.location,x.duration,x.deadline?'Apply by '+fmt(x.deadline):'No deadline'].filter(Boolean).join(' · ')})]),
            el('span',{class:'pill',text:nameOf(KINDS,x.kind)}),closed?el('span',{class:'pill off',text:'Closed'}):null,x.published?null:el('span',{class:'pill off',text:'Draft'}),el('a',{class:'btn sm',href:'#careers/edit/'+x.id,text:'Edit'}),
            btn('Delete','red sm',function(){if(confirm('Delete the opening "'+x.title+'"? Applications already received are kept.'))SB.remove('careers','id=eq.'+x.id).then(function(){toast('Opening deleted');VIEWS.careers('')}).catch(fail)})]))});card.appendChild(rows)}
      [['all','All'],['internship','Internships'],['job','Jobs'],['volunteer','Volunteers']].forEach(function(t){tabs.appendChild(el('button',{type:'button',text:t[1],'aria-pressed':String(t[0]===carKind),onclick:function(e){carKind=t[0];[].forEach.call(tabs.children,function(b){b.setAttribute('aria-pressed',String(b===e.currentTarget))});draw()}}))});draw()}).catch(fail)};
  function careerForm(id){(id?SB.select('careers','select=*&id=eq.'+id):Promise.resolve([{}])).then(function(r){var x=r[0]||{},m=page(id?'Edit opening':'New opening','Only the type and title are required.');
      var f=el('form',{class:'card'}),two=el('div',{class:'two'}),a=el('div'),b=el('div');two.appendChild(a);two.appendChild(b);f.appendChild(two);
      var k=field(a,'Type','select',x.kind||(carKind!=='all'?carKind:'internship'),{options:KINDS}),dl=field(b,'Apply by (optional)','date',x.deadline,{hint:'After this date the opening is no longer shown.'});
      var t=field(f,'Title','text',x.title,{required:true,maxlength:300,placeholder:'For example: Research intern'}),two2=el('div',{class:'two'}),c=el('div'),d=el('div');two2.appendChild(c);two2.appendChild(d);f.appendChild(two2);
      var loc=field(c,'Place','text',x.location,{placeholder:'For example: Kampala, Uganda or Remote'}),dur=field(d,'Duration or hours','text',x.duration,{placeholder:'For example: 3 months, part time'});
      var sum=field(f,'Short summary','textarea',x.summary,{hint:'One or two sentences shown in the list.'});sum.style.minHeight='70px';
      var body=rte(f,'Full description (duties, requirements, how to apply)',x.body),pub=check(f,'Published (visible on the website)',id?x.published:true);
      f.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn green',type:'submit',text:id?'Save opening':'Add opening'}),el('a',{class:'btn ghost',href:'#careers',text:'Cancel'})]));
      f.addEventListener('submit',function(e){e.preventDefault();if(!t.value.trim()){toast('Add a title',true);t.focus();return}
        var row={kind:k.value,title:t.value.trim(),deadline:dl.value||null,location:loc.value.trim()||null,duration:dur.value.trim()||null,summary:sum.value.trim()||null,body:body.get()||null,published:pub.checked};
        (id?SB.update('careers','id=eq.'+id,row):SB.insert('careers',row)).then(function(){toast('Opening saved');location.hash='#careers'}).catch(fail)});
      m.appendChild(f);t.focus()}).catch(fail)}

  /* ---------- applications ---------- */
  var appKind='all',appStatus='open';
  VIEWS.applications=function(){var m=page('Applications','Applications people send from the Careers page.');
    var tabs=el('div',{class:'tabs',role:'group','aria-label':'Filter by type'}),tabs2=el('div',{class:'tabs',role:'group','aria-label':'Filter by status'}),card=el('div',{class:'card'});m.appendChild(tabs);m.appendChild(tabs2);m.appendChild(card);
    function mk(box,list,get,set){list.forEach(function(t){box.appendChild(el('button',{type:'button',text:t[1],'aria-pressed':String(t[0]===get()),onclick:function(e){set(t[0]);[].forEach.call(box.children,function(b){b.setAttribute('aria-pressed',String(b===e.currentTarget))});load()}}))})}
    mk(tabs,[['all','All'],['internship','Internships'],['job','Jobs'],['volunteer','Volunteers']],function(){return appKind},function(v){appKind=v});
    mk(tabs2,[['open','New and in review'],['shortlisted','Shortlisted'],['declined','Declined'],['any','Everything']],function(){return appStatus},function(v){appStatus=v});
    function openCv(x,b){b.disabled=true;SB.download('applications',x.cv).then(function(blob){var u=window.URL.createObjectURL(blob),a=el('a',{href:u,download:(x.name||'applicant').replace(/[^\w]+/g,'-')+'-CV.'+x.cv.split('.').pop()});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){window.URL.revokeObjectURL(u)},60000)}).catch(fail).then(function(){b.disabled=false})}
    function load(){var q='select=*&order=created_at.desc'+(appKind!=='all'?'&kind=eq.'+appKind:'')+(appStatus==='open'?'&status=in.(new,reviewed)':appStatus==='any'?'':'&status=eq.'+appStatus);
      SB.select('applications',q).then(function(list){card.textContent='';
      if(!list.length){card.appendChild(empty('No applications here','When someone applies from the Careers page, the application arrives here.'));return}
      list.forEach(function(x){var isNew=x.status==='new',box=el('div',{class:'msg'+(isNew?'':' read')}),body=el('div',{class:'body',hidden:true});
        var head=el('button',{type:'button','aria-expanded':'false'},[el('span',{class:'dot','aria-hidden':'true'}),el('span',{class:'mh'},[el('b',{text:x.name+(isNew?' (new)':'')}),el('span',{text:nameOf(KINDS,x.kind)+' · '+(x.position||'General application')})]),el('time',{text:fmt(x.created_at,true)})]);
        head.addEventListener('click',function(){var open=body.hidden;body.hidden=!open;head.setAttribute('aria-expanded',String(open));
          if(open&&x.status==='new'){x.status='reviewed';st.value='reviewed';box.classList.add('read');head.querySelector('b').textContent=x.name;SB.update('applications','id=eq.'+x.id,{status:'reviewed'}).then(refreshBadge).catch(fail)}});
        var dl=el('dl');[['From',x.name],['Email',x.email],['Phone',x.phone],['Applying for',nameOf(KINDS,x.kind)],['Position',x.position||'General application'],['Received',fmt(x.created_at,true)],['CV',x.cv?'Attached':'Not attached']].forEach(function(d){if(d[1]){dl.appendChild(el('dt',{text:d[0]}));dl.appendChild(el('dd',{text:d[1]}))}});
        body.appendChild(dl);body.appendChild(el('p',{class:'text',text:x.message||''}));
        var sid='s'+x.id,st=el('select',{id:sid,'aria-label':'Status'},STATUSES.map(function(o){return el('option',{value:o[0],text:o[1]})}));st.value=x.status;st.style.maxWidth='170px';
        st.addEventListener('change',function(){SB.update('applications','id=eq.'+x.id,{status:st.value}).then(function(){toast('Status updated');refreshBadge();load()}).catch(fail)});
        body.appendChild(el('div',{class:'formrow'},[x.cv?btn('Download CV','sm',function(e){openCv(x,e.currentTarget)}):null,
          el('a',{class:'btn ghost sm',href:'mailto:'+encodeURIComponent(x.email)+'?subject='+encodeURIComponent('Your application to AI Safety Coalition Africa'),text:'Reply by email'}),st,
          btn('Delete','red sm',function(){if(confirm('Delete this application'+(x.cv?' and its CV':'')+' for good?'))(x.cv?SB.removeFile('applications',x.cv).catch(function(){}):Promise.resolve()).then(function(){return SB.remove('applications','id=eq.'+x.id)}).then(function(){toast('Application deleted');refreshBadge();load()}).catch(fail)})]));
        box.appendChild(head);box.appendChild(body);card.appendChild(box)})}).catch(fail)}
    load()};

  /* ---------- settings ---------- */
  VIEWS.settings=function(){var m=page('Settings','Contact details, the hero words, security questions, and who can sign in.');
    Promise.all([setting('contact'),setting('hero_words'),SB.select('admins','select=email,setup_expires,created_at&order=created_at'),SB.rpc('my_security_questions').catch(function(){return []})]).then(function(r){
      var c=r[0]||{},f1=el('form',{class:'card'},[el('h2',{text:'Contact details'}),el('p',{text:'Shown on the Contact us page.'})]),em=field(f1,'Email address','email',c.email),ph=field(f1,'Phone number','tel',c.phone,{placeholder:'+256 …'});
      f1.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn green',type:'submit',text:'Save contact details'})]));
      f1.addEventListener('submit',function(e){e.preventDefault();saveSetting('contact',{email:em.value.trim(),phone:ph.value.trim()}).then(function(){toast('Contact details saved')}).catch(fail)});m.appendChild(f1);

      var f2=el('form',{class:'card'},[el('h2',{text:'Hero words'}),el('p',{text:'The words that rise in the animation at the top of the home page. One per line.'})]),w=field(f2,'Words','textarea',(r[1]&&r[1].length?r[1]:DEFAULT_WORDS).join('\n'));w.style.minHeight='230px';
      f2.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn green',type:'submit',text:'Save words'})]));
      f2.addEventListener('submit',function(e){e.preventDefault();var list=w.value.split('\n').map(function(s){return s.trim()}).filter(Boolean);if(!list.length){toast('Add at least one word',true);return}saveSetting('hero_words',list).then(function(){toast('Hero words saved')}).catch(fail)});m.appendChild(f2);

      var c3=el('div',{class:'card'},[el('h2',{text:'People who can sign in'}),el('p',{text:'Each admin has full control of the website. To add someone, choose a username for them and pass them the one-time setup code that appears.'})]),rows=el('div',{class:'rows'}),out=el('div');
      r[2].forEach(function(a){var self=a.email===me.toLowerCase();rows.appendChild(el('div',{class:'row'},[el('div',{class:'t'},[el('b',{text:showUser(a.email)+(self?' (you)':'')}),el('small',{text:a.setup_expires?'Has a setup code waiting, valid until '+fmt(a.setup_expires,true):'Added '+fmt(a.created_at)})]),
        btn('New setup code','ghost sm',function(){if(confirm('Create a new setup code for '+showUser(a.email)+'? They can use it to set a new password.'))invite(a.email)}),
        self?null:btn('Remove','red sm',function(){if(confirm('Remove '+showUser(a.email)+'? They will no longer be able to manage the website.'))SB.remove('admins','email=eq.'+encodeURIComponent(a.email)).then(function(){toast('Admin removed');VIEWS.settings()}).catch(fail)})]))});
      c3.appendChild(rows);var f3=el('form'),ne=field(f3,'Add an admin: choose a username','text','',{required:true,maxlength:40,hint:'Letters and numbers, no spaces.'});f3.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn',type:'submit',text:'Add admin'})]));
      function invite(email){SB.rpc('admin_invite',{p_email:email}).then(function(code){out.textContent='';out.appendChild(el('div',{class:'note',style:'margin-top:16px'},[el('b',{text:'Setup code for '+showUser(email)}),el('br'),el('span',{class:'code',text:code}),el('br'),'Give this code to them privately. At '+location.origin+'/admin they choose "I have a setup code" and enter their username, this code and a new password. The code works once and expires in 7 days. It will not be shown again.']));ne.value=''}).catch(fail)}
      f3.addEventListener('submit',function(e){e.preventDefault();var u=ne.value.trim();if(u.indexOf('@')<0&&!/^[A-Za-z0-9._-]{3,40}$/.test(u)){toast('Use 3 to 40 letters or numbers, with no spaces',true);return}invite(toEmail(u))});c3.appendChild(f3);c3.appendChild(out);m.appendChild(c3);

      var have=r[3]||[],fq=el('form',{class:'card'},[el('h2',{text:'Security questions'}),el('p',{text:have.length?'Your questions are set. To change them, fill in all three again.':'Not set yet. If you forget your password, answering these three questions lets you choose a new one. Pick answers only you know and will remember.'})]),qi=[];
      var dl=el('datalist',{id:'qs-list'},QS.map(function(q){return el('option',{value:q})}));fq.appendChild(dl);
      [0,1,2].forEach(function(i){var q=field(fq,'Question '+(i+1),'text',have[i]||QS[i],{required:true,maxlength:200});q.setAttribute('list','qs-list');var a=field(fq,'Answer '+(i+1),'text','',{required:true,maxlength:200,autocomplete:'off'});qi.push([q,a])});
      fq.appendChild(el('p',{class:'hint',text:'Answers are not case sensitive. They are stored scrambled, so nobody can read them back, including you.'}));
      fq.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn green',type:'submit',text:'Save security questions'})]));
      fq.addEventListener('submit',function(e){e.preventDefault();var items=qi.map(function(x){return {q:x[0].value.trim(),a:x[1].value.trim()}});
        if(items.some(function(x){return x.q.length<5||x.a.length<3})){toast('Each question needs an answer of at least 3 characters',true);return}
        if(new Set(items.map(function(x){return x.q.toLowerCase()})).size<3){toast('Please use three different questions',true);return}
        SB.rpc('set_security_questions',{p_items:items}).then(function(){toast('Security questions saved');VIEWS.settings()}).catch(fail)});m.appendChild(fq);

      var f4=el('form',{class:'card'},[el('h2',{text:'Change your password'}),el('p',{text:'Signed in as '+showUser(me)+'.'})]),p1=field(f4,'New password','password','',{required:true,autocomplete:'new-password',hint:'At least 10 characters.'}),p2=field(f4,'Repeat the new password','password','',{required:true,autocomplete:'new-password'});
      f4.appendChild(el('div',{class:'formrow'},[el('button',{class:'btn',type:'submit',text:'Change password'})]));
      f4.addEventListener('submit',function(e){e.preventDefault();if(p1.value.length<10){toast('Choose a password of at least 10 characters',true);return}if(p1.value!==p2.value){toast('The two passwords do not match',true);return}SB.setPassword(p1.value).then(function(){p1.value=p2.value='';toast('Password changed')}).catch(fail)});m.appendChild(f4);
    }).catch(fail)};

  boot();
})();
