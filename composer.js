'use strict';

// A branch always has a complete continuation. Separate scopes keep a short
// extension or the PDF reference out of the full-trip price comparison.
function tripScope(id) {
  return ['friends','upington','lubango'].includes(id) ? id : 'full';
}
function dayKey(d) {
  return [d.title, d.night, ...d.legs.map(l=>[l.type,l.a,...l.via,l.b].join('/'))].join('|');
}
const branches = [];
for (const [id, preset] of Object.entries(presets)) {
  if(id==='lubango'){
    for(const choices of lubangoVariants()){
      const base=itinerary(id,choices);
      branches.push({id,choices,base,keys:base.map(dayKey)});
    }
    continue;
  }
  for (let mask=0; mask < 2 ** preset.options.length; mask++) {
    const choices=preset.options.filter((_,i)=>mask & (1 << i));
    const base=itinerary(id,choices);
    branches.push({id,choices,base,keys:base.map(dayKey)});
    if(!choices.includes('campDrive') && base.some(d=>d.legs[0]?.a==='keet')){
      for(const exit of Object.keys(keetAirports)){
        const options=[...choices,exit], days=itinerary(id,options);
        branches.push({id,choices:options,base:days,keys:days.map(dayKey)});
      }
    }
  }
}
function activeBranch(id, choices) {
  return branches.find(b=>b.id===id && b.choices.length===choices.length && b.choices.every(k=>choices.includes(k)));
}
function branchLabel(b,index) {
  const d=b.base[index];
  const starts=d.legs[0]?.a;
  const exit=keetExit(b.choices);
  if(starts==='keet' && exit)return 'Auto → '+keetAirports[exit]+' · volo per Città del Capo';
  // Show the common destination when a multi-day drive replaces one flight.
  if (starts==='luanda' && d.legs[0].type==='road') {
    const end=b.base.findIndex((day,i)=>i>=index && day.night==='Lubango');
    if(end>=index)return 'Auto · Luanda → Lubango ('+(end-index+1)+' giorni, via '+d.night+')';
  }
  if (['windhoek','upington','walvis'].includes(starts) && d.legs[0].type==='road' &&
      ['Keetmanshoop','Augrabies Falls Rest Camp','Windhoek'].includes(d.night)) {
    const end=b.base.findIndex((day,i)=>i>=index && day.night==='Città del Capo');
    if(end>=index && b.base.slice(index,end+1).every(d=>!d.legs.some(l=>l.type==='flight')))return 'Auto · '+places[starts][0]+' → Città del Capo ('+(end-index+1)+' giorni)';
  }
  return travelLabel(d);
}
function travelLabel(d) {
  if (!d.legs.length) return d.title;
  const first=d.legs[0], last=d.legs.at(-1);
  if(d.legs.length===1 && first.type==='flight')return 'Aereo · '+flightPath(first);
  if(first.transfer && last.type==='flight')return 'Navetta + aereo · '+places[first.a][0]+' → '+places[last.b][0];
  if (first.a===last.b) return d.title+' · da '+places[first.a][0];
  const mode=first.type==='flight'?'Aereo':'Auto';
  return mode+' · '+places[first.a][0]+' → '+places[last.b][0];
}
// Prefer a continuation that retains the traveller's other choices and stops.
function continuations(current, index, candidates) {
  const variants=new Map();
  for (const b of candidates) {
    const key=b.keys[index];
    if (!key) continue;
    const score=(current.id===b.id ? 100 : 0) +
      b.keys.slice(index+1).filter(k=>current.keys.slice(index+1).includes(k)).length -
      b.choices.filter(k=>!current.choices.includes(k)).length;
    const prior=variants.get(key);
    if (!prior || score>prior.score || b===current) {
      variants.set(key,{branch:b,score:b===current?Infinity:score});
    }
  }
  return Array.from(variants.values(),v=>v.branch);
}

