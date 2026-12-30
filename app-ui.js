const iconPaths={
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  home:'M3 10l9-7 9 7v10h-6v-7H9v7H3z',
  list:'M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1',
  map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15M15 6v15',
  rep:'M4 3v17h17M9 15v-4m5 4V5m5 10V8',
  contacts:'M20 21v-2a5 5 0 00-5-5H9a5 5 0 00-5 5v2M16 7a4 4 0 11-8 0 4 4 0 018 0',
  set:'M3 6h5m4 0h9M3 12h10m4 0h4M3 18h5m4 0h9M8 4v4h4V4zM13 10v4h4v-4zM8 16v4h4v-4z',
  plus:'M5 12h14M12 5v14',
  scan:'M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M3 12h18M8 8v8m4-8v8m4-8v8',
  import:'M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5',
  route:'M7 6h10a3 3 0 010 6H7a3 3 0 000 6h10M7 6a2 2 0 11-4 0 2 2 0 014 0M21 18a2 2 0 11-4 0 2 2 0 014 0',
  theme:'M21 13A9 9 0 1111 3a8 8 0 0010 10',
  sync:'M4 10a8 8 0 0114-4l2 2m0-5v5h-5M20 14a8 8 0 01-14 4l-2-2m0 5v-5h5',
  cloud:'M7 19H6a4 4 0 01-1-8 7 7 0 0114-1 5 5 0 01-1 9h-1M12 21V11m-4 4 4-4 4 4',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 14v3'
};
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPaths[name]}"/></svg>`;
const tabLabel=name=>t(name).split(' ').slice(1).join(' ');
const syncConfigured=()=>!!(S.url&&S.token);
function head(){
  const d=S.d,done=d.filter(x=>x.st==='delivered').length,pending=d.filter(x=>x.st==='pending').length;
  document.documentElement.lang=S.lang;
  document.body.dataset.view=tab;
  $('#sT').textContent=d.length;
  $('#sD').textContent=done;
  $('#sP').textContent=pending;
  $('#sQ').textContent=syncConfigured()?d.filter(x=>!x.sy).length:d.length-done-pending;
  $('#l0').textContent=bi('Total','कुल');
  $('#l1').textContent=t('done');
  $('#l2').textContent=t('pend');
  $('#l3').textContent=syncConfigured()?bi('Sync queue','सिंक बाकी'):t('issue');
  $('#pb').style.width=(d.length?done/d.length*100:0)+'%';
  $('#appName').textContent=bi('Daak Saathi','डाक साथी');
  $('#viewTitle').textContent=tab==='retry'?retryTitle():tabLabel(tab);
  $('#appMark').innerHTML=icon('mail');
  $('#themeBtn').innerHTML=icon('theme');
  $('#themeBtn').setAttribute('aria-pressed',String(!!S.dark));
  $('#themeBtn').title=bi('Switch theme','थीम बदलें');
  $('#syncBtn').innerHTML=syncConfigured()?icon('sync')+bi('Sync','सिंक'):icon('cloud')+bi('Backup','बैकअप');
  $('#syncBtn').onclick=()=>{
    if(syncConfigured())return sync(1);
    navigateTab('set');
    $('#backupPanel').scrollIntoView({block:'nearest'});
    $('#makeBackup').focus({preventScroll:true});
  };
  $('#net').textContent=t(navigator.onLine?'on':'off');
  $('#net').className=navigator.onLine?'online':'offline';
  document.querySelectorAll('.tabs button').forEach(b=>{
    b.innerHTML=icon(b.dataset.t)+'<span>'+tabLabel(b.dataset.t)+'</span>';
    b.className=b.dataset.t===(tab==='retry'?'list':tab)?'on':'';
    if(b.className==='on')b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
}
function dashboard(v){
  const d=S.d,done=d.filter(x=>x.st==='delivered').length;
  const pending=d.filter(x=>x.st==='pending').sort((a,b)=>(a.o||999)-(b.o||999));
  const rate=d.length?Math.round(done/d.length*100):0;
  const mapped=pending.filter(validPoint).length;
  const date=new Date().toLocaleDateString(S.lang==='hi'?'hi-IN':'en-IN',{weekday:'long',day:'numeric',month:'long'});
  v.innerHTML=`<div class="overview">
    <section class="hero"><div class="heroText">
      <p>${date}</p><h2>${bi('Delivery overview','डिलीवरी का विवरण')}</h2>
      <p>${done} / ${d.length} ${bi('articles delivered','डाक पहुँची')}</p>
    </div><strong style="--progress:${rate}%"><span>${rate}%</span></strong></section>
    <section class="panel routeIntro"><div><h2>${bi('Delivery map','डिलीवरी का नक्शा')}</h2>
      <p>${mapped} ${mt('onMap')} · ${pending.length-mapped} ${mt('without')}</p></div>
      <button class="pri" id="dashMap">${icon('map')}${bi('Open map','नक्शा खोलें')}</button></section>
  </div>
  <div class="dashActions">
    <button id="dashAdd">${icon('plus')}${bi('Add article','नई डाक')}</button>
    <button id="dashScan">${icon('scan')}${bi('Scan slip','पर्ची स्कैन')}</button>
    <button id="dashImport">${icon('import')}${bi('Import CSV','CSV जोड़ें')}</button>
    <button id="dashRoute">${icon('route')}${bi('Plan route','रूट बनाएँ')}</button>
  </div>
  <section class="panel nextPanel">
    <div class="mapHeading"><h2>${bi('Next deliveries','अगली डाक')}</h2><button class="linkButton" id="dashAll">${bi('View all','सभी देखें')} →</button></div>
    <div id="dashNext"></div>
  </section>`;
  $('#dashAdd').onclick=addArticle;
  $('#dashScan').onclick=ocrOpen;
  $('#dashImport').onclick=()=>$('#csvIn').click();
  $('#dashMap').onclick=()=>navigateTab('map');
  $('#dashRoute').onclick=()=>{areaFilter='';flt='pending';q='';navigateTab('list');routePlan()};
  $('#dashAll').onclick=()=>{flt='all';areaFilter='';q='';navigateTab('list')};
  if(!pending.length)$('#dashNext').textContent=d.length?mt('none'):t('empty');
  for(const x of pending.slice(0,5)){
    const row=document.createElement('div');
    row.className='card pending';
    row.innerHTML=`<div class="articleDetail"><h3>${esc(x.name||x.id)}</h3><p>${esc(x.addr)}</p><small>${esc(x.id)} · ${esc(x.type)}</small></div>`;
    quickActions(row,x);
    $('#dashNext').append(row);
  }
}

function set(v){
  v.innerHTML=`<div class="settingsLayout">
  <div>
    <section class="panel"><h2>Language / भाषा</h2><div class="row">
      <button class="${S.lang==='hi'?'pri':'gy'}" onclick="S.lang='hi';save();render()">हिन्दी</button>
      <button class="${S.lang==='en'?'pri':'gy'}" onclick="S.lang='en';save();render()">English</button>
    </div></section>
    <section class="panel"><h2>${icon('list')}${bi('Local articles','डिवाइस पर डाक')}</h2>
      <p>${bi('Preview for demo data only. Keep a backup before clearing browser storage.','डेमो डेटा के लिए। ब्राउज़र का डेटा हटाने से पहले बैकअप बना लें।')}</p>
      <div class="row"><button class="bl" onclick="$('#csvIn').click()">${bi('Import CSV','CSV जोड़ें')}</button><button class="gy" onclick="sampleCsv()">${bi('Sample CSV','नमूना CSV')}</button></div>
      <button class="bl fieldSample" id="testField">${bi('Add 20 test articles','20 टेस्ट डाक जोड़ें')}</button>
      <div class="row"><button class="gy" id="loadDemo">${bi('Load demo','डेमो लोड करें')}</button><button class="rd" id="clearData">${bi('Clear articles','डाक हटाएँ')}</button></div>
    </section>
    <section class="panel"><h2>${icon('map')}${bi('Saved delivery pins','सेव डिलीवरी पिन')}</h2>
      <label class="optionLine"><input type="checkbox" id="learnPins"><span>${bi('Reuse pins for matching names and addresses','समान नाम और पते पर सेव पिन लगाएँ')}</span></label>
      <p>${bi('Uses pinned or delivered locations for missing coordinates. Turning this off leaves existing pins in place.','पिन की हुई या पहुँचाई गई डाक से खाली लोकेशन भरें। बंद करने पर मौजूदा पिन बने रहेंगे।')}</p>
    </section>
    <section class="panel"><details><summary>${bi('Advanced · server sync','अन्य विकल्प · सर्वर सिंक')}</summary>
      <p>${bi('Optional server sync sends readable records to your configured server. Leave empty for offline-only use.','सर्वर सिंक में डाक का डेटा सर्वर पढ़ सकता है। केवल डिवाइस पर रखने के लिए खाली छोड़ें।')}</p>
      <label>Sync URL<input id="su" type="url" placeholder="https://your-server/api/sync" value="${esc(S.url)}" onchange="S.url=this.value.trim();save();head()"></label>
      <label>Backup access token<input type="password" autocomplete="off" value="${esc(S.token||'')}" onchange="S.token=this.value.trim();save();head()"></label>
      <button class="bl" onclick="serverRestore()">${bi('Restore from server','सर्वर से वापस लाएँ')}</button>
    </details></section>
  </div>
  <div>
    <section id="backupPanel" class="panel">
      <h2>${icon('lock')}${bi('Encrypted backup','सुरक्षित बैकअप')}</h2>
      <p>${bi('Protect articles and proofs with a passphrase. Share to Drive, save to a synced folder or download.','डाक और प्रमाण को पासफ़्रेज़ से सुरक्षित करें। Drive पर शेयर करें, सिंक फ़ोल्डर में सेव करें या डाउनलोड करें।')}</p>
      <button class="pri" id="makeBackup" onclick="encryptedBackup()">${bi('Create encrypted backup','एन्क्रिप्टेड बैकअप बनाएँ')}</button>
      <button class="bl" onclick="$('#restoreFile').click()">${bi('Restore from file','फ़ाइल से वापस लाएँ')}</button>
      <input type="file" hidden id="restoreFile" accept=".json,.txt,application/json,text/plain" onchange="restoreBackup(this)">
      <p>${bi('Restore adds missing IDs only. Existing articles are kept. Maximum file size 30 MB.','केवल नई ID जुड़ेंगी। मौजूदा डाक नहीं बदलेगी। अधिकतम फ़ाइल आकार 30 MB है।')}</p>
      <details><summary>${bi('Unencrypted export','बिना सुरक्षा के एक्सपोर्ट')}</summary>
        <button class="rd" onclick="backupLocal()">${bi('Download plain JSON','सादा JSON डाउनलोड करें')}</button>
      </details>
    </section>
    <section class="panel"><details id="driveSetup">
      <summary>${icon('cloud')}${bi('Google Drive · direct backup','Google Drive · सीधा बैकअप')}</summary>
      <p>${bi('Optional setup for encrypted uploads and restore. Requires a Google OAuth Web Client ID. Use the file option above without setup.','सीधे अपलोड और वापस लाने के लिए Google OAuth Web Client ID चाहिए। बिना सेटअप ऊपर वाला फ़ाइल विकल्प इस्तेमाल करें।')}</p>
      <p>${bi('Authorized origin','अधिकृत ऑरिजिन')} <code>${esc(location.origin)}</code> · <a target="_blank" rel="noopener noreferrer" href="https://github.com/kamleshsande85/Daak-Saathi/blob/v2-development/README.md#google-drive">${bi('Setup guide','सेटअप गाइड')}</a></p>
      <label>Web Client ID<input required id="driveClient" autocomplete="off" placeholder="….apps.googleusercontent.com" value="${esc(driveId())}"></label>
      <p>${bi('Public ID only. Never enter a secret. Each upload creates a separate file.','सिर्फ़ पब्लिक ID डालें। कोई सीक्रेट नहीं। हर बार नई फ़ाइल बनेगी।')}</p>
      <div class="row"><button class="pri driveAction" onclick="driveAction(false)">${bi('Back up to Drive','Drive पर सेव करें')}</button><button class="bl driveAction" onclick="driveAction(true)">${bi('Restore from Drive','Drive से लाएँ')}</button></div>
      <p id="driveStatus" role="status"></p>
    </details></section>
  </div></div>`;
  configureFieldSettings();
  $('#driveClient').pattern=`[0-9]+(\\-[a-zA-Z0-9]+)?\\.apps\\.googleusercontent\\.com`;
  $('#driveClient').onchange=e=>{if(!e.target.value.trim())localStorage.removeItem('daak-drive-client')};
  $('#driveSetup').open=validClientId(driveId());
  $('#loadDemo').onclick=async()=>{
    if(S.d.length)return toast(bi('Demo needs an empty list','डेमो के लिए खाली सूची चाहिए'));
    demo();S.d.forEach(dirty);await save();render();
  };
  $('#clearData').onclick=async()=>{
    if(!confirm(bi('Clear all local articles and saved address pins? Backups are retained.','इस डिवाइस की सभी डाक और सेव पिन हटाएँ? बैकअप सुरक्षित रहेंगे।')))return;
    S.d=[];delete S.route;delete S.pl;delete S.gc;
    mapTargetId=null;
    await save();render();
  };
}
