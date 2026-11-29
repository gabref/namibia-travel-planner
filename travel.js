const places = {
  table: ["Funivia di Table Mountain",18.4039,-33.9483],
  robben: ["Robben Island",18.368,-33.807],
  paris: ["Parigi", 2.35, 48.86],
  rome: ["Roma", 12.25, 41.8],
  caboLedo: ["Praia de Cabo Ledo",13.22,-9.68],
  luanda: ["Luanda", 13.23, -8.84],
  windhoek: ["Windhoek", 17.08, -22.56],
  wdh: ["Windhoek · Aeroporto Hosea Kutako (WDH)", 17.4709, -22.4799],
  lubango: ["Lubango", 13.49, -14.92],
  ondangwa: ["Ondangwa", 15.96, -17.91],
  namutoni: ["Namutoni", 16.94, -18.81],
  etosha: ["Okaukuejo", 15.92, -19.18],
  halali: ["Halali", 16.47, -19.04],
  okonjima: ["Okonjima", 16.65, -20.86],
  walvis: ["Walvis Bay", 14.51, -22.96],
  swakop: ["Swakopmund", 14.53, -22.68],
  spitz: ["Spitzkoppe", 15.20142, -21.83873],
  cape: ["Città del Capo", 18.42, -33.93],
  sesriem: ["Sesriem", 15.8, -24.49],
  vlei: ["Parcheggio 4×4 Deadvlei", 15.29066, -24.74765],
  solitaire: ["Solitaire", 16.01, -23.89],
  quiver: ["Quivertree Forest", 18.23782, -26.48131],
  fish: ["Hobas", 17.71467, -27.6197],
  aus: ["Aus", 16.26, -26.67],
  betta: ["Betta", 16.42487, -25.38228],
  outjo: ["Outjo", 16.15, -20.11],
  waterberg: ["Waterberg Andersson Camp", 17.28928, -20.4826],
  otji: ["Otjiwarongo", 16.65, -20.46],
  omaruru: ["Omaruru", 15.948, -21.422],
  seeheim: ["Seeheim", 17.798, -26.825],
  leba: ["Serra da Leba", 13.23488, -15.07679],
  tundavala: ["Tundavala", 13.38196, -14.81709],
  boulders: ["Boulders Beach", 18.44943, -34.19567],
  capepoint: ["Cape Point", 18.4846, -34.35041],
  chapmans: ["Chapman’s Peak Drive", 18.3624, -34.0889],
  gate: ["King Nehale Gate", 16.74425, -18.50098],
  oshikango: ["Oshikango", 15.899, -17.397],
  sandwich: ["Sandwich Harbour", 14.482, -23.369],
  canyon: ["Belvedere del Fish River Canyon", 17.61099, -27.59616],
  giants: ["Giant’s Playground", 18.27249, -26.46625],
  borderEast: ["Frontiera Ariamsvlei–Nakop",19.998,-28.092],
  upington: ["Upington",21.243,-28.457],
  augrabies: ["Augrabies Falls Rest Camp",20.34,-28.593],
  sumbe: ["Sumbe", 13.844, -11.206],
  benguela: ["Benguela", 13.405, -12.579],
  mariental: ["Mariental",17.941,-24.626],
  maltahohe: ["Maltahöhe",16.982,-24.835],
  wvb: ["Aeroporto di Walvis Bay (WVB)",14.646,-22.98],
  keet: ["Keetmanshoop", 18.132, -26.576],
  noord: ["Noordoewer", 17.626, -28.684],
  springbok: ["Springbok", 17.884, -29.664],
  clan: ["Clanwilliam", 18.893, -32.182],
  fransch: ["Franschhoek", 19.12, -33.91],
  tsumeb: ["Tsumeb", 17.718, -19.248]
};
const sources = {
  aoRoutes:['Distanze sulla costa angolana','https://tuende.app/rotas/'],
  keetB1:['B1 tra Windhoek e Keetmanshoop','https://www.namibiareise.de/en/stages/windhoek-keetmanshoop/'],
  keetMariental:['Keetmanshoop–Mariental','https://www.rome2rio.com/s/Keetmanshoop/Mariental'],
  maltahoheRoad:['C19 da Mariental','https://www.namibweb.com/solitaire-namibia.htm'],
  solitaireRoad:['Maltahöhe–Solitaire','https://www.rome2rio.com/s/Maltah%C3%B6he/Solitaire'],
  wvbRoad:['Walvis Bay–aeroporto','https://www.rome2rio.com/s/Walvis-Bay/Walvis-Bay-Airport-WVB'],
  coastRoad:['VanTele · strada da Walvis Bay a Windhoek','https://mobility.vantele.com.na/routes/walvis-bay-to-windhoek/'],
  routing:['Calcolo del percorso · OSRM','https://project-osrm.org/'],
  osm:['Dati stradali © collaboratori OpenStreetMap · ODbL','https://www.openstreetmap.org/copyright'],
  deadvlei:['Accesso a Deadvlei e parcheggi','https://namibiaplus.com/destinations/deadvlei'],
  camps:['Distanze fra i campi di Etosha','https://etoshanationalpark.com.na/plan-your-visit/etosha-gates-distances-drive-times/'],
  harborKm:['Distanza indicativa e percorso secondo la marea','https://sandwichharbour.com/getting-to-sandwich-harbour/'],
  park:['Namibia Wildlife Resorts','https://www.nwr.com.na/resorts/okaukuejo-resort/'],
  lodge:['Indicazioni di Sossusvlei Lodge','https://www.sossusvleilodge.com/directions.html'],
  south:['Hobas–Aus via Seeheim','https://www.namibiareise.de/en/stages/fish-river-canyon-aus/'],
  dunes:['Aus–Sesriem via Betta','https://www.namibiareise.de/en/stages/aus-sesriem/'],
  etosha:['Accessi a Etosha Village','https://www.etosha-village.com/downloads/EtoshaVillage_factsheet.pdf'],
  okonjima:['Indicazioni di Okonjima','https://okonjima.com/directions/'],
  harbor:['Tour di Sandwich Harbour','https://www.sandwich-harbour.com/activities/half-day-sandwich-harbour-4x4-excursion/'],
  betel:['Prenotazione visita alla Betel','https://www.jw.org/it/testimoni-di-geova/visita-betel/angola/'],
  namvisa:['Portale visti della Namibia','https://eservices.mhaiss.gov.na/'],
  rate:['Noleggio 4×4 e attrezzatura','https://www.ascocarhire.com/rates-2027.html'],
  oneway:['Tariffe di riconsegna','https://www.advancedcarhire.com/one-way-fees/'],
  cape:['Ingressi SANParks 2026–27','https://www.sanparks.org/wp-content/uploads/2026/02/daily_conservation_fees_2026_27.pdf'],
  rain:['Guida su sterrato','https://caran.com.na/?page_id=408'],
  safety:['Farnesina · Namibia','https://www.viaggiaresicuri.it/find-country/country/NAM'],
  sesriem:['Sesriem Campsite','https://www.nwr.com.na/resorts/sesriem-campsite/'],
  roads:['Tappe stradali in Namibia','https://www.namibiareise.de/en/stages/']
};
const presets = {
  lubango:{name:'Tre giorni a Lubango e il Capo entro G12',summary:'Da Luanda in 4×4 o in aereo, poi al Capo a G10, G11 o G12',icon:'route',options:[],defaults:['air3','pass','skipMinistry','nam','g12']},
  safari:{name:'Etosha e la costa di Walvis Bay', summary:'Volo da Luanda a Windhoek, poi safari e costa in auto',icon:'sun',options:['leopard','granite','sandwich','roadSouth'],defaults:['leopard','sandwich']},
  desert:{name:'Le dune di Sossusvlei e Walvis Bay',summary:'Da Windhoek alla costa in auto via Sesriem e Deadvlei',icon:'mountain',options:['granite','sandwich','roadSouth'],defaults:['sandwich']},
  angola:{name:'Da Lubango a Etosha via terra',summary:'Volo da Luanda a Lubango, poi in auto oltre il confine',icon:'route',options:['leopard','coast','roadSouth'],defaults:[]},
  overland:{name:'Da Luanda a Città del Capo via terra',summary:'Tre Paesi in auto, con sosta a Etosha e voli solo da e per Roma',icon:'route',options:['extraSafari','winelands','flySouth','flyLubango'],defaults:['winelands']},
  airport:{name:'In cinque fino a Windhoek via Etosha',summary:'In auto da Luanda, poi volo diretto al Capo per voi tre',icon:'route',options:[],defaults:[]},
  upington:{name:'Da Keetmanshoop a Città del Capo',summary:'Confronta Upington, Windhoek e Walvis Bay per il tratto finale',icon:'route',options:['campDrive'],defaults:[]},
  friends:{name:'Il circuito da Windhoek a Etosha e ritorno',summary:'Il giro degli amici via Fish River Canyon, dune e Waterberg',icon:'book',options:['split','sandwich'],defaults:[]}
};
const options = {
  roadSouth:'Proseguire in auto fino al Capo invece di prendere il volo regionale',
  flyLubango:'Luanda → Lubango in aereo anziché in tre tappe su strada',
  flySouth:'Da Windhoek volo diretto per Città del Capo',
  campDrive:'Da Upington scegli l’auto con due notti in campeggio (alternativa al volo diretto)',
  extraSafari:'Una giornata di safari in più a Okaukuejo', winelands:'Escursione in auto a Franschhoek',
  leopard:'Tracking del leopardo a Okonjima', granite:'Una notte a Spitzkoppe',
  sandwich:'Escursione a Sandwich Harbour', split:'Spezzare Hobas–Sesriem ad Aus',coast:'Aggiungere la costa e uscire da Walvis Bay'
};
// Distanze arrotondate ricontrollate il 29 novembre 2026. I minuti sono margini
// di pianificazione per la guida e non includono visite, code o soste.
function road(a, b, km, min, source = 'routing', via = []) {
  const coordinates = [a, ...via, b].map(id => places[id].slice(1).join(',')).join(';');
  const sourceUrl = source === 'routing'
    ? 'https://router.project-osrm.org/route/v1/driving/' + coordinates + '?overview=false'
    : undefined;
  return {a, b, km, min, source, sourceUrl, via, type:'road'};
}
// Separate the road on each side of the border for local fuel pricing.
function angolaBorderDrive() {
  return [road('lubango','oshikango',431,395), road('oshikango','ondangwa',63,70)];
}
function sandwichLegs() {
  return [['walvis','sandwich'], ['sandwich','walvis']].map(([a,b]) => ({
    ...road(a,b,55,75,'harborKm'), guided:true
  }));
}
function fly(a,b,time){return {a,b,time,type:'flight',via:[]};}
function day(title,body,night,legs=[],sites=[]) {return {title,body,night,legs,sites};}
function arrivalInLuanda(){
  const flight={...fly('rome','luanda','Air France · scalo di 2 h a Parigi · arrivo in giornata'),via:['paris']};
  return day('Arrivo a Luanda','A G1 partite da Roma in tre con Air France. Dopo uno scalo di due ore a Parigi, arrivate a Luanda lo stesso giorno e incontrate la coppia. Prima notte a Luanda.', 'Luanda',[flight],['luanda']);
}
function flightPath(leg){
  return [leg.a,...leg.via,leg.b].map(id=>places[id][0]).join(' → ');
}
const directCoast=()=>road('okonjima','swakop',405,315,undefined,['omaruru']);
const bay=()=>road('swakop','walvis',34,35);
const excursion=()=>day('Dune e oceano','Tour guidato di mezza giornata tra saline, dune e laguna. La laguna è circa 55 km a sud di Walvis Bay. Distanza e guida effettive variano con la marea. Prevedere circa 4 ore per il tour, soste comprese.','Walvis Bay',sandwichLegs(),['sandwich']);
function capeStay(overland, vineyards){
  return [
    day('Table Mountain e la città','Funivia alla prima finestra di bel tempo, poi Bo-Kaap e Waterfront.','Città del Capo',[],['cape']),
    day('La Penisola del Capo','Da Città del Capo via Chapman’s Peak Drive fino al parcheggio di Cape Point. Ritorno via Boulders Beach. Controllare l’apertura della strada panoramica.','Città del Capo',[road('cape','capepoint',68,105,undefined,['chapmans']),road('capepoint','boulders',24,35),road('boulders','cape',41,60)],['cape']),
    overland ? (vineyards
      ? day('I vigneti di Franschhoek','Andata e ritorno in auto dalla città.','Città del Capo',[road('cape','fransch',76,80),road('fransch','cape',76,80)],['cape'])
      : day('Giornata a Città del Capo','Giornata libera prima del volo di rientro.','Città del Capo',[],['cape']))
    : day('Robben Island o i vigneti','Scegliere fra il traghetto per Robben Island e una giornata a Franschhoek.','Città del Capo',[],['cape']),
    day('Partenza per Roma','Volo intercontinentale con scalo.','In viaggio',[fly('cape','rome','con scalo')]),day('Arrivo a Roma','Fine del viaggio.','Rientro')
  ];
}

