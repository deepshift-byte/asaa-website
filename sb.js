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
    uploadFile:function(file,folder){var n=file.name.replace(/[^\w.\-]+/g,'-').slice(-80);return this.upload((folder||'files')+'/'+Date.now().toString(36)+'-'+n,file)}
  };
})();
