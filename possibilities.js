'use strict';

// Coordinates identify visitor access points. The reserve and its activities
// share a pin when there is no fixed location for wildlife observations.
Object.assign(places,{
  morena:['Praia Morena',13.4006,-12.5847], cristo:['Cristo Rei di Lubango',13.51189,-14.94004],
  xangongotown:['Xangongo',14.97,-16.748], xangongo:['Baobab di Xangongo',15.0078,-16.6823], otjikoto:['Lago Otjikoto',17.549,-19.193],
  lindquist:['Von Lindequist Gate',17.033,-18.800], pink:['Saline rosa di Walvis Bay',14.49,-23.01],
  bokaap:['Bo-Kaap',18.415,-33.922], waterfront:['V&A Waterfront',18.423,-33.907],
  campsbay:['Camps Bay',18.378,-33.952], kirstenbosch:['Kirstenbosch',18.432,-33.988]
});

const countryNames={AO:'Angola',NA:'Namibia',ZA:'Sudafrica'};
const optionalPlaces={};
function option(id,point,country,label,note,fee=0,details={}){
  optionalPlaces[id]={id,point,country,label,note,fee,...details};
}
option('luanda','luanda','AO','Luanda','Incontro con la coppia e visita della città.');
option('benguela','benguela','AO','Benguela','Sosta sulla costa angolana.');
option('morena','morena','AO','Praia Morena','Passeggiata sul lungomare di Benguela. Pranzo di pesce a scelta.');
option('lubango','lubango','AO','Lubango','Sosta in città.');
option('guesthouse','lubango','AO','Guesthouse a Lubango','Pernottamento in guesthouse semplice.',null,{camp:true});
option('leba','leba','AO','Serra da Leba','Belvedere sulla strada dei tornanti.');
option('tundavala','tundavala','AO','Tundavala','Belvedere sulla scarpata. Prevedete luce per il ritorno.');
option('cristo','cristo','AO','Cristo Rei','Punto panoramico sopra Lubango.');
option('xangongo','xangongo','AO','Baobab di Xangongo','Gruppo di baobab nella zona di Xangongo. Concordate l’accesso con una guida locale.',null);
option('tsumeb','tsumeb','NA','Tsumeb','Sosta in città per la spesa e i rifornimenti.');
option('otjikoto','otjikoto','NA','Lago Otjikoto','Sosta vicino a Tsumeb. Verificate apertura e ingresso.',null);
option('lindquist','lindquist','NA','Von Lindequist Gate','Ingresso orientale di Etosha. Verificate l’orario di chiusura.',0,{park:true});
option('namutoni','namutoni','NA','Etosha · pozza di Namutoni','Osservazione dal campo. La visita serale richiede il pernottamento.',0,{park:true});
option('namutonicamp','namutoni','NA','Namutoni Campsite','Piazzola NWR dentro Etosha. Prenotate il campeggio e verificate i cancelli.',null,{camp:true,park:true});
option('selfdrive','halali','NA','Etosha · safari in auto via Halali','Safari con la vostra auto tra le pozze di Etosha. La distanza comprende i collegamenti indicati. I circuiti locali dipendono dalle piste aperte.',0,{park:true});
option('halali','halali','NA','Etosha · Halali','Sosta nel parco durante il safari con la propria auto.',0,{park:true});
option('okaukuejo','etosha','NA','Etosha · pozza di Okaukuejo','Safari in auto e osservazione dalla pozza del campo. Per la sera serve una notte sul posto.',0,{park:true});
option('okaukuejocamp','etosha','NA','Okaukuejo Campsite','Piazzola NWR nel parco, vicino alla pozza illuminata.',null,{camp:true,park:true});
option('otji','otji','NA','Otjiwarongo','Sosta sulla B1 sulla strada per Okonjima.');
option('okonjima','okonjima','NA','Riserva di Okonjima','Riserva privata a sud di Otjiwarongo. Le attività guidate sono riservate agli ospiti.',null,{url:'https://okonjima.com/'});
option('omboroko','okonjima','NA','Omboroko Campsite','Campeggio nella riserva di Okonjima. Concordate piazzola e attività con la struttura.',null,{camp:true,url:'https://okonjima.com/okonjima-campsites/'});
option('leopard','okonjima','NA','Okonjima · leopard tracking','Safari guidato per gli ospiti pernottanti. Prenotazione necessaria, avvistamento variabile.',1600,{url:'https://okonjima.com/leopard-tracking/'});
option('cheetah','okonjima','NA','Okonjima · proposta ghepardi','Il tracking dei ghepardi apparteneva al precedente programma di riabilitazione. La riserva indica il ritiro degli ultimi ghepardi dalle attività turistiche nel 2026.',null,{unavailable:true,url:'https://okonjima.com/into-africat-behind-the-science/'});
option('windhoek','windhoek','NA','Windhoek','Visita della capitale o sosta lungo il viaggio.');
option('walvis','walvis','NA','Walvis Bay','Sosta sulla laguna e sulla costa.');
option('walvisstay','walvis','NA','Walvis Bay · campeggio o appartamento','Scegliete una piazzola o un appartamento con cucina.',null,{camp:true});
option('pink','pink','NA','Lago Rosa · saline di Walvis Bay','Sosta presso le saline. La tonalità rosa varia con le condizioni.');
option('sandwich','sandwich','NA','Sandwich Harbour','Tour guidato in 4×4 da Walvis Bay. Percorso e orari dipendono dalle maree.',3095,{url:'https://www.sandwich-harbour.com/activities/half-day-sandwich-harbour-4x4-excursion/'});
option('keet','keet','NA','Keetmanshoop','Base per le visite alla fattoria Gariganus.');
option('quiver','quiver','NA','Quivertree Forest','Bosco di alberi faretra. Il planner usa un accantonamento comune alle due visite alla fattoria.',250,{ticket:'gariganus'});
option('giants','giants','NA','Giant’s Playground','Passeggiata fra le formazioni rocciose della fattoria Gariganus.',250,{ticket:'gariganus'});
option('quivertreecamp','quiver','NA','Quivertree Forest Rest Camp','Campeggio presso la foresta di alberi faretra.',null,{camp:true,url:'https://quivertreeforest.com/'});
option('upington','upington','ZA','Upington','Possibile punto di separazione dei gruppi. Per modificare il mezzo successivo usate le scelte di tragitto.');
option('cape','cape','ZA','Città del Capo','Visita della città.');
option('capestay','cape','ZA','Città del Capo · appartamento','Pernottamento con cucina per il gruppo presente quel giorno.',null,{camp:true});
option('table','table','ZA','Table Mountain · funivia','Funivia dalla stazione inferiore. Confermate meteo e orario.',475);
option('bokaap','bokaap','ZA','Bo-Kaap','Passeggiata nel quartiere storico.');
option('waterfront','waterfront','ZA','V&A Waterfront','Passeggiata sul porto, con possibilità di cena.');
option('chapmans','chapmans','ZA','Chapman’s Peak Drive','Strada panoramica a pedaggio. Verificate apertura e pedaggio per il veicolo.',null);
option('boulders','boulders','ZA','Boulders Beach','Pinguini dalle passerelle dell’area protetta.',282);
option('capepoint','capepoint','ZA','Cape Point','Belvedere e faro nel settore Cape of Good Hope.',592);
option('campsbay','campsbay','ZA','Camps Bay','Sosta sulla spiaggia al tramonto.');
option('robben','robben','ZA','Robben Island','Traghetto dal Waterfront e visita del museo. Prenotate la partenza.',600);
option('kirstenbosch','kirstenbosch','ZA','Kirstenbosch · passerella Boomslang','Giardino botanico e passerella tra le chiome. Ingresso standard internazionale 2026–27.',270,{url:'https://www.sanbi.org/gardens/kirstenboch/visitor-information/information/'});
option('winetram','fransch','ZA','Franschhoek Wine Tram','Escursione in tram e bus tra le cantine. Quotare biglietto e degustazioni.',null,{url:'https://winetram.co.za/hop-on-hop-off/'});

