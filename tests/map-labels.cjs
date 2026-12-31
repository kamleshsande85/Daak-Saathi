// Run with node tests/map-labels.cjs against a static preview.
// Isolated contexts, bundled synthetic records, no tile or routing requests.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.DAAK_TEST_URL||'http://127.0.0.1:8765/';

async function checkLabels(p,expected,planned=false){
  await p.waitForFunction(()=>mapLayers&&mapLayers.frame===0);
  const pins=await p.evaluate(()=>{
    const rect=node=>node.getBoundingClientRect().toJSON();
    const labels=[],boxes=[],conflicts=[];
    const view=rect(document.querySelector('#map'));
    const stops=S.d.filter(validPoint);
    const pairs=stops.map(record=>{
      const pin=mapLayers.markers.get(record.id).getElement();
      const label=pin.querySelector('.pinName');
      const option=Array.from(document.querySelector('#mapTarget').options).find(o=>o.value===record.id);
      const n=Number(pin.firstChild.textContent);
      boxes.push(rect(pin));
      if(getComputedStyle(label).visibility==='visible')labels.push(rect(label));
      return {n,order:record.o,correct:label.textContent===record.name&&
        option.text===n+' · '+record.name+' · '+record.id&&pin.getAttribute('aria-label').startsWith(option.text)};
    });
    for(const selector of ['.mapTools','.leaflet-control-zoom','.leaflet-control-attribution']){
      boxes.push(rect(document.querySelector(selector)));
    }
    for(const a of labels){
      if(a.left<view.left||a.right>view.right||a.top<view.top||a.bottom>view.bottom)conflicts.push('clipped');
      if(boxes.some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))conflicts.push('overlap');
      boxes.push(a);
    }
    return {pairs,conflicts,count:labels.length};
  });
  assert.deepEqual(pins.conflicts,[]);
  assert.equal(pins.pairs.length,expected);
  assert.equal(new Set(pins.pairs.map(x=>x.n)).size,expected);
  assert.ok(pins.pairs.every(x=>x.correct&&Number.isInteger(x.n)&&x.n>0));
  if(planned)assert.ok(pins.pairs.every(x=>x.n===x.order));
  else assert.ok(pins.pairs.every(x=>!x.order));
  return pins.count;
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    for(const width of [390,320,1360]){
      const mobile=width<800;
      const c=await browser.newContext({viewport:{width,height:850},isMobile:mobile,hasTouch:mobile});
      await c.route('https://tile.openstreetmap.org/**',route=>route.abort());
      const p=await c.newPage();
      p.setDefaultTimeout(5500);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      const tab=t=>p.click('[data-t="'+t+'"]');
      const activate=locator=>mobile?locator.tap():locator.click();
      const view=()=>p.evaluate(()=>[map.getZoom(),map.getCenter().lat,map.getCenter().lng,document.querySelector('main').scrollTop]);
      const details=async id=>{
        await p.waitForSelector('#sheet');
        assert.equal(await p.inputValue('#mapTarget'),'DS-FIELD-'+id);
        assert.equal(await p.textContent('#sc h2:first-of-type'),'Test Recipient '+id);
        assert.ok((await p.textContent('#sc')).includes('DS-FIELD-'+id));
        assert.equal(await p.evaluate(()=>document.querySelector('#sc').scrollTop),0);
        assert.ok(await p.isVisible('#closeDetails'));
      };
      await p.goto(base);
      await tab('set');
      if(width!==390)await p.getByRole('button',{name:'English',exact:true}).click();
      if(width===320)await p.click('#themeBtn');
      await tab('map');
      assert.ok(await p.isChecked('#showMapNames'));
      assert.ok(await checkLabels(p,4)>=2);
      await tab('set');await p.click('#testField');
      await p.waitForSelector('[data-id="DS-FIELD-01"]');
      await tab('map');
      assert.ok(await checkLabels(p,22)>0);
      await p.click('#mapManual');
      await p.fill('#startLat','22.012');await p.fill('#startLng','82.580');
      await p.click('#startForm button');
      assert.ok(await checkLabels(p,22)>=4);
      const second=p.locator('.pinName',{hasText:'Test Recipient 02'});
      const expand=p.locator('#mapFullscreen');
      const fullView=()=>p.waitForFunction(()=>{
        const size=map.getSize();
        return document.querySelector('#mapFullscreen').getAttribute('aria-pressed')==='true'&&
          size.x===innerWidth&&size.y>innerHeight-90&&size.y===document.querySelector('#map').clientHeight;
      });
      const normalView=()=>p.waitForFunction(()=>!document.fullscreenElement&&
        document.querySelector('#mapFullscreen').getAttribute('aria-pressed')==='false'&&
        document.querySelector('.tabs').getClientRects().length>0);
      if(width===320)await p.evaluate(()=>{
        document.documentElement.requestFullscreen=async()=>{throw new Error('Fullscreen denied')};
      });
      await expand.scrollIntoViewIfNeeded();
      const original=await view();
      await activate(expand);
      await fullView();
      if(width!==320)await p.waitForFunction(()=>document.fullscreenElement===document.documentElement);
      else assert.equal(await p.evaluate(()=>!!document.fullscreenElement),false);
      assert.ok(await p.isHidden('.tabs'));
      assert.ok(await checkLabels(p,22)>=4);
      await activate(second);
      await details('02');
      await activate(p.locator('#closeDetails'));
      await fullView();
      await activate(expand);
      await normalView();
      assert.equal(await p.inputValue('#mapTarget'),'DS-FIELD-02');
      const restored=await view();
      assert.equal(restored[0],original[0]);
      assert.equal(restored[3],original[3]);
      assert.ok(await p.evaluate(([zoom,lat,lng])=>
        map.project([lat,lng],zoom).distanceTo(map.project(map.getCenter(),zoom))<1.5,original));
      await activate(expand);
      await fullView();
      if(width===320){
        await p.setViewportSize({width:850,height:320});
        await fullView();
        await p.setViewportSize({width,height:850});
        await fullView();
        await p.keyboard.press('Escape');
      }else{
        await p.waitForFunction(()=>!!document.fullscreenElement);
        await p.evaluate(()=>document.exitFullscreen());
      }
      await normalView();
      await second.scrollIntoViewIfNeeded();
      const startView=await view();
      await activate(second);
      await details('02');
      await activate(p.locator('#closeDetails'));
      assert.ok(await p.isHidden('#sheet'));
      assert.deepEqual(await view(),startView);
      assert.equal(await p.textContent('#selectedPin span'),'Test Recipient 02');
      assert.equal(await p.textContent('#selectedPin b'),'6');
      const first=p.locator('.mapPin[title="Test Recipient 01"]');
      await activate(first);
      await details('01');
      await p.keyboard.press('Escape');
      assert.ok(await p.isHidden('#sheet'));
      await activate(p.locator('#selectedPin'));
      await details('01');
      await p.click('#closeDetails');
      await first.press('Enter');
      await details('01');
      await p.click('#closeDetails');
      await p.click('#mapPlan');
      await p.waitForFunction(()=>S.route?.ids?.length>0&&mapLayers.numbers.get('DS-FIELD-01')===1);
      assert.ok(await checkLabels(p,22,true)>0);
      await p.selectOption('#mapTarget','DS-FIELD-01');
      assert.ok(await p.isHidden('#sheet'));
      assert.equal(await p.textContent('#selectedPin b'),'1');
      await p.click('.leaflet-control-zoom-in');
      assert.ok(await checkLabels(p,22,true)>0);
      await p.click('#fitStops');
      assert.ok(await checkLabels(p,22,true)>0);
      await p.uncheck('#showMapNames');
      await p.waitForFunction(()=>mapLayers.frame===0);
      assert.equal(await p.locator('.pinName:visible').count(),0);
      assert.equal(await p.locator('.mapPin').count(),22);
      assert.ok(await p.isHidden('#selectedPin'));
      await activate(first);
      await details('01');
      await p.click('#closeDetails');
      await p.click('#mapManual');
      await activate(first);
      assert.ok(await p.isHidden('#sheet'));
      assert.equal(await p.evaluate(()=>mapPosition.manual&&mapPosition.lat===S.d.find(x=>x.id==='DS-FIELD-01').lat),true);
      await p.evaluate(async()=>{await navigator.serviceWorker.ready});
      await p.waitForFunction(()=>navigator.serviceWorker.controller);
      await c.setOffline(true);
      await p.reload({waitUntil:'domcontentloaded'});
      await tab('map');
      assert.equal(await p.isChecked('#showMapNames'),false);
      await p.selectOption('#mapTarget','DS-FIELD-01');
      await activate(expand);
      await fullView();
      await activate(first);
      await details('01');
      await p.click('#closeDetails');
      await activate(expand);
      await normalView();
      await p.check('#showMapNames');
      assert.ok(await checkLabels(p,22,true)>0);
      const longName='किरण कुमार शर्मा <img src=x> Demo recipient with a long name';
      await p.evaluate(name=>{
        S.d.find(x=>x.id==='DS-FIELD-01').name=name;
        render();
      },longName);
      await p.selectOption('#mapTarget','DS-FIELD-01');
      await p.waitForSelector('.mapPin.is-target .pinName:visible');
      assert.equal(await p.textContent('#selectedPin span'),longName);
      assert.equal(await p.textContent('.mapPin.is-target .pinName'),longName);
      assert.equal(await p.locator('.pinName img,#selectedPin img').count(),0);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await p.selectOption('#mapTarget','DS-FIELD-20');
      assert.ok(await p.isHidden('#selectedPin'));
      assert.deepEqual(errors,[]);
      console.log('PASS · '+width+'px · fullscreen, exit, tap name, number, summary, keyboard, close, map position, manual start, route order, label placement, toggle, offline details and long names');
      await c.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
