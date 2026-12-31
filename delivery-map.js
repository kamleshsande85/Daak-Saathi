// Location and routes stay in the current Map session, outside the saved delivery data.
const mapCopy = {
  en:{
    start:'Start point',target:'Delivery target',details:'Delivery details',locate:'Show my location',stop:'Stop sharing location',
    locating:'Finding your location…',live:'Location accuracy: ±',choose:'Choose a delivery.',noTarget:'This delivery has no GPS pin. Use delivery details to pin the address.',
    needLocation:'Enable your location or set a start pin.',distance:'Straight-line distance',estimated:'Approximate target pin',
    denied:'Location blocked. Allow location in browser settings or set a start pin.',
    unavailable:'Location unavailable. Try a start pin.',timeout:'Location timed out. You can set a start pin.',
    unsupported:'GPS unavailable here. Set a start pin instead.',noMap:'Map unavailable. Use coordinates to check distances.',
    tiles:'Map tiles need internet. Straight-line distances work offline.',
    manual:'Set start pin',move:'Move start pin',clear:'Clear pin',manualSet:'Manual start',cancel:'Cancel',
    pick:'Tap the map to set your start, or enter coordinates.',lat:'Latitude',lng:'Longitude',apply:'Use coordinates',
    invalid:'Enter valid latitude and longitude.',nearest:'Nearest pending',show:'Select',selected:'Selected',
    none:'No pending deliveries.',missing:'Pending without a pin',nearHint:'Set a start to find the nearest pending delivery.',
    mode:'Travel mode',car:'Car',bike:'Bicycle',foot:'Walk',road:'Road route & ETA',fetching:'Finding route…',
    allow:'Send start and destination coordinates to routing.openstreetmap.de for this route? The service logs requests. Use test locations only.',
    routing:'OSRM by FOSSGIS',fix:'Fix the map',offline:'Road routing needs internet. Straight-line distance is still available.',
    failed:'Road route unavailable. Try again or open Google Maps.',slow:'Please wait a moment before trying again.',
    changed:'The start moved or the estimate expired. Refresh the route.',minutes:'min',hours:'h',arrival:'Arrive around',
    roads:'By road',traffic:'Estimate without live traffic',gap:'Route endpoints differ from your pins by up to',
    refresh:'Refresh route',navigate:'Google Maps ↗',pinKey:'Start',issues:'Issue',overview:'All stops',
    expand:'Full screen',collapse:'Exit full screen',
    plan:'Plan from here',routeHelp:'Order all pending stops by estimated straight-line distances.',
    without:'Without a pin',onMap:'On map',stops:'stops',routeSaved:'Stop order saved'
  },
  hi:{
    start:'शुरुआत',target:'डिलीवरी का पता',details:'डिलीवरी विवरण',locate:'मेरी लोकेशन दिखाएँ',stop:'लोकेशन बंद करें',
    locating:'आपकी लोकेशन खोज रहे हैं…',live:'लोकेशन की सटीकता: ±',choose:'डिलीवरी चुनें।',noTarget:'इस डिलीवरी का GPS पिन नहीं है। विवरण में जाकर पता पिन करें।',
    needLocation:'लोकेशन चालू करें या शुरुआत का पिन लगाएँ।',distance:'सीधी दूरी',estimated:'अनुमानित डिलीवरी पिन',
    denied:'लोकेशन की अनुमति नहीं है। ब्राउज़र में अनुमति दें या शुरुआत का पिन लगाएँ।',
    unavailable:'लोकेशन नहीं मिली। शुरुआत का पिन लगाएँ।',timeout:'लोकेशन मिलने में देर हुई। शुरुआत का पिन लगा सकते हैं।',
    unsupported:'GPS नहीं मिला। शुरुआत का पिन लगाएँ।',noMap:'नक्शा उपलब्ध नहीं है। दूरी देखने के लिए निर्देशांक भरें।',
    tiles:'नक्शे के लिए इंटरनेट चाहिए। सीधी दूरी ऑफलाइन भी दिखेगी।',
    manual:'शुरुआत का पिन',move:'पिन बदलें',clear:'पिन हटाएँ',manualSet:'चुनी हुई शुरुआत',cancel:'रद्द करें',
    pick:'शुरुआत के लिए नक्शे पर टैप करें या निर्देशांक भरें।',lat:'अक्षांश',lng:'देशांतर',apply:'यहाँ से शुरू करें',
    invalid:'सही अक्षांश और देशांतर भरें।',nearest:'सबसे पास की बाकी डाक',show:'चुनें',selected:'चुना हुआ',
    none:'कोई डाक बाकी नहीं है।',missing:'बिना पिन की बाकी डाक',nearHint:'सबसे पास की डाक देखने के लिए शुरुआत चुनें।',
    mode:'यात्रा का साधन',car:'कार',bike:'साइकिल',foot:'पैदल',road:'रास्ता और समय',fetching:'रास्ता खोज रहे हैं…',
    allow:'इस रास्ते के लिए शुरुआत और मंज़िल के निर्देशांक routing.openstreetmap.de को भेजें? सेवा अनुरोध दर्ज करती है। केवल टेस्ट लोकेशन का उपयोग करें।',
    routing:'OSRM द्वारा FOSSGIS रूटिंग',fix:'नक्शा सुधारें',offline:'रास्ते के लिए इंटरनेट चाहिए। सीधी दूरी अभी भी उपलब्ध है।',
    failed:'रास्ता नहीं मिला। दोबारा कोशिश करें या Google Maps खोलें।',slow:'थोड़ी देर बाद फिर कोशिश करें।',
    changed:'शुरुआत बदल गई या अनुमान पुराना है। रास्ता फिर देखें।',minutes:'मिनट',hours:'घंटे',arrival:'अनुमानित आगमन',
    roads:'सड़क से',traffic:'अनुमान में लाइव ट्रैफ़िक शामिल नहीं है',gap:'रास्ते के सिरे आपके पिन से इतनी दूरी तक अलग हैं',
    refresh:'फिर से देखें',navigate:'Google Maps ↗',pinKey:'शुरुआत',issues:'समस्या',overview:'सभी पिन',
    expand:'फुल स्क्रीन',collapse:'फुल स्क्रीन से बाहर',
    plan:'यहाँ से योजना बनाएँ',routeHelp:'सीधी दूरी के अनुसार सभी बाकी डाक का क्रम बनाएँ।',
    without:'बिना पिन',onMap:'नक्शे पर',stops:'पते',routeSaved:'क्रम सेव हो गया'
  }
};
const mt = key => mapCopy[S.lang === 'hi' ? 'hi' : 'en'][key];
let mapTracking=null,mapPosition=null,mapTargetId=null,mapError=null,mapLayers=null;
let picking=false,targetChosen=false,travelMode='car',roadRequest=null,roadResult=null,roadMessage='',roadTimer,lastRoadAt=-Infinity;

