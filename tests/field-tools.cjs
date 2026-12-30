// Run with node tests/field-tools.cjs against a local static preview.
// All records and coordinates are synthetic. No external requests are needed.
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright');
const base=process.env.DAAK_TEST_URL||'http://127.0.0.1:8765/';
const sample=path.resolve(__dirname,'../Daak_Saathi_Field_Test_20.csv');
const selector=id=>'[data-id="DS-FIELD-'+id+'"]';
const passphrase='Demo passphrase 2026';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,timezoneId:'Asia/Kolkata'});
    await c.route('https://**/*',route=>route.abort());
    const p=await c.newPage();
    p.setDefaultTimeout(5500);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('dialog',d=>d.accept());
    await p.addInitScript(()=>{
      window.pulses=[];
      Object.defineProperty(navigator,'vibrate',{value:t=>{window.pulses.push(t);return true}});
      Object.defineProperty(navigator,'geolocation',{value:{
        watchPosition(cb){window.gps=cb;return 4},
        clearWatch(){window.gps=null}
      }});
    });
    const click=s=>p.locator(s).click();
    const tab=name=>click('[data-t="'+name+'"]');
    const has=(selector,text)=>p.waitForFunction(([s,txt])=>document.querySelector(s)?.textContent.includes(txt),[selector,text]);
    const row=id=>p.evaluate(id=>S.d.find(x=>x.id===id),id);
    const gps=(latitude,accuracy=10)=>p.evaluate(([latitude,accuracy])=>window.gps({coords:{latitude,longitude:82.58,accuracy}}),[latitude,accuracy]);
    const openFromList=async id=>{await tab('list');await click(selector(id)+' h3')};
    const submit=async status=>click(`#sc [onclick="setSt('${status}')"]`);
    const submitBackupPass=async repeat=>{
      await p.locator('dialog input').first().fill(passphrase);
      if(repeat)await p.locator('dialog input').last().fill(passphrase);
      await click('dialog .pri');
    };
    await p.goto(base);
    await tab('set');
    await p.getByRole('button',{name:'English',exact:true}).click();
    await p.setInputFiles('#csvIn',sample);
    await has('#sT','25');
    assert.equal(await p.locator('[data-id^=DS-FIELD]').count(),20);
    assert.equal(await p.evaluate(()=>S.d.filter(x=>x.id.startsWith('DS-FIELD')&&validPoint(x)).length),18);
    await tab('set');
    await click('#testField');
    await has('#toast','20 skipped');
    assert.equal(await p.textContent('#sT'),'25');
    await tab('map');
    await click('#mapManual');
    await p.fill('#startLat','22.012');await p.fill('#startLng','82.58');
    await click('#startForm button');
    await has('#nearbyCount','Preview · 3');
    assert.deepEqual(await p.locator('.nearbyItem b').allTextContents(),['30 m','60 m','90 m']);
    assert.equal(await p.locator('[data-near-id="DS-FIELD-04"]').count(),0);
    assert.equal(await p.evaluate(()=>window.pulses.length),0);
    await click('[data-near-id="DS-FIELD-02"]');
    assert.equal(await p.inputValue('#mapTarget'),'DS-FIELD-02');
    await click('#mapLocate');
    await gps(22.012,200);
    assert.ok(await p.isHidden('#nearbyBox'));
    await gps(22.012);
    await has('#nearbyCount','Nearby · 3');
    await gps(22.012);
    assert.deepEqual(await p.evaluate(()=>window.pulses),[120]);
    await click('#nearbyDismiss');
    await gps(22.012);
    assert.ok(await p.isHidden('#nearbyBox'));
    await gps(22.04);await gps(22.012);
    assert.ok(await p.isVisible('#nearbyBox'));
    assert.equal(await p.evaluate(()=>window.pulses.length),2);
    await click('#nearbyEnabled');
    assert.ok(await p.isHidden('#nearbyBox'));
    await click('#nearbyEnabled');
    await click('[data-near-id="DS-FIELD-01"]');
    await click('#mapTargetDetails');await submit('delivered');
    await has('#sD','1');
    const repeat=await row('DS-FIELD-19');
    assert.deepEqual([repeat.pinSource,repeat.lat,repeat.lng],['learned',22.01227,82.58]);
    assert.equal((await row('DS-FIELD-20')).lat,null);
    assert.equal(await p.locator('[data-near-id="DS-FIELD-01"]').count(),0);
    assert.equal(await p.locator('[data-near-id="DS-FIELD-19"]').count(),1);
    await tab('contacts');
    await p.fill('#contactSearch','Test Recipient 01');
    await p.getByRole('button',{name:'New article',exact:true}).click();
    assert.ok(await p.isVisible('#learnHint'));
    await p.fill('#aid','FIELD-REUSE');await click('#articleForm .gr');
    await has('#sT','26');
    assert.equal((await row('FIELD-REUSE')).pinSource,'learned');
    await tab('home');await click('#dashAdd');
    await p.fill('#aid','FIELD-EXPLICIT');await p.fill('#aname',repeat.name);await p.fill('#aaddr',repeat.addr);
    await p.fill('#alat','0');await p.fill('#alng','0');
    assert.ok(await p.isHidden('#learnHint'));
    await click('#articleForm .gr');await has('#sT','27');
    assert.equal((await row('FIELD-EXPLICIT')).lat,0);
    const learned=await p.evaluate(()=>{
      const src={name:'Name',addr:'A-1, Town',lat:22,lng:82,st:'delivered'};
      const dest={name:' NAME ',addr:'A-1,Town',lat:null,lng:null,st:'pending'};
      return [
        useSavedPin({...dest},savedPins([src])),
        useSavedPin({...dest,addr:'A-2, Town'},savedPins([src])),
        useSavedPin({...dest},savedPins([{...src,ap:true}])),
        useSavedPin({...dest},savedPins([src,{...src,lng:84}])),
        useSavedPin({...dest},savedPins([{...src,pinSource:'lookup'}]))
      ];
    });
    assert.deepEqual(learned,[true,false,false,false,false]);
    await openFromList('02');
    await submit('na');await click('dialog button[value=cancel]');
    assert.equal((await row('DS-FIELD-02')).st,'pending');
    await submit('na');
    await p.fill('#retryTime','2020-01-01T10:00');await click('#saveRetry');
    assert.ok(await p.isVisible('dialog'));
    await click('#retryTomorrow');await p.fill('#retryNote','Demo return at side gate');await click('#saveRetry');
    await p.locator('#sheet').waitFor({state:'hidden'});
    const first=await row('DS-FIELD-02');
    assert.equal(first.st,'na');
    assert.ok(Date.parse(first.retryAt)>Date.now());
    assert.equal(first.history.at(-1).note,'Demo return at side gate');
    await openFromList('03');await submit('na');await click('#clearRetry');
    await p.locator('#sheet').waitFor({state:'hidden'});
    await tab('home');await has('#retryCount','2');await click('#retryHome');
    await has('[data-retry-filter=upcoming]','(1)');
    await has('[data-retry-filter=unscheduled]','(1)');
    await click('[data-retry-filter=upcoming]');await click('[data-schedule]');
    await click('#retryHour');await click('#saveRetry');
    await has('.retryRow','Demo return at side gate');
    await p.waitForFunction(()=>S.d.find(x=>x.id==='DS-FIELD-02').history.length===2);
    const scheduled=await row('DS-FIELD-02');
    assert.equal(scheduled.history.at(-1).action,'planned');
    assert.equal(await p.evaluate(time=>retryGroup({st:'na',retryAt:time},Date.parse(time)),scheduled.retryAt),'due');
    await p.evaluate(async()=>{await navigator.serviceWorker.ready});
    await p.waitForFunction(()=>navigator.serviceWorker.controller);
    await c.setOffline(true);
    await p.reload({waitUntil:'domcontentloaded'});
    await click('#retryHome');await has('#retryRows','Demo return at side gate');
    assert.equal((await row('DS-FIELD-02')).retryAt,scheduled.retryAt);
    await tab('set');await click('#makeBackup');await submitBackupPass(true);
    const saveFile=p.waitForEvent('download');
    await p.getByRole('button',{name:'Download encrypted file'}).click();
    const file=await (await saveFile).path();
    await click('#clearData');await has('#sT','0');
    await p.setInputFiles('#restoreFile',file);await submitBackupPass(false);await has('#sT','27');
    assert.equal((await row('DS-FIELD-02')).retryAt,scheduled.retryAt);
    assert.equal((await row('DS-FIELD-19')).pinSource,'learned');
    await tab('home');await click('#retryHome');
    await click('[data-retry-id="DS-FIELD-02"] [data-schedule]');await click('#clearRetry');
    await has('[data-retry-filter=unscheduled]','(2)');
    await click('[data-retry-id="DS-FIELD-02"] [data-start]');
    await has('#attemptHistory','Reattempt started');
    await submit('delivered');
    await has('#sD','2');
    assert.equal(await p.locator('.retryRow').count(),1);
    assert.equal((await row('DS-FIELD-02')).retryAt,undefined);
    await tab('set');await click('#clearData');await has('#sT','0');
    await click('#testField');await has('#sT','20');
    assert.equal(await p.textContent('#sT'),'20');
    assert.deepEqual(errors,[]);
    console.log('PASS · 20-row CSV, duplicate guard, manual preview, 100 m alerts, GPS accuracy, dismissal and re-entry, address learning, reattempts, offline reload and encrypted restore');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

