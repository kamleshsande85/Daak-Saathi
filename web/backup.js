// Only the public OAuth web client ID is configurable. Never embed a client secret here.
const defaultDriveClientId='';
const driveScope='https://www.googleapis.com/auth/drive.file';
const maxBackupBytes=30000000;
const bi=(en,hi)=>S.lang==='hi'?hi:en;
const driveId=()=>localStorage.getItem('daak-drive-client')||defaultDriveClientId;
const validClientId=id=>/^\d+(?:-[a-z0-9]+)?\.apps\.googleusercontent\.com$/i.test(id);
let identityReady=null;
function loadIdentity(){
  if(!identityReady)identityReady=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://accounts.google.com/gsi/client';
    script.async=true;
    script.onload=()=>resolve();
    script.onerror=()=>{identityReady=null;script.remove();reject(Error('Google sign-in unavailable'))};
    document.head.append(script);
  });
  return identityReady;
}
function promptBox(title,description){
  const dialog=document.createElement('dialog');
  dialog.className='backupDialog';
  dialog.innerHTML='<form method="dialog"><h2></h2><p></p><div class="choices"></div><button class="gy" value="cancel" formnovalidate></button></form>';
  dialog.querySelector('h2').textContent=title;
  dialog.querySelector('p').textContent=description;
  dialog.querySelector('button').textContent=bi('Cancel','रद्द करें');
  document.body.append(dialog);
  return dialog;
}
function backupPassword(title,repeat=false){
  return new Promise(resolve=>{
    const dialog=promptBox(title,bi('Use at least 12 characters. Keep this passphrase safe. It cannot be recovered.','कम से कम 12 अक्षर रखें। पासफ़्रेज़ भूल जाने पर बैकअप नहीं खुलेगा।'));
    const fields=dialog.querySelector('.choices');
    const field=label=>{
      const input=document.createElement('input');
      input.type='password';
      input.required=true;
      input.minLength=12;
      input.autocomplete=repeat?'new-password':'current-password';
      input.placeholder=label;
      input.setAttribute('aria-label',label);
      fields.append(input);
      return input;
    };
    const pass=field(bi('Passphrase','पासफ़्रेज़'));
    const check=repeat?field(bi('Repeat passphrase','फिर से लिखें')):null;
    const ok=document.createElement('button');
    ok.className='pri';
    ok.value='ok';
    ok.textContent=repeat?bi('Encrypt','एन्क्रिप्ट करें'):bi('Unlock','खोलें');
    fields.append(ok);
    dialog.querySelector('form').onsubmit=e=>{
      if(e.submitter===ok&&check&&check.value!==pass.value){
        e.preventDefault();
        dialog.querySelector('p').textContent=bi('Passphrases do not match.','पासफ़्रेज़ मेल नहीं खाते।');
        check.focus();
      }
    };
    dialog.onclose=()=>{const value=dialog.returnValue==='ok'?pass.value:null;dialog.remove();resolve(value)};
    dialog.showModal();
  });
}
async function createEncryptedFile(){
  if(!crypto.subtle)throw Error('HTTPS required');
  if(!S.d.length)throw Error(bi('No records to back up','बैकअप के लिए कोई डाक नहीं है'));
  const pass=await backupPassword(bi('Protect your backup','बैकअप सुरक्षित करें'),true);
  if(!pass)return;
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await backupKey(pass,salt);
  // Explicit allowlist. No server credentials, GPS session, caches or OAuth configuration.
  const data=new TextEncoder().encode(JSON.stringify({d:S.d}));
  if(data.byteLength>maxBackupBytes*0.75-256)throw Error('Encrypted file would exceed 30 MB');
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data);
  const contents=JSON.stringify({format:'daak-aes-gcm-v1',salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(encrypted))});
  const name='Daak-Saathi-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
  const file=new File([contents],name,{type:'application/json'});
  if(file.size>maxBackupBytes)throw Error('Encrypted file exceeds 30 MB');
  return file;
}
function downloadFile(file){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);
  a.download=file.name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
