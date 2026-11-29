'use strict';
const get = id => document.getElementById(id);
const fmt = new Intl.NumberFormat('it-IT');
const hours = minutes => [Math.floor(minutes / 60) + ' h', minutes % 60 ? String(minutes % 60).padStart(2,'0') : ''].join(' ').trim();
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link = (label,url) => '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const ref = key => link(...sources[key]);
const dests = {
 etosha:['Etosha National Park','Safari','Le pozze e la savana di Okaukuejo.','Due albe al campo permettono di variare il percorso in base alla pioggia e agli avvistamenti. Safari autonomo sulle piste aperte, con soste solo nelle aree consentite.','etosha','park'],
 sandwich:['Sandwich Harbour','Costa','Una lingua di sabbia tra le dune e il mare.','Da Walvis Bay il tour guidato attraversa le saline e raggiunge le dune. Il passaggio in spiaggia dipende dalle maree. Prevedere mezza giornata.','walvis','harbor'],
 sossusvlei:['Deadvlei','Deserto','Acacie scure su un’antica piana di argilla.','Da Sesriem si entra nel Namib-Naukluft. Per il tratto finale in sabbia profonda potete usare la navetta. Lasciate tempo per la camminata dal parcheggio.','vlei','sesriem'],
 okonjima:['Okonjima','Riserva','Sulle tracce del leopardo con una guida.','La riserva è a sud di Otjiwarongo. Prenotate attività e sistemazione insieme. L’avvistamento del leopardo dipende dalla giornata.','okonjima','okonjima'],
 walvis:['Laguna di Walvis Bay','Costa','Saline, uccelli acquatici e luce dell’Atlantico.','Base per le escursioni a Sandwich Harbour e per il volo su Città del Capo. Le saline e la laguna sono due soste diverse.','walvis','harbor'],
 spitzkoppe:['Spitzkoppe','Granito','Un arco naturale nel massiccio di granito.','Il campo comunitario permette di vedere The Arch con la luce del tramonto. Per le pitture rupestri chiedete una guida alla reception.','spitz'],
 quiver:['Quivertree Forest','Botanica','Alberi faretra fra le rocce del sud.','Vicino a Keetmanshoop. Gli amici abbinano il bosco e le formazioni di dolerite del Giant’s Playground prima di proseguire verso Hobas.','quiver'],
 fish:['Fish River Canyon','Canyon','Belvedere sopra le anse del Fish River.','Il percorso degli amici visita il bordo del canyon dal settore di Hobas. La discesa nel canyon richiede condizioni e permessi specifici.','fish','south'],
 waterberg:['Waterberg','Altopiano','La parete rossa del plateau sopra la pianura.','Ultima notte del circuito degli amici. Tempo e accesso per i sentieri dipendono dal campo e dall’orario di arrivo.','waterberg'],
 sesriem:['Sesriem','Campeggio','La base per entrare tra le dune del Namib.','Sossus Oasis e Sesriem Campsite sono due alternative. Verificate gli orari di accesso al parco collegati al vostro campo.','sesriem','sesriem'],
 swakopmund:['Swakopmund','Costa','Una sosta sull’oceano tra deserto e laguna.','Sosta per carburante e viveri prima delle piste verso l’interno o di una notte a Walvis Bay.','swakop'],
 windhoek:['Windhoek','Città','La prima sosta per preparare il fuoristrada.','Controllate tenda, attrezzatura e bagagli con il noleggiatore. Il circuito degli amici prevede la prima notte a Urban Camp.','windhoek','rate'],
 luanda:['Luanda e Talatona','Angola','La città e la visita alla filiale in Angola.','La Betel si visita su prenotazione. Questo percorso assume che la base della congregazione sia nell’area di Luanda.','luanda','betel'],
 leba:['Serra da Leba','Angola','I tornanti tra l’altopiano e la pianura.','Uscita da Lubango sul versante verso Namibe. Tenete una giornata locale per abbinarla al belvedere di Tundavala.','lubango'],
 tundavala:['Tundavala','Angola','Il bordo dell’altopiano a ovest di Lubango.','Belvedere da raggiungere con condizioni di visibilità favorevoli e margine per il ritorno in città.','lubango'],
 cape:['Città del Capo','Sudafrica','Table Mountain, Boulders e la penisola.','Una giornata per la penisola, una per la città e una per Robben Island o i vigneti. Scegliete il giorno più limpido per la funivia.','cape','cape']
};
const icons={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',mountain:'<path d="M2 20 10 5l4 8 2-3 6 10H2Zm5-9 3 2 2-3"/>',route:'<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h8a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h8"/>',book:'<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14"/>'};
let photos={},geography={features:[]},route='safari',selected=[],days=[],satellite=false,whole=false,expanded=false;
let mapWidth=820;
function readState(){
 const q=new URLSearchParams(location.search);route=Object.hasOwn(presets,q.get('p'))?q.get('p'):'safari';
 satellite=q.get('sat')==='1';
 whole=route!=='friends'&&q.get('area')==='africa';
 selected=q.has('t')?presets[route].options.filter(k=>q.get('t').split(',').includes(k)):[...presets[route].defaults];
}
function saveState(){
 const u=new URL(location.href);u.searchParams.set('p',route);u.searchParams.set('t',selected.join(','));if(satellite)u.searchParams.set('sat','1');else u.searchParams.delete('sat');
 if(whole)u.searchParams.set('area','africa');else u.searchParams.delete('area');
 history.replaceState(null,'',u);
}
function mapsUrl(a,b,via=[]){
 const point=id=>places[id][2]+','+places[id][1];
 const q=new URLSearchParams({api:'1',origin:point(a),destination:point(b),travelmode:'driving'});
 if(via.length)q.set('waypoints',via.map(point).join('|'));
 return 'https://www.google.com/maps/dir/?'+q;
}
function placeMap(id){return 'https://www.google.com/maps/search/?api=1&query='+places[id][2]+','+places[id][1];}
function picture(key,cls='picture'){
 const p=photos[key];return p?'<img class="'+cls+'" src="'+esc(p.local||p.url)+'" data-photo="'+key+'" alt="'+esc(p.alt)+'" loading="lazy">':'';
}
function showModal(content){get('modal-content').innerHTML=content;get('modal').showModal();get('close').focus();}
const mapSearches = {
 sandwich:'Sandwich Harbour, Namibia',
 leba:'Miradouro da Serra da Leba, Angola',
 tundavala:'Fenda da Tundavala, Angola',
 fish:'Fish River Canyon Main Viewpoint, Namibia'
};
function showPlace(id){
 const [name,tag,short,detail,point,source]=dests[id];
 const mapUrl=mapSearches[id]?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(mapSearches[id]):placeMap(point);
 showModal(picture(id)+'<div class="modal-body"><span class="category">'+tag+'</span><h2 class="modal-title">'+name+'</h2><p>'+detail+'</p><p>'+link('Apri la posizione in Google Maps',mapUrl)+'</p>'+(source?'<p>'+ref(source)+'</p>':'')+'</div>');
}
function choosePlan(id){route=id;selected=[...presets[id].defaults];whole=false;expanded=false;saveState();render();get('presets').querySelector('[aria-pressed="true"]').focus();}
function render(){
 days=itinerary(route,selected);
 get('presets').innerHTML=Object.entries(presets).map(([id,p])=>'<button class="preset" data-plan="'+id+'" aria-pressed="'+(route===id)+'"><span class="ico"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">'+icons[p.icon]+'</svg></span><span><b>'+p.name+'</b><small>'+p.summary+'</small></span><i class="radio" aria-hidden="true"></i></button>').join('');
 get('choices').innerHTML=presets[route].options.map(k=>'<label><input type="checkbox" value="'+k+'" '+(selected.includes(k)?'checked':'')+'>'+options[k]+'</label>').join('');
 const legs=days.flatMap(d=>d.legs), roadLegs=legs.filter(l=>l.type==='road');
 const km=roadLegs.reduce((s,l)=>s+l.km,0), minutes=roadLegs.reduce((s,l)=>s+l.min,0);
 get('stats').innerHTML=[[days.length,'giorni di viaggio'],[fmt.format(km)+' km','tratte stradali'],[hours(minutes),'guida stimata'],[legs.length-roadLegs.length,'tratte aeree']].map(([n,title])=>'<div class="stat"><b>'+n+'</b><span>'+title+'</span></div>').join('');
 const used=new Set(days.flatMap(d=>d.sites));
 const stops=Object.keys(dests).filter(k=>used.has(k));
 get('cards').innerHTML=stops.map(id=>'<button class="card" data-place="'+id+'">'+picture(id)+'<span class="card-copy"><span class="category">'+dests[id][1]+'</span><h3>'+dests[id][0]+'</h3><small>'+dests[id][2]+'</small></span></button>').join('');
 get('place-count').textContent=stops.length+' destinazioni';
 get('plan-title').textContent=presets[route].name;
 get('plan-note').textContent=(days.length-1)+' pernottamenti. '+(route==='friends'?'Circuito tratto dal PDF degli amici. Le modifiche selezionate si aggiungono al programma originale. ':'Partenza e rientro a Roma. Cinque giorni con la congregazione e tre giornate intere a Città del Capo. ' )+'I tempi di guida sono indicativi. I dettagli di ogni tratta riportano la fonte disponibile o la dicitura «Stima di itinerario». Soste, giri safari, trasferimenti locali, attese di frontiera e ritiri auto si aggiungono.';
 get('timeline').innerHTML=days.map((d,i)=>{
   const totals=d.legs.filter(l=>l.type==='road').reduce((s,l)=>s+l.km,0);
   const legText=d.legs.map(l=>'<div class="leg"><strong>'+places[l.a][0]+' → '+places[l.b][0]+'</strong><span>'+(l.type==='road'?l.km+' km · '+hours(l.min):'Volo · '+l.time)+'</span>'+(l.type==='road'?link('Mappa stradale',mapsUrl(l.a,l.b,l.via))+' '+(l.source?ref(l.source):'<span>Stima di itinerario</span>'):'')+'</div>').join('');
   return '<details class="day" '+(expanded?'open':'')+'><summary><span class="daynum">G '+String(i+1).padStart(2,'0')+'</span>'+d.title+(totals?'<span class="day-dist">'+fmt.format(totals)+' km</span>':'')+'</summary><div class="day-body"><p>'+d.body+'</p>'+legText+'<p><strong>'+((i===days.length-1)?'Arrivo':'Notte')+'</strong> · '+d.night+'</p></div></details>';
 }).join('');
 get('expand').textContent=expanded?'Comprimi tutti':'Espandi tutti';
 drawMap();
}
function drawMap(){
 const legs=days.flatMap(d=>d.legs),full=whole&&route!=='friends';
 const shown=full?legs.filter(l=>l.a!=='rome'&&l.b!=='rome'):legs.filter(l=>l.type==='road' && l.a!=='lubango');
 const nodes=[...new Set(shown.flatMap(l=>[l.a,...l.via,l.b]))];
 if(!nodes.length)return;
 const W=mapWidth,H=W<540?285:365,cos=.92;
 const xs=nodes.map(k=>places[k][1]),ys=nodes.map(k=>places[k][2]);
 const minX=Math.min(...xs)-.7,maxX=Math.max(...xs)+.7,minY=Math.min(...ys)-.65,maxY=Math.max(...ys)+.65;
 const scale=Math.min((W-95)/((maxX-minX)*cos),(H-26)/(maxY-minY));
 const point=(lon,lat)=>[(lon-(maxX+minX)/2)*scale*cos+W/2,((maxY+minY)/2-lat)*scale+H/2];
 const xy=id=>point(places[id][1],places[id][2]);
 const svg=get('map');svg.setAttribute('viewBox','0 0 '+W+' '+H);
 svg.setAttribute('aria-label','Percorso '+presets[route].name+'. Scegli un punto o una tratta per i dettagli.');
 const parts=['<title>Itinerario in Africa australe</title><rect width="100%" height="100%" fill="#c8dcd9"/>'];
 for(const f of geography.features){const geom=f.geometry;const polys=geom.type==='Polygon'?[geom.coordinates]:geom.coordinates;
   const d=polys.map(poly=>poly.map(ring=>ring.map(([x,y],i)=>(i?'L':'M')+point(x,y).map(z=>z.toFixed(1)).join(' ')).join(' ')+'Z').join(' ')).join(' ');
   parts.push('<path d="'+d+'" fill="'+(f.properties.iso3==='NAM'?'#e9e5cd':'#e1e2cc')+'" stroke="#aeb39a" stroke-width="1.1"/>');
 }
 if(satellite){const [x,y]=point(5,-1);parts.push('<image href="./assets/southern-africa-satellite.webp" x="'+x+'" y="'+y+'" width="'+35*scale*cos+'" height="'+37*scale+'" preserveAspectRatio="none"/>');}
 for(const x of [10,15,20,25,30]){const [px]=point(x,0);parts.push('<line x1="'+px+'" x2="'+px+'" y1="0" y2="'+H+'" stroke="#7d938822" stroke-dasharray="3 5"/>');}
 for(const [txt,x,y] of [['NAMIBIA',18.1,-24.5],['ANGOLA',16,-12.5],['BOTSWANA',23.7,-23.4],['SUDAFRICA',23,-30.2],['Oceano Atlantico',10.3,-22.9]]){const [a,b]=point(x,y);parts.push('<text class="'+(txt.includes(' ')?'ocean-label':'map-country')+(satellite?' satellite':'')+'" x="'+a+'" y="'+b+'" text-anchor="middle">'+txt+'</text>');}
 const drawn=new Set();
 shown.forEach((l,i)=>{const pts=[l.a,...l.via,l.b].map(xy).map(p=>p.join(',')).join(' ');const isAir=l.type==='flight';
 parts.push('<polyline points="'+pts+'" fill="none" stroke="'+(isAir?'#3e7681':'#ac502f')+'" stroke-width="'+(isAir?2:3)+'" '+(isAir?'stroke-dasharray="6 5"':'')+' stroke-linejoin="round"/>');
 const tag=l.a+'-'+l.b;if(!drawn.has(tag)){drawn.add(tag);parts.push('<polyline class="map-route" data-leg="'+i+'" tabindex="0" role="button" aria-label="'+places[l.a][0]+' verso '+places[l.b][0]+'" points="'+pts+'" fill="none" stroke="transparent" stroke-width="12"/>');}});
 const labels=[];
 nodes.forEach((id,i)=>{const [x,y]=xy(id);const nm=id==='aus'&&selected.includes('split')?'Aus · notte':places[id][0],len=nm.length*6.7+4;
 const spots=[[12,-8],[12,16],[-len-12,-7],[-len-12,18],[9,-20],[9,32]];
 const loc=spots.find(([dx,dy])=>{const l=x+dx,t=y+dy-11;return l>=1 && l+len<W-2 && t>=1 && t+13<H && labels.every(r=>l+len<r[0]||l>r[2]||t+13<r[1]||t>r[3]) && nodes.every(other=>other===id||(()=>{const [ox,oy]=xy(other);return ox+7<l||ox-7>l+len||oy+7<t||oy-7>t+13;})());});
 if(loc){const [dx,dy]=loc;labels.push([x+dx,y+dy-11,x+dx+len,y+dy+2]);parts.push('<text class="map-label" x="'+(x+dx)+'" y="'+(y+dy)+'">'+nm+'</text>');}
 parts.push('<g class="map-point" tabindex="0" role="button" data-point="'+id+'" aria-label="Tappa '+(i+1)+' '+nm+'"><title>'+nm+'</title><circle cx="'+x+'" cy="'+y+'" r="9" fill="#a74b2a" stroke="#fff8e8" stroke-width="2"/><text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle">'+(i+1)+'</text></g>');});
 svg.innerHTML=parts.join('');
 svg.onclick=e=>{const g=e.target.closest('[data-point],[data-leg]');if(!g)return;
 if(g.dataset.point){const id=g.dataset.point;const d=days.findIndex(day=>day.legs.some(l=>l.b===id||l.via.includes(id)));get('map-info').innerHTML='<b>'+places[id][0]+'</b>'+(d>=0?' · Giorno '+(d+1):'')+' · '+link('Apri in Maps',placeMap(id));}
 else {const l=shown[Number(g.dataset.leg)];get('map-info').innerHTML='<b>'+places[l.a][0]+' → '+places[l.b][0]+'</b> · '+(l.type==='road'?fmt.format(l.km)+' km · '+hours(l.min)+' · '+link('Apri in Maps',mapsUrl(l.a,l.b,l.via)):'Volo · '+l.time);}
 };
 svg.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}};
 const lead=shown.find(l=>l.type==='road')||shown[0];
 get('map-info').innerHTML='<b>'+places[lead.a][0]+' → '+places[lead.b][0]+'</b> · '+(lead.type==='road'?fmt.format(lead.km)+' km · '+hours(lead.min):lead.time)+' <span> · Seleziona una tratta</span>';
 get('scope').disabled=route==='friends';get('scope').textContent=full?'Solo Namibia':'Africa australe';get('scope').setAttribute('aria-pressed',String(full));
 get('sat').setAttribute('aria-pressed',String(satellite));
}
function renderGuides(){
 const guides=[
 ['Voli e budget','Per il viaggio da Roma con Angola e Città del Capo, la stima iniziale per cinque adulti in sistemazioni condivise è di 2.650–4.100 € a persona per safari e oceano, 2.500–3.950 € per deserto e oceano, 2.600–4.500 € per il percorso via Lubango. Sono budget orientativi del piano base. Le deviazioni, la stagione e la disponibilità dei voli modificano il totale. Il circuito solo Namibia del PDF copre dieci giorni sul posto.'],
 ['Un 4×4 per cinque persone','Il listino Asco di inizio 2027 indica 93 € al giorno per un Hilux automatico attrezzato nella fascia 6–15 giorni. Confermate con l’operatore il quinto letto, lo spazio bagagli, la franchigia, gomme e vetri, conducente aggiuntivo e riconsegna. Per Angola e Namibia prevedete mezzi distinti. '+ref('rate')+' · '+ref('oneway')],
 ['Campeggi e safari','A Okaukuejo il campeggio pubblicato per il periodo costa 460 N$ a persona a notte, a Sesriem 670 N$. Gli ingressi al parco si aggiungono. A Etosha si guida sulle piste autorizzate e si rientra prima della chiusura dei cancelli. '+ref('park')+' · '+ref('sesriem')],
 ['Strade e stagione delle piogge','Controllate le condizioni delle piste al campo prima di partire. Prevedete acqua, carburante, margine per forature e arrivo con luce. In Namibia e Sudafrica la guida è a sinistra. '+ref('rain')+' · '+ref('safety')],
 ['Documenti e visita in Angola','Verificate i requisiti sul passaporto di ciascun viaggiatore, il certificato per la febbre gialla arrivando dall’Angola e le condizioni della patente. Per chi partecipa alla predicazione, concordare i requisiti con congregazione e consolato. La Betel di Talatona richiede la prenotazione. '+ref('namvisa')+' · '+ref('betel')+' · '+link('Farnesina · Angola','https://www.viaggiaresicuri.it/find-country/country/AGO')+' · '+link('Farnesina · Sudafrica','https://www.viaggiaresicuri.it/find-country/country/ZAF')]
 ];get('guides').innerHTML=guides.map(([t,b])=>'<details><summary>'+t+'</summary><p>'+b+'</p></details>').join('');
}
get('presets').onclick=e=>{const b=e.target.closest('[data-plan]');if(b)choosePlan(b.dataset.plan);};
get('choices').onchange=e=>{const k=e.target.value;selected=presets[route].options.filter(o=>o===k?e.target.checked:selected.includes(o));saveState();render();get('choices').querySelector('[value="'+k+'"]').focus();};
get('cards').onclick=e=>{const b=e.target.closest('[data-place]');if(b)showPlace(b.dataset.place);};
get('scope').onclick=()=>{whole=!whole;saveState();drawMap();};get('sat').onclick=()=>{satellite=!satellite;saveState();drawMap();};
get('expand').onclick=()=>{expanded=!expanded;get('timeline').querySelectorAll('details').forEach(d=>d.open=expanded);get('expand').textContent=expanded?'Comprimi tutti':'Espandi tutti';};
get('share').onclick=async()=>{saveState();try{await navigator.clipboard.writeText(location.href);get('share').textContent='Link copiato';setTimeout(()=>get('share').textContent='Condividi il piano',2000);}catch{showModal('<div class="modal-body"><h2 class="modal-title">Condividi il piano</h2><label>Link alle tappe scelte<input readonly value="'+esc(location.href)+'"></label></div>');get('modal').querySelector('input').select();}};
get('credits').onclick=()=>showModal('<div class="modal-body"><h2 class="modal-title">Fonti e fotografie</h2><p>Il circuito degli amici è ricostruito da NAMIBIA.pdf. Le proposte sono indicative per febbraio–marzo 2027. Le distanze sono arrotondate e le linee sulla mappa uniscono le località.</p><h3>Cartografia</h3><p>'+link('Natural Earth · confini di pubblico dominio','https://www.naturalearthdata.com/')+' · '+link('NASA Earth Observatory · Blue Marble, luglio 2004, Reto Stöckli/NASA GSFC','https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/')+'</p><h3>Fonti di viaggio</h3><ul>'+Object.keys(sources).map(k=>'<li>'+ref(k)+'</li>').join('')+'</ul><h3>Fotografie</h3><p>Le immagini sono ridimensionate e ritagliate nell’impaginazione.</p><ul>'+Object.values(photos).map(p=>'<li>'+link(p.title,p.source)+' · '+esc(p.author)+' · '+link(p.license,p.licenseUrl)+'</li>').join('')+'</ul></div>');
get('close').onclick=()=>get('modal').close();get('modal').onclick=e=>{if(e.target===get('modal'))get('modal').close();};
document.addEventListener('error',e=>{const el=e.target;if(el.tagName==='IMG'&&el.dataset.photo&&!el.dataset.retried){const p=photos[el.dataset.photo];if(p){el.dataset.retried='1';el.src=p.url;}}},true);
async function init(){
 readState();renderGuides();
 const [geo,images]=await Promise.allSettled(['./assets/geography.json','./assets/photos/credits.json'].map(async path=>{const res=await fetch(path);if(!res.ok)throw Error(path);return res.json();}));
 if(geo.status==='fulfilled')geography=geo.value;
 if(images.status==='fulfilled'){photos=images.value;const hero=photos.hero;if(hero){get('hero-photo').dataset.photo='hero';get('hero-photo').src=hero.local||hero.url;get('hero-caption').textContent='Duna 45 · Namib-Naukluft';}}
 render();
 new ResizeObserver(entries=>{const width=Math.max(280,Math.round(entries[0].contentRect.width));if(width!==mapWidth){mapWidth=width;drawMap();}}).observe(document.querySelector('.map-stage'));
 window.addEventListener('popstate',()=>{readState();render();});
}
init();
