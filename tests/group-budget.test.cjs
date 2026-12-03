const assert = require('node:assert/strict');
const {test} = require('node:test');
const {routes, estimate} = require('../group-budget.js');
const [short, full, farAir, farRoad]=routes;

test('Savanna: costi quotati più blocco separato', () => {
  const b=estimate(short,{rental:'savanna'});
  const sum=b.shared.filter(x=>x.label.startsWith('Savanna')).reduce((n,x)=>n+x.value[0],0);
  assert.equal(Math.round(sum*18.8463),36240);
  assert.equal(Math.round(b.hold*18.8463),35000);
  const c=estimate(short,{rental:'savanna',tent:true});
  assert.equal(Math.round((c.group[0]-b.group[0])*18.8463),1500);
});

test('Il totale comprende cinque quote e il rientro della coppia', () => {
  const b=estimate(full,{rental:'savanna'});
  b.group.forEach((value,i)=>assert.ok(Math.abs(value-3*b.perThree[i]-2*b.perPair[i])<0.0001));
  assert.ok(b.pairTotal[0]>0);
  const withLuanda=estimate(full,{rental:'savanna',coupleLuanda:true});
  assert.ok(Math.abs(withLuanda.group[0]-b.group[0]-300)<0.0001);
});

test('Durata dal sabato e durata dopo Lubango non sono intercambiabili', () => {
  assert.equal(estimate(short,{}).counted,9);
  assert.equal(estimate(full,{}).counted,11);
  assert.equal(estimate(full,{}).fullDays,13);
  assert.equal(estimate(full,{}).dayOk,true);
  assert.equal(estimate(full,{capFrom:'join'}).dayOk,false);
  assert.equal(estimate(short,{arrival:'road',capFrom:'join'}).dayOk,false);
  assert.equal(estimate(farAir,{}).counted,13);
  assert.equal(estimate(full,{capFrom:'lubango'}).counted,7);
  assert.equal(estimate(farAir,{capFrom:'lubango'}).counted,10);
  assert.equal(estimate(farAir,{}).dayOk,false);
});

test('Rotte oltreconfine restano condizionali', () => {
  assert.equal(estimate(short,{rental:'angola'}).incompatible,true);
  assert.equal(estimate(farAir,{rental:'savanna'}).incompatible,true);
  assert.equal(estimate(farRoad,{rental:'savanna-one'}).unavailable,true);
  assert.ok(estimate(short,{rental:'savanna-one'}).group[0]<estimate(short,{}).group[0]);
});

test('Il preventivo Ondangwa inserito non cambia la durata né si inventa una cauzione', () => {
  const b=estimate(full,{rental:'ondangwa',ondangwaRate:1050});
  assert.equal(b.hold,null);
  assert.deepEqual(b.shared.find(x=>x.label.includes('prezzo inserito')).value,[1050,1050]);
});

test('La sezione del planner si inizializza e aggiorna le schede quando cambiano i filtri', () => {
  const fs=require('node:fs');
  const vm=require('node:vm');
  const path=require('node:path');
  const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
  const index=read('index.html');
  const defaultCap = index.match(/<select id="group-cap"><option value="([^"]+)" selected>/)?.[1];
  assert.equal(defaultCap,'together');
  assert.match(index, /src="\.\/group-budget\.js/);
  const elements=Object.fromEntries([...index.matchAll(/id="([^"]+)"/g)].map(([,id])=>[id,{}]));
  const input={};
  elements['group-budget-form'].addEventListener=(type,fn)=>{input[type]=fn;};
  for (const [id,value] of Object.entries({'group-arrival':'air','group-rental':'savanna','group-cape':'4','group-cap':defaultCap,'group-ond-rate':''})) elements[id].value=value;
  vm.runInNewContext(read('group-budget.js'),{document:{getElementById:id=>elements[id]}});
  const results=elements['group-budget-results'];
  assert.match(results.innerHTML,/Windhoek essenziale/);
  assert.match(results.innerHTML,/11 giorni/);
  assert.match(results.innerHTML,/Fuori dal limite di 11/);
  elements['group-rental'].value='savanna-one';
  input.input();
  assert.match(results.innerHTML,/Non combinabile con la riconsegna a Windhoek/);
  elements['group-rental'].value='ondangwa';
  elements['group-ond-rate'].value='1000';
  input.input();
  assert.match(results.innerHTML,/prezzo inserito per 10 giorni/);
  assert.equal(elements['group-ond-field'].hidden,false);
});

test('I rientri dopo la separazione si imputano solo alla coppia', () => {
  const b=estimate(full,{rental:'ondangwa'});
  assert.deepEqual(b.shared.find(x=>x.label.startsWith('Lubango → Santa Clara')).value,[150,300]);
  assert.deepEqual(b.pair.find(x=>x.label.startsWith('Santa Clara → Lubango')).value,[150,300]);
  const out=b.shared.find(x=>x.label.startsWith('Raccordo'));
  const back=b.pair.find(x=>x.label.startsWith('Raccordo'));
  assert.equal(Math.round((out.value[0]+back.value[0])*18.8463),453);
  assert.equal(out.value[1]+back.value[1],120);
  b.group.forEach((value,i)=>assert.ok(Math.abs(value-3*b.perThree[i]-2*b.perPair[i])<0.0001));
});