async function encryptedBackup(){
  try{
    const file=await createEncryptedFile();
    if(!file)return;
    const dialog=promptBox(bi('Encrypted file ready','एन्क्रिप्टेड फ़ाइल तैयार है'),bi('Choose Drive in the share menu or save in a synced folder. You can also download the file and upload it to Drive yourself.','शेयर में Drive चुनें या सिंक वाले फ़ोल्डर में सेव करें। फ़ाइल डाउनलोड करके भी Drive पर डाल सकते हैं।'));
    dialog.onclose=()=>dialog.remove();
    const choice=(label,action)=>{
      const button=document.createElement('button');
      button.className='bl';
      button.type='button';
      button.textContent=label;
      button.onclick=async()=>{
        button.disabled=true;
        try{await action();dialog.close()}
        catch(e){if(e.name!=='AbortError')dialog.querySelector('p').textContent=bi('Could not save. Try downloading the file.','सेव नहीं हुआ। डाउनलोड करके देखें।')}
        finally{button.disabled=false}
      };
      dialog.querySelector('.choices').append(button);
    };
    // Android share targets commonly accept text files but reject application/json.
    const textFile=new File([file],file.name.replace('.json','.txt'),{type:'text/plain'});
    if(navigator.share&&navigator.canShare?.({files:[textFile]})){
      choice(bi('Share to Drive or another app','Drive या किसी ऐप पर शेयर करें'),async()=>{
        await navigator.share({files:[textFile]});
        toast(bi('Check your Drive for the file','Drive में फ़ाइल जाँचें'));
      });
    }
    if(window.showSaveFilePicker)choice(bi('Save to folder…','फ़ोल्डर में सेव करें…'),async()=>{
      const handle=await window.showSaveFilePicker({suggestedName:file.name,types:[{description:'Encrypted JSON',accept:{'application/json':['.json']}}]});
      const writable=await handle.createWritable();
      try{await writable.write(file);await writable.close()}catch(e){await writable.abort().catch(()=>{});throw e}
      toast(bi('File saved. Check the folder’s sync status.','फ़ाइल सेव हुई। फ़ोल्डर का सिंक जाँचें।'));
    });
    choice(bi('Download encrypted file','एन्क्रिप्टेड फ़ाइल डाउनलोड करें'),()=>downloadFile(file));
    dialog.showModal();
  }catch(e){toast(e.message)}
}
async function authorizeDrive(clientId){
  const dialog=promptBox(bi('Connect to Google Drive','Google Drive से जुड़ें'),bi('Only files created or opened with this app are requested. Choose your own Google account.','ऐप केवल इससे बनाई या खोली गई फ़ाइलों की अनुमति माँगेगा। अपना Google खाता चुनें।'));
  const button=document.createElement('button');
  button.className='pri';button.type='button';
  button.disabled=true;
  button.textContent=bi('Loading…','लोड हो रहा है…');
  dialog.querySelector('.choices').append(button);
  dialog.showModal();
  return new Promise((resolve,reject)=>{
    dialog.onclose=()=>{dialog.remove();resolve(null)};
    const fail=()=>{reject(Error(bi('Drive sign-in failed. Check client ID, origin and pop-up permissions.','Drive साइन इन नहीं हुआ। Client ID, साइट और पॉप-अप की अनुमति जाँचें।')));dialog.close()};
    loadIdentity().then(()=>{
      if(!dialog.open)return;
      button.disabled=false;
      button.textContent=bi('Continue with Google','Google से जारी रखें');
      button.onclick=()=>{
        button.disabled=true;
        try{
          const oauth=google.accounts.oauth2;
          oauth.initTokenClient({
            client_id:clientId,scope:driveScope,include_granted_scopes:false,
            callback:r=>{
              if(!dialog.open)return;
              if(r.error||!r.access_token||!oauth.hasGrantedAllScopes(r,driveScope))return fail();
              resolve(r.access_token);
              dialog.close();
            },
            error_callback:fail
          }).requestAccessToken({prompt:'select_account'});
        }catch{fail()}
      };
    }).catch(fail);
  });
}
async function driveRequest(token,url,options={}){
  const dest=new URL(url);
  if(dest.origin!=='https://www.googleapis.com'||!/^\/(?:upload\/)?drive\/v3\/files(?:\/|$)/.test(dest.pathname))throw Error('Invalid Drive endpoint');
  const response=await fetch(dest,{
    ...options,headers:{...options.headers,Authorization:'Bearer '+token},
    signal:AbortSignal.timeout(60000),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'
  });
  if(!response.ok)throw Error(bi('Drive request failed. Check your account, internet and Drive API setup.','Drive से कनेक्शन नहीं हुआ। खाता, इंटरनेट और Drive API सेटिंग जाँचें।'));
  return response;
}
async function uploadDrive(token,file){
  const session=await driveRequest(token,'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,size',{
    method:'POST',headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':'application/json','X-Upload-Content-Length':String(file.size)},
    body:JSON.stringify({name:file.name,mimeType:file.type,appProperties:{daakBackup:'v1'}})
  });
  const url=session.headers.get('location');
  if(!url)throw Error('Drive upload unavailable');
  const result=await driveRequest(token,url,{method:'PUT',headers:{'Content-Type':file.type},body:file});
  const meta=await result.json();
  if(!meta.id||Number(meta.size)!==file.size)throw Error('Upload unconfirmed. Check Drive before retrying.');
}
function selectSnapshot(files){
  return new Promise(resolve=>{
    const dialog=promptBox(bi('Restore from Drive','Drive से वापस लाएँ'),bi('Choose a recent backup. Existing IDs will be left unchanged.','हाल का बैकअप चुनें। मौजूदा ID की डाक नहीं बदलेगी।'));
    files.forEach((f,index)=>{
      const button=document.createElement('button');
      button.value=String(index);button.className='bl';
      button.textContent=new Date(f.modifiedTime).toLocaleString()+' · '+Math.ceil(Number(f.size)/1024)+' KB';
      dialog.querySelector('.choices').append(button);
    });
    dialog.onclose=()=>{resolve(files[dialog.returnValue]);dialog.remove()};
    dialog.showModal();
  });
}
async function restoreDrive(token){
  const params=new URLSearchParams({q:"trashed=false and appProperties has { key='daakBackup' and value='v1' }",orderBy:'modifiedTime desc',pageSize:'20',fields:'files(id,modifiedTime,size)'});
  const list=await driveRequest(token,'https://www.googleapis.com/drive/v3/files?'+params);
  const {files}=await list.json();
  if(!files?.length)throw Error(bi('No app backups found in this Drive','इस Drive में ऐप का बैकअप नहीं मिला'));
  const selected=await selectSnapshot(files);
  if(!selected)return;
  if(!/^[\w-]+$/.test(selected.id)||!(Number(selected.size)>0&&Number(selected.size)<=maxBackupBytes))throw Error('Invalid backup size or ID');
  const response=await driveRequest(token,'https://www.googleapis.com/drive/v3/files/'+selected.id+'?alt=media');
  const file=await response.blob();
  if(file.size!==Number(selected.size))throw Error('Incomplete Drive backup');
  await restoreBackup({files:[file],value:''},true);
}
async function driveAction(restore){
  const id=$('#driveClient').value.trim();
  if(!validClientId(id))return $('#driveClient').reportValidity();
  if(!window.isSecureContext)return toast('HTTPS required');
  if(!navigator.onLine)return toast(t('off'));
  const actions=[...document.querySelectorAll('.driveAction')];
  actions.forEach(b=>b.disabled=true);
  const status=$('#driveStatus');
  status.textContent='';
  try{
    localStorage.setItem('daak-drive-client',id);
    const file=restore?null:await createEncryptedFile();
    if(!restore&&!file)return;
    const token=await authorizeDrive(id);
    if(!token)return;
    status.textContent=bi('Contacting Drive…','Drive से जुड़ रहे हैं…');
    if(restore){await restoreDrive(token);status.textContent=''}
    else{
      await uploadDrive(token,file);
      status.textContent=bi('Upload confirmed','अपलोड पूरा हुआ')+' · '+file.name;
      toast(bi('Encrypted backup saved to Drive','एन्क्रिप्टेड बैकअप Drive पर सेव हुआ'));
    }
  }catch(e){status.textContent=e.message}
  finally{actions.forEach(b=>b.disabled=false)}
}
