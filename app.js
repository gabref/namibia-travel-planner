'use strict';
const get = id => document.getElementById(id);
const fmt = new Intl.NumberFormat('it-IT',{useGrouping:'always'});
const hours = minutes => [Math.floor(minutes / 60) + ' h', minutes % 60 ? String(minutes % 60).padStart(2,'0') : ''].join(' ').trim();
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link = (label,url) => '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const ref = key => link(...sources[key]);
const dests = {
 upington:['Upington','Cambio di mezzo','Da qui voi tre potete proseguire in auto o in aereo.','Gli aeroporti di partenza e arrivo sono UTN e CPT. Se scegliete la strada, riservate il secondo mezzo con riconsegna al Capo.','upington'],
 augrabies:['Augrabies Falls','Parco nazionale','Cascate e belvedere sulla gola del fiume Orange.','La cascata scende per circa 56 metri. Il campeggio del rest camp permette di visitare i belvedere prima di ripartire. '+link('Parco e campeggio SANParks','https://www.sanparks.org/parks/augrabies-falls'),'augrabies'],
 springbok:['Springbok e Goegap','Namaqualand','Paesaggio granitico e piante succulente.','Camping a Springbok. La riserva di Goegap è una deviazione facoltativa di circa 15 km per senso. La stagione dei fiori è in genere agosto–settembre. '+link('Campeggio e dintorni','https://www.springbokkaravaanpark.co.za/'),'springbok'],
 etosha:['Etosha National Park','Safari','Safari tra le pozze di Etosha.','La pozza di Okaukuejo si osserva dall’interno del campo. Durante il safari restate nel veicolo fuori dalle aree autorizzate e rientrate prima della chiusura dei cancelli.','etosha','park'],
 sandwich:['Sandwich Harbour','Costa','Una lingua di sabbia tra le dune e il mare.','Da Walvis Bay il tour guidato attraversa le saline e raggiunge le dune. L’uscita dura circa quattro ore dal Waterfront. Maree e condizioni della spiaggia determinano se si raggiunge la laguna.','walvis','harbor'],
 sossusvlei:['Deadvlei','Deserto','Acacie scure su un’antica piana di argilla.','Da Sesriem si entra nel Namib-Naukluft. Per il tratto finale in sabbia profonda potete usare la navetta. Lasciate tempo per la camminata dal parcheggio.','vlei','sesriem'],
 okonjima:['Okonjima','Riserva','Sulle tracce del leopardo con una guida.','La riserva è a sud di Otjiwarongo. Prenotate attività e sistemazione insieme. L’avvistamento del leopardo dipende dalla giornata.','okonjima','okonjima'],
 walvis:['Laguna di Walvis Bay','Costa','Saline, uccelli acquatici e luce dell’Atlantico.','Base per le escursioni a Sandwich Harbour e per il volo su Città del Capo. Le saline e la laguna sono due soste diverse.','walvis','harbor'],
 spitzkoppe:['Spitzkoppe','Granito','Un arco naturale nel massiccio di granito.','L’arco naturale si visita dal campo. Per le pitture di Bushman’s Paradise concordate la visita guidata alla reception. '+link('Attività a Spitzkoppe','https://www.spitzkoppenlodge.com/activities')+'','spitz'],
 quiver:['Quivertree Forest','Botanica','Alberi faretra fra le rocce del sud.','Il bosco si trova alla fattoria Gariganus, circa 13 km a nord-est di Keetmanshoop. La stessa fattoria dà accesso alle formazioni di dolerite del Giant’s Playground. '+link('Informazioni per i visitatori','https://quivertreeforest.com/cp/30102/attractions')+'','quiver'],
 fish:['Fish River Canyon','Canyon','Belvedere sopra le anse del Fish River.','Il percorso degli amici visita il bordo del canyon dal settore di Hobas. A febbraio e marzo programmate i belvedere. La lunga traversata a piedi si svolge nella stagione fresca.','fish','south'],
 waterberg:['Waterberg','Altopiano','La parete rossa del plateau sopra la pianura.','Ultima notte del circuito degli amici. Waterberg Wilderness propone escursioni guidate sul plateau. Concordate orari e partenza con il campo.','waterberg'],
 sesriem:['Sesriem','Campeggio','La base per entrare tra le dune del Namib.','Sossus Oasis e Sesriem Campsite sono due alternative. Verificate gli orari di accesso al parco collegati al vostro campo.','sesriem','sesriem'],
 swakopmund:['Swakopmund','Costa','Una sosta sull’oceano tra deserto e laguna.','Sosta per carburante e viveri prima delle piste verso l’interno o di una notte a Walvis Bay.','swakop'],
 windhoek:['Windhoek','Città','La prima sosta per preparare il fuoristrada.','Controllate tenda, attrezzatura e bagagli con il noleggiatore. Il circuito degli amici prevede la prima notte a Urban Camp.','windhoek','rate'],
 luanda:['Luanda e Talatona','Angola','La città e la visita alla filiale in Angola.','La filiale è in Avenida Talatona 1, a Luanda. Per cinque persone è disponibile la prenotazione online, consigliata almeno una settimana prima. La sede degli incontri con la congregazione resta da concordare.','luanda','betel'],
 leba:['Serra da Leba','Angola','I tornanti tra l’altopiano e la pianura.','Uscita da Lubango sul versante verso Namibe. Tenete una giornata locale per abbinarla al belvedere di Tundavala.','lubango'],
 tundavala:['Tundavala','Angola','Il bordo dell’altopiano a ovest di Lubango.','Belvedere da raggiungere con condizioni di visibilità favorevoli e margine per il ritorno in città.','lubango'],
 cape:['Città del Capo','Sudafrica','Table Mountain, Boulders e la penisola.','Una giornata per la penisola, una per la città e una per Robben Island o i vigneti. Controllate il vento e lo stato della funivia prima di salire. Per l’adulto internazionale, da novembre 2026 a ottobre 2027 Boulders costa 282 rand e Cape of Good Hope 592 rand. La funivia ha un biglietto separato.','cape','cape']
};
const icons={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',mountain:'<path d="M2 20 10 5l4 8 2-3 6 10H2Zm5-9 3 2 2-3"/>',route:'<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h8a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h8"/>',book:'<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14"/>'};
let photos={},geography={features:[]},route='lubango',selected=[],days=[],satellite=false,whole=false,expanded=false;
let edits={}, minimal=false, ownCar=false;
let mapWidth=820;
let activeLeg = null;
let regional = false;
const euro = new Intl.NumberFormat('it-IT', {style:'currency', currency:'EUR', useGrouping:'always', maximumFractionDigits:0});
function readState(){
 get('minimum-result').textContent='';
 const q=new URLSearchParams(location.search);route=Object.hasOwn(presets,q.get('p'))?q.get('p'):'lubango';
 readPicks(q); edits={}; minimal=q.get('min')==='1'; ownCar=q.get('car')==='1';
 for(const pair of (q.get('ed')||'').slice(0,12000).split(',')){
   const [key,value]=pair.split('~');
   if(/^[a-z0-9.-]{1,100}$/.test(key) && ((key.endsWith('.stay') || key==='shorter-cape' || key==='luanda-shift') ? value==='0' || stayCount(value)>0 : ['0','1',...Object.keys(capeActivities)].includes(value))) edits[key]=value;
 }
 satellite=q.get('sat')==='1';
 whole=route!=='friends'&&(!q.has('area')||q.get('area')==='all');
 regional=route!=='friends'&&q.get('area')==='africa';
 const tokens=q.has('t')?q.get('t').split(','):presets[route].defaults;
 if(route==='lubango'){
   const requested=lubangoFields.map(f=>tokens.find(k=>Object.hasOwn(f.values,k)));
   const allocation=tokens.find(k=>/^n[0-9-]+$/.test(k));
   if(allocation)requested.push(allocation);
   selected=activeBranch(route,requested)?requested:[...presets.lubango.defaults];
 }else selected=presets[route].options.filter(k=>tokens.includes(k));
 retainKeetExit(keetExit(tokens));
}
function retainKeetExit(exit){
 if(exit && activeBranch(route,[...selected,exit]))selected.push(exit);
}
function saveState(){
 const u=new URL(location.href);u.searchParams.set('p',route);u.searchParams.set('t',selected.join(','));if(satellite)u.searchParams.set('sat','1');else u.searchParams.delete('sat');
 if(route!=='friends')u.searchParams.set('area',whole?'all':regional?'africa':'namibia');else u.searchParams.delete('area');
 for(const [key,value] of Object.entries({min:minimal?'1':'',car:ownCar?'1':'',ed:Object.entries(edits).map(([k,v])=>k+'~'+v).join(',')})){
   if(value)u.searchParams.set(key,value);else u.searchParams.delete(key);
 }
 savePicks(u);history.replaceState(null,'',u);
}
function mapsUrl(a,b,via=[]){
 const point=id=>places[id][2]+','+places[id][1];
 const q=new URLSearchParams({api:'1',origin:point(a),destination:point(b),travelmode:'driving'});
 if(via.length)q.set('waypoints',via.map(point).join('|'));
 return 'https://www.google.com/maps/dir/?'+q;
}
function modeLabel(leg){
 if(leg.type==='flight')return 'Aereo';
 if(leg.type==='ferry')return 'Traghetto';
 if(leg.transfer)return leg.transferName || 'Navetta';
 return leg.guided?'Auto con guida':'Auto';
}
function travelLink(leg){
 return leg.guided?link('Percorso con guida',sources.harbor[1]):link('Mappa stradale',mapsUrl(leg.a,leg.b,leg.via));
}
function flightDistance(leg){
 const radians=Math.PI/180;
 const stops=[leg.a,...leg.via,leg.b];
 let km=0;
 for(let i=1;i<stops.length;i++){
   const [,lon1,lat1]=places[stops[i-1]], [,lon2,lat2]=places[stops[i]];
   const halfChord=Math.sin((lat2-lat1)*radians/2)**2+
     Math.cos(lat1*radians)*Math.cos(lat2*radians)*Math.sin((lon2-lon1)*radians/2)**2;
   km+=12742*Math.asin(Math.sqrt(halfChord));
 }
 return fmt.format(Math.round(km/10)*10)+' km in linea d’aria';
}
function placeMap(id){return 'https://www.google.com/maps/search/?api=1&query='+places[id][2]+','+places[id][1];}
function picture(key,cls='picture'){
 const p=photos[key];return p?'<img class="'+cls+'" src="'+esc(p.local||p.url)+'" data-photo="'+key+'" alt="'+esc(p.alt)+'" loading="lazy">':'';
}
function showModal(content){get('modal-content').innerHTML=content;get('modal-content').querySelector('h2').id='dialog-title';get('modal').showModal();get('close').focus();}
const mapSearches = {
 sandwich:'Sandwich Harbour, Namibia',
 leba:'Miradouro da Serra da Leba, Angola',
 tundavala:'Fenda da Tundavala, Angola',
 fish:'Fish River Canyon Main Viewpoint, Namibia'
};
function showPlace(id){
 const [name,tag,short,detail,point,source]=dests[id];
 const visitDetail=id==='etosha' && route==='airport' ? 'Pernottate a Namutoni, nel settore orientale del parco. Le pozze nei dintorni si visitano prima della chiusura dei cancelli.' : detail;
 const visitPoint=id==='etosha' && route==='airport' ? 'namutoni' : point;
 const mapUrl=mapSearches[id]?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(mapSearches[id]):placeMap(visitPoint);
 showModal(picture(id)+'<div class="modal-body"><span class="category">'+tag+'</span><h2 class="modal-title">'+name+'</h2><p>'+visitDetail+'</p><p>'+link('Apri la posizione in Google Maps',mapUrl)+'</p>'+(source?'<p>'+ref(source)+'</p>':'')+'</div>');
}
function choosePlan(id){edits={};minimal=false;get('minimum-result').textContent='';route=id;selected=[...presets[id].defaults];whole=id!=='friends';regional=false;expanded=false;saveState();render();get('presets').querySelector('[aria-pressed="true"]').focus();}
function showFuel(rows){
 const money = new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
 const items = rows.map(row=>{
   const rate=row.rate||dieselRates[row.country];
   const type=row.kind==='included'?'compresi nella stima del tour o trasferimento':'conteggiati nel carburante';
   return '<li><strong>'+rate.name+(row.people?' · in '+row.people:'')+'</strong> · '+fmt.format(row.km)+' km · circa '+
     Math.round(row.litres)+' l per il veicolo · '+money.format(row.perPerson)+' per persona, '+type+
     '. '+link(rate.localPrice+'/l (circa '+money.format(rate.euro)+'/l)',rate.source)+'</li>';
 });
 get('fuel-details').innerHTML=(route==='upington' && !keetExit(selected)?'<p>Fino a Upington: 4×4 a gasolio, 12 l/100 km e spesa divisa in cinque. Dopo Upington: compatta a benzina a 7 l/100 km divisa in tre, oppure volo. Margine stradale del 15%.</p><ul>':'<p>Per il 4×4 diesel stimiamo 12 l/100 km, con il 15% di margine sui chilometri elencati per piste e deviazioni. Ogni tratta è divisa fra i viaggiatori presenti quel giorno. Per tour e trasferimenti con carburante incluso mostriamo la quota indicativa già coperta dal relativo budget.</p><ul>')+
   items.join('')+'</ul><p>Prezzi di riferimento del 23 novembre 2026. Il prezzo alla pompa può variare per località e data. I trasferimenti urbani senza distanza definita rientrano nel forfait locale.</p>';
}
function render(){
 activeLeg=null;
 const branch=activeBranch(route,selected);
 const exit=keetExit(selected);
 baseDays=composeDays(branch,edits,minimal);
 days=applyPossibilities(baseDays,picks);
 renderCatalog();
 renderComposer(branch);
 const splitIndex=days.findIndex(d=>d.splitFrom);
 const groupPlan=get('group-plan');
 if(route==='lubango'){
   groupPlan.textContent='A G1 volate in tre da Roma a Luanda con Air France, con 2 ore di scalo a Parigi. Siete in cinque da G1 a G'+splitIndex+'. A G'+(splitIndex+1)+' vi salutate a '+days[splitIndex].splitFrom+' e voi tre arrivate a Città del Capo.';
 }else if(splitIndex>=0){
   const first=days.findIndex(d=>d.groupDay===1);
   groupPlan.textContent='Roma → Parigi → Luanda in giornata con Air France, in 3. Dal G'+(first+1)+' al G'+splitIndex+' siete in 5 (11 giorni insieme). Al G'+(splitIndex+1)+' la coppia inizia il rientro a Luanda da '+days[splitIndex].splitFrom+' e voi proseguite in 3.';
 }else if(route==='upington' && exit){
   const drop=days.findIndex(d=>d.endCar);
   groupPlan.textContent='Per salutarvi a '+keetAirports[exit]+' l’undicesima sera, pernottate a Keetmanshoop entro il giorno '+(sharedTripDays-drop-1)+' insieme. Da lì proseguite in cinque fino a '+keetAirports[exit]+'. Poi la coppia riparte per Luanda e voi tre volate al Capo.';
 }else{
   groupPlan.textContent=route==='upington'?'La coppia vi accompagna a Upington. Questa estensione richiede di raggiungere Keetmanshoop entro il decimo giorno insieme e Upington entro l’undicesimo. Il giro via terra attuale arriva a Outjo quella sera.':'Circuito degli amici in Namibia · '+days.length+' giorni sul posto.';
 }

 get('presets').innerHTML=Object.entries(presets).map(([id,p])=>'<button class="preset" data-plan="'+id+'" aria-pressed="'+(route===id)+'"><span class="ico"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">'+icons[p.icon]+'</svg></span><span><b>'+p.name+'</b><small>'+p.summary+'</small></span><i class="radio" aria-hidden="true"></i></button>').join('');
 get('choices').parentElement.hidden=presets[route].options.length===0;
 get('choices').innerHTML=presets[route].options.map(k=>'<label><input type="checkbox" value="'+k+'" '+(selected.includes(k)?'checked':'')+'>'+options[k]+'</label>').join('');
 const legs=days.flatMap(d=>d.legs), roadLegs=legs.filter(l=>l.type==='road');
 const km=roadLegs.reduce((s,l)=>s+l.km,0), minutes=roadLegs.reduce((s,l)=>s+l.min,0);
 const budget=possibilityBudget(estimateBudget(route,selected,baseDays),baseDays,days,route,selected);
 get('trip-price').textContent=euro.format(budget.total)+(route==='upington'?' a persona · estensione':' stimati a persona')+(budget.pending.length?' + da quotare':'');
 get('trip-meta').textContent=(route==='lubango'?'Al Capo a G'+(splitIndex+1)+' · ':'')+days.length+' giorni · '+fmt.format(km)+' km su strada'+(route==='friends'?' · voli esclusi':'');
 get('budget-note').textContent=budget.note+(Object.keys(picks).length?' Per le visite aggiunte, le distanze sono stime su strada. Il carburante presuppone un veicolo disponibile; eventuali taxi, autisti e noleggi extra sono da quotare.':'')+(budget.pending.length?' Importi da quotare a parte: '+budget.pending.join(', ')+'.':'');
 showFuel(budget.fuel);
 get('budget-lines').innerHTML=budget.items.map(item=>'<div><dt>'+esc(item.label)+'</dt><dd>'+euro.format(item.amount)+'</dd></div>').join('')+
   '<div class="budget-total"><dt>Totale stimato per persona</dt><dd>'+euro.format(budget.total)+'</dd></div>';
 get('budget-sources').innerHTML=budgetSourcesHtml(route,selected);
 get('map-ferries').hidden=!legs.some(l=>l.type==='ferry');
 get('leg-select').innerHTML='<option value="">Panoramica della Namibia</option>'+
   (route==='friends'?'':'<option value="africa">Percorso in Africa australe</option><option value="all">Intero viaggio da '+(route==='upington'?'Keetmanshoop':'Roma')+'</option>')+days.flatMap((day,index)=>day.legs.map(leg=>{
   const value=legs.indexOf(leg);
   const metric=leg.type==='flight'?leg.time:leg.km+' km';
   return '<option value="'+value+'">G'+(index+1)+' · '+modeLabel(leg)+' · '+places[leg.a][0]+' → '+places[leg.b][0]+' · '+metric+'</option>';
 })).join('');
 const flightLegs=legs.filter(leg=>leg.type==='flight');
 get('map-flights').textContent=flightLegs.length?flightLegs.map(flightPath).join(' · '):'Nessun volo previsto';
 get('road-list').innerHTML=roadLegs.map(leg=>
   '<li><button type="button" data-road="'+legs.indexOf(leg)+'">'+places[leg.a][0]+' → '+places[leg.b][0]+' · '+fmt.format(leg.km)+' km'+(leg.guided?' · con guida':'')+'</button></li>'
 ).join('');
 get('map-roads').textContent=roadLegs.length+' tratte · '+fmt.format(km)+' km';
 get('stats').innerHTML=[[days.length,'giorni di viaggio'],[fmt.format(km)+' km','tratte stradali'],[hours(minutes),'ore su strada'],[flightLegs.length,'collegamenti aerei']].map(([n,title])=>'<div class="stat"><b>'+n+'</b><span>'+title+'</span></div>').join('');
 const used=new Set(days.flatMap(d=>d.sites));
 const stops=Object.keys(dests).filter(k=>used.has(k));
 get('cards').innerHTML=stops.map(id=>'<button class="card" data-place="'+id+'">'+picture(id)+'<span class="card-copy"><span class="category">'+dests[id][1]+'</span><h3>'+dests[id][0]+'</h3><small>'+dests[id][2]+'</small></span></button>').join('');
 get('place-count').textContent=stops.length+' destinazioni';
 get('plan-title').textContent=exit?'Da Keetmanshoop al Capo via '+keetAirports[exit]:selected.includes('roadSouth') ? 'Fino al Capo in auto via '+(days.some(d=>d.night==='Walvis Bay')?'Walvis Bay':'Windhoek') : route==='overland' && (selected.includes('flySouth') || selected.includes('flyLubango')) ? 'Da Luanda al Capo in auto e aereo' : presets[route].name;
 get('plan-note').textContent=(days.length-1)+' pernottamenti. '+(route==='upington'?'Estensione da Keetmanshoop a Città del Capo via '+(keetAirports[exit]||'Upington')+'. ':route==='friends'?'Circuito tratto dal PDF degli amici. Le modifiche selezionate si aggiungono al programma originale. ':route==='lubango'?'Arrivo a Luanda a G1. Tre giorni interi di predicazione a Lubango. Il soggiorno al Capo e il volo di ritorno seguono la giornata di arrivo selezionata. ':'Partenza e rientro a Roma. Le giornate con la congregazione, le soste e le giornate aggiunte sono riportate qui sotto. ' )+'I tempi su strada sono indicativi. Le singole tratte riportano la fonte o la dicitura «Stima di itinerario». Aggiungete soste, safari liberi, trasferimenti locali non elencati e attese alla frontiera.'+(['friends','overland','upington'].includes(route)?'':' Le uscite a scelta a Robben Island o nei vigneti sono escluse dai chilometri su strada.');
 get('timeline').innerHTML=days.map((d,i)=>{
   const totals=d.legs.filter(l=>l.type==='road').reduce((s,l)=>s+l.km,0);
   const legText=d.legs.map(l=>'<div class="leg"><strong>'+places[l.a][0]+' → '+places[l.b][0]+'</strong><span>'+(l.type==='road'?modeLabel(l)+' · '+l.km+' km · '+hours(l.min):l.type==='ferry'?'Traghetto · '+l.km+' km · '+l.time:'Aereo · '+l.time+' · circa '+flightDistance(l))+'</span>'+(l.type==='road'?travelLink(l)+' '+(l.sourceUrl?link(sources[l.source][0],l.sourceUrl):l.source?ref(l.source):'<span>Stima di itinerario</span>'):'')+'</div>').join('');
   return '<details class="day" '+(expanded?'open':'')+'><summary><span class="daynum">G '+String(i+1).padStart(2,'0')+'</span>'+(d.splitFrom?'La coppia riparte · ':'')+d.title+(totals?'<span class="day-dist">'+fmt.format(totals)+' km</span>':'')+'</summary><div class="day-body"><p><strong>'+d.people+' viaggiatori</strong>'+(d.groupDay?' · Giorno '+d.groupDay+' di '+(route==='lubango'?splitIndex:sharedTripDays)+' con la coppia':'')+'</p>'+(d.splitFrom?'<p>Da '+esc(d.splitFrom)+' la coppia parte per Luanda. Le tratte seguenti sono quelle di voi tre.</p>':'')+'<p>'+d.body+'</p>'+(d.additions.length?'<p><strong>Scelte per questo giorno</strong> · '+d.additions.map(a=>esc(optionalPlaces[a.id].label)).join(', ')+'</p>':'')+legText+'<p><strong>'+((i===days.length-1)?'Arrivo':'Notte')+'</strong> · '+(d.stayOption||d.night)+'</p></div></details>';
 }).join('');
 get('expand').textContent=expanded?'Comprimi tutti':'Espandi tutti';
 drawMap();
}
// Zoom a tapped group far enough to separate nearby stops while keeping its extent on screen.
function clusterView(ids, xy, width, height) {
 const points=ids.map(xy);
 const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
 const left=Math.min(...xs), right=Math.max(...xs), top=Math.min(...ys), bottom=Math.max(...ys);
 let closest=Infinity;
 for(let i=0;i<points.length;i++){
   for(const [x,y] of points.slice(i+1)){
     closest=Math.min(closest,Math.hypot(points[i][0]-x,points[i][1]-y));
   }
 }
 const fit=Math.min(width*.72/Math.max(right-left,1),height*.72/Math.max(bottom-top,1));
 return {x:(left+right)/(2*width),y:(top+bottom)/(2*height),factor:Math.max(2,Math.min(fit,64/closest))};
}

const mapZoom = setupMapZoom(get('map'), () => drawMap(true));
// Group projected markers in screen space so their visible circles always clear one another.
function stopMarkers(nodes, xy) {
 const markers=nodes.map(id=>{
   const [x,y]=xy(id);
   return {ids:[id], x, y, radius:10};
 });
 while(true){
   let pair=null, nearest=Infinity;
   for(let i=0;i<markers.length;i++){
     const a=markers[i];
     for(let j=i+1;j<markers.length;j++){
       const b=markers[j], distance=Math.hypot(a.x-b.x,a.y-b.y);
       if(distance<Math.max(44,a.radius+b.radius+4) && distance<nearest){
         pair=[i,j]; nearest=distance;
       }
     }
   }
   if(!pair)return markers;
   const [i,j]=pair, a=markers[i], b=markers[j];
   const weight=b.ids.length/(a.ids.length+b.ids.length);
   markers[i]={ids:a.ids.concat(b.ids),x:a.x+(b.x-a.x)*weight,y:a.y+(b.y-a.y)*weight,radius:16};
   markers.splice(j,1);
 }
}

function drawMap(zoomOnly=false){
 const legs=days.flatMap(d=>d.legs),full=whole&&route!=='friends';
 // The Namibia overview excludes the cross-border transfer and local drives in Angola and South Africa.
 const inNamibia=id=>!['upington','augrabies'].includes(id) && places[id][2]<-17 && places[id][2]>-29.1;
 get('leg-select').value=activeLeg!==null?String(activeLeg):full?'all':regional?'africa':'';
 const shown=activeLeg!==null?[legs[activeLeg]]:full?legs:regional?legs.filter(l=>l.a!=='rome'&&l.b!=='rome'):legs.filter(l=>l.type==='road' && inNamibia(l.a) && inNamibia(l.b));
 const visibleVisits=activeLeg===null ? days.flatMap(d=>d.points).filter(id=>full || regional || inNamibia(id)) : [];
 const routeNodes=new Set([...shown.flatMap(l=>[l.a,...l.via,l.b]),...visibleVisits]);
 const possible=showPossibilities && activeLeg===null?catalogPlaces().filter(opt=>full || regional || opt.country==='NA'):[];
 const nodes=[...new Set([...routeNodes,...possible.map(opt=>opt.point)])];
 if(!nodes.length){
   get('map').replaceChildren();
   get('map-info').textContent='Nessuna tratta in questa vista. Seleziona Africa australe o Intero viaggio.';
   get('cluster-hint').hidden=true;
   return;
 }
 const W=mapWidth,H=W<540?285:365,cos=.92;
 const xs=nodes.map(k=>places[k][1]),ys=nodes.map(k=>places[k][2]);
 const padX=Math.min(.7,Math.max(.01,(Math.max(...xs)-Math.min(...xs))*.12));
 const padY=Math.min(.65,Math.max(.01,(Math.max(...ys)-Math.min(...ys))*.12));
 const minX=Math.min(...xs)-padX,maxX=Math.max(...xs)+padX,minY=Math.min(...ys)-padY,maxY=Math.max(...ys)+padY;
 const camera = mapZoom.viewport([route,selected.join(','),nodes.join(','),whole,regional,activeLeg].join('|'));
 const scale=camera.level*Math.min((W-95)/((maxX-minX)*cos),(H-26)/(maxY-minY));
 const point=(lon,lat)=>[(lon-(maxX+minX)/2)*scale*cos+W*(camera.offsetX+camera.level/2),((maxY+minY)/2-lat)*scale+H*(camera.offsetY+camera.level/2)];
 const xy=id=>point(places[id][1],places[id][2]);
 const svg=get('map');svg.setAttribute('viewBox','0 0 '+W+' '+H);
 svg.setAttribute('aria-label','Percorso '+presets[route].name+'. Scegli un punto o una tratta per i dettagli.');
 const parts=['<title>Itinerario in Africa australe</title><rect width="100%" height="100%" fill="#d8e4e7"/>'];
 for(const f of geography.features){const geom=f.geometry;const polys=geom.type==='Polygon'?[geom.coordinates]:geom.coordinates;
   const d=polys.map(poly=>poly.map(ring=>ring.map(([x,y],i)=>(i?'L':'M')+point(x,y).map(z=>z.toFixed(1)).join(' ')).join(' ')+'Z').join(' ')).join(' ');
   parts.push('<path d="'+d+'" fill="'+(f.properties.iso3==='NAM'?'#ece3ce':'#f0ece0')+'" stroke="#bdb8a8" stroke-width="1.1"/>');
 }
 if(satellite){const [x,y]=point(5,-1);parts.push('<image href="./assets/southern-africa-satellite.webp" x="'+x+'" y="'+y+'" width="'+35*scale*cos+'" height="'+37*scale+'" preserveAspectRatio="none"/>');}
 for(const x of [10,15,20,25,30]){const [px]=point(x,0);parts.push('<line x1="'+px+'" x2="'+px+'" y1="0" y2="'+H+'" stroke="#7d938822" stroke-dasharray="3 5"/>');}
 for(const [txt,x,y] of [['NAMIBIA',18.1,-24.5],['ANGOLA',16,-12.5],['BOTSWANA',23.7,-23.4],['SUDAFRICA',23,-30.2],['Oceano Atlantico',10.3,-22.9]]){const [a,b]=point(x,y);parts.push('<text class="'+(txt.includes(' ')?'ocean-label':'map-country')+(satellite?' satellite':'')+'" x="'+a+'" y="'+b+'" text-anchor="middle">'+txt+'</text>');}
 const drawn=new Set();
 shown.forEach((l,i)=>{const pts=[l.a,...l.via,l.b].map(xy).map(p=>p.join(',')).join(' ');const isAir=l.type==='flight';
 parts.push('<polyline points="'+pts+'" fill="none" stroke="'+(isAir?'#2b607a':l.type==='ferry'?'#52577d':'#974627')+'" stroke-width="'+(isAir?2:3)+'" '+(isAir?'stroke-dasharray="6 5"':l.type==='ferry'?'stroke-dasharray="2 4"':'')+' stroke-linejoin="round"/>');
 const tag=l.type+'/'+l.a+'-'+l.b;if(!drawn.has(tag)){drawn.add(tag);parts.push('<polyline class="map-route" data-leg="'+i+'" tabindex="0" role="button" aria-label="'+modeLabel(l)+' · '+places[l.a][0]+' verso '+places[l.b][0]+'" points="'+pts+'" fill="none" stroke="transparent" stroke-width="12"/>');}});
 const itineraryStops=[...new Set(days.flatMap(d=>[...d.legs.flatMap(l=>[l.a,...l.via,l.b]),...d.points]))];
 const stopNumber=id=>itineraryStops.indexOf(id)+1;
 const possibleButtons=id=>possible.filter(p=>p.point===id).map(p=>'<button class="map-option" type="button" data-option="'+p.id+'">'+esc(p.label)+'</button>').join(' ');
 const markers=separateCloseStops(stopMarkers(nodes,xy),xy,W,H,camera.remainingZoom);
 for(const m of markers.filter(m=>m.anchorX!==undefined)){
   parts.push('<line x1="'+m.anchorX+'" y1="'+m.anchorY+'" x2="'+m.x+'" y2="'+m.y+'" stroke="#384e55" stroke-width="1.5" pointer-events="none"/>');
 }
 // Reserve the full marker footprint before choosing a place for any text.
 const labels=markers.map(({x,y,radius:r})=>[x-r-2,y-r-2,x+r+2,y+r+2]);
 for(const marker of markers){
   const {x,y,ids}=marker;
   if(ids.length>1){
     const ordered=ids.slice().sort((a,b)=>stopNumber(a)-stopNumber(b));
     const target=clusterView(ordered,xy,W,H);
     const hasOptions=ordered.some(id=>!routeNodes.has(id));
     const onlyOptions=ordered.every(id=>!routeNodes.has(id));
     const title=ordered.length+' luoghi vicini: '+ordered.map(id=>places[id][0]).join(', ');
     parts.push('<g class="map-point map-cluster'+(onlyOptions?' optional-cluster':'')+(hasOptions?' with-options':'')+'" role="button" tabindex="0" data-stops="'+ordered.join(',')+'" data-x="'+target.x+'" data-y="'+target.y+'" data-factor="'+target.factor+'" aria-label="'+esc(title)+'"><title>'+esc(title)+'</title><circle cx="'+x+'" cy="'+y+'" r="15"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle">×'+ids.length+'</text></g>');
     continue;
   }
   const id=ids[0], number=stopNumber(id);
   const name=id==='aus'&&selected.includes('split')?'Aus · notte':places[id][0], len=name.length*6.7+4;
   const spots=[[13,-8],[13,16],[-len-13,-7],[-len-13,18],[9,-20],[9,32]];
   if(marker.anchorX!==undefined)spots.unshift([-len/2,-28],[-len/2,34],[25,4],[-len-25,4]);
   const loc=spots.find(([dx,dy])=>{
     const l=x+dx,t=y+dy-11;
     return l>=1 && l+len<W-2 && t>=1 && t+13<H && labels.every(r=>l+len<r[0]||l>r[2]||t+13<r[1]||t>r[3]);
   });
   if(loc){
     const [dx,dy]=loc;
     labels.push([x+dx,y+dy-11,x+dx+len,y+dy+2]);
     parts.push('<text class="map-label" x="'+(x+dx)+'" y="'+(y+dy)+'">'+esc(name)+'</text>');
   }
   const touchTarget='<rect x="'+(x-22)+'" y="'+(y-22)+'" width="44" height="44" fill="transparent"/>';
   if(!routeNodes.has(id)){
     parts.push('<g class="map-point optional-pin" tabindex="0" role="button" data-point="'+id+'" aria-label="Possibilità · '+esc(name)+'"><title>'+esc(name)+'</title>'+touchTarget+'<circle cx="'+x+'" cy="'+y+'" r="10"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle">+</text></g>');
     continue;
   }
   parts.push('<g class="map-point" tabindex="0" role="button" data-point="'+id+'" aria-label="Tappa '+number+' '+esc(name)+'"><title>'+esc(name)+'</title>'+touchTarget+'<circle cx="'+x+'" cy="'+y+'" r="9" fill="#974627" stroke="#fff8e8" stroke-width="2"/><text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle">'+number+'</text></g>');
 }
 // Put distances on the diagram where labels can clear both towns and other distances.
 const labelledRoads=new Set();
 for(const leg of shown.filter(leg=>leg.type==='road')){
   const key=[leg.a,leg.b].sort().join('-');
   if(labelledRoads.has(key))continue;
   const path=[leg.a,...leg.via,leg.b].map(xy);
   const longest=path.slice(1).map((end,i)=>({start:path[i],end,length:Math.hypot(end[0]-path[i][0],end[1]-path[i][1])}))
     .sort((a,b)=>b.length-a.length)[0];
   if(longest.length<40)continue;
   const x=(longest.start[0]+longest.end[0])/2,y=(longest.start[1]+longest.end[1])/2;
   const km=fmt.format(leg.km)+' km',half=km.length*3.4+4;
   if(x-half<0 || x+half>W || y<12 || y>H-12)continue;
   if(labels.some(([a,b,c,d])=>x+half>a && x-half<c && y+9>b && y-9<d))continue;
   labels.push([x-half,y-9,x+half,y+9]);labelledRoads.add(key);
   parts.push('<g class="distance-tag" aria-hidden="true"><rect x="'+(x-half)+'" y="'+(y-8)+'" width="'+(half*2)+'" height="16" rx="4"/><text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle">'+km+'</text></g>');
 }
 get('cluster-hint').hidden=!markers.some(m=>m.ids.length>1 && m.x>=0 && m.x<=W && m.y>=0 && m.y<=H);
 svg.innerHTML=parts.join('');
 if(zoomOnly)return;
 const legInfo=leg=>{
   const endpoints='<b>'+places[leg.a][0]+' → '+places[leg.b][0]+'</b>';
   if(leg.type==='ferry')return endpoints+' · Traghetto · '+leg.km+' km · '+leg.time;
   if(leg.type==='flight')return endpoints+' · Aereo · '+leg.time+' · circa '+flightDistance(leg);
   return endpoints+' · '+modeLabel(leg)+' · '+fmt.format(leg.km)+' km · '+hours(leg.min)+' · '+
     travelLink(leg);
 };
 svg.onclick=e=>{
   const hit=e.target.closest('[data-point],[data-leg],[data-stops]');
   if(!hit)return;
   if(hit.dataset.stops){
     const ids=hit.dataset.stops.split(',');
     svg.focus({preventScroll:true});
     mapZoom.zoomTo({x:Number(hit.dataset.x),y:Number(hit.dataset.y)},Number(hit.dataset.factor));
     get('map-info').innerHTML='<b>Luoghi del gruppo</b><ul>'+ids.map(id=>'<li>'+(routeNodes.has(id)?stopNumber(id)+' · ':'')+link(places[id][0],placeMap(id))+' '+possibleButtons(id)+'</li>').join('')+'</ul>';
   }else if(hit.dataset.point){
     const id=hit.dataset.point;
     const options=possible.filter(p=>p.point===id);
     if(!routeNodes.has(id) && options.length===1){selectCatalog(options[0].id);return;}
     const dayIndex=days.findIndex(day=>(activeLeg===null && day.points.includes(id)) || day.legs.some(leg=>
       (activeLeg===null || leg===legs[activeLeg]) && [leg.a,...leg.via,leg.b].includes(id)));
     get('map-info').innerHTML='<b>'+places[id][0]+'</b>'+(dayIndex>=0?' · Giorno '+(dayIndex+1):' · Luogo possibile')+' · '+link('Apri in Maps',placeMap(id))+' '+possibleButtons(id);
   }else{
     activeLeg=legs.indexOf(shown[Number(hit.dataset.leg)]);
     get('leg-select').value=String(activeLeg);
     get('leg-select').focus({preventScroll:true});
     drawMap();
   }
 };
 get('map-info').onclick=e=>{const button=e.target.closest('[data-option]');if(button)selectCatalog(button.dataset.option);};
 svg.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}};
 get('map-info').innerHTML=activeLeg!==null?legInfo(legs[activeLeg]):
   (full?'Intero viaggio':regional?'Africa australe':'Tratte in Namibia')+' · '+shown.length+' collegamenti. Seleziona una tratta per distanza e dettagli.';
 get('scope').disabled=route==='friends' && activeLeg===null;get('scope').textContent=activeLeg!==null?'Panoramica':full?'Solo Namibia':'Intero viaggio';get('scope').setAttribute('aria-pressed',String(full));
 get('sat').setAttribute('aria-pressed',String(satellite));
}
function renderGuides(){
 const guides = [
   ['Voli e budget', 'Nel <a href="#budget">budget del percorso</a> trovate i voli previsti e la quota a persona. Confrontate le offerte sulle stesse date, includendo bagaglio da stiva, scali e trasferimenti. Per i voli regionali controllate anche il giorno della settimana e l’aeroporto.'],
   ['Un 4×4 per cinque persone', 'Asco pubblica una categoria Hilux da campeggio per 3–5 persone. Il prezzo cambia dal 15 marzo 2027. Chiedete la disposizione dei letti, lo spazio bagagli e il costo di franchigia ridotta e riconsegna in altra città. Nel percorso via Lubango concordate i trasferimenti sui due lati del confine. <a href="#budget">Vedi la quota noleggio</a>. '+ref('rate')+' · '+ref('oneway')],
   ['Campeggi e ingressi', 'Da novembre 2026 a giugno 2027 il campeggio costa 460 N$ a persona a notte a Okaukuejo e 670 N$ a Sesriem. Per Etosha, Namib-Naukluft, Waterberg e /Ai-/Ais, il tariffario vigente da aprile 2026 indica 280 N$ al giorno per adulto internazionale extra-africano, più 60 N$ per veicolo immatricolato in Namibia fino a dieci posti. Verificate la tariffa prima dell’ingresso. '+ref('park')+' · '+ref('sesriem')+' · '+link('Ingressi e orari dei parchi','https://www.nwr.com.na/park-entrance-and-conservation-fees-2/')],
   ['Guida su sterrato', 'In Namibia si guida a sinistra. Per chi ha una patente italiana la Farnesina indica la patente internazionale oppure la patente italiana con traduzione inglese autenticata da ambasciata o consolato. Nella stagione delle piogge chiedete al campo quali piste sono aperte e prevedete il rientro con luce. '+ref('safety')],
   ['Frontiere e salute', 'Per adulti con passaporto italiano, la Namibia richiede un visto. La Farnesina indica fra i valichi abilitati all’arrivo anche Oshikango. Per la tratta Angola–Namibia verificate con il centro vaccinale il certificato per la febbre gialla richiesto a chi arriva da un Paese a rischio. Ricontrollate requisiti, scali e validità del passaporto prima della partenza. '+ref('namvisa')+' · '+ref('safety')+' · '+link('Farnesina · Sudafrica','https://www.viaggiaresicuri.it/find-country/country/ZAF')],
   ['Visita in Angola', 'Con passaporto italiano, l’esenzione dal visto turistico angolano copre fino a 30 giorni consecutivi per ingresso e 90 giorni l’anno. Per le giornate di predicazione chiedete al consolato quale titolo d’ingresso occorra. Per la visita alla Betel di Talatona prenotate online almeno una settimana prima. '+link('Farnesina · Angola','https://www.viaggiaresicuri.it/find-country/country/AGO')+' · '+ref('betel')]
 ];
 get('guides').innerHTML=guides.map(([title,body])=>'<details><summary>'+title+'</summary><p>'+body+'</p></details>').join('');
}
function renderComposer(current) {
 const scope=tripScope(route);
 const span=changeableDays(current,baseDays);
 const stop=get('extend-stop'),previous=stop.selectedOptions[0]?.dataset.stop;
 stop.innerHTML=Array.from(span.add.keys()).sort((a,b)=>a-b).map(i=>'<option value="'+i+'" data-stop="'+baseDays[i].token+'">Dopo G'+(i+1)+' · '+esc(baseDays[i].night)+'</option>').join('');
 const match=Array.from(stop.options).find(o=>o.dataset.stop===previous);
 if(match)stop.value=match.value;
 get('extend-plan').hidden=!span.add.size;
 get('extend-hint').textContent=route==='lubango'?'Prima del Capo puoi aggiungere soste compatibili con i tre giorni di predicazione e l’arrivo entro G12. Dopo l’arrivo puoi prolungare il soggiorno.':'Ogni giorno aggiunto include una notte nella località scelta.';
 get('lubango-fields').hidden=route!=='lubango';
 if(route==='lubango'){
   get('lubango-selects').innerHTML=lubangoFields.map((field,i)=>{
     const disabled=selected[0].startsWith('air') && (i===1||i===2);
     return '<label>'+field.label+'<select data-lubango="'+i+'" '+(disabled?'disabled':'')+'>'+ (disabled?'<option>Si vola direttamente a Lubango</option>':Object.entries(field.values).map(([id,name])=>'<option value="'+id+'" '+(selected[i]===id?'selected':'')+'>'+name+'</option>').join(''))+'</select></label>';
   }).join('');
   const first=days.findIndex(d=>d.lubangoService)+1;
   get('lubango-dates').textContent='Predicazione a Lubango da G'+first+' a G'+(first+2)+'. Arrivo previsto al Capo a '+selected[4].toUpperCase()+'. Voli e disponibilità da verificare sulle date effettive.';
 }
 get('own-car-label').hidden=scope!=='full';
 get('own-car').checked=ownCar;
 get('minimum-scope').textContent=scope==='full'?'Confronta i viaggi completi da Roma a Roma, con 11 giorni insieme.':scope==='lubango'?'Confronta le stime per arrivare al Capo a '+current.choices[4].toUpperCase()+', mantenendo i tre giorni a Lubango.':scope==='upington'?'Confronta le varianti da Keetmanshoop a Città del Capo.':'Confronta le varianti del circuito namibiano degli amici.';
 let candidates=branches.filter(b=>tripScope(b.id)===scope);
 let firstChoice=-1;
 const totals=new Map();
 function candidateTotal(b){
   if(!totals.has(b)){
     const plan=composeDays(b,edits,minimal);
     const total=selectedTripPrice(b,plan);
     totals.set(b,total===null?'Visite da riassegnare':euro.format(total)+' · totale a persona');
   }
   return totals.get(b);
 }
 const markup=days.map((d,i)=>{
   const index=d.baseIndex;
   const base=d.extra ? baseDays[i] : current.base[index];
   const variants=d.extra ? [] : continuations(current,index,candidates);
   if(firstChoice<0 && variants.length>1)firstChoice=i;
   if(!d.extra)candidates=candidates.filter(b=>b.keys[index]===current.keys[index]);
   const label=travelLabel(base);
   const alternatives=['road','flight'].map(type=>{
     const matching=variants.filter(b=>b.base[index].legs[0]?.type===type);
     return matching.find(b=>b===current) || matching.find(b=>b.id===current.id) || matching[0];
   });
   const compare=alternatives.every(Boolean)?'<div class="mode-compare" role="group" aria-label="Auto o aereo, giorno '+(i+1)+'">'+alternatives.map((b,j)=>{
     const mode=j?'Aereo':'Auto';
     return '<button type="button" data-travel="'+branches.indexOf(b)+'" data-at="'+i+'" aria-pressed="'+(b===current)+'"><strong>'+mode+'</strong><span>'+esc(branchLabel(b,index).replace(/^(Auto|Aereo) · /,''))+'</span><small>'+candidateTotal(b)+'</small></button>';
   }).join('')+'</div>':'';

   const transport=variants.length>1 ? '<select aria-label="Tragitto del giorno '+(i+1)+'" data-branch-day="'+i+'">'+variants.map(b=>{
     const alt=b.base[index], name=branchLabel(b,index);
     const duplicate=variants.some(other=>other!==b && branchLabel(other,index)===name);
     return '<option value="'+branches.indexOf(b)+'" '+(b===current?'selected':'')+'>'+esc(name+(duplicate?' · '+alt.title:''))+'</option>';
   }).join('')+'</select>' : '<strong>'+esc(!d.capeChoice && base.legs.length && base.legs[0].a!==base.legs.at(-1).b?label:'Sul posto · '+(i===0 && route==='friends'?'Windhoek':base.night))+'</strong>';
   const checks=(id,label,on)=>'<label class="visit-check"><input data-edit="'+esc(id)+'" type="checkbox" '+(on?'checked':'')+'>'+esc(label)+'</label>';
   let activity;
   if(d.capeChoice){
     activity='<select aria-label="Attività al Capo del giorno '+(i+1)+'" data-edit="'+d.token+'">'+Object.entries(capeActivities).map(([id,name])=>'<option value="'+id+'" '+(d.capeChoice===id?'selected':'')+'>'+name+'</option>').join('')+'</select>';
     if(d.capeChoice==='peninsula') activity+=checks(d.token+'.point','Cape Point',d.capePoint)+checks(d.token+'.boulders','Boulders Beach',d.boulders);
   }else if(d.visits.length){
     activity=d.visits.map(v=>checks(d.token+'.'+v.id,v.label,v.on)).join('');
   }else{
     activity='<span>'+esc(base.agenda || (base.legs.length?'Trasferimento':base.title))+'</span>';
   }
   if(d.additions.length)activity+='<ul class="day-additions">'+d.additions.map(a=>'<li>'+esc(optionalPlaces[a.id].label)+(a.fee===null?' · da quotare':a.fee?' · '+euro.format(a.fee)+' a persona':' · senza supplemento visita')+'</li>').join('')+'</ul>';
   if(Object.values(optionalPlaces).some(opt=>optionAccess(baseDays,i,opt))){
     activity+='<button class="day-place" type="button" data-add-place="'+i+'">Aggiungi un luogo a G'+(i+1)+'</button>';
   }
   const km=d.legs.filter(l=>l.type==='road').reduce((n,l)=>n+l.km,0);
   const metric=[km?fmt.format(km)+' km in auto':'',...d.legs.filter(l=>l.type==='flight').map(l=>l.via.length?l.time:l.time+' in volo')].filter(Boolean).join(' · ');
   const stay=(span.add.has(i)?'<button type="button" class="day-place" data-extend="'+i+'">+ Un giorno qui</button>':'')+
     (span.remove.has(i)?'<button type="button" class="day-place" data-shorten="'+i+'">Rimuovi questo giorno</button>':'');
   let move='';
   if(i>0 && baseDays[i].legs.length){
     const choices=transferDateChoices(current,baseDays,i);
     if(choices.size>1){
       const options=Array.from(choices).sort(([a],[b])=>a-b).map(([date,choice])=>{
         return '<option value="'+date+'" '+(date===i+1?'selected':'')+'>G'+date+(choice.detail?' · '+esc(choice.detail):'')+'</option>';
       });
       const earlyFlight=i>2 && choices.has(3) && d.legs.some(l=>l.type==='flight' && l.a==='luanda' && l.b==='lubango');
       const shortcut=earlyFlight?'<button type="button" class="early-flight" data-early-flight="'+i+'">Anticipa a G3</button>':'';
       move='<label class="move-transfer">Sposta al giorno<select data-move="'+i+'" aria-label="Sposta '+esc(label)+' al giorno">'+options.join('')+'</select></label>'+shortcut+'<span class="move-result" role="status"></span>';
     }else if(!d.extra){
       move='<small class="move-limit">G'+(i+1)+' è l’unico giorno compatibile con queste tappe.</small>';
     }
   }
   return '<li class="compose-day"'+(firstChoice===i?' id="prima-scelta"':'')+'><div class="compose-date"><b>Giorno '+(i+1)+'</b><small>'+d.people+' persone'+(d.groupDay===(route==='lubango'?days.findIndex(day=>day.splitFrom):11)?' · ultimo giorno insieme':d.splitFrom?' · la coppia riparte':'')+'</small>'+stay+'</div>'+compare+'<div class="compose-columns"><div><span class="column-caption">Tragitto</span>'+transport+(metric?'<small>'+esc(metric)+'</small>':'')+move+'</div><div><span class="column-caption">Attività</span>'+activity+'</div></div></li>';
 });
 get('compose-days').innerHTML=markup.join('');
 get('jump-choice').hidden=firstChoice<2;
}
function updateComposition(control) {
 const focusAttribute=control.hasAttribute('data-edit')?'data-edit':'data-branch-day';
 const focusKey=control.getAttribute(focusAttribute);
 if(focusAttribute==='data-edit'){
   edits[focusKey]=control.type==='checkbox'?(control.checked?'1':'0'):control.value;
 }else{
   const branch=branches[Number(control.value)];
   route=branch.id; selected=[...branch.choices];
 }
 get('minimum-result').textContent='';
 saveState(); render();
 get('compose-days').querySelector('['+focusAttribute+'="'+CSS.escape(focusKey)+'"]')?.focus({preventScroll:true});
}
function moveTransfer(from,to){
 const choice=transferDateChoices(activeBranch(route,selected),baseDays,from).get(to);
 if(!choice || to===from+1)return;
 const label=travelLabel(baseDays[from]);
 selected=[...choice.branch.choices];
 Object.assign(edits,choice.changes);
 get('minimum-result').textContent='';
 saveState();render();
 const row=get('compose-days').children[to-1];
 const message=label+' spostato da G'+(from+1)+' a G'+to+'.';
 const status=row.querySelector('.move-result') || get('minimum-result');
 status.textContent=message;
 row.querySelector('[data-move]')?.focus({preventScroll:true});
 row.scrollIntoView({block:'nearest'});
}
get('compose-days').onchange=e=>{
 const control=e.target;
 if(control.hasAttribute('data-move'))moveTransfer(Number(control.dataset.move),Number(control.value));
 else updateComposition(control);
};
function resizePlan(index,adding){
 const options=changeableDays(activeBranch(route,selected),baseDays);
 const change=(adding?options.add:options.remove).get(index);
 if(!change)return;
 const location=baseDays[index].night;
 const removedVisits=!adding && days[index].additions.length;
 if(change.branch)selected=[...change.branch.choices];
 else edits[change.key]=String(change.count);
 saveState();render();
 const focusIndex=adding?index+1:Math.max(0,index-1);
 const nextStop=get('extend-stop').querySelector('option[value="'+focusIndex+'"]');
 if(nextStop)nextStop.selected=true;
 const row=get('compose-days').children[focusIndex];
 const message=adding?'Aggiunto G'+(index+2)+' a '+location+'.':'Rimosso G'+(index+1)+' a '+location+'.';
 get('minimum-result').textContent=message+' Il viaggio dura '+days.length+' giorni.'+(removedVisits?' Nel catalogo puoi riassegnare le visite del giorno rimosso.':'');
 row.tabIndex=-1;row.focus({preventScroll:true});row.scrollIntoView({block:'center'});
}
get('extend-plan').onsubmit=e=>{e.preventDefault();resizePlan(Number(get('extend-stop').value),true);};
get('compose-days').onclick=e=>{
 const extend=e.target.closest('[data-extend],[data-shorten]');
 if(extend){resizePlan(Number(extend.dataset.extend??extend.dataset.shorten),extend.hasAttribute('data-extend'));return;}
 const add=e.target.closest('[data-add-place]');
 if(add){selectCatalog(catalogId,baseDays[Number(add.dataset.addPlace)].token);return;}
 const early=e.target.closest('[data-early-flight]');
 if(early){moveTransfer(Number(early.dataset.earlyFlight),3);return;}
 const button=e.target.closest('[data-travel]');
 if(!button)return;
 const branch=branches[Number(button.dataset.travel)], index=button.dataset.at;
 route=branch.id;selected=[...branch.choices];saveState();render();
 get('compose-days').querySelector('[data-at="'+index+'"][aria-pressed="true"]')?.focus({preventScroll:true});
};
get('lubango-selects').onchange=e=>{
 const index=Number(e.target.dataset.lubango),value=e.target.value;
 const prior=selected;
 // Keep the other stops where possible. An earlier arrival can require the air connection.
 const weights=[32,16,8,4,2];
 const matching=branches.filter(b=>b.id==='lubango' && b.choices[index]===value);
 const score=b=>weights.reduce((sum,weight,i)=>sum+(b.choices[i]===prior[i]?weight:0),0)+(b.choices[5]===prior[5]?0.5:0);
 const best=matching.reduce((a,b)=>score(b)>score(a)?b:a);
 selected=[...best.choices];saveState();render();
 const changes=lubangoFields.flatMap((field,i)=>i!==index && prior[i]!==selected[i] && !(selected[0].startsWith('air') && (i===1||i===2))?[field.label+' · '+field.values[selected[i]]]:[]);
 get('minimum-result').textContent=changes.length?'Per rispettare il calendario cambia anche questa parte del viaggio. '+changes.join('. '):'';
 get('lubango-selects').querySelector('[data-lubango="'+index+'"]').focus({preventScroll:true});
};
get('own-car').onchange=e=>{ownCar=e.target.checked;get('minimum-result').textContent='';saveState();};
get('minimize').onclick=()=>{
 const shorterCape=edits['shorter-cape'] || '0';
 const custom=Object.keys(picks).length>0;
 const dateEdits=Object.fromEntries(Object.entries(edits).filter(([key])=>key==='luanda-shift'||key.endsWith('.stay')));
 const best=leastExpensive(tripScope(route),ownCar,route==='lubango'?selected[4]:null,shorterCape,custom?selectedTripPrice:null,dateEdits);
 if(!best){get('minimum-result').textContent='Nessuna combinazione confrontabile mantiene tutte le soste e le visite scelte.';return;}
 route=best.branch.id;selected=[...best.branch.choices];edits={...dateEdits,'shorter-cape':shorterCape};minimal=true;
 saveState();render();
 get('minimum-result').textContent='Combinazione più economica tra quelle disponibili · '+euro.format(best.total)+' stimati a persona. Puoi modificare qualsiasi scelta qui sotto.';
};