const capeActivities={
  free:'Giornata libera', table:'Table Mountain in funivia',
  peninsula:'Penisola del Capo', robben:'Traghetto e visita a Robben Island',
  vineyards:'Escursione a Franschhoek'
};
const capeDefaults={
  'Table Mountain e la città':'table', 'La Penisola del Capo':'peninsula',
  'I vigneti di Franschhoek':'vineyards','Giornata a Città del Capo':'free',
  'Robben Island o i vigneti':'robben'
};
const visitLabels={
  luanda:'Visita alla Betel', etosha:'Safari e pozze di Etosha',
  sandwich:'Tour a Sandwich Harbour', sossusvlei:'Passeggiata a Deadvlei',
  okonjima:'Tracking del leopardo', walvis:'Laguna e saline', spitzkoppe:'Arco di Spitzkoppe',
  quiver:'Quivertree e Giant’s Playground', sesriem:'Visita a Sesriem', fish:'Belvedere del canyon',
  waterberg:'Passeggiata sul plateau', swakopmund:'Passeggiata a Swakopmund',
  leba:'Belvedere di Serra da Leba', tundavala:'Belvedere di Tundavala',
  augrabies:'Belvedere delle cascate', springbok:'Passeggiata a Springbok', windhoek:'Visita in città'
};
const visitPoints={sossusvlei:'vlei',spitzkoppe:'spitz',swakopmund:'swakop',fish:'canyon'};
// These out-and-back drives serve the visit only. A road needed to reach the
// next camp stays on the map even if a passenger skips a visit along the way.
const visitDetours={sandwich:'sandwich',sossusvlei:'vlei',leba:'leba',tundavala:'tundavala',fish:'canyon'};
function visitKeys(d) {
  return d.sites.filter(k=>Object.hasOwn(visitLabels,k) && (k!=='luanda'||d.title.includes('Betel')));
}
function dayToken(d, prior) {
  const stem=d.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  const count=(prior.get(stem)||0)+1;
  prior.set(stem,count);
  return stem+'-'+count;
}
function isVisitEnabled(edits, key, minimal) {
  return Object.hasOwn(edits,key) ? edits[key]==='1' : !minimal;
}

