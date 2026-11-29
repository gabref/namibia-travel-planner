const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({assert});
for (const name of ['travel.js','budget.js','composer.js']) {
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
  assert.notEqual(after[12].splitFrom,before[12].splitFrom);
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