function overlandDays(extraSafari){
  return [
    day('Da Luanda a Sumbe','Inizio del trasferimento in auto sulla costa angolana. Organizzare in anticipo veicolo e autista per i quattro giorni fino alla frontiera.','Sumbe',[road('luanda','sumbe',326,335)]),
    day('La costa fino a Benguela','Tappa costiera con pernottamento a Benguela.','Benguela',[road('sumbe','benguela',208,225)]),
    day('Da Benguela a Lubango','Risalita verso l’altopiano di Huíla.','Lubango',[road('benguela','lubango',357,380)]),
    day('Frontiera di Santa Clara e Oshikango','Concordare il cambio di mezzo al confine, il trasferimento a Ondangwa e la consegna del 4×4 namibiano. Aggiungere le formalità al tempo di guida.','Ondangwa',angolaBorderDrive()),
    day('Verso Outjo','Avvicinamento all’ingresso meridionale di Etosha.','Outjo',[road('ondangwa','outjo',437,365)]),
    day('Etosha · Andersson Gate e Okaukuejo','Entrata da sud come nel circuito degli amici. Safari sulle piste aperte e notte al campo.','Okaukuejo Camp',[road('outjo','etosha',114,105)],['etosha']),
    ...(extraSafari?[day('Una seconda alba a Okaukuejo','Safari in auto con rientro allo stesso campo. Le deviazioni alle pozze dipendono dalle piste aperte.','Okaukuejo Camp',[],['etosha'])]:[]),
    day('Etosha · da Okaukuejo a Halali','Seguite le pozze verso est e pernottate a Halali, come nel percorso degli amici.','Halali Campsite',[road('etosha','halali',70,105,'camps')],['etosha']),
    day('Uscita da Etosha via Namutoni','Ultima mattina nel parco. Uscita verso est e sosta a Tsumeb.','Tsumeb',[road('halali','namutoni',71,115),road('namutoni','tsumeb',114,110)],['etosha']),
    day('Da Tsumeb a Windhoek','Discesa lungo la B1 verso la capitale.','Windhoek',[road('tsumeb','windhoek',429,310)],['windhoek']),
    day('Verso il sud della Namibia','Proseguimento sulla B1 fino a Keetmanshoop.','Keetmanshoop',[road('windhoek','keet',496,365)]),
    day('Il fiume Orange e la frontiera sudafricana','Attraversamento a Noordoewer e Vioolsdrift. Confermare autorizzazione transfrontaliera, assicurazione e riconsegna a Città del Capo con il noleggiatore.','Springbok',[road('keet','noord',302,225),road('noord','springbok',127,110)]),
    day('Da Springbok a Clanwilliam','Si segue la N7 attraverso il Namaqualand.','Clanwilliam',[road('springbok','clan',338,250)]),
    day('Arrivo a Città del Capo','Ultima tappa sulla N7. Il mezzo resta disponibile per le giornate al Capo.','Città del Capo',[road('clan','cape',230,185)],['cape'])
  ];
}
const sharedTripDays = 11;

