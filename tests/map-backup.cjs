// Run against a local copy with a fresh browser profile. All external services are stubbed.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base=process.env.DAAK_TEST_URL||'http://127.0.0.1:8765/';
const origin=new URL(base).origin;
const pass='example passphrase for tests';
const client='987654321-example.apps.googleusercontent.com';
const token='mock-access-token';
const A='DEMO-DAAK-A1',B='DEMO-DAAK-A2';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    const errors=[];
    const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,permissions:['geolocation'],geolocation:{latitude:22.007,longitude:82.569,accuracy:12}});
    const p=await context.newPage();
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(6500);
    let confirmNext=true,uploaded,allowRoad=true,delayed=false;
    const routes=[],google=[];
    await context.route('**/*',async r=>{
      const request=r.request(),url=new URL(request.url());
      if(url.origin===origin)return r.continue();
      if(url.hostname==='routing.openstreetmap.de'){
        routes.push(url.pathname);
        if(!allowRoad)return r.abort();
        if(delayed)await new Promise(resolve=>setTimeout(resolve,300));
        return r.fulfill({json:{code:'Ok',routes:[{duration:120,distance:841,
          geometry:{type:'LineString',coordinates:[[82.569,22.007],[82.570,22.006],[82.571,22.006]]}}]}});
      }
      if(url.hostname==='accounts.google.com'){
        google.push('identity');
        return r.fulfill({contentType:'text/javascript',body:`window.google={accounts:{oauth2:{
          initTokenClient(options){
            if(options.scope!=='https://www.googleapis.com/auth/drive.file'||options.client_id!=='${client}')throw Error();
            return {requestAccessToken(){options.callback({access_token:'${token}'})}}
          },hasGrantedAllScopes(){return true}
        }}}`});
      }
      if(url.hostname==='www.googleapis.com'){
        assert.equal(request.headers().authorization,'Bearer '+token);
        google.push(request.method());
        if(request.method()==='POST'){
          const metadata=request.postDataJSON();
          assert.equal(metadata.appProperties.daakBackup,'v1');
          return r.fulfill({status:200,headers:{'access-control-expose-headers':'Location',location:'https://www.googleapis.com/upload/drive/v3/files?upload_id=test'}});
        }
        if(request.method()==='PUT'){
          uploaded=request.postDataBuffer();
          return r.fulfill({json:{id:'file-1',size:String(uploaded.length)}});
        }
        if(url.searchParams.get('alt')==='media')return r.fulfill({body:uploaded,contentType:'application/json'});
        return r.fulfill({json:{files:[{id:'file-1',modifiedTime:new Date().toISOString(),size:String(uploaded.length)}]}});
      }
      return r.abort();
    });
    p.on('dialog',d=>confirmNext?d.accept():d.dismiss());
    const click=s=>p.locator(s).click();
    const tab=name=>click('[data-t="'+name+'"]');
    const btn=name=>p.getByRole('button',{name,exact:true}).click();
    const has=(s,txt)=>p.waitForFunction(([s,txt])=>document.querySelector(s)?.textContent.includes(txt),[s,txt]);
    const target=id=>p.selectOption('#mapTarget',id);
    const password=async(value=pass,repeat=false)=>{
      await p.locator('dialog input').first().fill(value);
      if(repeat)await p.locator('dialog input').last().fill(value);
      await click('dialog .pri');
    };
    const manual=async(lat,lng)=>{
      await click('#mapManual');
      await p.fill('#startLat',String(lat));await p.fill('#startLng',String(lng));
      await click('#startForm button');
    };
    const count=async()=>Number(await p.textContent('#sT'));
    await p.goto(base);
    await tab('set');
    await btn('English');
    await tab('map');
    await click('#mapLocate');
    await has('#mapDistance','111 m');
    await has('#mapGpsStatus','12 m');
    await context.setGeolocation({latitude:22.008,longitude:82.569,accuracy:18});
    await has('#mapDistance','222 m');
    await has('#nearName','206 m');
    await click('#nearSelect');
    assert.equal(await p.inputValue('#mapTarget'),B);
    await manual(22.007,82.569);
    await has('#mapGpsStatus','Manual start');
    assert.equal(await p.evaluate(()=>mapTracking),null);
    assert.equal(await p.inputValue('#mapTarget'),B);
    assert.match(await p.getAttribute('#mapNavigate','href'),/origin=22.007%2C82.569/);
    await has('#nearName','111 m');
    await has('#nearMissing','1');
    await click('#mapPlan');
    await has('#toast','4 stops');
    assert.equal(await p.evaluate(()=>S.route.ids.length),4);
    assert.equal(await p.evaluate(()=>JSON.stringify(S).includes('22.007')),false);
    assert.equal(routes.length,0);
    confirmNext=false;
    await click('#roadButton');
    assert.equal(routes.length,0);
    confirmNext=true;
    await click('#roadButton');
    await has('#roadStatus','841 m');
    await has('#roadStatus','2 min');
    await has('#roadStatus','endpoints');
    assert.equal(await p.evaluate(()=>mapLayers.roads.getLayers().length),2);
    assert.equal(routes[0],'/routed-car/route/v1/driving/82.56900,22.00700;82.57100,22.00800');
    await p.selectOption('#roadMode','foot');
    assert.equal(await p.textContent('#roadStatus'),'');
    await p.waitForTimeout(1150);
    allowRoad=false;
    await click('#roadButton');
    await has('#roadStatus','unavailable');
    assert.match(routes[1],/routed-foot/);
    await p.waitForTimeout(1150);
    allowRoad=true;delayed=true;
    await click('#roadButton');
    await target(A);
    await p.waitForTimeout(400);
    assert.equal(await p.textContent('#roadStatus'),'');
    assert.equal(await p.evaluate(()=>mapLayers.roads.getLayers().length),0);
    await click('#mapTargetDetails');
    await p.fill('#attemptNote','Test only');
    await click('#sc button.gr');
    await has('#nearName','Recipient 02');
    assert.equal(await p.inputValue('#mapTarget'),B);
    await target('DEMO-DAAK-C2');
    await has('#mapDistance','no GPS pin');
    assert.ok(await p.isDisabled('#roadButton'));
    await click('#clearStart');
    await click('#mapManual');
    await p.locator('#map').tap({position:{x:93,y:130}});
    await has('#mapGpsStatus','Manual start');
    await click('#clearStart');
    await manual(0,0);
    await has('#mapGpsStatus','0.00000, 0.00000');
    await tab('home');
    assert.equal(await p.evaluate(()=>mapPosition),null);
    await click('#syncBtn');
    assert.deepEqual(google,[]);
    await click('#makeBackup');
    await password(pass,true);
    const download=p.waitForEvent('download');
    await btn('Download encrypted file');
    const bytes=await require('node:fs/promises').readFile(await (await download).path());
    const file={name:'backup.json',mimeType:'application/json',buffer:bytes};
    assert.equal(JSON.parse(bytes).format,'daak-aes-gcm-v1');
    assert.ok(!bytes.includes('Demo Recipient'));
    await click('#clearData');
    await has('#sT','0');
    await p.setInputFiles('#restoreFile',file);
    await password('wrong example pass');
    await has('#toast','Wrong passphrase');
    assert.equal(await count(),0);
    await p.setInputFiles('#restoreFile',file);
    await password();
    await has('#sT','5');
    assert.equal(await p.evaluate(()=>S.d[0].history[0].note),'Test only');
    await click('#driveSetup summary');
    await p.fill('#driveClient',client);
    assert.ok(await p.locator('#driveClient').evaluate(i=>i.checkValidity()));
    await btn('Back up to Drive');
    await password(pass,true);
    await btn('Continue with Google');
    await has('#driveStatus','Upload confirmed').catch(async e=>{console.error(google,errors,await p.textContent('#driveStatus'));throw e});
    assert.equal(JSON.parse(uploaded).format,'daak-aes-gcm-v1');
    assert.ok(!uploaded.includes('Demo Recipient'));
    assert.equal(await p.evaluate(async token=>JSON.stringify([localStorage,await idb('get','s')]).includes(token),token),false);
    await click('#clearData');
    await has('#sT','0');
    await btn('Restore from Drive');
    await btn('Continue with Google');
    await click('dialog .choices button');
    await password();
    await has('#sT','5');
    assert.deepEqual(google,['identity','POST','PUT','GET','GET']);
    await p.evaluate(async()=>{await navigator.serviceWorker.ready});
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    // Chromium may report online after an offline SW navigation with Playwright routing.
    // Block network with the context and set the navigator hint separately.
    await p.addInitScript(()=>Object.defineProperty(navigator,'onLine',{get:()=>false}));
    await context.setOffline(true);
    await p.reload({waitUntil:'domcontentloaded'});
    await tab('map');
    await manual(22.007,82.569);
    await has('#nearName','Recipient 02');
    await click('#roadButton');
    await has('#roadStatus','needs internet').catch(async e=>{console.error(routes,errors,await p.evaluate(()=>[navigator.onLine,roadMessage,document.querySelector('#roadStatus')?.textContent]));throw e});
    assert.equal(routes.length,3);
    assert.deepEqual(errors,[]);
    console.log('PASS location, selection, manual pin, plan, consent, ETA, network failure, stale response, completed stops, encrypted export, wrong passphrase, file restore, mocked OAuth/Drive round trip and offline reload');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