// One-way planning estimates in km and minutes. Reuse the itinerary's stops
// as junctions, so every optional excursion starts and ends on its real route.
const accessLinks=[
 ['luanda','sumbe',326,335],['sumbe','benguela',208,225],['benguela','morena',2,8],['benguela','lubango',357,380],
 ['lubango','cristo',10,25],['lubango','leba',39,55],['lubango','tundavala',20,40],['lubango','xangongotown',294,265],['xangongotown','xangongo',8,15],['xangongotown','oshikango',137,130],
 ['tsumeb','otjikoto',20,20],['otjikoto','lindquist',82,70],['lindquist','namutoni',12,25],['namutoni','halali',75,150],
 ['halali','etosha',70,140],['ondangwa','namutoni',150,180],['outjo','etosha',114,105],['tsumeb','otji',185,145],
 ['otji','okonjima',55,55],['okonjima','windhoek',222,175],['otji','outjo',70,55],['windhoek','walvis',395,300],
 ['swakop','walvis',34,35],['walvis','pink',14,25],['walvis','sandwich',55,75,'guided'],['windhoek','keet',496,365],
 ['keet','borderEast',340,230],['borderEast','upington',133,95],['keet','quiver',14,20],['quiver','giants',5,10],['upington','augrabies',118,110],
 ['cape','table',7,18],['cape','waterfront',4,12],['cape','bokaap',2,8],['cape','campsbay',8,20],
 ['cape','kirstenbosch',13,25],['cape','chapmans',30,45],['chapmans','capepoint',38,60],
 ['cape','boulders',45,65],['boulders','capepoint',24,35],['cape','fransch',76,80],['waterfront','robben',12,35,'ferry']
];
const accessGraph=new Map();
const pointCountries=new Map(Object.values(optionalPlaces).map(opt=>[opt.point,opt.country]));
for(const [country,points] of Object.entries({AO:['sumbe','xangongotown'],NA:['ondangwa','outjo','swakop','oshikango','borderEast'],ZA:['augrabies']})){
  for(const point of points)pointCountries.set(point,country);
}
for(const [a,b,km,min,mode] of accessLinks){
  for(const [from,to] of [[a,b],[b,a]]){
    if(!accessGraph.has(from))accessGraph.set(from,[]);
    const leg=mode==='ferry'?{a:from,b:to,type:'ferry',via:[],km,min,time:'circa 35 min'}:road(from,to,km,min,null);
    accessGraph.get(from).push({...leg,guided:mode==='guided',optional:true});
  }
}
const accessCache=new Map();
function accessPaths(point){
  if(accessCache.has(point))return accessCache.get(point);
  const paths=new Map([[point,{km:0,legs:[]}]]),pending=new Set([point]);
  while(pending.size){
    const next=Array.from(pending).reduce((a,b)=>paths.get(a).km<=paths.get(b).km?a:b);
    pending.delete(next);
    const current=paths.get(next);
    for(const outward of accessGraph.get(next)||[]){
      const km=current.km+outward.km;
      if(km>=(paths.get(outward.b)?.km??Infinity))continue;
      const inward=accessGraph.get(outward.b).find(l=>l.b===next);
      paths.set(outward.b,{km,legs:[inward,...current.legs]});
      pending.add(outward.b);
    }
  }
  accessCache.set(point,paths);
  return paths;
}
function returnLegs(legs){return legs.slice().reverse().map(l=>({...l,a:l.b,b:l.a}));}
function segmentHome(plan,i){
  for(let j=i;j>=0;j--){
    if(plan[j].legs.length)return plan[j].legs.at(-1).b;
  }
  return plan[0].night==='Urban Camp'?'windhoek':null;
}
function optionAccess(plan,i,opt){
  const d=plan[i],home=segmentHome(plan,i);
  if(opt.unavailable || !home || ['rome','paris'].includes(home) || d.lubangoService || d.title==='Predicazione a Lubango')return null;
  if(opt.camp && (i===plan.length-1 || plan[i+1].legs[0]?.a && plan[i+1].legs[0].a!==home))return null;
  const paths=accessPaths(opt.point);
  // Stops already on these roads are waypoints, not round trips from town.
  if(!opt.camp){
    for(const [j,l] of d.legs.entries()){
      if(l.type!=='road')continue;
      if(opt.id==='xangongo' && l.a==='lubango' && l.b==='oshikango'){
        return {...paths.get('xangongotown'),index:j,stop:'xangongotown',borderStop:true};
      }
      const segment=[l.a,...l.via,l.b];
      for(let k=1;k<segment.length;k++){
        const a=segment[k-1],b=segment[k];
        const east=a==='tsumeb' && b==='namutoni',west=a==='namutoni' && b==='tsumeb';
        if((east||west) && ['lindquist','otjikoto'].includes(opt.point)){
          return {km:0,legs:[],index:j,stop:opt.point,viaAt:k-1,order:(east?1:-1)*(opt.point==='otjikoto'?1:2)};
        }
      }
    }
  }
  const stops=opt.camp?[[home,d.legs.length]]:[[home,d.legs.length],...d.legs.map((l,j)=>[l.a,j]),...d.legs.map((l,j)=>[l.b,j+1])];
  let best=null;
  for(const [stop,index] of stops){
    const path=paths.get(stop);
    if(!path || best && path.km>=best.km)continue;
    best={...path,index,stop};
  }
  if(!opt.camp && d.legs.some(l=>l.type==='road' && l.via.includes(opt.point)))return {km:0,legs:[],index:0,stop:opt.point};
  return best;
}
function includesTicket(day,opt){
  if(opt.camp)return false;
  if(opt.id==='leopard')return day.sites.includes('okonjima');
  if(opt.ticket==='gariganus')return day.sites.includes('quiver');
  if(opt.id==='sandwich')return day.sites.includes('sandwich');
  if(opt.id==='table'||opt.id==='robben')return day.capeChoice===opt.id;
  return day.capeChoice==='peninsula' && ((opt.id==='capepoint' && day.capePoint)||(opt.id==='boulders' && day.boulders));
}
function applyPossibilities(plan,picks){
  const result=plan.map(d=>({...d,points:[...d.points],legs:[],additions:[]}));
  const nextMorning=[];
  for(const [i,d] of result.entries()){
    const base=plan[i],tickets=new Set(),visits=new Map(),waypoints=new Map(),borderStops=new Map();
    const requests=Object.entries(picks).filter(([,v])=>v.token===d.token);
    for(const [id,pick] of requests.sort(([a],[b])=>Number(!!optionalPlaces[a].camp)-Number(!!optionalPlaces[b].camp))){
      const opt=optionalPlaces[id],access=optionAccess(plan,i,opt);
      if(!access || (opt.camp && d.stayOption))continue;
      let fee=pick.price??(opt.fee===null?null:localToEuro(opt.fee));
      if(!opt.camp && (includesTicket(base,opt) || (opt.ticket && tickets.has(opt.ticket))))fee=0;
      if(opt.ticket)tickets.add(opt.ticket);
      if(access.borderStop){
        borderStops.set(access.index,access);
      }else if(access.viaAt!==undefined){
        if(!waypoints.has(access.index))waypoints.set(access.index,[]);
        waypoints.get(access.index).push({...access,point:opt.point});
      }else if(access.legs.length || opt.camp){
        if(!visits.has(access.index))visits.set(access.index,[]);
        visits.get(access.index).push({opt,access});
      }
      if(opt.camp)d.stayOption=opt.label;
      d.points.push(opt.point);
      d.additions.push({id,fee});
    }
    d.legs.push(...nextMorning.splice(0));
    for(let j=0;j<=base.legs.length;j++){
      const stops=visits.get(j);
      if(stops){
        const origin=stops[0].access.stop;
        let current=origin;
        for(const {opt} of stops){
          d.legs.push(...accessPaths(opt.point).get(current).legs);
          current=opt.point;
        }
        const back=accessPaths(origin).get(current).legs;
        if(stops.at(-1).opt.camp)nextMorning.push(...back);
        else d.legs.push(...back);
      }
      const leg=base.legs[j];
      if(!leg)continue;
      if(borderStops.has(j)){
        const access=borderStops.get(j);
        const split=(a,b,km,min)=>({...road(a,b,km,min,null),transfer:leg.transfer,transferName:leg.transferName});
        d.legs.push(split(leg.a,access.stop,294,265),...access.legs,...returnLegs(access.legs),
          split(access.stop,leg.b,leg.km-294,leg.min-265));
        continue;
      }
      if(!waypoints.has(j)){d.legs.push(leg);continue;}
      const via=leg.via.slice();
      for(const stop of waypoints.get(j).sort((a,b)=>b.viaAt-a.viaAt || b.order-a.order)){
        via.splice(stop.viaAt,0,stop.point);
      }
      d.legs.push({...leg,via});
    }
  }
  return result;
}
function possibilityBudget(budget,plan,days,route,selected){
  const items=[...budget.items],fuel=[...budget.fuel],pending=[];
  const add=(label,price)=>items.push({label,amount:Math.round(price)});
  days.forEach((d,i)=>{
    for(const {id,fee} of d.additions){
      const opt=optionalPlaces[id];
      if(fee===null)pending.push('G'+(i+1)+' · '+opt.label);
      else if(fee>0)add('G'+(i+1)+' · '+opt.label+(opt.camp?' · supplemento notte':''),fee);
    }
    if(d.additions.some(a=>optionalPlaces[a.id].park) && !(plan[i].parkSites||plan[i].sites).includes('etosha')){
      add('G'+(i+1)+' · ingresso a Etosha',localToEuro(280+60/d.people));
    }
    const roads=d.legs.filter(l=>l.optional && l.type==='road' && !l.guided);
    const byCountry={};
    for(const l of roads){
      const country=[l.a,l.b].includes('borderEast') && [l.a,l.b].includes('upington')?'ZA':pointCountries.get(l.a);
      byCountry[country]=(byCountry[country]||0)+l.km;
    }
    for(const [country,km] of Object.entries(byCountry)){
      const compactCar=country==='ZA' && route==='upington' && selected.includes('campDrive') && d.people===3;
      const rate=compactCar?petrolSA:dieselRates[country],litres=km*1.15*(compactCar ? .07 : .12);
      const perPerson=litres*rate.euro/d.people;
      fuel.push({country,rate,kind:'rental',people:d.people,km,litres,perPerson});
      add('G'+(i+1)+' · carburante visite · '+countryNames[country]+' in '+d.people,perPerson);
    }
  });
  return {...budget,items,fuel,total:items.reduce((n,x)=>n+x.amount,0),pending};
}
