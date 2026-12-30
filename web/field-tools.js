// Match a recipient and full address. Keep apartment numbers, punctuation and accents.
function addressKey(record){
  const normalize=value=>String(value||'').normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ').replace(/\s*,\s*/g,',');
  const name=normalize(record.name),address=normalize(record.addr);
  return name&&address?JSON.stringify([name,address]):null;
}
function savedPins(records=S.d){
  const byAddress=new Map();
  if(S.learnPins===false)return byAddress;
  for(const record of records){
    if(!validPoint(record)||record.ap||record.pinSource==='lookup'||record.pinSource==='learned')continue;
    if(record.st!=='delivered'&&record.pinSource!=='pinned')continue;
    const key=addressKey(record);
    if(!key)continue;
    const old=byAddress.get(key);
    // Multiple distinct house locations require a manual decision.
    if(old===null||(old&&hav(old,record)>0.05)){byAddress.set(key,null);continue}
    if(!old||String(record.pinnedAt||record.ts||'')>String(old.pinnedAt||old.ts||''))byAddress.set(key,record);
  }
  return byAddress;
}
function useSavedPin(record,pins){
  if(record.lat!=null||record.lng!=null||record.st!=='pending'||record.skipLearning)return false;
  const match=pins.get(addressKey(record));
  if(!match)return false;
  Object.assign(record,{lat:match.lat,lng:match.lng,pinSource:'learned',ap:false});
  return true;
}
function learnMissingPins(records=S.d){
  const pins=savedPins(records);
  let count=0;
  for(const record of records){
    if(useSavedPin(record,pins)){dirty(record);count++}
  }
  return count;
}
function reusedMessage(n){
  return bi('Saved pins applied','सेव पिन लगाए गए')+' · '+n;
}
function setupPinHint(){
  const pins=savedPins();
  const hint=document.createElement('label');
  hint.id='learnHint';
  hint.className='optionLine';
  hint.innerHTML=`<input type="checkbox" id="applyLearned" checked><span>${bi('Use the saved pin for this name and address','इस नाम और पते के लिए सेव पिन लगाएँ')}</span>`;
  $('#atype').closest('label').before(hint);
  const update=()=>{
    const key=addressKey({name:$('#aname').value,addr:$('#aaddr').value});
    hint.hidden=!!($('#alat').value||$('#alng').value)||!pins.get(key);
  };
  for(const id of ['#aname','#aaddr','#alat','#alng'])$(id).oninput=update;
  update();
}
function pinInfo(x){
  if(!validPoint(x))return t('nogeo');
  const label=x.ap?t('approx'):x.pinSource==='learned'?bi('Saved pin','सेव पिन'):x.pinSource==='lookup'?bi('Looked up','खोजा हुआ'):'✓';
  return label+' '+x.lat.toFixed(5)+', '+x.lng.toFixed(5);
}
function configureFieldSettings(){
  $('#learnPins').checked=S.learnPins!==false;
  $('#learnPins').onchange=async e=>{
    S.learnPins=e.target.checked;
    const count=S.learnPins?learnMissingPins():0;
    await save();
    if(count)toast(reusedMessage(count));
    head();
  };
  $('#testField').onclick=async e=>{
    const button=e.currentTarget;
    button.disabled=true;
    try{
      const response=await fetch('./Daak_Saathi_Field_Test_20.csv');
      if(!response.ok)throw Error();
      const rows=csv(await response.text());
      if(rows.length!==20||rows.some((x,i)=>x.id!=='DS-FIELD-'+String(i+1).padStart(2,'0')))throw Error();
      await importArticles(rows);
    }catch{toast(bi('Could not add test data. Try importing the CSV.','टेस्ट डेटा नहीं जुड़ा। CSV इम्पोर्ट करके देखें।'))}
    finally{button.disabled=false}
  };
}
async function importArticles(records){
  const seen=new Set(S.d.map(x=>x.id.toUpperCase())),pins=savedPins();
  let learned=0;
  const rows=[];
  for(const x of records){
    const id=x.id.toUpperCase();
    if(!/^[A-Za-z0-9-]{1,80}$/.test(x.id)||!x.name||!x.addr||seen.has(id))continue;
    seen.add(id);
    x.added=x.added||localDay();
    if(useSavedPin(x,pins))learned++;
    dirty(x);
    rows.push(x);
  }
  const skipped=records.length-rows.length;
  const result=[rows.length+bi(' added',' जोड़ी गईं')];
  if(skipped)result.push(skipped+bi(' skipped',' छोड़ी गईं'));
  if(learned)result.push(reusedMessage(learned));
  if(rows.length){
    S.d.push(...rows);
    try{await save()}catch(e){
      const failed=new Set(rows);
      S.d=S.d.filter(x=>!failed.has(x));
      throw e;
    }
    closeSheet();
    q='';flt='all';areaFilter='';groupArea=false;
    navigateTab('list');
  }
  toast(result.join(' · '));
}