const keetAirports={keetWindhoek:'Windhoek',keetWalvis:'Walvis Bay'};
function keetExit(choices){return choices.find(k=>Object.hasOwn(keetAirports,k));}
function keetFlightDays(exit){
  const coastal=exit==='keetWalvis';
  const city=coastal?'walvis':'windhoek', airport=coastal?'wvb':'wdh';
  const approach=coastal?[
    day('Da Keetmanshoop a Solitaire','Dalla B1 si svolta a Mariental verso Maltahöhe. Pernottamento a Solitaire prima di attraversare il Namib.','Solitaire',[road('keet','mariental',231,160,'keetMariental'),road('mariental','maltahohe',111,85,'maltahoheRoad'),road('maltahohe','solitaire',165,155,'solitaireRoad')]),
    day('Da Solitaire a Walvis Bay','Lungo la C14, attraverso i passi del Gaub e del Kuiseb, fino alla laguna. Pernottamento sulla costa.','Walvis Bay',[road('solitaire','walvis',234,210,'lodge')],['walvis'])
  ]:[day('Da Keetmanshoop a Windhoek','Risalite la B1 via Mariental e Rehoboth. Pernottate in città e organizzate il trasferimento a Hosea Kutako per la mattina successiva.','Windhoek',[road('keet','windhoek',496,365,'keetB1',['mariental'])],['windhoek'])];
  approach.at(-1).endCar=true;
  const transfer=coastal?road(city,airport,16,25,'wvbRoad'):road(city,airport,45,50);
  return [...approach,day('Volo da '+keetAirports[exit]+' a Città del Capo','Trasferimento dal centro al terminal e volo diretto. Confermate orario, bagagli e tariffa per tre persone.','Città del Capo',[{...transfer,transfer:true},fly(airport,'cape','circa 2 h 05')],['cape'])];
}
function itinerary(id, choices) {
  if(id==='lubango')return assignTravellers(id,lubangoDays(choices));
  let days=buildItinerary(id,choices);
  const exit=keetExit(choices);
  if(exit){
    const onward=days.findIndex(d=>d.legs[0]?.a==='keet');
    if(onward>=0){
      days=days.slice(0,onward).concat(keetFlightDays(exit));
      if(id!=='upington')days.push(...capeStay(false,false));
    }
  }
  return assignTravellers(id, days);
}
function assignTravellers(id, days) {
  if(id==='lubango'){
    const split=days.findIndex(d=>d.legs.some(l=>l.type==='flight' && l.b==='cape'));
    return days.map((d,i)=>({...d,people:i<split?5:3,groupDay:i<split?i+1:null,splitFrom:i===split?days[i-1].night:null}));
  }
  // The PDF is a stand-alone reference circuit; Upington is a later extension.
  if (id === 'friends' || id === 'upington') {
    const drop=Math.max(0,days.findIndex(d=>d.endCar));
    return days.map((d, i) => ({...d, people:id === 'friends' || i<=drop ? 5 : 3}));
  }
  const arrival = days.findIndex(d => d.legs.some(l => l.a === 'rome' && l.b === 'luanda'));
  const split = arrival + sharedTripDays;
  return days.map((d, index) => {
    const groupDay = index - arrival + 1;
    return {...d, people:groupDay >= 1 && index < split ? 5 : 3,
      groupDay:index >= arrival && index < split ? groupDay : null,
      splitFrom:index === split ? days[index-1].night : null};
  });
}
function buildItinerary(id,choices) {
  const has=k=>choices.includes(k), days=[];
  if(id==='upington'){
    days.push(day('In cinque fino a Upington','Partenza ipotizzata da Keetmanshoop. Percorrete la B3 e la N10 via Ariamsvlei–Nakop. Lasciate margine per le formalità di frontiera e concordate la copertura dell’auto in Sudafrica. La coppia vi lascia a Upington. Dormite qui prima del volo o del ritiro della vostra auto.','Upington',[road('keet','borderEast',340,230),road('borderEast','upington',133,95)],['upington']));
    if(!has('campDrive')){
      days.push(day('In tre sul volo diretto per il Capo','Trasferimento all’aeroporto di Upington, volo Airlink UTN–CPT e trasferimento in città. Verificare orario e bagaglio per la data scelta.','Città del Capo',[fly('upington','cape','circa 1 h 15')]));
    }else{
      days.push(day('Le cascate del fiume Orange','Ritirate una seconda auto a Upington. Via Kakamas raggiungete i belvedere sulla cascata e sulla gola. Prima notte al campeggio SANParks.','Augrabies Falls Rest Camp',[road('upington','augrabies',118,110)],['augrabies']),
        day('Da Augrabies al Namaqualand','Tornate sulla N14 verso Springbok. Con tempo e luce disponibili potete aggiungere la riserva di Goegap, a circa 15 km dal campeggio. Deviazione e ingresso facoltativi.','Springbok Caravan Park',[road('augrabies','springbok',315,235)],['springbok']),
        day('La N7 fino a Città del Capo','Passate da Clanwilliam, ai piedi del Cederberg, prima di scendere al Capo. È la giornata più lunga: programmate una sosta e la riconsegna dell’auto in orario.','Città del Capo',[road('springbok','clan',338,250),road('clan','cape',230,185)]));
    }
    return days;
  }
  if(id==='friends'){
    days.push(day('Arrivo a Windhoek','Ritiro del 4×4, spesa, acqua e carburante. Eventuali visite da concordare.','Urban Camp',[],['windhoek']),
      day('Alberi faretra e Fish River Canyon','Quivertree Forest e Giant’s Playground, poi i belvedere nei pressi di Hobas. Giornata lunga: valutare le soste prima del tramonto.','Hobas Campsite',[road('windhoek','quiver',500,350),road('quiver','fish',171,155,undefined,['giants']), road('fish','canyon',12,20), road('canyon','fish',12,20)],['quiver','fish']));
    const leg1=road('fish','aus',291,255,'south',['seeheim']),leg2=road('aus','sesriem',342,345,'dunes',['betta']);
    if(has('split'))days.push(day('Dal canyon ad Aus','Trasferimento via Seeheim. Spezzare la giornata lascia tempo per le soste.','Aus',[leg1]));
    days.push(day('La strada di Betta',has('split')?'Partenza da Aus sulla strada panoramica per Betta e Sesriem.':'Da Hobas via Aus e Betta. La somma delle due tratte è circa 10 ore di guida prima delle soste. Per spezzare la giornata, aggiungere la notte ad Aus.','Sossus Oasis o Sesriem Campsite',has('split')?[leg2]:[leg1,leg2],['sesriem']),
      day('Le dune e Solitaire','Duna 45, Deadvlei e, tempo permettendo, Big Daddy. Dal parcheggio 4×4 si prosegue a piedi per circa 1 km per senso. Rientro a Sesriem e proseguimento verso Solitaire. Le tratte locali per il campo richiedono altro tempo.','Camp Gecko, zona Solitaire',[road('sesriem','vlei',65,95,'deadvlei'),road('vlei','sesriem',65,95,'deadvlei'),road('sesriem','solitaire',83,90,'lodge')],['sossusvlei']));
    days.push(day('Dalla ghiaia all’Atlantico','Passi di Gaub e Kuiseb, saline di Walvis Bay e sosta a Swakopmund.'+(has('sandwich')?' Pernottamento aggiuntivo sulla costa.':' Proseguimento a Spitzkoppe per la notte.'),has('sandwich')?'Swakopmund':'Spitzkoppe Community Rest Camp',
      [road('solitaire','walvis',234,210,'lodge'),road('walvis','swakop',34,35),...(has('sandwich')?[]:[road('swakop','spitz',152,135)])],has('sandwich')?['walvis','swakopmund']:['walvis','swakopmund','spitzkoppe']));
    if(has('sandwich'))days.push(day('Sandwich Harbour e Spitzkoppe','Partenza da Swakopmund per il tour da Walvis Bay, poi trasferimento a Spitzkoppe con arrivo prima del buio.','Spitzkoppe Community Rest Camp',[bay(),...sandwichLegs(),road('walvis','spitz',187,165,undefined,['swakop'])],['sandwich','spitzkoppe']));
    days.push(day('L’arco di Spitzkoppe e Outjo','Passeggiata a The Arch. Le pitture di Bushman Paradise si visitano con guida locale. Rifornimento a Outjo.','Etotongwe Lodge',[road('spitz','outjo',311,255)],['spitzkoppe']),
      day('Ingresso a Etosha','Andersson Gate, prime pozze e osservazione serale dal campo recintato. Verificare al cancello orari e piste aperte.','Okaukuejo Camp',[road('outjo','etosha',114,105)],['etosha']),
      day('Etosha da Okaukuejo a Halali','Safari lungo le piste aperte con soste alle pozze. Olifantsrus è a ovest: la sua visita richiederebbe una deviazione dal tragitto verso Halali.','Halali Campsite',[road('etosha','halali',70,105,'camps')],['etosha']),
      day('Dal parco al Waterberg','Uscita verso est via Namutoni, poi B1 via Tsumeb. Le 4 ore e mezza del PDF sono ottimistiche per questo percorso. Valutate il sentiero sul plateau in base all’orario di arrivo.','Waterberg Andersson Camp',[road('halali','waterberg',397,420,undefined,['namutoni','tsumeb'])],['waterberg']),
      day('Rientro a Windhoek','Riconsegna del 4×4. Aggiungere il trasferimento all’aeroporto e il margine richiesto dal noleggiatore.','Fine circuito',[road('waterberg','windhoek',287,240)],['windhoek']));
    return days;
  }
  days.push(arrivalInLuanda());
  for(let i=0;i<5;i++)days.push(day(i===2?'Servizio e visita alla Betel':'Giornata con la congregazione',i===2?'Visita alla filiale di Talatona su prenotazione. Concordare la mezza giornata con chi vi ospita.':'Giornata riservata alla predicazione. Sede e programma da confermare con i referenti locali.','Luanda',[],i===2?['luanda']:[]));
  if(id==='airport'){
    return days.concat(
      day('Da Luanda a Benguela via Sumbe','Partite al mattino presto. È la giornata più impegnativa, circa 9 h 20 al volante prima delle pause. Se serve una notte a Sumbe occorre ripianificare gli undici giorni.','Benguela',[road('luanda','sumbe',326,335),road('sumbe','benguela',208,225)]),
      day('Da Benguela a Lubango','Dalla costa risalite verso Lubango.','Lubango',[road('benguela','lubango',357,380)]),
      day('Oltre la frontiera fino a Ondangwa','Il percorso presuppone un mezzo disponibile a Luanda e autorizzato a entrare e rientrare con la coppia. Aggiungete il tempo delle formalità.','Ondangwa',angolaBorderDrive()),
      day('Una notte a Etosha','Entrate da King Nehale Gate e dedicate il pomeriggio alle pozze nei pressi di Namutoni. Verificate apertura del cancello e disponibilità del campo.','Namutoni',[road('ondangwa','namutoni',150,180,undefined,['gate'])],['etosha']),
      day('Da Etosha alla zona di Hosea Kutako','Uscite al mattino dal lato orientale. Via Tsumeb e Windhoek raggiungete un alloggio con navetta per WDH. Questa è l’ultima sera insieme.','Hosea Kutako, vicino a Windhoek',[road('namutoni','tsumeb',114,110),road('tsumeb','windhoek',429,310),road('windhoek','wdh',45,50)],['etosha']),
      day('In tre sul diretto per Città del Capo','La coppia riparte verso nord con il mezzo. Voi raggiungete il terminal con la navetta e prendete il volo da Hosea Kutako.','Città del Capo',[fly('wdh','cape','circa 2 h 05')],['cape']),
      capeStay(false,false));
  }
  if(id==='overland'){
    let drive=overlandDays(has('extraSafari'));
    if(has('flyLubango')){
      const onward=drive.findIndex(d=>d.legs.some(l=>l.a==='lubango'));
      drive=[day('Volo verso Lubango','Volo interno e pernottamento prima del trasferimento di frontiera.','Lubango',[fly('luanda','lubango','circa 1 h 45')]),...drive.slice(onward)];
    }
    if(has('flySouth')){
      drive=drive.slice(0,drive.findIndex(d=>d.night==='Windhoek')+1);
      drive.push(day('Volo a Città del Capo','Riconsegna del 4×4 a Windhoek e trasferimento a Hosea Kutako per il volo regionale.','Città del Capo',[fly('windhoek','cape','circa 2 h 05')],['cape']));
    }
    return days.concat(drive,capeStay(!has('flySouth'),has('winelands')));
  }
  if(id==='angola'){
    days.push(day('Volo verso Lubango','Trasferimento nella regione di Huíla e sistemazione.','Lubango',[fly('luanda','lubango','circa 1 h 45')],[]),
      day('Tundavala e Serra da Leba','Due belvedere su uscite diverse da Lubango. Prevedere un mezzo locale e il ritorno con luce.','Lubango',[road('lubango','tundavala',20,40),road('tundavala','lubango',20,40),road('lubango','leba',39,55),road('leba','lubango',39,55)],['leba','tundavala']),
      day('Attraversamento della frontiera','Trasferimento via Santa Clara e Oshikango. Concordare i mezzi sui due lati e considerare l’attesa in frontiera.','Ondangwa',angolaBorderDrive()),
      day('Ingresso a Etosha da nord','Verificare lo stato di King Nehale Gate prima di partire.','Namutoni',[road('ondangwa','namutoni',150,180,undefined,['gate'])],['etosha']),
      day('Da Namutoni a Okaukuejo','Attraversamento del parco con soste per gli avvistamenti. Verificare le deviazioni sul posto.','Okaukuejo Camp',[road('namutoni','etosha',145,240,'camps',['halali'])],['etosha']));
  }else{
    days.push(day('Volo a Windhoek','Ritiro del veicolo, prova delle tende e rifornimenti.','Windhoek',[fly('luanda','windhoek','2 h 30')],['windhoek']));
    if(id==='desert')days.push(day('Verso il deserto del Namib','Trasferimento dal centro di Windhoek fino alla zona di Sesriem.','Sesriem',[road('windhoek','sesriem',330,300,'lodge')],['sesriem']),
      day('Sossusvlei e Deadvlei','Alba sulle dune e passeggiata nella piana di argilla. Circa 60 km di asfalto e alcuni km di sabbia fino al parcheggio 4×4. Da lì circa 1 km a piedi per senso. Chiedere al campo conferma di navetta e condizioni di accesso.','Sesriem',[road('sesriem','vlei',65,95,'deadvlei'),road('vlei','sesriem',65,95,'deadvlei')],['sossusvlei']),
      day('Dal deserto alla costa','Via Solitaire e passi del Namib. Prevedere una giornata per le soste fotografiche.','Walvis Bay',[road('sesriem','walvis',317,300,'lodge',['solitaire'])],['walvis']));
    else days.push(day('Windhoek ed Etosha','Rifornimento a Outjo. Arrivo al campo con luce.','Okaukuejo Camp',[road('windhoek','etosha',432,330,'park',['outjo'])],['etosha']),
      day('Safari a Etosha','Mattina e pomeriggio con la vostra auto sulle piste autorizzate. I chilometri locali dipendono dalle pozze aperte.','Okaukuejo Camp',[],['etosha']));
  }
  if(id!=='desert'){
    const stop=has('leopard')?'okonjima':'otji';
    days.push(day(has('leopard')?'Tracking a Okonjima':'Sosta a Otjiwarongo',has('leopard')?'Uscita guidata dedicata al leopardo, soggetta a disponibilità.':'Pernottamento intermedio lungo la B1.',places[stop][0],[road('etosha',stop,has('leopard')?239:184,has('leopard')?210:160)],has('leopard')?['okonjima']:[]));
    if(id==='safari'||has('coast')){
      if(has('granite'))days.push(day('Notte a Spitzkoppe','Deviazione per il massiccio di granito al tramonto.','Spitzkoppe Community Rest Camp',[road(stop,'spitz',has('leopard')?314:287,has('leopard')?270:240)],['spitzkoppe']));
      const leg=has('granite')?road('spitz','swakop',152,135):has('leopard')?directCoast():road('otji','swakop',378,285);
      days.push(day('Arrivo sull’Atlantico','Sosta a Swakopmund e trasferimento verso la laguna.','Walvis Bay',[leg,bay()],['walvis','swakopmund']));
    }else days.push(day('Rientro nella capitale','Riconsegna del mezzo in Namibia prima del volo per il Sudafrica.','Windhoek',[road(stop,'windhoek',has('leopard')?222:247,has('leopard')?175:180)],['windhoek']));
  }else if(has('granite')){
    days.push(day('Granito sotto le stelle','Da Walvis Bay via Swakopmund verso il massiccio. Pernottamento al campo comunitario.','Spitzkoppe Community Rest Camp',[road('walvis','spitz',187,165,undefined,['swakop'])],['spitzkoppe']),
      day('Ritorno sulla costa','Rientro a Walvis Bay. Lasciare il volo al giorno successivo.','Walvis Bay',[road('spitz','walvis',187,165,undefined,['swakop'])],['walvis']));
  }
  const coastal=id!=='angola'||has('coast');
  if(coastal)days.push((has('sandwich')||id==='angola')?excursion():day('La laguna e le saline','Una giornata sulla costa tra uccelli acquatici, passeggiate e saline.','Walvis Bay',[],['walvis']));
  if(has('roadSouth')){
    if(coastal)days.push(day('Dalla costa a Windhoek','Via Swakopmund e Karibib rientrate sulla B1. Il noleggio continua fino a Città del Capo.','Windhoek',[road('walvis','windhoek',395,270,'coastRoad',['swakop'])],['windhoek']));
    else days.at(-1).body='Pernottamento a Windhoek prima di proseguire sulla B1 con la stessa auto.';
    const southern=overlandDays(false);
    return days.concat(southern.slice(southern.findIndex(d=>d.night==='Keetmanshoop')),capeStay(true,false));
  }
  days.push(day('Volo a Città del Capo','Riconsegna del mezzo e volo regionale.','Città del Capo',[fly(coastal?'walvis':'windhoek','cape',coastal?'2 h 05':'circa 2 h')],['cape']),
    ...capeStay(false,false));
  return days;
}