function composeCape(d, token, edits, minimal) {
  const defaultChoice=capeDefaults[d.title];
  const choice=Object.hasOwn(capeActivities,edits[token]) ? edits[token] : minimal?'free':defaultChoice;
  const capePoint=isVisitEnabled(edits,token+'.point',false);
  const boulders=isVisitEnabled(edits,token+'.boulders',false);
  let legs=[], points=[], body='';
  if (choice==='table') {
    points=['table']; body='Funivia di Table Mountain, con orario da confermare in base al meteo.';
  } else if (choice==='robben') {
    points=['robben']; body='Traghetto dal Waterfront e visita dell’isola. Prenotate la fascia oraria.';
  } else if (choice==='vineyards') {
    legs=capeStay(true,true)[2].legs; body='Andata e ritorno a Franschhoek. Eventuali degustazioni sono da quotare.';
  } else if (choice==='peninsula') {
    if (capePoint && boulders) legs=capeStay(false,false)[1].legs;
    else if (capePoint) legs=[road('cape','capepoint',68,105,undefined,['chapmans']),road('capepoint','cape',68,105,undefined,['chapmans'])];
    else if (boulders) legs=[road('cape','boulders',45,65,null),road('boulders','cape',45,65,null)];
    body=legs.length?'Escursione dalla città con rientro in giornata.':'Giornata in città senza uscite sulla penisola.';
  } else body='Giornata libera a Città del Capo.';
  return {...d,title:capeActivities[choice],body,legs,points,token,capeChoice:choice,capePoint,boulders,visits:[]};
}
function composeStop(d,token,edits,minimal) {
  const visits=visitKeys(d).map(id=>({id,label:visitLabels[id],on:isVisitEnabled(edits,token+'.'+id,minimal)}));
  const skipped=visits.filter(v=>!v.on).map(v=>v.id);
  const detours=new Set(skipped.map(id=>visitDetours[id]).filter(Boolean));
  const legs=d.legs.filter(l=>!detours.has(l.a) && !detours.has(l.b));
  const sites=d.sites.filter(id=>!skipped.includes(id));
  const points=visits.filter(v=>v.on).map(v=>{
    if (v.id==='etosha') {
      const local=legs.flatMap(l=>[l.b,l.a]).find(id=>['namutoni','etosha','halali'].includes(id));
      return local || (d.night.includes('Namutoni') ? 'namutoni' : d.night.includes('Halali') ? 'halali' : 'etosha');
    }
    return visitPoints[v.id] || v.id;
  });
  // Entry is still needed when sleeping in or driving through a park.
  const parkSites=[...sites,...d.sites.filter(id=>['etosha','waterberg','fish'].includes(id) ||
    (id==='sesriem' && d.night.includes('Sesriem')))];
  const title=skipped.length ? (legs.length ? travelLabel({...d,legs}) : 'Sosta a '+d.night) : d.title;
  const remaining=visits.filter(v=>v.on).map(v=>v.label);
  const body=skipped.length ? (remaining.length?'In programma · '+remaining.join(', ')+'. ':'')+
    (legs.length?'Seguite le tratte indicate fino alla sosta della giornata.':'Tempo libero sul posto.') : d.body;
  return {...d,token,title,body,visits,points,parkSites,legs,sites};
}
// The .stay key in older shared links stores "1" for one extra night.
function stayCount(value){
  return /^([1-9]|[12][0-9]|30)$/.test(value) ? Number(value) : 0;
}
function composeDays(branch, edits={}, minimal=false) {
  const prior=new Map();
  const planned=branch.base.map(d=>{
    const token=dayToken(d,prior);
    if (Object.hasOwn(capeDefaults,d.title)) return composeCape(d,token,edits,minimal);
    return composeStop(d,token,edits,minimal);
  });
  const capeDays=planned.filter(d=>d.capeChoice);
  const skip=Math.min(stayCount(edits['shorter-cape']),capeDays.length);
  const omitted=new Set(capeDays.slice(capeDays.length-skip));
  // In the older full itineraries the five days in Luanda precede either
  // the flight to Lubango or the first leg of the drive there.
  const viaLubango=['angola','overland','airport'].includes(branch.id);
  const departure=viaLubango?planned.findIndex(d=>d.legs[0]?.a==='luanda'):-1;
  const arrival=viaLubango?planned.findIndex(d=>d.night==='Lubango'):-1;
  const shift=departure>0 && arrival>=departure?Math.min(departure-1,stayCount(edits['luanda-shift'])):0;
  for(const d of planned.slice(departure-shift,departure))omitted.add(d);
  const withStays=[];
  planned.forEach((d,index)=>{
    if(omitted.has(d))return;
    const canStay=(branch.id!=='lubango' || index>=Number(branch.choices[4].slice(1))-1) && index<branch.base.length-1 && d.night!=='In viaggio' &&
      (branch.id!=='airport' || d.groupDay===11 || d.people===3);
    const stayKey=d.token+'.stay';
    const staying=canStay?stayCount(edits[stayKey]):0;
    withStays.push({...d,baseIndex:index,canStay,staying,luandaDeparture:index===departure && arrival>=departure});
    if(index===arrival){
      for(let n=1;n<=shift;n++){
        const local=n<=3
          ? day('Predicazione a Lubango','Giornata intera con la congregazione locale.','Lubango')
          : spareDay('Lubango');
        withStays.push({...composeStop(local,'sosta-lubango-'+n,edits,minimal),extra:true,baseIndex:index});
      }
    }
    for(let n=1;n<=staying;n++){
      const token=d.token+'-extra'+(n===1?'':'-'+n);
      const local=day('Giornata libera','Una giornata in più prima della prossima tappa.',d.night);
      if(d.night==='Walvis Bay'){
        local.sites=['walvis','sandwich'];
        local.legs=sandwichLegs();
      }else if(d.night.includes('Sesriem')){
        local.sites=['sossusvlei'];
        local.legs=[road('sesriem','vlei',65,95,'deadvlei'),road('vlei','sesriem',65,95,'deadvlei')];
      }else if(/Okaukuejo|Halali|Namutoni/.test(d.night))local.sites=['etosha'];
      else if(d.night==='Okonjima')local.sites=['okonjima'];
      else if(d.night==='Windhoek')local.sites=['windhoek'];
      let extra=composeStop(local,token,edits,true);
      if(d.night==='Città del Capo') extra=composeCape({...local,title:'Giornata a Città del Capo'},token,edits,minimal);
      if(/Okaukuejo|Halali|Namutoni/.test(d.night))extra.parkSites=['etosha'];
      if(d.night.includes('Sesriem'))extra.parkSites=['sesriem'];
      withStays.push({...extra,extra:true,baseIndex:index,stayKey});
    }
  });
  return assignTravellers(branch.id,withStays);
}
// A compact plan can grow before Cape Town only when a catalogued schedule
// keeps every existing day and inserts one stop before the G12 deadline.
function singleCompactStop(shorter,longer){
  const end=Number(longer.choices[4].slice(1))-1;
  for(let i=end-1;i>=1;i--){
    const stop=longer.base[i];
    if(!stop.spareNight && !(i===1 && stop.night==='Luanda'))continue;
    if(stop.night!==longer.base[i-1].night)continue;
    if(shorter.keys.every((key,j)=>key===longer.keys[j+(j>=i?1:0)]))return i;
  }
  return -1;
}
function changeableDays(branch,plan){
  const add=new Map(),remove=new Map();
  const drop=plan.findIndex(d=>d.endCar);
  plan.forEach((d,i)=>{
    if(!d.canStay)return;
    const key=d.token+'.stay';
    let end=i;
    while(end+1<plan.length && plan[end+1].baseIndex===d.baseIndex)end++;
    if(d.staying<30 && !(branch.id==='upington' && i<drop && drop>=sharedTripDays-1)){
      add.set(end,{key,count:d.staying+1});
    }
    if(d.staying)remove.set(end,{key,count:d.staying-1});
  });
  if(branch.id==='lubango'){
    for(const alt of branches){
      if(alt.id!=='lubango' || alt.choices[0].slice(0,-1)!==branch.choices[0].slice(0,-1) ||
         !alt.choices.slice(1,4).every((v,j)=>v===branch.choices[j+1]))continue;
      const delta=alt.base.length-branch.base.length;
      if(Math.abs(delta)!==1)continue;
      const i=delta>0?singleCompactStop(branch,alt):singleCompactStop(alt,branch);
      if(i>=0)(delta>0?add:remove).set(delta>0?i-1:i,{branch:alt});
    }
  }
  return {add,remove};
}
function leastExpensive(scope, ownCar, arrivalTarget, shorterCape='0', priceSelected=null, dateEdits={}) {
  let best=null;
  const requiredStays=Object.entries(dateEdits).filter(([key,value])=>key.endsWith('.stay') && stayCount(value)>0);
  for (const b of branches) {
    if (arrivalTarget && scope==='lubango' && !b.choices.includes(arrivalTarget)) continue;
    if (tripScope(b.id)!==scope || (!ownCar && b.id==='airport')) continue;
    // Optional paid visits and detours have non-negative costs. Omitting them
    // gives the minimum for this branch, including shared fuel and park entry.
    const days=composeDays(b,{...dateEdits,'shorter-cape':shorterCape},true);
    if(requiredStays.some(([key,value])=>!days.some(d=>d.token+'.stay'===key && d.staying===stayCount(value))))continue;
    const total=priceSelected?priceSelected(b,days):estimateBudget(b.id,b.choices,days).total;
    if(total===null)continue;
    if (!best || total<best.total) best={branch:b,total};
  }
  return best;
}