function formatDistance(km){
  const meters=km<0.9995;
  return new Intl.NumberFormat(S.lang==='hi'?'hi-IN':'en-IN',{maximumFractionDigits:meters?0:2})
    .format(meters?km*1000:km)+(meters?' m':' km');
}
function nearestPending(origin){
  let record=null,km=Infinity,missing=0;
  for(const x of S.d){
    if(x.st!=='pending')continue;
    if(!validPoint(x)){missing++;continue}
    if(!origin)continue;
    const next=hav(origin,x);
    if(next<km){record=x;km=next}
  }
  return {record,km,missing};
}
function stopMapLocation(){
  const tracking=mapTracking;
  mapTracking=null;
  mapPosition=null;
  mapError=null;
  resetNearby();
  picking=false;
  resetRoad();
  if(tracking?.id!=null)navigator.geolocation.clearWatch(tracking.id);
}
function leaveMap(){
  exitMapScreen();
  stopMapLocation();
  map?.remove();
  map=null;
  mapLayers=null;
  targetChosen=false;
}
addEventListener('pagehide',stopMapLocation);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&mapTracking){stopMapLocation();updateMapLocation()}
  else if(tab==='map')updateNearby();
});
addEventListener('pageshow',e=>{if(e.persisted&&tab==='map')updateMapLocation()});
function toggleMapLocation(){
  if(mapTracking){stopMapLocation();updateMapLocation();return}
  if(!window.isSecureContext||!navigator.geolocation){
    mapError='unsupported';
    updateMapLocation();
    return;
  }
  stopMapLocation();
  const tracking={id:null};
  mapTracking=tracking;
  updateMapLocation();
  const failure=error=>{
    if(mapTracking!==tracking)return;
    if(error.code===1)stopMapLocation();
    else mapPosition=null;
    mapError=({1:'denied',2:'unavailable',3:'timeout'})[error.code]||'unavailable';
    updateMapLocation();
  };
  try{
    tracking.id=navigator.geolocation.watchPosition(position=>{
      if(mapTracking!==tracking)return;
      const {latitude:lat,longitude:lng,accuracy}=position.coords;
      if(!validPoint({lat,lng}))return failure({code:2});
      const firstFix=!mapPosition;
      mapPosition={lat,lng,accuracy};
      mapError=null;
      updateMapLocation(firstFix);
    },failure,{enableHighAccuracy:true,timeout:15000,maximumAge:10000});
  }catch{failure({code:1})}
}
function setManualStart({lat,lng}){
  if(!validPoint({lat,lng}))return toast(mt('invalid'));
  stopMapLocation();
  mapPosition={lat,lng,manual:true};
  updateMapLocation(true);
}
function selectMapTarget(id,focus=true){
  if(id!==mapTargetId)resetRoad();
  targetChosen=true;
  mapTargetId=id;
  picking=false;
  updateMapLocation(focus);
}
function showStops(){
  if(!map)return;
  const points=S.d.filter(validPoint).map(x=>[x.lat,x.lng]);
  if(mapPosition)points.push([mapPosition.lat,mapPosition.lng]);
  if(points.length)map.fitBounds(points,{padding:[35,35],maxZoom:17,animate:false});
}