// Foreground only. A dismissed stop rearms after leaving a wider 130 m radius.
const alertedStops=new Set(),ignoredStops=new Set();
let alertViewKey='';
function resetNearby(){
  alertedStops.clear();ignoredStops.clear();alertViewKey='';
}
function setupNearby(){
  const enabled=$('#nearbyEnabled');
  enabled.checked=S.nearby!==false;
  enabled.onchange=()=>{
    S.nearby=enabled.checked;save();
    resetNearby();
    updateNearby();
  };
  $('#nearbyDismiss').onclick=()=>{
    for(const id of alertedStops)ignoredStops.add(id);
    updateNearby();
  };
  alertViewKey='';
}
function updateNearby(){
  const box=$('#nearbyBox'),hint=$('#nearbyHint');
  if(!box)return;
  const enabled=S.nearby!==false;
  const inaccurate=mapPosition&&!mapPosition.manual&&(!Number.isFinite(mapPosition.accuracy)||mapPosition.accuracy>100);
  hint.textContent=enabled&&inaccurate?bi('Alerts paused. GPS uncertainty exceeds the alert radius.','अलर्ट रुका है। GPS की सटीकता पर्याप्त नहीं है।'):'';
  if(!mapPosition||!enabled||inaccurate||document.hidden){
    box.hidden=true;alertViewKey='';
    if(!mapPosition||!enabled)resetNearby();
    return;
  }
  const inside=[],retained=new Set();
  let newlyEntered=false;
  for(const x of S.d){
    if(x.st!=='pending'||!validPoint(x)||x.ap||x.pinSource==='lookup')continue;
    const meters=hav(mapPosition,x)*1000;
    if(meters<=130)retained.add(x.id);
    if(meters>100)continue;
    if(!alertedStops.has(x.id)){newlyEntered=true;alertedStops.add(x.id)}
    if(!ignoredStops.has(x.id))inside.push({x,meters:Math.round(meters)});
  }
  for(const id of alertedStops){
    if(!retained.has(id)){alertedStops.delete(id);ignoredStops.delete(id)}
  }
  inside.sort((a,b)=>a.meters-b.meters);
  box.hidden=!inside.length;
  if(!inside.length){alertViewKey='';return}
  const title=(mapPosition.manual?bi('Preview','पूर्वावलोकन'):bi('Nearby','आसपास'))+' · '+inside.length+bi(' within 100 m',' डाक 100 मीटर के अंदर');
  if($('#nearbyCount').textContent!==title)$('#nearbyCount').textContent=title;
  if(newlyEntered&&!mapPosition.manual){
    if(box.getBoundingClientRect().top<$('#v').getBoundingClientRect().top)toast(title);
    if(navigator.userActivation?.hasBeenActive&&typeof navigator.vibrate==='function'){
      try{navigator.vibrate(120)}catch{/* The visible alert still works. */}
    }
  }
  const list=$('#nearbyList');
  const key=JSON.stringify(inside.map(({x})=>x.id));
  if(key!==alertViewKey){
    const active=document.activeElement?.dataset.nearId;
    list.replaceChildren();
    for(const {x} of inside){
      const button=document.createElement('button');
      button.className='nearbyItem';button.dataset.nearId=x.id;
      const label=document.createElement('span');
      label.textContent=(x.name||x.id)+' · '+x.id;
      button.append(label,document.createElement('b'));
      button.onclick=()=>{
        selectMapTarget(x.id);
        if(matchMedia('(max-width:979px)').matches)$('#map').scrollIntoView({block:'nearest'});
      };
      list.append(button);
      if(x.id===active)button.focus({preventScroll:true});
    }
    alertViewKey=key;
  }
  inside.forEach(({x,meters},i)=>{
    const button=list.children[i];
    button.lastChild.textContent=meters+' m';
    button.setAttribute('aria-pressed',String(mapTargetId===x.id));
  });
}

