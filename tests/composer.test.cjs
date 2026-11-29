const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({assert});
for (const name of ['travel.js','lubango.js','budget.js','composer.js','possibilities.js','map-zoom.js']) {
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
    assert.equal(costs.items.some(i=>i.label.includes('Riconsegna a Lubango')),!start.startsWith('air'));
    assert.equal(costs.items.some(i=>i.label.includes('Visto Namibia')),exit==='nam');
    if(start.startsWith('air')){
      assert.equal(ds[Number(start.slice(-1))-1].legs[0].b,'lubango');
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

check('Ogni data proposta prima del Capo mantiene la tratta e rispetta la finestra di arrivo', `
  for(const b of branches.filter(b=>b.id==='lubango')){
    const ds=composeDays(b), arrival=ds.findIndex(d=>d.splitFrom);
    for(let i=1;i<=arrival;i++){
      if(!ds[i].legs.length)continue;
      for(const [date,move] of transferDateChoices(b,ds,i)){
        const next=move.branch.base;
        assert.equal(transferKey(next[date-1]),transferKey(ds[i]));
        assert.equal(next.filter(d=>d.lubangoService).length,3);
        const split=next.findIndex(d=>d.splitFrom);
        assert(split>=9 && split<=11);
        assert.equal(next.filter(d=>d.people===5).length,split);
      }
    }
  }
`);
check('Spostare una partenza di più notti aggiorna budget e consente il ripristino', `
  const b=activeBranch('upington',['campDrive']);
  const before=composeDays(b), day=before[1];
  const later=transferDateChoices(b,before,1).get(5);
  const delayed=composeDays(b,later.changes);
  assert.equal(delayed[4].token,day.token);
  assert.equal(delayed.filter(d=>d.extra).length,3);
  assert(estimateBudget(b.id,b.choices,delayed).total>estimateBudget(b.id,b.choices,before).total);
  const earlier=transferDateChoices(b,delayed,4).get(2);
  const restored=composeDays(b,{...later.changes,...earlier.changes});
  assert.deepEqual(restored,before);
`);
check('Anticipare e ripristinare il ritorno aggiorna attività e pernottamenti al Capo', `
  const b=activeBranch('lubango',presets.lubango.defaults);
  const ds=composeDays(b), i=ds.findIndex(d=>d.legs.some(l=>l.b==='rome'));
  const move=transferDateChoices(b,ds,i).get(i-2);
  const early=composeDays(b,move.changes);
  assert.equal(early[i-3].legs[0].b,'rome');
  assert.equal(early.filter(d=>d.capeChoice).length,0);
  const budget=estimateBudget(b.id,b.choices,early);
  assert(!budget.items.some(item=>item.label.includes('Funivia')));
  const back=transferDateChoices(b,early,i-3).get(i+1);
  assert.deepEqual(composeDays(b,{...move.changes,...back.changes}),ds);
`);

check('Luanda–Lubango a G3 dal programma iniziale e dai percorsi con partenza a G7', `
  const preferred=composeDays(activeBranch('lubango',presets.lubango.defaults));
  assert.equal(preferred[2].legs[0].b,'lubango');
  assert(preferred.slice(3,6).every(d=>d.lubangoService));
  for(const b of [activeBranch('angola',[]),activeBranch('overland',['flyLubango']),activeBranch('overland',[]),activeBranch('airport',[])]){
    const original=composeDays(b);
    const from=original.findIndex(d=>d.luandaDeparture);
    assert.equal(from,6);
    for(const date of [2,3,4,5,6]){
      const move=transferDateChoices(b,original,from).get(date);
      const adjusted=composeDays(b,move.changes);
      assert.equal(transferKey(adjusted[date-1]),transferKey(original[from]));
      assert.equal(adjusted.length,original.length);
      const landed=adjusted.findIndex(d=>d.night==='Lubango');
      assert.equal(adjusted.slice(landed+1).filter(d=>d.title==='Predicazione a Lubango').length,Math.min(3,7-date));
      const restore=transferDateChoices(b,adjusted,date-1).get(7);
      assert.deepEqual(composeDays(b,{...move.changes,...restore.changes}),original);
    }
  }
`);

check('I luoghi possibili non cambiano il preventivo fino alla scelta e le deviazioni restano collegate', `
  const covered=new Set();
  for(const [id,preset] of Object.entries(presets)){
    const b=activeBranch(id,preset.defaults),plan=composeDays(b);
    const budget=estimateBudget(id,b.choices,plan);
    assert.equal(possibilityBudget(budget,plan,applyPossibilities(plan,{}),id,b.choices).total,budget.total);
    for(const opt of Object.values(optionalPlaces)){
      for(const [i,d] of plan.entries()){
        const access=optionAccess(plan,i,opt);
        if(!access)continue;
        covered.add(opt.id);
        const picks={[opt.id]:{token:d.token,price:null}};
        const ds=applyPossibilities(plan,picks);
        assert.equal(ds[i].additions[0].id,opt.id);
        assert(ds[i].points.includes(opt.point));
        assert.equal(ds.length,plan.length);
        for(const day of ds){
          for(let j=1;j<day.legs.length;j++)assert.equal(day.legs[j-1].b,day.legs[j].a,opt.id+' '+day.title);
        }
        const priced=possibilityBudget(budget,plan,ds,id,b.choices);
        assert(Number.isFinite(priced.total));
        assert.equal(priced.total,priced.items.reduce((n,item)=>n+item.amount,0));
        assert(priced.fuel.every(r=>r.rate || dieselRates[r.country]));
      }
    }
  }
  for(const opt of Object.values(optionalPlaces))assert.equal(covered.has(opt.id),!opt.unavailable,opt.id);
`);
check('Il traghetto, la sosta a Xangongo e la notte al campo conservano mezzi, costi e continuità', `
  const b=activeBranch('overland',['flyLubango']),plan=composeDays(b);
  const border=plan.findIndex(d=>d.legs.some(l=>l.a==='lubango' && l.b==='oshikango'));
  const evening=plan.findIndex(d=>d.night==='Keetmanshoop');
  const cape=plan.findIndex(d=>d.capeChoice==='free');
  const picks={xangongo:{token:plan[border].token,price:10},quivertreecamp:{token:plan[evening].token,price:7},
    robben:{token:plan[cape].token,price:null}};
  const ds=applyPossibilities(plan,picks);
  assert.equal(ds[border].legs.reduce((n,l)=>n+l.km,0)-plan[border].legs.reduce((n,l)=>n+l.km,0),16);
  assert.equal(ds[evening].legs.at(-1).b,'quiver');
  assert.equal(ds[evening+1].legs[0].a,'quiver');
  assert.equal(ds[cape].legs.filter(l=>l.type==='ferry').length,2);
`);
check('Le opzioni del PDF seguono gli accessi stradali e condividono l’ingresso giornaliero', `
  const b=activeBranch('friends',[]);
  const plan=composeDays(b),i=plan.findIndex(d=>d.legs.some(l=>l.a==='sesriem' && l.b==='vlei'));
  const picks={dune45:{token:plan[i].token},hiddenvlei:{token:plan[i].token}};
  const updated=applyPossibilities(plan,picks),day=updated[i];
  assert.deepEqual(day.legs[0].via,['dune45','twowheel']);
  assert.equal(day.legs.reduce((n,l)=>n+l.km,0),plan[i].legs.reduce((n,l)=>n+l.km,0));
  const budget=estimateBudget(b.id,b.choices,plan);
  assert.equal(possibilityBudget(budget,plan,updated,b.id,b.choices).total,budget.total);
  assert.equal(Object.values(optionalPlaces).filter(o=>o.pdfDay && o.camp).length,10);
`);

check('I punti coincidenti o vicini al limite di zoom restano separati e toccabili sul bordo', `
  const cluster={x:3,y:4,ids:['a','b'],radius:16};
  const neighbor={x:24,y:24,ids:['c'],radius:10};
  for(const offset of [0,15]){
    const xy=id=>id==='a'?[2,4]:[2+offset,4];
    const pins=separateCloseStops([cluster,neighbor],xy,320,285,256/250.52);
    assert.equal(pins.length,3);
    for(const pin of pins.filter(m=>m!==neighbor)){
      assert(pin.x>=22 && pin.x<=298 && pin.y>=22 && pin.y<=263);
      assert.deepEqual([pin.anchorX,pin.anchorY],xy(pin.ids[0]));
      for(const other of pins.filter(m=>m!==pin))assert(Math.hypot(pin.x-other.x,pin.y-other.y)>=44);
    }
  }
`);
check('Aggiungere più giornate alla sosta sposta le tappe e permette di togliere un giorno alla volta', `
  const b=activeBranch('overland',['flyLubango']),edits={'luanda-shift':'4'};
  const original=composeDays(b,edits),price=estimateBudget(b.id,b.choices,original).total;
  const anchor=original.findIndex(d=>d.legs.some(l=>l.b==='lubango'));
  let i=anchor;
  while(original[i+1]?.baseIndex===original[anchor].baseIndex)i++;
  let ds=original;
  for(let n=1;n<=2;n++){
    const change=changeableDays(b,ds).add.get(i+n-1);
    edits[change.key]=String(change.count);
    ds=composeDays(b,edits);
    assert.equal(ds.length,original.length+n);
    assert.equal(ds[i+n].night,'Lubango');
    assert.equal(ds[i+n+1].token,original[i+1].token);
  }
  assert(estimateBudget(b.id,b.choices,ds).total>price);
  for(let n=2;n>0;n--){
    const change=changeableDays(b,ds).remove.get(i+n);
    edits[change.key]=String(change.count);
    ds=composeDays(b,edits);
  }
  assert.deepEqual(ds,original);
`);
check('Il programma breve può crescere prima del Capo fino a G12 e poi al Capo', `
  const start=activeBranch('lubango',['air3','pass','skipMinistry','nam','g10']);
  let b=start;
  for(let arrival=11;arrival<=12;arrival++){
    const plan=composeDays(b),i=plan.findLastIndex(d=>d.night==='Lubango');
    const longer=changeableDays(b,plan).add.get(i).branch;
    assert.equal(longer.choices[4],'g'+arrival);
    assert.equal(longer.base.length,b.base.length+1);
    assert.equal(longer.base[i+1].night,'Lubango');
    assert.deepEqual(changeableDays(longer,composeDays(longer)).remove.get(i+1).branch.keys,b.keys);
    b=longer;
  }
  const plan=composeDays(b);
  assert([...changeableDays(b,plan).add.keys()].every(i=>i>=11));
  assert(plan.slice(3,6).every(d=>d.lubangoService));
`);
