/* Visual editor: loaded only for a signed-in admin who opens the site with ?edit=1. */
(function(){
  if(!window.CMS||!window.SB||window.__cmsEditing)return;window.__cmsEditing=true;
  var S=CMS.S,views=CMS.views,h=CMS.h,root=document.documentElement;
  root.classList.add('cms-editing');
  var dirtyText={},dirtyLayout={},dirtyPages={},busy=false;
  var NAMES={home:'Home',about:'About',work:'Our work',academy:'Academy',people:'People',gallery:'Gallery',events:'Events',resources:'Resources',careers:'Careers',contact:'Contact us'};
  var BLOCKS=[['text','Text','A heading with paragraphs, lists and links'],['image_text','Image and text','A picture beside a block of text'],['cards','Cards','A row of short titled cards'],['cta','Call to action','A bold band with a button'],['video','Video','A YouTube or Vimeo video'],['images','Photo row','A row of photos'],['html','Custom HTML','For advanced use']];

  /* ---------- styles ---------- */
  var css=h('style');css.textContent=[
    'html.cms-editing body{padding-bottom:76px}',
    'html.cms-editing main [data-ct]:not(.cms-ro),html.cms-editing footer [data-ct]:not(.cms-ro){outline:1.5px dashed rgba(243,146,0,.55);outline-offset:3px;border-radius:4px;cursor:text;min-width:1ch}',
    'html.cms-editing [data-ct]:not(.cms-ro):hover{outline-color:#F39200;background:rgba(243,146,0,.08)}',
    'html.cms-editing [data-ct]:focus{outline:2.5px solid #F39200!important;background:rgba(243,146,0,.10)}',
    'html.cms-editing [data-ci]{outline:2px dashed rgba(27,133,11,.7);outline-offset:-2px;cursor:pointer}',
    'html.cms-editing [data-ci]:hover{outline:3px solid #1B850B;filter:brightness(.92)}',
    'html.cms-editing .cms-off{display:block!important;opacity:.38}',
    'html.cms-editing [data-ck],html.cms-editing [data-custom]{position:relative}',
    'html.cms-editing .reveal,html.cms-editing [class*="reveal"]{opacity:1!important;transform:none!important}',
    '.cms-ui,.cms-ui *{box-sizing:border-box;font-family:"Bricolage Grotesque",system-ui,sans-serif}',
    '.cms-tb{position:absolute;top:10px;right:10px;z-index:60;display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end;max-width:calc(100% - 20px);padding:5px;border-radius:12px;background:#012C60;box-shadow:0 6px 20px rgba(0,0,0,.3);opacity:.82;transition:opacity .15s}','.cms-tb.cms-first{top:92px}',
    '[data-ck]:hover>.cms-tb,[data-custom]:hover>.cms-tb,.cms-tb:focus-within{opacity:1}',
    '@media (hover:none){.cms-tb{opacity:.95}}',
    '.cms-tb button{all:unset;cursor:pointer;color:#fff;font:600 12.5px/1 "Bricolage Grotesque",system-ui,sans-serif;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,.1);white-space:nowrap}',
    '.cms-tb button:hover,.cms-tb button:focus-visible{background:#F39200;color:#1a1200}',
    '.cms-tb button[disabled]{opacity:.3;cursor:default;background:transparent;color:#fff}',
    '.cms-tb .cms-tag{color:#FFB547;font:700 11px/1 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;align-self:center;padding:0 6px}',
    '.cms-add{display:flex;justify-content:center;padding:14px 16px}',
    '.cms-add button{all:unset;cursor:pointer;font:700 14px/1 "Bricolage Grotesque",system-ui,sans-serif;color:#012C60;background:#fff;border:2px dashed #F39200;border-radius:999px;padding:12px 22px}',
    '.cms-add button:hover{background:#FDEFD9}',
    '.cms-bar{position:fixed;left:0;right:0;bottom:0;z-index:9000;background:#001A4D;color:#fff;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px max(14px,env(safe-area-inset-left)) calc(10px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.35);font-size:14px}',
    '.cms-bar b{color:#FFB547;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:12px}',
    '.cms-bar select{font:600 14px "Bricolage Grotesque",system-ui,sans-serif;padding:9px 10px;border-radius:10px;border:0;background:#fff;color:#012C60;max-width:46vw}',
    '.cms-bar .sp{flex:1 1 auto}',
    '.cms-bar .st{color:#D3DDEE;font-size:13px}',
    '.cms-btn{all:unset;cursor:pointer;font:700 14px/1 "Bricolage Grotesque",system-ui,sans-serif;padding:11px 16px;border-radius:10px;background:rgba(255,255,255,.12);color:#fff;text-align:center}',
    '.cms-btn:hover,.cms-btn:focus-visible{background:rgba(255,255,255,.24)}',
    '.cms-btn.pri{background:#1B850B}.cms-btn.pri:hover{background:#23a30f}.cms-btn.warn{background:#B42318}',
    '.cms-btn[disabled]{opacity:.45;cursor:default}',
    '.cms-btn.lt{background:#EDF2F8;color:#012C60}.cms-btn.lt:hover{background:#D8E0EC}',
    '.cms-modal{position:fixed;inset:0;z-index:9500;background:rgba(0,16,48,.6);display:flex;align-items:flex-start;justify-content:center;padding:4vh 14px;overflow:auto}',
    '.cms-card{background:#fff;color:#14213D;border-radius:18px;width:min(680px,100%);padding:24px;box-shadow:0 30px 80px rgba(0,0,0,.4);font-size:15px}',
    '.cms-card h2{all:unset;display:block;font:800 22px/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#012C60;margin-bottom:16px}',
    '.cms-card label{display:block;font-weight:700;font-size:13px;color:#3F4B63;margin:14px 0 6px}',
    '.cms-card input[type=text],.cms-card input[type=url],.cms-card textarea,.cms-card select{width:100%;font:400 15px/1.4 system-ui,sans-serif;padding:11px 12px;border:1.5px solid #C5D0E0;border-radius:10px;background:#fff;color:#14213D}',
    '.cms-card textarea{min-height:120px;resize:vertical}',
    '.cms-card input:focus,.cms-card textarea:focus,.cms-card select:focus,.cms-rte:focus{outline:3px solid rgba(243,146,0,.45);border-color:#F39200}',
    '.cms-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;margin-top:22px}',
    '.cms-types{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}',
    '.cms-types button{all:unset;cursor:pointer;border:1.5px solid #C5D0E0;border-radius:14px;padding:14px}',
    '.cms-types button:hover,.cms-types button:focus-visible{border-color:#F39200;background:#FDEFD9}',
    '.cms-types b{display:block;color:#012C60;font-size:15px}.cms-types span{font-size:13px;color:#3F4B63}',
    '.cms-rtb{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}',
    '.cms-rtb button{all:unset;cursor:pointer;font:700 13px/1 system-ui,sans-serif;padding:8px 10px;border-radius:8px;background:#EDF2F8;color:#012C60}',
    '.cms-rtb button:hover{background:#D8E0EC}',
    '.cms-rte{min-height:150px;max-height:46vh;overflow:auto;border:1.5px solid #C5D0E0;border-radius:10px;padding:12px;font:400 15px/1.6 Georgia,serif;color:#14213D;background:#fff}',
    '.cms-rte p{margin:0 0 10px}.cms-rte h3{font:700 18px/1.3 system-ui,sans-serif;margin:14px 0 8px}',
    '.cms-thumbs{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
    '.cms-thumbs div{position:relative}.cms-thumbs img{width:92px;height:70px;object-fit:cover;border-radius:8px;display:block}',
    '.cms-thumbs button{all:unset;cursor:pointer;position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;background:#B42318;color:#fff;font:700 14px/22px system-ui;text-align:center}',
    '.cms-cardrow{border:1.5px solid #D8E0EC;border-radius:12px;padding:10px 12px 12px;margin-top:10px}',
    '.cms-toast{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:9800;background:#14213D;color:#fff;padding:12px 18px;border-radius:12px;font:600 14px system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);max-width:92vw}',
    '.cms-toast.err{background:#B42318}',
    '@media (max-width:600px){.cms-bar>b,.cms-bar .sp{display:none}.cms-bar select{flex:1 1 100%;max-width:none}.cms-bar .st{flex:1 1 100%;order:-1}.cms-bar .cms-btn{flex:1 1 auto;padding:11px 10px}.cms-toast{bottom:170px}html.cms-editing body{padding-bottom:170px}}',
    '.cms-hint{display:inline-block;margin:10px 0;padding:8px 12px;border-radius:10px;background:#012C60;color:#fff!important;font:600 13px system-ui,sans-serif;text-decoration:none}'
  ].join('\n');document.head.appendChild(css);

  /* ---------- helpers ---------- */
  function toast(msg,err){[].forEach.call(document.querySelectorAll('.cms-toast'),function(x){x.remove()});var t=h('div','cms-ui cms-toast'+(err?' err':''),msg);t.setAttribute('role','status');document.body.appendChild(t);setTimeout(function(){t.remove()},err?6000:2600)}
  function btn(label,cls,fn){var b=h('button',cls||'cms-btn',label);b.type='button';b.addEventListener('click',fn);return b}
  function uid(){return 'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
  function isDirty(){return Object.keys(dirtyText).length||Object.keys(dirtyLayout).length||Object.keys(dirtyPages).length}
  function mark(){var n=isDirty();status.textContent=n?'Unsaved changes':'All changes saved';saveB.disabled=!n}
  function curName(){for(var k in views)if(!views[k].hidden)return k;return 'home'}
  function curPage(){var slug=views.custom.getAttribute('data-slug'),p=null;S.pages.forEach(function(x){if(x.slug===slug)p=x});return p}

  /* ---------- layout model ---------- */
  function model(name){
    if(name==='custom'){var p=curPage();if(!p)return null;if(!p.layout)p.layout=[];return p.layout}
    if(/^(member|detail)$/.test(name))return null;
    var L=S.settings.layout||(S.settings.layout={});
    var have={},list=L[name]||(L[name]=[]);list.forEach(function(i){have[i.k]=1});
    /* make sure every built-in section of this page is in the list, in page order */
    [].forEach.call(views[name].children,function(c){var k=c.getAttribute('data-ck');if(k&&!have[k]){list.push({k:k});have[k]=1}});
    var first=views[name].firstElementChild,fk=first&&first.getAttribute('data-ck');
    if(fk){var ix=-1;list.forEach(function(i,n){if(i.k===fk)ix=n});if(ix>0)list.unshift(list.splice(ix,1)[0])}
    return list}
  function container(name){return name==='custom'?document.getElementById('cp-body'):views[name]}
  function touch(name){if(name==='custom'){var p=curPage();if(p)dirtyPages[p.id]=p}else dirtyLayout[name]=1;mark()}
  function rerender(name){CMS.applyLayout(name,model(name),container(name));CMS.applyOverrides(container(name));decorate()}

  /* ---------- text and image editing ---------- */
  function prep(scope){
    [].forEach.call(scope.querySelectorAll('[data-ct]'),function(el){
      if(el.__cms)return;el.__cms=1;
      if(el.closest('button,[data-dyn],[data-custom],label')||el.tagName==='BUTTON'||el.tagName==='OPTION'){el.classList.add('cms-ro');return}
      el.setAttribute('contenteditable','true');el.setAttribute('spellcheck','true');
      el.addEventListener('input',function(){dirtyText[el.getAttribute('data-ct')]=el;mark()});
      el.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();document.execCommand('insertLineBreak')}});
      el.addEventListener('paste',function(e){e.preventDefault();var t=(e.clipboardData||window.clipboardData).getData('text/plain');document.execCommand('insertText',false,t)});
    });
    [].forEach.call(scope.querySelectorAll('[data-ci]'),function(el){if(el.__cms)return;el.__cms=1;el.title='Click to replace this image'})}
  var picker=h('input');picker.type='file';picker.accept='image/*';picker.hidden=true;picker.className='cms-ui';document.body.appendChild(picker);
  var pickFor=null;
  picker.addEventListener('change',function(){var f=picker.files[0],el=pickFor;picker.value='';if(!f||!el)return;toast('Uploading image…');
    SB.uploadImage(f,1600,'site').then(function(u){el.src=u;el.removeAttribute('srcset');dirtyText[el.getAttribute('data-ci')]={img:u};mark();toast('Image replaced. Remember to save.')}).catch(function(e){toast(e.message,true)})});
  document.addEventListener('click',function(e){
    if(e.target.closest('.cms-ui'))return;
    var img=e.target.closest('[data-ci]');
    var inPage=e.target.closest('main,footer');
    if(img&&inPage&&!img.closest('[data-dyn],[data-custom]')){e.preventDefault();e.stopPropagation();pickFor=img;picker.click();return}
    var a=e.target.closest('a,button.g-item');
    if(a&&inPage&&!a.closest('[data-dyn]')){e.preventDefault();e.stopPropagation()}
  },true);

  /* ---------- section toolbars ---------- */
  function decorate(){
    var name=curName(),list=model(name),box=container(name);
    [].forEach.call(document.querySelectorAll('.cms-tb,.cms-add,.cms-hint'),function(n){n.remove()});
    prep(document.querySelector('main'));var foot=document.querySelector('footer.foot');if(foot)prep(foot);
    hints();
    if(!list||!box)return;
    var locked=name==='custom'?-1:0;
    list.forEach(function(it,i){
      var el=box.querySelector(':scope > [data-ck="'+it.k+'"],:scope > [data-custom="'+it.k+'"]');if(!el)return;
      var tb=h('div','cms-ui cms-tb'+(i===locked?' cms-first':''));tb.setAttribute('contenteditable','false');
      if(i===locked){tb.appendChild(h('span','cms-tag','Page header'))}
      else{
        var up=btn('↑','',function(){move(name,i,-1)});up.title='Move up';up.setAttribute('aria-label','Move section up');up.disabled=i<=locked+1;
        var dn=btn('↓','',function(){move(name,i,1)});dn.title='Move down';dn.setAttribute('aria-label','Move section down');dn.disabled=i>=list.length-1;
        tb.appendChild(up);tb.appendChild(dn);
        tb.appendChild(btn(it.hidden?'Show':'Hide','',function(){it.hidden=!it.hidden;if(!it.hidden)delete it.hidden;touch(name);rerender(name)}));
        if(it.type){tb.appendChild(btn('Edit','',function(){editBlock(it,function(){touch(name);rerender(name)})}));
          tb.appendChild(btn('Delete','',function(){if(!confirm('Delete this section? This cannot be undone after you save.'))return;list.splice(list.indexOf(it),1);touch(name);rerender(name)}))}
        else tb.appendChild(btn('Reset text','',function(){resetText(it.k)}));
      }
      tb.appendChild(btn('+ Add below','',function(){addBlock(name,list.indexOf(it)+1)}));
      el.appendChild(tb)});
    if(name==='custom'){var add=h('div','cms-ui cms-add');add.appendChild(btn('+ Add a section','',function(){addBlock(name,list.length)}));box.appendChild(add)}
  }
  function hints(){[['gal','gallery','Photos are managed in the admin portal, under Gallery'],['ev-past','events','Events are managed in the admin portal, under Events'],['res-grid','resources','Resources are managed in the admin portal, under Resources'],['car-list','careers','Openings are managed in the admin portal, under Careers'],['hl-track','home','The carousel is managed in the admin portal, under Home carousel'],['tm-grid','home','Testimonials are managed in the admin portal, under Testimonials'],['hcal','home','The calendar fills in from the events you add in the admin portal']].forEach(function(x){
    var e=document.getElementById(x[0]);if(!e||e.closest('.view').hidden)return;var a=h('a','cms-ui cms-hint',x[2]+' →');a.href='/admin#'+x[1];e.parentNode.insertBefore(a,e)})}
  function move(name,i,d){var list=model(name),j=i+d;if(j<0||j>=list.length)return;var t=list[i];list[i]=list[j];list[j]=t;touch(name);rerender(name);
    var box=container(name),el=box.querySelector(':scope > [data-ck="'+t.k+'"],:scope > [data-custom="'+t.k+'"]');if(el)el.scrollIntoView({block:'center'})}
  function resetText(k){var keys=Object.keys(S.overrides).filter(function(x){return x.indexOf(k+'|')===0});
    if(!keys.length){toast('This section already shows its original text.');return}
    if(!confirm('Put back the original text and images of this section? Your edits to it will be removed.'))return;
    Promise.all(keys.map(function(x){return SB.remove('overrides','key=eq.'+encodeURIComponent(x))})).then(function(){allowLeave=true;location.reload()}).catch(function(e){toast(e.message,true)})}

  /* ---------- modal and block forms ---------- */
  function modal(title){var m=h('div','cms-ui cms-modal'),c=h('div','cms-card');c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label',title);c.appendChild(h('h2',null,title));m.appendChild(c);document.body.appendChild(m);
    m.addEventListener('mousedown',function(e){if(e.target===m)m.remove()});
    m.addEventListener('keydown',function(e){if(e.key==='Escape')m.remove()});
    return {el:m,card:c,close:function(){m.remove()}}}
  function field(card,label,type,val,ph){var l=h('label',null,label),i;
    if(type==='textarea'){i=h('textarea');i.value=val||''}else if(type==='select'){i=h('select');ph.forEach(function(o){var op=h('option',null,o[1]);op.value=o[0];i.appendChild(op)});i.value=val||ph[0][0]}
    else{i=h('input');i.type=type||'text';i.value=val||'';if(ph)i.placeholder=ph}
    var id='cmsf'+Math.random().toString(36).slice(2,8);i.id=id;l.htmlFor=id;card.appendChild(l);card.appendChild(i);return i}
  function rte(card,label,html){card.appendChild(h('label',null,label));var tb=h('div','cms-rtb'),ed=h('div','cms-rte');ed.contentEditable='true';ed.innerHTML=CMS.clean(html||'');ed.setAttribute('role','textbox');ed.setAttribute('aria-label',label);
    [['B','bold'],['I','italic'],['Heading','formatBlock','h3'],['Paragraph','formatBlock','p'],['• List','insertUnorderedList'],['1. List','insertOrderedList'],['Link','link'],['Clear','removeFormat']].forEach(function(x){
      var b=h('button',null,x[0]);b.type='button';b.addEventListener('mousedown',function(e){e.preventDefault()});
      b.addEventListener('click',function(){ed.focus();if(x[1]==='link'){var u=prompt('Link address (for example https://… or #contact)');if(u)document.execCommand('createLink',false,u)}else document.execCommand(x[1],false,x[2]||null)});tb.appendChild(b)});
    ed.addEventListener('paste',function(e){e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'))});
    card.appendChild(tb);card.appendChild(ed);return {get:function(){return CMS.clean(ed.innerHTML)}}}
  function imgField(card,label,val,multi){card.appendChild(h('label',null,label));var list=multi?(val||[]).slice():(val?[val]:[]),th=h('div','cms-thumbs'),inp=h('input');inp.type='file';inp.accept='image/*';inp.multiple=!!multi;inp.setAttribute('aria-label',label);
    function draw(){th.textContent='';list.forEach(function(u,i){var d=h('div'),im=h('img');im.src=u;im.alt='';var x=h('button',null,'×');x.type='button';x.setAttribute('aria-label','Remove image');x.addEventListener('click',function(){list.splice(i,1);draw()});d.appendChild(im);d.appendChild(x);th.appendChild(d)})}
    inp.addEventListener('change',function(){var fs=[].slice.call(inp.files);inp.value='';if(!fs.length)return;toast('Uploading…');
      fs.reduce(function(p,f){return p.then(function(){return SB.uploadImage(f,1600,'site').then(function(u){if(multi)list.push(u);else list=[u];draw()})})},Promise.resolve()).then(function(){toast('Uploaded')}).catch(function(e){toast(e.message,true)})});
    card.appendChild(inp);card.appendChild(th);draw();return {get:function(){return multi?list:(list[0]||'')}}}
  var STYLES=[['plain','Plain background'],['tint','Soft tinted background'],['band','Dark navy band']];
  function editBlock(it,done,isNew){var d=it.data||(it.data={}),label='';BLOCKS.forEach(function(b){if(b[0]===it.type)label=b[1]});
    var m=modal((isNew?'Add: ':'Edit: ')+label),c=m.card,get={};
    if(it.type!=='cta'&&it.type!=='html'){get.eyebrow=field(c,'Small label above the heading (optional)','text',d.eyebrow);get.heading=field(c,'Heading','text',d.heading)}
    if(it.type==='text'){get.body=rte(c,'Text',d.body)}
    if(it.type==='image_text'){get.image=imgField(c,'Image',d.image);get.alt=field(c,'Describe the image (for people who cannot see it)','text',d.alt);get.side=field(c,'Image position','select',d.side,[['left','Image on the left'],['right','Image on the right']]);get.body=rte(c,'Text',d.body)}
    if(it.type==='cards'){var wrap=h('div'),cards=(d.cards||[{title:'',text:''},{title:'',text:''},{title:'',text:''}]).map(function(x){return {title:x.title,text:x.text}});
      c.appendChild(h('label',null,'Cards'));c.appendChild(wrap);
      var drawCards=function(){wrap.textContent='';cards.forEach(function(cd,i){var r=h('div','cms-cardrow');var t=field(r,'Card '+(i+1)+' title','text',cd.title),x=field(r,'Card '+(i+1)+' text','textarea',cd.text);x.style.minHeight='70px';
        t.addEventListener('input',function(){cd.title=t.value});x.addEventListener('input',function(){cd.text=x.value});
        var rm=btn('Remove this card','cms-btn lt',function(){cards.splice(i,1);drawCards()});rm.style.marginTop='10px';r.appendChild(rm);wrap.appendChild(r)});
        var ad=btn('+ Add a card','cms-btn lt',function(){cards.push({title:'',text:''});drawCards()});ad.style.marginTop='10px';wrap.appendChild(ad)};
      drawCards();get.cards={get:function(){return cards.filter(function(x){return x.title||x.text})}}}
    if(it.type==='cta'){get.heading=field(c,'Heading','text',d.heading);get.text=field(c,'Supporting sentence (optional)','textarea',d.text);get.text.style.minHeight='70px';get.button=field(c,'Button label','text',d.button,'Contact us');get.link=field(c,'Button link','text',d.link||'#contact','#contact or https://…')}
    if(it.type==='video'){get.url=field(c,'YouTube or Vimeo link','url',d.url,'https://www.youtube.com/watch?v=…')}
    if(it.type==='images'){get.images=imgField(c,'Photos',d.images,true)}
    if(it.type==='html'){get.html=field(c,'HTML (scripts are removed for safety)','textarea',d.html);get.html.style.minHeight='220px';get.html.style.fontFamily='monospace'}
    if(it.type!=='cta'&&it.type!=='html')get.style=field(c,'Background','select',d.style,STYLES);
    var row=h('div','cms-row');row.appendChild(btn('Cancel','cms-btn lt',m.close));
    row.appendChild(btn(isNew?'Add section':'Apply','cms-btn pri',function(){Object.keys(get).forEach(function(k){var g=get[k];d[k]=g.get?g.get():g.value.trim()});m.close();done()}));
    c.appendChild(row);var f=c.querySelector('input,textarea,select');if(f)f.focus()}
  function addBlock(name,at){var m=modal('Add a section'),g=h('div','cms-types');
    BLOCKS.forEach(function(b){var x=h('button');x.type='button';x.appendChild(h('b',null,b[1]));x.appendChild(h('span',null,b[2]));
      x.addEventListener('click',function(){m.close();var it={k:uid(),type:b[0],data:{}};editBlock(it,function(){var list=model(name);list.splice(at,0,it);touch(name);rerender(name);
        var el=container(name).querySelector(':scope > [data-custom="'+it.k+'"]');if(el)el.scrollIntoView({block:'center'})},true)});g.appendChild(x)});
    m.card.appendChild(g);var row=h('div','cms-row');row.appendChild(btn('Cancel','cms-btn lt',m.close));m.card.appendChild(row);g.querySelector('button').focus()}

  /* ---------- bottom bar ---------- */
  var bar=h('div','cms-ui cms-bar');bar.setAttribute('role','region');bar.setAttribute('aria-label','Site editor');
  bar.appendChild(h('b',null,'Editing'));
  var sel=h('select');sel.setAttribute('aria-label','Page to edit');bar.appendChild(sel);
  var status=h('span','st','All changes saved');status.setAttribute('role','status');
  var sp=h('span','sp');bar.appendChild(sp);bar.appendChild(status);
  var saveB=btn('Save changes','cms-btn pri',save);saveB.disabled=true;bar.appendChild(saveB);
  bar.appendChild(btn('Discard','cms-btn',function(){if(!isDirty()||confirm('Throw away the changes you have not saved?')){allowLeave=true;location.reload()}}));
  var out=h('a','cms-btn','Admin portal');out.href='/admin';bar.appendChild(out);
  document.body.appendChild(bar);
  function fillSel(){sel.textContent='';function grp(label){var g=h('optgroup');g.label=label;sel.appendChild(g);return g}
    function opt(g,v,t){var o=h('option',null,t);o.value=v;g.appendChild(o)}
    var a=grp('Pages');Object.keys(NAMES).forEach(function(k){if(views[k])opt(a,k,NAMES[k])});
    if(S.pages.length){var b=grp('Your pages');S.pages.forEach(function(p){opt(b,'p/'+p.slug,p.title+(p.published?'':' (draft)'))})}
    if(window.__members){var c=grp('Board profiles');window.__members.forEach(function(m){opt(c,'member/'+m.id,m.name)})}
    var hh=decodeURIComponent(location.hash.slice(1))||'home';sel.value=hh;if(sel.value!==hh)sel.selectedIndex=-1}
  sel.addEventListener('change',function(){location.hash='#'+sel.value});

  /* ---------- save ---------- */
  var allowLeave=false;
  addEventListener('beforeunload',function(e){if(isDirty()&&!allowLeave){e.preventDefault();e.returnValue=''}});
  function save(){if(busy||!isDirty())return;busy=true;saveB.disabled=true;status.textContent='Saving…';var jobs=[],now=new Date().toISOString();
    var rows=Object.keys(dirtyText).map(function(k){var v=dirtyText[k],html=v.img?v.img:CMS.clean(v.innerHTML);S.overrides[k]=html;return {key:k,html:html,updated_at:now}});
    if(rows.length)jobs.push(SB.upsert('overrides',rows,'key'));
    if(Object.keys(dirtyLayout).length)jobs.push(SB.upsert('settings',[{key:'layout',value:S.settings.layout,updated_at:now}],'key'));
    Object.keys(dirtyPages).forEach(function(id){jobs.push(SB.update('pages','id=eq.'+id,{layout:dirtyPages[id].layout,updated_at:now}))});
    Promise.all(jobs).then(function(){dirtyText={};dirtyLayout={};dirtyPages={};busy=false;mark();toast('Saved. Your changes are live.')})
      .catch(function(e){busy=false;mark();toast('Could not save: '+e.message+(e.status===401||e.status===403?' Please sign in again in the admin portal.':''),true)})}
  addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save()}});

  /* ---------- follow the router ---------- */
  var prev=window.__cmsAfterRoute;
  window.__cmsAfterRoute=function(){if(prev)prev.apply(this,arguments);setTimeout(function(){decorate();fillSel()},0)};
  CMS.onMember=function(v){prep(v)};
  if(window.__route)window.__route();else{decorate();fillSel()}
  toast('Edit mode: click any text to change it, then press Save changes.');
})();