get('presets').onclick=e=>{const b=e.target.closest('[data-plan]');if(b)choosePlan(b.dataset.plan);};
get('choices').onchange=e=>{get('minimum-result').textContent='';const k=e.target.value,exit=keetExit(selected);selected=presets[route].options.filter(o=>o===k?e.target.checked:selected.includes(o));retainKeetExit(exit);saveState();render();get('choices').querySelector('[value="'+k+'"]').focus();};
get('cards').onclick=e=>{const b=e.target.closest('[data-place]');if(b)showPlace(b.dataset.place);};
get('road-list').onclick=e=>{
 const button=e.target.closest('[data-road]');
 if(!button)return;
 activeLeg=Number(button.dataset.road);
 drawMap();
 get('road-details').open=false;
 get('leg-select').focus({preventScroll:true});
 get('map-panel').scrollIntoView({block:'start'});
};
get('leg-select').onchange=e=>{
 const value=e.target.value;
 if(['','africa','all'].includes(value)){
   activeLeg=null;whole=value==='all';regional=value==='africa';saveState();
 }else activeLeg=Number(value);
 drawMap();
};
get('scope').onclick=()=>{if(activeLeg===null){whole=!whole;regional=false;}activeLeg=null;get('leg-select').value='';saveState();drawMap();};get('sat').onclick=()=>{satellite=!satellite;saveState();drawMap();};
get('expand').onclick=()=>{expanded=!expanded;get('timeline').querySelectorAll('details').forEach(d=>d.open=expanded);get('expand').textContent=expanded?'Comprimi tutti':'Espandi tutti';};
get('share').onclick=async()=>{saveState();try{await navigator.clipboard.writeText(location.href);get('share').textContent='Link copiato';setTimeout(()=>get('share').textContent='Condividi il piano',2000);}catch{showModal('<div class="modal-body"><h2 class="modal-title">Condividi il piano</h2><label>Link alle tappe scelte<input readonly value="'+esc(location.href)+'"></label></div>');get('modal').querySelector('input').select();}};
get('credits').onclick=()=>showModal('<div class="modal-body"><h2 class="modal-title">Fonti e fotografie</h2><p>Il circuito degli amici è ricostruito da NAMIBIA.pdf. Le proposte sono indicative per febbraio–marzo 2027. Le distanze sono arrotondate e le linee sulla mappa uniscono le località.</p><h3>Cartografia</h3><p>'+link('Natural Earth · confini di pubblico dominio','https://www.naturalearthdata.com/')+' · '+link('NASA Earth Observatory · Blue Marble, luglio 2004, Reto Stöckli/NASA GSFC','https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/')+'</p><h3>Fonti di viaggio</h3><ul>'+Object.keys(sources).map(k=>'<li>'+ref(k)+'</li>').join('')+'</ul><h3>Fotografie</h3><p>Le immagini sono ridimensionate e ritagliate nell’impaginazione.</p><ul>'+Object.values(photos).map(p=>'<li>'+link(p.title,p.source)+' · '+esc(p.author)+' · '+link(p.license,p.licenseUrl)+'</li>').join('')+'</ul></div>');
get('close').onclick=()=>get('modal').close();get('modal').onclick=e=>{if(e.target===get('modal'))get('modal').close();};
document.addEventListener('error',e=>{const el=e.target;if(el.tagName==='IMG'&&el.dataset.photo&&!el.dataset.retried){const p=photos[el.dataset.photo];if(p){el.dataset.retried='1';el.src=p.url;}}},true);
async function init(){
 readState();renderGuides();render();
 const [geo,images]=await Promise.allSettled(['./assets/geography.json','./assets/photos/credits.json'].map(async path=>{const res=await fetch(path);if(!res.ok)throw Error(path);return res.json();}));
 if(geo.status==='fulfilled')geography=geo.value;
 if(images.status==='fulfilled'){photos=images.value;const hero=photos.hero;if(hero){get('hero-photo').dataset.photo='hero';if(!get('hero-photo').getAttribute('src'))get('hero-photo').src=hero.local||hero.url;get('hero-caption').textContent='Duna 45 · Namib-Naukluft';}}
 // Enrich the current plan without resetting a selection made during loading.
 const selectedLeg=activeLeg;
 render();
 activeLeg=selectedLeg;
 drawMap();
 new ResizeObserver(entries=>{const width=Math.max(280,Math.round(entries[0].contentRect.width));if(width!==mapWidth){mapWidth=width;drawMap();}}).observe(document.querySelector('.map-stage'));
 window.addEventListener('popstate',()=>{readState();render();});
}
window.addEventListener('DOMContentLoaded',init);