// Expand the document so delivery sheets and dialogs remain above the map.
// The same layout fills the app window when native fullscreen is unavailable.
let mapScreen=null;
function updateMapScreen(){
  const button=$('#mapFullscreen');
  if(!button)return;
  const title=mt(mapScreen?'collapse':'expand');
  const path=mapScreen?'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6':'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6';
  button.title=title;
  button.setAttribute('aria-label',title);
  button.setAttribute('aria-pressed',String(!!mapScreen));
  button.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><span>${title}</span>`;
  map?.invalidateSize({animate:false});
  queuePinLabels();
}
function exitMapScreen(){
  if(!mapScreen)return;
  const {scroll,native}=mapScreen;
  mapScreen=null;
  document.body.classList.remove('mapFullscreen');
  if(native&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
  updateMapScreen();
  $('#v').scrollTop=scroll;
}
async function toggleMapScreen(){
  if(mapScreen)return exitMapScreen();
  const session=mapScreen={scroll:$('#v').scrollTop,native:false};
  document.body.classList.add('mapFullscreen');
  updateMapScreen();
  if(!document.fullscreenEnabled||document.fullscreenElement)return;
  try{
    await document.documentElement.requestFullscreen();
    session.native=true;
    if(!mapScreen&&document.fullscreenElement===document.documentElement)await document.exitFullscreen();
  }catch{/* Keep the window-filling layout if the browser declines. */}
}
document.addEventListener('fullscreenchange',()=>{
  if(mapScreen?.native&&!document.fullscreenElement)exitMapScreen();
});
document.addEventListener('keydown',event=>{
  if(mapScreen&&event.key==='Escape'&&!event.defaultPrevented&&!event.target.closest?.('#sheet,dialog')){
    exitMapScreen();
  }
});

function resetRoad(message=''){
  clearTimeout(roadTimer);
  roadRequest?.controller.abort();
  roadRequest=null;
  roadResult=null;
  roadMessage=message;
  mapLayers?.roads.clearLayers();
}
function roadStillRelevant(data,target){
  return target&&validPoint(target)&&mapPosition&&data.target.id===target.id&&
    data.target.lat===target.lat&&data.target.lng===target.lng&&data.mode===travelMode&&
    hav(mapPosition,data.origin)<0.05;
}
async function requestRoad(){
  if(roadRequest||!mapPosition)return;
  const item=S.d.find(x=>x.id===mapTargetId);
  if(!item||!validPoint(item))return;
  if(!navigator.onLine){resetRoad('offline');updateMapLocation();return}
  if(performance.now()-lastRoadAt<1100)return toast(mt('slow'));
  if(!confirm(mt('allow')))return;
  resetRoad();
  const origin={lat:mapPosition.lat,lng:mapPosition.lng};
  const target={id:item.id,lat:item.lat,lng:item.lng};
  const mode=travelMode,controller=new AbortController();
  const current={origin,target,mode,controller};
  roadRequest=current;
  updateMapLocation();
  const coords=[origin,target].map(p=>p.lng.toFixed(5)+','+p.lat.toFixed(5)).join(';');
  const url=`https://routing.openstreetmap.de/routed-${mode}/route/v1/driving/${coords}?overview=simplified&geometries=geojson`;
  const timeout=setTimeout(()=>controller.abort(),15000);
  lastRoadAt=performance.now();
  try{
    const response=await fetch(url,{credentials:'omit',redirect:'error',cache:'no-store',signal:controller.signal,referrerPolicy:'strict-origin'});
    if(!response.ok)throw Error();
    const data=await response.json();
    if(roadRequest!==current)return;
    const r=data?.routes?.[0],line=r?.geometry?.coordinates;
    if(data.code!=='Ok'||!Number.isFinite(r?.distance)||r.distance<0||!Number.isFinite(r.duration)||r.duration<0||
      !Array.isArray(line)||line.length<2||line.length>100000||!line.every(p=>Array.isArray(p)&&validPoint({lat:p[1],lng:p[0]})))throw Error();
    const points=line.map(([lng,lat])=>[lat,lng]);
    const gap=Math.max(...[origin,target].map((p,i)=>{
      const [lat,lng]=points[i?points.length-1:0];
      return Math.round(hav(p,{lat,lng})*1000);
    }));
    roadResult={origin,target,mode,points,gap,km:r.distance/1000,seconds:r.duration,at:Date.now()};
    roadTimer=setTimeout(()=>{resetRoad('changed');updateMapLocation()},300000);
  }catch{
    if(roadRequest===current)roadMessage=navigator.onLine?'failed':'offline';
  }finally{
    clearTimeout(timeout);
    if(roadRequest===current){roadRequest=null;updateMapLocation(!!roadResult)}
  }
}
function renderRoad(target,focus){
  if((roadRequest||roadResult)&&!roadStillRelevant(roadRequest||roadResult,target))resetRoad(mapPosition?'changed':'');
  const btn=$('#roadButton'),result=$('#roadStatus');
  btn.disabled=!mapPosition||!target||!validPoint(target)||!!roadRequest||picking;
  btn.textContent=mt(roadRequest?'fetching':roadResult?'refresh':'road');
  result.classList.toggle('hasRoute',!!roadResult);
  result.textContent=roadMessage?mt(roadMessage):'';
  if(!roadResult)return;
  const {km,seconds,at,points,gap}=roadResult;
  const minutes=Math.ceil(seconds/60);
  const duration=(minutes>=60?Math.floor(minutes/60)+' '+mt('hours')+' ':'')+(minutes%60)+' '+mt('minutes');
  const eta=new Date(at+seconds*1000);
  const locale=S.lang==='hi'?'hi-IN':'en-IN';
  const arrival=(eta.toDateString()===new Date(at).toDateString()?'':eta.toLocaleDateString(locale,{day:'numeric',month:'short'})+' ')+
    eta.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'});
  const strong=document.createElement('strong');
  strong.textContent=mt('roads')+' · '+formatDistance(km)+' · '+duration;
  result.append(strong,document.createTextNode(mt('arrival')+' '+arrival+' · '+mt('traffic')));
  if(gap>30){
    const warning=document.createElement('span');
    warning.textContent=mt('gap')+' '+formatDistance(gap/1000)+'.';
    result.append(warning);
  }
  if(!mapLayers||!map)return;
  if(!mapLayers.roads.getLayers().length){
    L.polyline(points,{color:'#fff',weight:8,opacity:.85,interactive:false}).addTo(mapLayers.roads);
    L.polyline(points,{color:'#2563eb',weight:5,interactive:false}).addTo(mapLayers.roads);
  }
  if(focus)map.fitBounds([...points,[mapPosition.lat,mapPosition.lng],[target.lat,target.lng]],{padding:[36,36],maxZoom:17,animate:false});
}

