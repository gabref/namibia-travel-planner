const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({assert});
for (const name of ['travel.js','lubango.js','budget.js','composer.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',name),'utf8'),context);
}
function check(name, code) {
  test(name, () => vm.runInContext('(()=>{'+code+'})()',context));
}
check('Ogni ramo ha costi finiti, tappe connesse e punti mappabili', `
  for(const b of branches){
    for(const minimal of [true,false]){
      const days=composeDays(b,{},minimal);
      const budget=estimateBudget(b.id,b.choices,days);
      assert(Number.isFinite(budget.total));
      assert.equal(budget.total,budget.items.reduce((sum,item)=>sum+item.amount,0));
      for(const d of days){
        for(const id of d.points)assert(places[id],id);
        for(let i=1;i<d.legs.length;i++)assert.equal(d.legs[i-1].b,d.legs[i].a,d.title);
      }
      if(tripScope(b.id)==='full')assert.equal(days.filter(d=>d.people===5).length,11);
    }
  }`);
check('Una notte aggiunta sposta il punto di separazione e mantiene undici giorni condivisi', `
  const b=activeBranch('overland',[]);
  const before=composeDays(b);
  const edits={[before[7].token+'.stay']:'1'};
  const after=composeDays(b,edits);
  assert.equal(after.length,before.length+1);
  assert.equal(after.filter(d=>d.people===5).length,11);
  assert.notEqual(after.find(d=>d.splitFrom).splitFrom,before.find(d=>d.splitFrom).splitFrom);
  assert(estimateBudget(b.id,b.choices,after).total>estimateBudget(b.id,b.choices,before).total);
`);
check('Il minimo usa lo stesso ambito, le stesse voci e la disponibilità del mezzo', `
  for(const scope of ['upington','friends','full']){
    for(const ownCar of [true,false]){
      const cheapest=leastExpensive(scope,ownCar);
      assert.equal(tripScope(cheapest.branch.id),scope);
      if(!ownCar)assert.notEqual(cheapest.branch.id,'airport');
      const costs=branches.filter(b=>tripScope(b.id)===scope && (ownCar || b.id!=='airport'))
        .map(b=>estimateBudget(b.id,b.choices,composeDays(b,{},true)).total);
      assert.equal(cheapest.total,Math.min(...costs));
    }
  }`);
check('Rimuovere una visita elimina solo la sua deviazione e le relative spese', `
  const b=activeBranch('safari',['sandwich']);
  const before=composeDays(b);
  const outing=before.find(d=>d.sites.includes('sandwich'));
  const after=composeDays(b,{[outing.token+'.sandwich']:'0'});
  assert(!after.some(d=>d.points.includes('sandwich') || d.legs.some(l=>l.b==='sandwich')));
  assert(after.some(d=>d.legs.some(l=>l.a==='walvis' && l.type==='flight')));
  const cost=estimateBudget(b.id,b.choices,after);
  assert(!cost.items.some(i=>i.label.startsWith('Sandwich Harbour')));
  assert(cost.total<estimateBudget(b.id,b.choices,before).total);
`);
check('Dopo Keetmanshoop si raggiunge il terminal scelto e si vola in tre', `
  for(const [exit,airport,km] of [['keetWindhoek','wdh',541],['keetWalvis','wvb',757]]){
    const short=activeBranch('upington',[exit]);
    const days=composeDays(short);
    assert.equal(days[0].legs[0].a,'keet');
    assert.deepEqual(Array.from(new Set(days.slice(0,-1).map(d=>d.people))),[5]);
    assert.equal(days.at(-1).people,3);
    assert.equal(days.at(-1).legs[0].b,airport);
    assert.equal(days.at(-1).legs[1].a,airport);
    assert.equal(days.at(-1).legs[1].b,'cape');
    assert.equal(days.flatMap(d=>d.legs).reduce((s,l)=>s+(l.km||0),0),km);
    for(const id of ['safari','desert','angola','overland']){
      const options=id==='overland'?[exit]:['roadSouth',exit];
      const ds=composeDays(activeBranch(id,options));
      assert(ds.some(d=>d.night==='Keetmanshoop'));
      assert.equal(ds.filter(d=>d.people===5).length,11);
      const budget=estimateBudget(id,options,ds);
      assert(!budget.items.some(i=>i.label.includes('Riconsegna a Città del Capo')));
      assert.equal(budget.items.some(i=>i.label.includes('Riconsegna a Walvis Bay')),airport==='wvb');
    }
  }`);
check('Calendario Luanda–Lubango, tre giorni interi e arrivo vincolato al Capo', `
  for(const b of branches.filter(b=>b.id==='lubango')){
    const ds=composeDays(b);
    const [start,coast,stop,exit,target]=b.choices;
    const arrival=Number(target.slice(1));
    assert(ds[0].legs.some(l=>l.a==='rome' && l.b==='luanda'));
    const service=ds.filter(d=>d.lubangoService);
    assert.equal(service.length,3);
    assert(service.every(d=>d.night==='Lubango' && !d.legs.length));
    const from=ds.indexOf(service[0]);
    assert.equal(ds[from+2],service[2]);
    assert.equal(ds[from-1].night,'Lubango');
    assert.equal(ds.findIndex(d=>d.legs.some(l=>l.b==='cape'))+1,arrival);
    assert.equal(ds.filter(d=>d.people===5).length,arrival-1);
    assert(!ds.slice(0,arrival-1).some(d=>d.canStay));
    assert(ds[0].night==='Luanda' && ds[arrival-1].people===3);
    const rental=ds.filter(d=>d.angolaRental);
    const costs=estimateBudget(b.id,b.choices,ds);
    assert.equal(costs.items.some(i=>i.label.includes('Riconsegna a Lubango')),start!=='air3');
    assert.equal(costs.items.some(i=>i.label.includes('Visto Namibia')),exit==='nam');
    if(start==='air3'){
      assert.equal(ds[2].legs[0].b,'lubango');
      assert.equal(rental.length,0);
    }else{
      assert.equal(ds.indexOf(rental[0])+1,start==='road2'?2:3);
      assert.equal(rental.at(-1).night,'Lubango');
      assert.equal(rental.filter(d=>d.night==='Benguela').length,stop==='two'?2:1);
      assert.equal(rental.some(d=>d.night==='Cabo Ledo'),coast==='beach');
    }
    const altered=composeDays(b,{[ds[0].token+'.stay']:'1'},true);
    assert.equal(altered.findIndex(d=>d.legs.some(l=>l.b==='cape'))+1,arrival);
  }
  for(const target of ['g10','g11','g12'])assert(leastExpensive('lubango',false,target).branch.choices.includes(target));
`);

check('Andata in giornata via Parigi con un solo biglietto e prima notte a Luanda', `
  for(const b of branches.filter(b=>['full','lubango'].includes(tripScope(b.id)))){
    const days=composeDays(b);
    const first=days[0], flight=first.legs[0];
    assert.equal(first.night,'Luanda');
    assert.equal(first.groupDay,1);
    assert.equal(flightPath(flight),'Roma → Parigi → Luanda');
    assert.match(flight.time,/Air France.*2 h.*Parigi.*in giornata/);
    assert.equal(estimateBudget(b.id,b.choices,days).items.filter(i=>i.label.includes('Roma → Parigi → Luanda')).length,1);
  }`);
