/* Minimal Supabase REST client shared by the public site and the admin portal. */
window.SB=(function(){
  var C=window.ASAA_CONFIG||{},URL=(C.url||'').replace(/\/$/,''),KEY=C.key||'',SK='asaa_session';
  function sess(){try{return JSON.parse(localStorage.getItem(SK))}catch(e){return null}}
  function setSess(s){try{if(s)localStorage.setItem(SK,JSON.stringify(s));else localStorage.removeItem(SK)}catch(e){}}
  function saveAuth(j){var s={access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Date.now()+(j.expires_in||3600)*1000,email:j.user&&j.user.email};setSess(s);return s}
  function parse(r){return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){j=t}
    if(!r.ok){var e=new Error((j&&(j.msg||j.message||j.error_description||j.error))||('Request failed ('+r.status+')'));e.status=r.status;throw e}return j})}
  function auth(method,path,body,tok){return fetch(URL+'/auth/v1/'+path,{method:method,headers:{apikey:KEY,'Content-Type':'application/json',Authorization:'Bearer '+(tok||KEY)},body:body?JSON.stringify(body):undefined}).then(parse)}
  var refreshing=null;
  function token(){var s=sess();if(!s)return Promise.resolve(null);
    if(s.expires_at-Date.now()>60000)return Promise.resolve(s.access_token);
    if(!refreshing)refreshing=auth('POST','token?grant_type=refresh_token',{refresh_token:s.refresh_token}).then(saveAuth).then(function(n){refreshing=null;return n.access_token},function(){refreshing=null;setSess(null);return null});
    return refreshing}
  function req(method,path,body,prefer,anon){return (anon?Promise.resolve(null):token()).then(function(t){
    var h={apikey:KEY,Authorization:'Bearer '+(t||KEY)};if(body!==undefined)h['Content-Type']='application/json';if(prefer)h.Prefer=prefer;
    return fetch(URL+'/rest/v1/'+path,{method:method,headers:h,body:body!==undefined?JSON.stringify(body):undefined}).then(parse)})}
  return {
    ready:!!(URL&&KEY),
    session:sess,
    select:function(table,q,anon){return req('GET',table+'?'+(q||'select=*'),undefined,null,anon)},
    insert:function(table,row,anon){return req('POST',table,row,anon?'return=minimal':'return=representation',anon)},
    upsert:function(table,rows,conflict){return req('POST',table+'?on_conflict='+conflict,rows,'resolution=merge-duplicates,return=representation')},
    update:function(table,match,row){return req('PATCH',table+'?'+match,row,'return=representation')},
    remove:function(table,match){return req('DELETE',table+'?'+match)},
    rpc:function(fn,args){return req('POST','rpc/'+fn,args||{})},
    signIn:function(email,pw){return auth('POST','token?grant_type=password',{email:email,password:pw}).then(saveAuth)},
    setPassword:function(pw){return token().then(function(t){return auth('PUT','user',{password:pw},t)})},
    signOut:function(){var s=sess();setSess(null);return s?auth('POST','logout',{},s.access_token).catch(function(){}):Promise.resolve()},
    upload:function(path,blob){return token().then(function(t){return fetch(URL+'/storage/v1/object/media/'+path,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':blob.type||'application/octet-stream','x-upsert':'true','cache-control':'max-age=31536000'},body:blob}).then(parse)}).then(function(){return URL+'/storage/v1/object/public/media/'+path})},
    /* Resize an image file in the browser, upload it, and resolve to its public URL. */
    uploadImage:function(file,max,folder){var self=this;max=max||1600;
      return new Promise(function(res,rej){var img=new Image(),u=window.URL.createObjectURL(file);img.onload=function(){var k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);window.URL.revokeObjectURL(u);c.toBlob(function(b){b?res(b):rej(new Error('Could not read that image'))},'image/jpeg',.84)};img.onerror=function(){rej(new Error('Could not read that image'))};img.src=u})
        .then(function(b){return self.upload((folder||'images')+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'-'+max+'.jpg',b)})},
    uploadFile:function(file,folder){var n=file.name.replace(/[^\w.\-]+/g,'-').slice(-80);return this.upload((folder||'files')+'/'+Date.now().toString(36)+'-'+n,file)},
    /* Large files (video, audio): sent in 6 MB pieces so a weak connection can carry on, with progress. onProgress gets a number from 0 to 1. */
    uploadBig:function(file,folder,onProgress){var self=this,n=file.name.replace(/[^\w.\-]+/g,'-').slice(-80),path=(folder||'files')+'/'+Date.now().toString(36)+'-'+n,CH=6*1024*1024,pub=URL+'/storage/v1/object/public/media/'+path;
      function b64(v){return btoa(unescape(encodeURIComponent(v)))}
      function tooBig(r,t){return r.status===413||/exceed|too large|maximum allowed size/i.test(t||'')}
      function err(r,t){var m='';try{var j=JSON.parse(t);m=j.message||j.error||''}catch(e){m=t}var e2=new Error(tooBig(r,t)?'This file is larger than the storage plan allows. Use a smaller file or a link instead.':(m||('Upload failed ('+r.status+')')));e2.status=r.status;e2.tooBig=tooBig(r,t);return e2}
      function plain(){return new Promise(function(res,rej){token().then(function(t){var x=new XMLHttpRequest();x.open('POST',URL+'/storage/v1/object/media/'+path);x.setRequestHeader('apikey',KEY);x.setRequestHeader('Authorization','Bearer '+t);x.setRequestHeader('Content-Type',file.type||'application/octet-stream');x.setRequestHeader('x-upsert','true');x.setRequestHeader('cache-control','max-age=31536000');
        x.upload.onprogress=function(e){if(onProgress&&e.lengthComputable)onProgress(e.loaded/e.total)};x.onload=function(){x.status<300?res(pub):rej(err(x,x.responseText))};x.onerror=function(){rej(new Error('The upload was interrupted. Check your connection and try again.'))};x.send(file)})})}
      if(file.size<=CH)return plain();
      return token().then(function(t){var H={apikey:KEY,Authorization:'Bearer '+t,'Tus-Resumable':'1.0.0'};
        return fetch(URL+'/storage/v1/upload/resumable',{method:'POST',headers:Object.assign({'Upload-Length':String(file.size),'x-upsert':'true','Upload-Metadata':'bucketName '+b64('media')+',objectName '+b64(path)+',contentType '+b64(file.type||'application/octet-stream')+',cacheControl '+b64('31536000')},H)}).then(function(r){
          if(!r.ok)return r.text().then(function(tx){var e=err(r,tx);if(e.tooBig||r.status===401||r.status===403)throw e;return null});
          var loc=r.headers.get('Location');return loc?new window.URL(loc,URL+'/storage/v1/upload/resumable').href:null},function(){return null}).then(function(loc){
          if(!loc)return plain();
          function send(off,tries){if(off>=file.size)return pub;
            return token().then(function(t2){H.Authorization='Bearer '+t2;return fetch(loc,{method:'PATCH',headers:Object.assign({'Upload-Offset':String(off),'Content-Type':'application/offset+octet-stream'},H),body:file.slice(off,off+CH)})}).then(function(r){
              if(!r.ok)return r.text().then(function(tx){throw err(r,tx)});
              var next=parseInt(r.headers.get('Upload-Offset'),10);if(!(next>off))next=Math.min(off+CH,file.size);if(onProgress)onProgress(next/file.size);return send(next,0)},function(e){
              if(e&&e.status)throw e;if(tries>=4)throw new Error('The upload was interrupted. Check your connection and try again.');
              return new Promise(function(ok){setTimeout(ok,1500*(tries+1))}).then(function(){return fetch(loc,{method:'HEAD',headers:H})}).then(function(r){var o=parseInt(r.headers.get('Upload-Offset'),10);return send(o>=0?o:off,tries+1)},function(){return send(off,tries+1)})})}
          return send(0,0)})})},
    /* Public visitors: upload a CV into the private applications bucket. Resolves to its path. */
    uploadCv:function(file){var ext=(file.name.match(/\.(pdf|docx?)$/i)||['','pdf'])[1].toLowerCase(),path='cv/'+Date.now().toString(36)+Math.random().toString(36).slice(2,12)+'.'+ext;
      var types={pdf:'application/pdf',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
      return fetch(URL+'/storage/v1/object/applications/'+path,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':types[ext]},body:file}).then(parse).then(function(){return path})},
    /* Admins: fetch a private file as a blob. */
    download:function(bucket,path){return token().then(function(t){return fetch(URL+'/storage/v1/object/authenticated/'+bucket+'/'+path,{headers:{apikey:KEY,Authorization:'Bearer '+t}})}).then(function(r){if(!r.ok){var e=new Error('That file could not be opened ('+r.status+')');e.status=r.status===400?404:r.status;throw e}return r.blob()})},
    removeFile:function(bucket,path){return token().then(function(t){return fetch(URL+'/storage/v1/object/'+bucket+'/'+path,{method:'DELETE',headers:{apikey:KEY,Authorization:'Bearer '+t}})})}
  };
})();