// Reserve planned stop numbers first. Give the other pins unique display numbers
// without writing a route order back to the delivery records.
function mapNumbers(mapped){
  const numbers=new Map(),used=new Set();
  const route=new Set(S.route?.ids||[]);
  const reserve=record=>{
    const order=Number(record.o);
    if(Number.isSafeInteger(order)&&order>0&&order<=99999&&!used.has(order)){
      numbers.set(record.id,order);
      used.add(order);
    }
  };
  for(const record of mapped)if(route.has(record.id)&&record.st==='pending')reserve(record);
  for(const record of mapped)if(!numbers.has(record.id))reserve(record);
  let next=1;
  for(const record of mapped){
    if(numbers.has(record.id))continue;
    while(used.has(next))next++;
    numbers.set(record.id,next++);
  }
  return numbers;
}

function showSelectedPin(target){
  const number=mapLayers?.numbers.get(target?.id);
  const status=$('#selectedPin');
  status.hidden=!number||S.showMapNames===false;
  if(status.hidden){status.replaceChildren();return}
  if(status.dataset.pinId===target.id&&status.childElementCount)return;
  const badge=document.createElement('b'),name=document.createElement('span');
  badge.textContent=number;
  name.textContent=target.name||target.id;
  name.dir='auto';
  status.replaceChildren(badge,name);
  status.dataset.pinId=target.id;
}