function transferKey(day){
  return day.legs.map(l=>[l.type,l.a,...l.via,l.b].join('/')).join('|');
}

// Rank only schedules that contain the same transfers in the same order.
// Among equivalent dates keep as many of the other departures as possible.
function lubangoMoveChoices(current,index){
  const key=transferKey(current.base[index]);
  const moves=new Map();
  const [start,coast,benguela,exit,target]=current.choices;
  const transfers=b=>b.base.slice(0,Number(b.choices[4].slice(1)))
    .flatMap((d,i)=>d.legs.length?[{key:transferKey(d),index:i}]:[]);
  const original=transfers(current);
  for(const b of branches){
    if(b.id!=='lubango')continue;
    const [departure,beach,stop,onward,arrival]=b.choices;
    if(departure.startsWith('air')!==start.startsWith('air') || beach!==coast || exit!==onward ||
       (stop==='skipMinistry')!==(benguela==='skipMinistry'))continue;
    const other=transfers(b);
    const match=other.find(d=>d.key===key);
    if(!match || other.length!==original.length || other.some((d,i)=>d.key!==original[i].key))continue;
    const date=match.index+1;
    const delta=other.reduce((sum,d,i)=>sum+Math.abs(d.index-original[i].index),0);
    const score=delta+(stop!==benguela?100:0)+(departure!==start?50:0)+(arrival!==target?25:0);
    if(b!==current && moves.has(date) && moves.get(date).score<=score)continue;
    const changed=lubangoFields.flatMap((field,i)=>b.choices[i]!==current.choices[i]?field.values[b.choices[i]]:[]);
    moves.set(date,{branch:b,score:b===current?-1:score,detail:changed.join(' · ')});
  }
  return moves;
}

