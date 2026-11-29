'use strict';

let picks={}, showPossibilities=true, catalogId='morena', baseDays=[], catalogDayToken=null;
let friendsOnly=false;
function catalogPlaces(){
  return Object.values(optionalPlaces).filter(item=>!friendsOnly || item.pdfDay);
}
function readPicks(query){
  friendsOnly=query.get('catalogo')==='amici';
  if(friendsOnly)get('catalog-editor').open=true;
  picks={};
  for(const record of (query.get('visite')||'').slice(0,10000).split(',')){
    const [id,token,price]=record.split('~');
    if(!Object.hasOwn(optionalPlaces,id) || optionalPlaces[id].unavailable || !/^[a-z0-9-]{1,110}$/.test(token||''))continue;
    if(price!==undefined && !/^\d{1,5}(\.\d{1,2})?$/.test(price))continue;
    picks[id]={token,price:price===undefined?null:Number(price)};
  }
  showPossibilities=query.get('poss')!=='0';
}
function savePicks(url){
  if(friendsOnly)url.searchParams.set('catalogo','amici');else url.searchParams.delete('catalogo');
  const values=Object.entries(picks).map(([id,p])=>[id,p.token,...(p.price===null?[]:[p.price])].join('~'));
  if(values.length)url.searchParams.set('visite',values.join(','));
  else url.searchParams.delete('visite');
  if(showPossibilities)url.searchParams.delete('poss');else url.searchParams.set('poss','0');
}
function availableDays(opt){
  return baseDays.flatMap((d,i)=>{
    const access=optionAccess(baseDays,i,opt);
    return access && (!catalogDayToken || d.token===catalogDayToken)?[{d,i,access}]:[];
  });
}
function selectCatalog(id,token=null){
  catalogDayToken=token;
  if(friendsOnly){
    const day=baseDays.findIndex(d=>d.token===token);
    if(day>=0 ? !catalogPlaces().some(opt=>optionAccess(baseDays,day,opt)) : !optionalPlaces[id].pdfDay){
      friendsOnly=false;saveState();drawMap();
    }
  }
  catalogId=id;
  renderCatalog();
  get('catalog-editor').open=true;
  get('catalog-place').focus({preventScroll:true});
  get('catalog-editor').scrollIntoView({block:'nearest'});
}
function renderCatalog(){
  let scopedDay=baseDays.findIndex(d=>d.token===catalogDayToken);
  const items=catalogPlaces();
  if(scopedDay>=0 && !items.some(item=>optionAccess(baseDays,scopedDay,item)))scopedDay=-1;
  if(scopedDay<0)catalogDayToken=null;
  const compatible=item=>scopedDay<0 || optionAccess(baseDays,scopedDay,item);
  if(!items.includes(optionalPlaces[catalogId]) || !compatible(optionalPlaces[catalogId]))catalogId=items.find(compatible).id;
  const opt=optionalPlaces[catalogId];
  get('catalog-all-days').hidden=scopedDay<0;
  get('catalog-all-days').textContent='Visite per G'+(scopedDay+1)+' · Mostra tutti i giorni';
  get('show-possibilities').checked=showPossibilities;
  get('friends-only').checked=friendsOnly;
  const groups=new Map();
  for(const item of items.filter(compatible)){
    const group=friendsOnly?'G'+item.pdfDay+' del PDF':countryNames[item.country];
    if(!groups.has(group))groups.set(group,[]);
    groups.get(group).push(item);
  }
  const entries=Array.from(groups);
  if(friendsOnly)entries.sort((a,b)=>a[1][0].pdfDay-b[1][0].pdfDay);
  get('catalog-place').innerHTML=entries.map(([label,group])=>'<optgroup label="'+label+'">'+group.map(item=>'<option value="'+item.id+'" '+(item===opt?'selected':'')+'>'+esc(item.label)+'</option>').join('')+'</optgroup>').join('');
  get('catalog-note').innerHTML=(opt.pdfDay?'PDF degli amici · G'+opt.pdfDay+'. ':'')+esc(opt.note)+(opt.url?' '+link('Fonte',opt.url):'');
  const options=availableDays(opt);
  const best=options.find(o=>o.d.token===picks[catalogId]?.token) ||
    options.slice().sort((a,b)=>a.access.km-b.access.km || a.d.legs.length-b.d.legs.length)[0];
  get('catalog-day').innerHTML=options.map(({i,d,access})=>{
    const km=2*access.legs.filter(l=>l.type==='road').reduce((sum,l)=>sum+l.km,0);
    return '<option value="'+i+'" '+(i===best.i?'selected':'')+'>G'+(i+1)+' · '+esc(d.night)+' · '+(km?'+'+fmt.format(km)+' km':'sul percorso')+'</option>';
  }).join('') || '<option>'+ (opt.unavailable?'Attività non disponibile':'Nessuna tappa compatibile')+'</option>';
  get('catalog-day').disabled=!options.length;
  get('catalog-apply').disabled=!options.length;
  get('catalog-apply').textContent=picks[catalogId]?'Aggiorna scelta':'Aggiungi al giorno';
  get('catalog-price').value=picks[catalogId]?.price??'';
  get('catalog-price-wrap').hidden=opt.unavailable;
  get('catalog-price-label').textContent=opt.camp?'Supplemento sulla notte già a budget (€ a persona)':'Prezzo della visita (€ a persona)';
  get('catalog-price').placeholder=opt.fee===null?'Da quotare':String(Math.round(localToEuro(opt.fee)));
  const assigned=Object.keys(picks);
  get('catalog-selected').innerHTML=assigned.map(id=>{
    const i=days.findIndex(d=>d.additions.some(a=>a.id===id));
    return '<li><button type="button" data-catalog-edit="'+id+'">'+esc(optionalPlaces[id].label)+' · '+(i===-1?'da riassegnare':'G'+(i+1))+'</button> <button type="button" data-catalog-remove="'+id+'" aria-label="Rimuovi '+esc(optionalPlaces[id].label)+'">Rimuovi</button></li>';
  }).join('');
  const unscheduled=assigned.filter(id=>!days.some(d=>d.additions.some(a=>a.id===id))).length;
  get('catalog-count').textContent=assigned.length?' · '+assigned.length+' scelte'+(unscheduled?' ('+unscheduled+' da riassegnare)':''):'';
  renderVisitPreview();
}
function renderVisitPreview(){
  const opt=optionalPlaces[catalogId],i=Number(get('catalog-day').value),d=baseDays[i];
  if(get('catalog-day').disabled){
    get('catalog-preview').textContent=opt.unavailable?'':'Per inserirlo, scegli un percorso che passi nella zona.';
    return;
  }
  const access=optionAccess(baseDays,i,opt),km=2*access.legs.filter(l=>l.type==='road').reduce((n,l)=>n+l.km,0);
  const minutes=2*access.legs.reduce((n,l)=>n+l.min,0);
  const park=opt.park?'Etosha':opt.nationalPark;
  const parkInfo=park?(budgetParks(d).has(park)?' Ingresso al parco già a budget.':' Il budget include un ingresso al parco per la giornata.'):'';
  const price=includesTicket(d,opt)?'Biglietto già a budget.':opt.fee===null?'Importo da quotare.':opt.fee?'Stima del biglietto '+euro.format(localToEuro(opt.fee))+' a persona.':park?'':'Nessun biglietto previsto.';
  get('catalog-preview').textContent=(km||minutes?'Da '+places[access.stop][0]+' e ritorno · '+km+' km su strada · circa '+hours(minutes)+' di spostamenti. ':'Sul percorso del giorno. ')+
    (opt.camp?'Il rientro sulla tratta è conteggiato il giorno seguente. ':'')+price+parkInfo+
    (minutes+d.legs.reduce((n,l)=>n+(l.min||0),0)>480?' Giornata lunga, valuta una tappa intermedia.':'');
}
get('friends-only').onchange=e=>{friendsOnly=e.target.checked;catalogDayToken=null;saveState();renderCatalog();drawMap();};
get('catalog-all-days').onclick=()=>{catalogDayToken=null;renderCatalog();};
get('catalog-place').onchange=e=>{catalogId=e.target.value;renderCatalog();};
get('catalog-day').onchange=renderVisitPreview;
get('catalog-form').onsubmit=e=>{
  e.preventDefault();
  const opt=optionalPlaces[catalogId],i=Number(get('catalog-day').value);
  if(!baseDays[i] || !optionAccess(baseDays,i,opt))return;
  if(opt.camp){
    for(const [id,p] of Object.entries(picks))if(optionalPlaces[id].camp && p.token===baseDays[i].token)delete picks[id];
  }
  const value=get('catalog-price').value;
  picks[catalogId]={token:baseDays[i].token,price:value===''?null:Number(value)};
  saveState();render();
  get('catalog-status').textContent=opt.label+' · G'+(i+1)+'. Mappa e budget aggiornati.';
};
get('catalog-selected').onclick=e=>{
  const id=e.target.dataset.catalogRemove;
  if(id){delete picks[id];saveState();render();get('catalog-status').textContent=optionalPlaces[id].label+' rimossa.';}
  else if(e.target.dataset.catalogEdit)selectCatalog(e.target.dataset.catalogEdit);
};
get('show-possibilities').onchange=e=>{showPossibilities=e.target.checked;saveState();drawMap();};

document.querySelector('.catalog-jump').onclick=()=>{catalogDayToken=null;renderCatalog();get('catalog-editor').open=true;};

function selectedTripPrice(branch,plan){
  const budget=estimateBudget(branch.id,branch.choices,plan);
  const count=Object.keys(picks).length;
  if(!count)return budget.total;
  const updated=applyPossibilities(plan,picks);
  if(updated.reduce((n,d)=>n+d.additions.length,0)!==count)return null;
  return possibilityBudget(budget,plan,updated,branch.id,branch.choices).total;
}