function queuePinLabels(){
  if(!map||!mapLayers||mapLayers.frame)return;
  const layers=mapLayers;
  layers.frame=requestAnimationFrame(()=>{
    layers.frame=0;
    if(mapLayers===layers&&map)layoutPinLabels();
  });
}

function layoutPinLabels(){
  const {markers}=mapLayers;
  if(S.showMapNames===false){
    for(const marker of markers.values())marker.getElement().querySelector('.pinName').style.visibility='hidden';
    return;
  }
  const size=map.getSize();
  const frame=map.getContainer().getBoundingClientRect();
  const reserved=[];
  const controls=['.mapTools','#map .leaflet-control-zoom','#map .leaflet-control-attribution'];
  for(const selector of controls){
    const rect=$(selector)?.getBoundingClientRect();
    if(rect)reserved.push([rect.left-frame.left,rect.top-frame.top,rect.right-frame.left,rect.bottom-frame.top]);
  }
  const intersects=([l,t,r,b],rects)=>rects.some(([x,y,u,v])=>l<u+3&&r>x-3&&t<v+3&&b>y-3);
  const visible=[],pins=[],hidden=[];
  if(mapPosition){
    const {x,y}=map.latLngToContainerPoint(mapPosition);
    pins.push([x-11,y-11,x+11,y+11]);
  }
  // Read dimensions together, then write the results once per layout.
  for(const [id,marker] of markers){
    const pin=marker.getElement(),label=pin.querySelector('.pinName');
    const {x,y}=map.latLngToContainerPoint(marker.getLatLng());
    const radius=pin.offsetWidth/2+2;
    const box=[x-radius,y-radius,x+radius,y+radius];
    if(x>=-radius&&y>=-radius&&x<=size.x+radius&&y<=size.y+radius)pins.push(box);
    if(x<0||y<0||x>size.x||y>size.y){
      hidden.push(label);
      continue;
    }
    visible.push({id,label,x,y,box,radius,w:label.offsetWidth,h:label.offsetHeight,
      priority:Number(pin.style.zIndex)});
  }
  // At overview zoom, only the top pin in a stack gets a label. Keep all
  // underlying markers and the numbered selector available for shared addresses.
  const above=reserved.slice();
  // For identical z-indices Leaflet paints the last marker on top.
  visible.reverse().sort((a,b)=>b.priority-a.priority);
  for(const label of hidden)label.style.visibility='hidden';
  for(const {id,label,x,y,box,radius,w,h} of visible){
    let position=null;
    if(!intersects([x-3,y-3,x+3,y+3],above)){
      const centered=Math.max(4-x,Math.min(-w/2,size.x-4-x-w));
      const sides=[];
      for(const gap of id===mapTargetId?[radius+4,radius+14]:[radius+4]){
        sides.push([gap,-h/2],[-gap-w,-h/2]);
        for(const dx of [centered,-14,14-w])sides.push([dx,-gap-h],[dx,gap]);
      }
      for(const [dx,dy] of sides){
        const rect=[x+dx,y+dy,x+dx+w,y+dy+h];
        if(rect[0]<4||rect[1]<4||rect[2]>size.x-4||rect[3]>size.y-4)continue;
        if(intersects(rect,reserved)||intersects(rect,pins))continue;
        position=[dx,dy];
        reserved.push(rect);
        break;
      }
    }
    above.push(box);
    label.style.visibility=position?'visible':'hidden';
    if(position)label.style.transform=`translate(${position[0]}px,${position[1]}px)`;
  }
}