function transferDateChoices(branch,days,index){
  const d=days[index];
  const result=new Map([[index+1,{branch,detail:''}]]);
  if(!index || !d.legs.length)return result;
  if(d.capeChoice){
    // Exchange two local outings while keeping the same nights and bookings.
    days.forEach((other,i)=>{
      if(i===index || !other.capeChoice || other.capeChoice===d.capeChoice)return;
      const changes={};
      for(const [from,to] of [[d,other],[other,d]]){
        changes[to.token]=from.capeChoice;
        changes[to.token+'.point']=from.capePoint?'1':'0';
        changes[to.token+'.boulders']=from.boulders?'1':'0';
      }
      result.set(i+1,{branch,changes,detail:'Scambia con '+other.title});
    });
    return result;
  }
  if(d.extra)return result;
  if(branch.id==='lubango' && d.baseIndex<Number(branch.choices[4].slice(1))){
    return lubangoMoveChoices(branch,d.baseIndex);
  }
  // A round trip and its overnight stay move together. Remove added nights
  // nearest to the departure first, or extend the stay at its point of origin.
  const returning=d.legs.some(l=>l.a==='cape' && l.b==='rome');
  const previous=days.slice(0,index).filter(day=>day.canStay && (!returning || day.night==='Città del Capo'));
  let date=index+1;
  const changes={};
  for(const stop of previous.slice().reverse()){
    for(let count=stop.staying;count>0;count--){
      changes[stop.token+'.stay']=String(count-1);
      result.set(--date,{branch,changes:{...changes},detail:'Riduci le notti aggiunte'});
    }
  }
  if(d.luandaDeparture){
    const remaining=days.slice(1,index).filter(stop=>!stop.extra).length;
    const shifted=d.baseIndex-1-remaining;
    for(let n=1;n<=remaining;n++){
      result.set(--date,{branch,changes:{...changes,'luanda-shift':String(shifted+n)},
        detail:'Sposta '+(n===1?'una giornata':n+' giornate')+' da Luanda a Lubango'});
    }
    for(let n=1;n<=shifted;n++){
      result.set(index+1+n,{branch,changes:{'luanda-shift':String(shifted-n)},
        detail:'Riporta '+(n===1?'una giornata':n+' giornate')+' a Luanda'});
    }
    if(shifted)return result;
  }
  const origin=previous.at(-1);
  if(returning){
    const included=previous.filter(day=>day.capeChoice);
    const omitted=branch.base.filter(day=>Object.hasOwn(capeDefaults,day.title)).length-included.length;
    const removed=[];
    included.reverse().forEach((day,i)=>{
      removed.push(day.title);
      result.set(--date,{branch,changes:{...changes,'shorter-cape':String(omitted+i+1)},
        detail:'Soggiorno più breve · togli '+removed.join(', ')});
    });
    for(let n=1;n<=omitted;n++){
      result.set(index+1+n,{branch,changes:{'shorter-cape':String(omitted-n)},detail:'Ripristina '+n+(n===1?' giornata':' giornate')+' al Capo'});
    }
    if(omitted)return result;
  }
  if(origin && origin.baseIndex===d.baseIndex-1){
    let available=30-origin.staying;
    if(branch.id==='upington'){
      const drop=days.findIndex(day=>day.endCar);
      if(drop>=index)available=Math.min(available,sharedTripDays-drop-1);
    }
    for(let n=1;n<=available;n++){
      result.set(index+1+n,{branch,changes:{[origin.token+'.stay']:String(origin.staying+n)},
        detail:'+'+n+(n===1?' notte':' notti')+' a '+origin.night});
    }
  }
  return result;
}