// Unavailable is a recorded outcome. A retry is a separate plan, never a silent status change.
const retryTitle=()=>bi('Reattempts','दोबारा डिलीवरी');
const timeLabel=iso=>new Date(iso).toLocaleString(S.lang==='hi'?'hi-IN':'en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const localTime=d=>localDay(d)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
const retryText=()=>({
  due:bi('Due now','समय हो गया'),upcoming:bi('Upcoming','आगामी'),unscheduled:bi('Unscheduled','समय तय नहीं'),
  schedule:bi('Schedule','समय तय करें'),change:bi('Reschedule','समय बदलें'),start:bi('Retry now','फिर प्रयास करें'),
  cancel:bi('Remove schedule','तय समय हटाएँ'),later:bi('Schedule later','समय बाद में चुनें'),
  planned:bi('Reattempt scheduled','अगला प्रयास तय'),removed:bi('Schedule removed','तय समय हटाया'),
  restarted:bi('Reattempt started','फिर प्रयास शुरू'),close:bi('Cancel','रद्द करें')
});
function retryGroup(x,now=Date.now()){
  if(x.st!=='na')return null;
  if(!x.retryAt||!Number.isFinite(Date.parse(x.retryAt)))return 'unscheduled';
  return Date.parse(x.retryAt)<=now?'due':'upcoming';
}
function retrySummary(x){
  const group=retryGroup(x);
  if(!group)return '';
  return retryText()[group]+(group==='unscheduled'?'':' · '+timeLabel(x.retryAt));
}
function historyText(event){
  const label=retryText()[event.action]||t(event.status);
  return [timeLabel(event.at),label,event.retryAt?timeLabel(event.retryAt):'',event.note].filter(Boolean).join(' · ');
}
function restoreFieldData(x,record){
  if(['pinned','learned','lookup'].includes(record.pinSource))x.pinSource=record.pinSource;
  if(record.skipLearning===true)x.skipLearning=true;
  if(validTime(record.pinnedAt))x.pinnedAt=record.pinnedAt;
  if(x.st==='na'&&validTime(record.retryAt))x.retryAt=record.retryAt;
}
function validTime(s){
  return typeof s==='string'&&s.length<=35&&/^\d{4}-\d{2}-\d{2}T/.test(s)&&Number.isFinite(Date.parse(s));
}
function restoreEvent(event){
  const item={at:event.at,status:event.status,note:String(event.note||'').slice(0,500)};
  if(validTime(event.retryAt))item.retryAt=event.retryAt;
  if(['planned','removed','restarted'].includes(event.action))item.action=event.action;
  return item;
}
function chooseRetry(item,firstAttempt=false){
  const words=retryText();
  return new Promise(resolve=>{
    const d=promptBox(firstAttempt?t('na'):retryTitle(),item.name+' · '+item.id);
    d.classList.add('retryDialog');
    const choices=d.querySelector('.choices');
    choices.innerHTML=`<label>${bi('Next visit · local time','अगली बार · स्थानीय समय')}
        <input type="datetime-local" id="retryTime" required></label>
      <div class="row"><button type="button" class="bl" id="retryHour">${bi('In 1 hour','1 घंटे बाद')}</button>
        <button type="button" class="bl" id="retryTomorrow">${bi('Tomorrow, 10 AM','कल सुबह 10 बजे')}</button></div>
      <label>${bi('Attempt note','प्रयास की टिप्पणी')}<textarea id="retryNote" maxlength="500" rows="2"></textarea></label>
      <button class="pri" value="save" id="saveRetry">${firstAttempt?bi('Record & schedule','दर्ज करें और समय तय करें'):item.retryAt?words.change:words.schedule}</button>
      ${firstAttempt||item.retryAt?`<button class="linkButton" value="clear" id="clearRetry" formnovalidate>${firstAttempt?words.later:words.cancel}</button>`:''}`;
    const when=d.querySelector('#retryTime'),note=d.querySelector('#retryNote');
    if(firstAttempt)note.value=$('#attemptNote')?.value||'';
    const tomorrow=()=>{
      const date=new Date();date.setDate(date.getDate()+1);date.setHours(10,0,0,0);
      when.value=localTime(date);when.setCustomValidity('');
    };
    d.querySelector('#retryTomorrow').onclick=tomorrow;
    d.querySelector('#retryHour').onclick=()=>{when.value=localTime(new Date(Date.now()+3600000));when.setCustomValidity('')};
    when.oninput=()=>when.setCustomValidity('');
    when.min=localTime(new Date(Date.now()+60000));
    if(!firstAttempt&&retryGroup(item)==='upcoming')when.value=localTime(new Date(item.retryAt));
    else tomorrow();
    d.querySelector('form').onsubmit=e=>{
      if(e.submitter?.value!=='save')return;
      const target=new Date(when.value);
      if(!Number.isFinite(target.getTime())||target.getTime()<=Date.now()||localTime(target)!==when.value){
        e.preventDefault();
        when.setCustomValidity(bi('Choose a valid future time.','आगे का सही समय चुनें।'));when.reportValidity();
      }
    };
    d.onclose=()=>{
      const action=d.returnValue;
      d.remove();
      resolve(['save','clear'].includes(action)?{retryAt:action==='save'?new Date(when.value).toISOString():null,note:note.value.trim()}:null);
    };
    d.showModal();
  });
}
let retryFilter='all',retryClock=null;
function openRetries(){
  retryFilter='all';
  navigateTab('retry');
}
function refreshRetrySummary(){
  const rows=S.d.filter(x=>x.st==='na');
  const now=Date.now();
  const due=rows.filter(x=>retryGroup(x,now)==='due').length;
  const open=rows.filter(x=>retryGroup(x,now)==='unscheduled').length;
  const info=$('#retryStat');
  if(info)info.textContent=rows.length?
    [due+' '+retryText().due,(rows.length-due-open)+' '+retryText().upcoming,open+' '+retryText().unscheduled].join(' · '):
    bi('No missed deliveries','कोई छूटी हुई डाक नहीं');
  if($('#retryCount'))$('#retryCount').textContent=String(rows.length);
  $('#retryHome')?.classList.toggle('hasDue',due>0);
}
function mountRetryHome(){
  const panel=document.createElement('button');
  panel.className='panel retryHome';panel.id='retryHome';
  panel.innerHTML=`<span class="clockIcon">${icon('clock')}</span><span><strong>${retryTitle()}</strong><small id="retryStat"></small></span><b id="retryCount"></b><span aria-hidden="true">→</span>`;
  panel.onclick=openRetries;
  $('.nextPanel').before(panel);
  refreshRetrySummary();
}
async function changeRetry(item,start=false){
  const choice=start?{retryAt:null,note:''}:await chooseRetry(item);
  if(!choice||item.st!=='na'||!S.d.includes(item))return;
  const now=new Date().toISOString();
  const action=start?'restarted':choice.retryAt?'planned':'removed';
  const next={...item,history:[...(item.history||[])]};
  if(start){next.st='pending';next.ts=now;delete next.o}
  if(choice.retryAt)next.retryAt=choice.retryAt;
  else delete next.retryAt;
  next.history.push({at:now,status:next.st,action,note:choice.note,retryAt:choice.retryAt});
  dirty(next);
  const records=S.d.map(x=>x===item?next:x);
  try{
    await idb('put','s',{...S,d:records});
    S.d=records;
  }catch{
    return toast(bi('Could not save changes','बदलाव सेव नहीं हुए'));
  }
  if(start){mapTargetId=item.id;retryFilter='all'}
  if($('#sheet').style.display==='flex'&&cur===item)closeSheet();
  render();
  if(start)openSheet(item.id);
  toast(retryText()[action]);
  sync();
}
function retryQueue(v){
  const words=retryText(),now=Date.now();
  const all=S.d.filter(x=>x.st==='na').sort((a,b)=>(Date.parse(a.retryAt)||Infinity)-(Date.parse(b.retryAt)||Infinity));
  const filters=['all','due','upcoming','unscheduled'];
  const count=key=>all.filter(x=>key==='all'||retryGroup(x,now)===key).length;
  v.innerHTML=`<section class="panel retryQueue"><div class="mapHeading"><h2>${retryTitle()}</h2>
    <button class="linkButton" id="backList">← ${tabLabel('list')}</button></div>
    <div class="retryFilters">${filters.map(key=>`<button class="${retryFilter===key?'pri':'gy'}" data-retry-filter="${key}" aria-pressed="${retryFilter===key}">${key==='all'?t('all'):words[key]} (${count(key)})</button>`).join('')}</div>
    <div id="retryRows"></div></section>`;
  $('#backList').onclick=()=>{q='';areaFilter='';flt='all';navigateTab('list')};
  for(const button of v.querySelectorAll('[data-retry-filter]')){
    button.onclick=()=>{retryFilter=button.dataset.retryFilter;retryQueue(v)};
  }
  const list=$('#retryRows');
  for(const item of all){
    const group=retryGroup(item,now);
    if(retryFilter!=='all'&&retryFilter!==group)continue;
    const row=document.createElement('article');
    row.className='retryRow';
    row.dataset.retryId=item.id;
    const lastNote=item.history?.findLast(e=>e.note)?.note;
    const attempts=item.history?.filter(e=>e.status==='na'&&!e.action).length||1;
    row.innerHTML=`<div><span class="tag ${group==='due'?'rd':group==='upcoming'?'bl':'ye'}">${esc(retrySummary(item))}</span>
      <h3>${esc(item.name)}</h3><p>${esc(item.addr)}</p>
      <small>${esc(item.id)} · ${bi('Missed visits','छूटे प्रयास')} ${attempts}</small>
      ${lastNote?`<p class="retryQuote">${esc(lastNote)}</p>`:''}</div>
      <div class="retryActions">
        <button class="pri" data-start>${words.start}</button>
        <button class="bl" data-schedule>${item.retryAt?words.change:words.schedule}</button>
        <button class="gy" data-details>${bi('Details','विवरण')}</button>
      </div>`;
    row.querySelector('[data-start]').onclick=()=>changeRetry(item,true);
    row.querySelector('[data-schedule]').onclick=()=>changeRetry(item);
    row.querySelector('[data-details]').onclick=()=>openSheet(item.id);
    list.append(row);
  }
  if(!list.children.length)list.textContent=all.length?bi('No visits in this group.','इस श्रेणी में कोई डाक नहीं है।'):
    bi('Mark a delivery “Not Available” to schedule another visit.','दोबारा जाने का समय तय करने के लिए डिलीवरी में “घर पर नहीं” चुनें।');
}
function retrySheet(item){
  if(item.st!=='na')return;
  const banner=document.createElement('div');
  banner.className='retrySheet';
  banner.innerHTML=`<strong>${esc(retrySummary(item))}</strong><button class="bl" id="editRetry">${item.retryAt?retryText().change:retryText().schedule}</button>`;
  $('#sc h2').after(banner);
  $('#editRetry').onclick=()=>changeRetry(item);
}
function scheduleRetryRefresh(){
  clearTimeout(retryClock);
  const now=Date.now();
  const next=S.d.reduce((time,x)=>retryGroup(x,now)==='upcoming'?Math.min(time,Date.parse(x.retryAt)):time,Infinity);
  if(!Number.isFinite(next))return;
  retryClock=setTimeout(()=>{
    if(tab==='home')refreshRetrySummary();
    if(tab==='retry')retryQueue($('#v'));
    scheduleRetryRefresh();
  },Math.min(next-now+50,2147483647));
}