function updateMapLocation(focus=false){
  const button=$('#mapLocate');
  if(!button)return;
  const nearest=nearestPending(mapPosition);
  // Do not silently switch the target as GPS accuracy changes.
  if(!targetChosen&&nearest.record&&focus){
    mapTargetId=nearest.record.id;
    targetChosen=true;
  }
  const target=S.d.find(record=>record.id===mapTargetId);
  const targetPoint=target&&validPoint(target)?[target.lat,target.lng]:null;
  const userPoint=mapPosition?[mapPosition.lat,mapPosition.lng]:null;
  const accuracy=mapPosition?.accuracy;
  const hasAccuracy=Number.isFinite(accuracy)&&accuracy>=0;
  button.textContent=mt(mapTracking?'stop':'locate');
  button.setAttribute('aria-pressed',String(!!mapTracking));
  $('#mapManual').textContent=mt(picking?'cancel':mapPosition?.manual?'move':'manual');
  $('#mapManual').setAttribute('aria-pressed',String(picking));
  $('#mapManual').setAttribute('aria-expanded',String(picking));
  $('#startForm').hidden=!picking;
  if(!picking)$('#startForm').reset();
  $('#clearStart').hidden=!mapPosition?.manual;
  $('#map').classList.toggle('picking',picking);
  $('#mapGpsStatus').textContent=mapError?mt(mapError):mapPosition?.manual?
    mt('manualSet')+' · '+mapPosition.lat.toFixed(5)+', '+mapPosition.lng.toFixed(5):
    hasAccuracy?mt('live')+Math.round(accuracy)+' m':mapTracking&&!userPoint?mt('locating'):'';
  $('#mapTarget').value=mapTargetId??'';
  $('#mapTargetDetails').disabled=!target;
  $('#targetAddress').textContent=target?t(target.st)+' · '+target.addr+(target.pinSource==='learned'?' · '+bi('Saved pin','सेव पिन'):''):'';
  const near=$('#nearSelect');
  near.hidden=!nearest.record;
  near.onclick=nearest.record?()=>selectMapTarget(nearest.record.id):null;
  near.textContent=mt(nearest.record?.id===target?.id?'selected':'show');
  $('#nearName').textContent=nearest.record?
    (nearest.record.name||nearest.record.id)+' · '+formatDistance(nearest.km)+(nearest.record.ap?' ≈':''):
    !mapPosition?mt('nearHint'):nearest.missing?mt('missing')+' · '+nearest.missing:mt('none');
  $('#nearAddress').textContent=nearest.record?nearest.record.addr:'';
  $('#nearMissing').textContent=nearest.record&&nearest.missing?mt('missing')+' · '+nearest.missing:'';
  $('#mapPlan').disabled=!nearest.record||picking;
  $('#mapDistance').textContent=!target?mt('choose'):!targetPoint?mt('noTarget'):!userPoint?mt('needLocation'):
    mt('distance')+' · '+formatDistance(hav(mapPosition,target))+(target.ap?' · '+mt('estimated'):'');
  const nav=$('#mapNavigate');
  nav.hidden=!targetPoint;
  if(targetPoint){
    const params=new URLSearchParams({api:'1',destination:targetPoint.join(','),travelmode:({car:'driving',bike:'bicycling',foot:'walking'})[travelMode]});
    if(mapPosition?.manual)params.set('origin',userPoint.join(','));
    nav.href='https://www.google.com/maps/dir/?'+params;
  }else nav.removeAttribute('href');
  updateNearby();
  renderRoad(target,focus);
  if(!map||!mapLayers)return;
  showSelectedPin(target);
  const {live,markers}=mapLayers;
  for(const [id,marker] of markers){
    const selected=id===mapTargetId;
    marker.getElement()?.classList.toggle('is-target',selected);
    const offset=selected?100000:marker.getElement()?.classList.contains('is-pending')?1000:0;
    if(marker.options.zIndexOffset!==offset)marker.setZIndexOffset(offset);
  }
  queuePinLabels();
  live.clearLayers();
  if(userPoint){
    if(hasAccuracy)L.circle(userPoint,{radius:accuracy,color:'#2563eb',weight:1,fillOpacity:.12,interactive:false}).addTo(live);
    L.circleMarker(userPoint,{radius:9,color:'#fff',weight:3,fillColor:'#2563eb',fillOpacity:1,interactive:false}).addTo(live);
    if(targetPoint&&!roadResult)L.polyline([userPoint,targetPoint],{color:'#7c3aed',weight:3,dashArray:'5 7',interactive:false}).addTo(live);
  }
  if(focus&&!roadResult){
    if(userPoint&&targetPoint)map.fitBounds([userPoint,targetPoint],{padding:[44,44],maxZoom:17,animate:false});
    else if(userPoint||targetPoint)map.setView(userPoint||targetPoint,16,{animate:false});
  }
}
function mapv(v){
  const previousView=map?[map.getCenter(),map.getZoom()]:null;
  if(map)map.remove();
  map=null;mapLayers=null;
  const mapped=S.d.filter(validPoint);
  const numbers=mapNumbers(mapped);
  if(!S.d.some(record=>record.id===mapTargetId)){
    mapTargetId=(mapped.find(record=>record.st==='pending')||mapped[0]||S.d[0])?.id??null;
    targetChosen=false;
  }
  v.innerHTML=`<div class="mapLayout">
    <section class="panel mapPanel startPanel">
      <div class="mapHeading"><h2>${mt('start')}</h2><button id="clearStart" class="linkButton" hidden>${mt('clear')}</button></div>
      <div class="row"><button id="mapLocate" class="pri"></button><button id="mapManual" aria-controls="startForm" class="gy"></button></div>
      <p id="mapGpsStatus" role="status"></p>
      <form id="startForm" autocomplete="off" hidden>
        <p>${mt('pick')}</p>
        <div class="row">
          <label>${mt('lat')}<input type="number" id="startLat" required min="-90" max="90" step="any" placeholder="22.007"></label>
          <label>${mt('lng')}<input type="number" id="startLng" required min="-180" max="180" step="any" placeholder="82.569"></label>
        </div>
        <button class="bl">${mt('apply')}</button>
      </form>
      <div class="nearBox"><div>
        <small>${mt('nearest')} · ${mt('distance')}</small>
        <strong id="nearName"></strong><p id="nearAddress"></p><p id="nearMissing"></p>
      </div><button class="bl" id="nearSelect" hidden></button></div>
      <label class="optionLine"><input type="checkbox" id="nearbyEnabled"><span>${bi('100 m alerts','100 मीटर के अलर्ट')}</span></label>
      <p id="nearbyHint"></p>
      <div id="nearbyBox" hidden>
        <div class="mapHeading"><strong id="nearbyCount" role="status"></strong><button class="linkButton" id="nearbyDismiss">${bi('Dismiss','हटाएँ')}</button></div>
        <div id="nearbyList"></div>
      </div>
    </section>
    <section class="mapVisual">
      <div class="mapFrame">
        <div id="map"></div>
        <div class="mapTools">
          <button id="fitStops">${mt('overview')}</button>
          <button id="mapFullscreen" type="button" aria-controls="map"></button>
        </div>
      </div>
      <div class="mapNameBar">
        <button type="button" id="selectedPin" aria-controls="sheet" title="${mt('details')}" hidden></button>
        <label class="optionLine"><input type="checkbox" id="showMapNames">${bi('Show names','नाम दिखाएँ')}</label>
      </div>
      <button class="jumpRoute bl" id="jumpRoute">${mt('target')} · ${mt('road')} ↓</button>
      <div class="mapKey"><span>${mt('pinKey')}</span><span>${t('pend')}</span><span>${t('done')}</span><span>${mt('issues')}</span></div>
      <div class="mapFoot">${mt('tiles')} <a href="https://routing.openstreetmap.de/about.html" target="_blank" rel="noopener noreferrer">${mt('routing')}</a> · <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener noreferrer">${mt('fix')}</a></div>
    </section>
    <section class="panel mapPanel targetPanel">
      <label class="mapHeading" for="mapTarget">${mt('target')}</label>
      <select id="mapTarget"><option value="">—</option></select>
      <p id="targetAddress"></p><p id="mapDistance" role="status"></p>
      <div class="roadActions">
        <select id="roadMode" aria-label="${mt('mode')}">${['car','bike','foot'].map(k=>`<option value="${k}">${mt(k)}</option>`).join('')}</select>
        <button id="roadButton" class="pri"></button>
      </div>
      <div id="roadStatus" role="status"></div>
      <div class="row"><button id="mapTargetDetails" class="gy">${mt('details')}</button><a id="mapNavigate" target="_blank" rel="noopener noreferrer" class="bl">${mt('navigate')}</a></div>
      <button id="mapPlan" class="linkButton" title="${mt('routeHelp')}">${mt('plan')}</button>
    </section>
  </div>`;
  setupNearby();
  const select=$('#mapTarget');
  for(const record of S.d){
    const prefix=numbers.has(record.id)?numbers.get(record.id)+' · ':'';
    select.add(new Option(prefix+(record.name||record.addr)+' · '+record.id,record.id));
  }
  const showNames=$('#showMapNames');
  showNames.checked=S.showMapNames!==false;
  showNames.onchange=()=>{
    S.showMapNames=showNames.checked;
    showSelectedPin(S.d.find(record=>record.id===mapTargetId));
    queuePinLabels();
    save();
  };
  select.onchange=()=>selectMapTarget(select.value||null);
  $('#mapLocate').onclick=toggleMapLocation;
  $('#selectedPin').onclick=$('#mapTargetDetails').onclick=event=>{
    if(mapTargetId)openSheet(mapTargetId,event.currentTarget);
  };
  $('#mapManual').onclick=()=>{
    picking=!picking;
    if(picking){
      $('#startLat').value=mapPosition?.lat??'';
      $('#startLng').value=mapPosition?.lng??'';
    }
    updateMapLocation();
    if(map)map.invalidateSize({pan:false});
    if(picking&&matchMedia('(max-width:979px)').matches)$('#startForm').scrollIntoView({block:'start'});
  };
  $('#startForm').onsubmit=e=>{
    e.preventDefault();
    setManualStart({lat:$('#startLat').valueAsNumber,lng:$('#startLng').valueAsNumber});
  };
  $('#clearStart').onclick=()=>{stopMapLocation();updateMapLocation();showStops()};
  $('#fitStops').onclick=showStops;
  $('#jumpRoute').onclick=()=>{select.focus({preventScroll:true});$('.targetPanel').scrollIntoView({block:'start'})};
  $('#roadMode').value=travelMode;
  $('#roadMode').onchange=e=>{travelMode=e.target.value;resetRoad();updateMapLocation()};
  $('#roadButton').onclick=requestRoad;
  $('#mapPlan').onclick=()=>{if(mapPosition){areaFilter='';routePlan(mapPosition)}};
  if(typeof L==='undefined'){
    $('#map').textContent=mt('noMap');
    $('.mapTools').hidden=true;
    $('.mapNameBar').hidden=true;
    updateMapLocation();
    return;
  }
  $('#mapFullscreen').onclick=toggleMapScreen;
  updateMapScreen();
  map=L.map('map',{zoomAnimation:false});
  if(typeof ResizeObserver!=='undefined'){
    const current=map;
    const observer=new ResizeObserver(()=>{
      if(map!==current)return;
      current.invalidateSize({animate:false});
      queuePinLabels();
    });
    observer.observe(current.getContainer());
    current.once('unload',()=>observer.disconnect());
  }
  if(previousView)map.setView(...previousView);
  else if(mapped.length||mapPosition)showStops();
  else map.setView([22.01,82.57],11);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  map.on('click',event=>{if(picking)setManualStart(event.latlng.wrap())});
  const markers=new Map();
  map.on('zoomend moveend resize',queuePinLabels);
  mapLayers={markers,numbers,roads:L.layerGroup().addTo(map),live:L.layerGroup().addTo(map)};
  const colors={pending:'#b45309',delivered:'#15803d'};
  for(const record of mapped){
    const title=record.name||record.id;
    const number=String(numbers.get(record.id));
    const diameter=number.length>3?44:number.length===3?34:30;
    const icon=L.divIcon({className:'mapPin',html:number,iconSize:[diameter,diameter]});
    const marker=L.marker([record.lat,record.lng],{icon,title,alt:title}).addTo(map);
    const pin=marker.getElement();
    pin.style.backgroundColor=colors[record.st]||'#b91c1c';
    pin.classList.toggle('is-pending',record.st==='pending');
    pin.setAttribute('aria-label',number+' · '+title+' · '+record.id+' · '+t(record.st));
    const label=document.createElement('span');
    label.className='pinName';
    label.dir='auto';
    label.setAttribute('aria-hidden','true');
    label.textContent=title;
    pin.append(label);
    L.DomEvent.on(pin,'mousedown',L.DomEvent.stopPropagation);
    const activatePin=()=>{
      if(picking)return setManualStart(record);
      // Keep this part of the map in view when the details sheet closes.
      selectMapTarget(record.id,false);
      openSheet(record.id,pin);
    };
    marker.on('click',activatePin);
    pin.addEventListener('keydown',event=>{
      if(event.key!=='Enter'&&event.key!==' ')return;
      event.preventDefault();
      event.stopPropagation();
      if(!event.repeat)activatePin();
    });
    markers.set(record.id,marker);
  }
  const byId=new Map(mapped.map(record=>[record.id,record]));
  const route=(S.route?.ids||[]).map(id=>byId.get(id)).filter(record=>record?.st==='pending').map(record=>[record.lat,record.lng]);
  if(route.length>1)L.polyline(route,{color:'#64748b',dashArray:'6 8',interactive:false}).addTo(map);
  updateMapLocation();
}
