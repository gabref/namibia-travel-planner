const places = {
  rome: ['Roma',12.25,41.80], luanda:['Luanda',13.23,-8.84], windhoek:['Windhoek',17.08,-22.56],
  lubango:['Lubango',13.49,-14.92], ondangwa:['Ondangwa',15.96,-17.91], namutoni:['Namutoni',16.94,-18.81],
  etosha:['Okaukuejo',15.92,-19.18], halali:['Halali',16.47,-19.04], okonjima:['Okonjima',16.65,-20.86],
  walvis:['Walvis Bay',14.51,-22.96], swakop:['Swakopmund',14.53,-22.68], spitz:['Spitzkoppe',15.18,-21.83],
  cape:['Città del Capo',18.42,-33.93], sesriem:['Sesriem',15.80,-24.49], vlei:['Deadvlei',15.29,-24.76],
  solitaire:['Solitaire',16.01,-23.89], quiver:['Quivertree Forest',18.17,-26.37], fish:['Hobas',17.72,-27.62],
  aus:['Aus',16.26,-26.67], betta:['Betta',16.42,-25.37], outjo:['Outjo',16.15,-20.11],
  waterberg:['Waterberg',17.25,-20.50], otji:['Otjiwarongo',16.65,-20.46]
};
const sources = {
  park:['Namibia Wildlife Resorts','https://www.nwr.com.na/resorts/okaukuejo-resort/'],
  lodge:['Indicazioni di Sossusvlei Lodge','https://www.sossusvleilodge.com/directions.html'],
  south:['Hobas–Aus via Seeheim','https://www.namibiareise.de/en/stages/fish-river-canyon-aus/'],
  dunes:['Aus–Sesriem via Betta','https://www.namibiareise.de/en/stages/aus-sesriem/'],
  etosha:['Accessi a Etosha Village','https://www.etosha-village.com/downloads/EtoshaVillage_factsheet.pdf'],
  okonjima:['Indicazioni di Okonjima','https://okonjima.com/directions/'],
  omaruru:['Percorso via Omaruru','https://www.distancesfrom.com/na/distance-from-Swakopmund-to-Okonjima-Nature-Reserve-Namibia-via-Omaruru/DistanceHistory/40415904.aspx'],
  border:['Lubango–Ondangwa','https://www.rome2rio.com/s/Ondangwa/Lubango'],
  waterberg:['Tratto orientale verso Waterberg','https://www.namibiatransport.com/drive/etosha-namutoni-to-waterberg'],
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
  safari:{name:'Safari e oceano', summary:'Etosha, felini e dune sull’Atlantico',icon:'sun',options:['leopard','granite','sandwich'],defaults:['leopard','sandwich']},
  desert:{name:'Deserto e oceano',summary:'Sossusvlei, Deadvlei e costa',icon:'mountain',options:['granite','sandwich'],defaults:['sandwich']},
  angola:{name:'Dal sud dell’Angola',summary:'Lubango, frontiera ed Etosha',icon:'route',options:['leopard','coast'],defaults:[]},
  friends:{name:'Namibia degli amici',summary:'Il circuito di 10 giorni del PDF',icon:'book',options:['split','sandwich'],defaults:[]}
};
const options = {
  leopard:'Tracking del leopardo a Okonjima', granite:'Una notte a Spitzkoppe',
  sandwich:'Escursione a Sandwich Harbour', split:'Spezzare Hobas–Sesriem ad Aus',coast:'Aggiungere la costa e uscire da Walvis Bay'
};
function road(a,b,km,min,source,via=[]) {return {a,b,km,min,source,via,type:'road'};}
function fly(a,b,time){return {a,b,time,type:'flight',via:[]};}
function day(title,body,night,legs=[],sites=[]) {return {title,body,night,legs,sites};}
const directCoast=()=>road('okonjima','swakop',374,315,'omaruru');
const bay=()=>road('swakop','walvis',35,35,'lodge');
const excursion=()=>day('Dune e oceano','Tour guidato di mezza giornata tra saline, dune e laguna. Il passaggio sulla spiaggia dipende dalla marea.','Walvis Bay',[],['sandwich']);
function itinerary(id,choices) {
  const has=k=>choices.includes(k), days=[];
  if(id==='friends'){
    days.push(day('Arrivo a Windhoek','Ritiro del 4×4, spesa, acqua e carburante. Eventuali visite da concordare.','Urban Camp',[],['windhoek']),
      day('Alberi faretra e Fish River Canyon','Quivertree Forest e Giant’s Playground, poi i belvedere nei pressi di Hobas. Giornata lunga: valutare le soste prima del tramonto.','Hobas Campsite',[road('windhoek','quiver',507,300),road('quiver','fish',180,155)],['quiver','fish']));
    const leg1=road('fish','aus',291,255,'south'),leg2=road('aus','sesriem',342,345,'dunes',['betta']);
    if(has('split'))days.push(day('Dal canyon ad Aus','Trasferimento via Seeheim. Spezzare la giornata lascia tempo per le soste.','Aus',[leg1]));
    days.push(day('La strada di Betta','Percorso panoramico verso Sesriem via Aus e Betta. Il PDF prevede 7 ore complessive da Hobas, ma la somma delle tratte è circa 10 ore prima delle soste.','Sossus Oasis o Sesriem Campsite',has('split')?[leg2]:[leg1,leg2],['sesriem']),
      day('Le dune e Solitaire','Duna 45, Deadvlei e, tempo permettendo, Big Daddy. Proseguimento verso Solitaire. Le tratte locali per il campo richiedono altro tempo.','Camp Gecko, zona Solitaire',[road('sesriem','vlei',65,80,'sesriem'),road('vlei','sesriem',65,80,'sesriem'),road('sesriem','solitaire',83,90,'lodge')],['sossusvlei']));
    days.push(day('Dalla ghiaia all’Atlantico','Passi di Gaub e Kuiseb, saline di Walvis Bay e sosta a Swakopmund.'+(has('sandwich')?' Pernottamento aggiuntivo sulla costa.':' Proseguimento a Spitzkoppe per la notte.'),has('sandwich')?'Swakopmund':'Spitzkoppe Community Rest Camp',
      [road('solitaire','walvis',234,210,'lodge'),road('walvis','swakop',35,35,'lodge'),...(has('sandwich')?[]:[road('swakop','spitz',150,135)])],['walvis','spitzkoppe']));
    if(has('sandwich'))days.push(day('Sandwich Harbour e Spitzkoppe','Partenza da Swakopmund per il tour da Walvis Bay, poi trasferimento a Spitzkoppe con arrivo prima del buio.','Spitzkoppe Community Rest Camp',[bay(),road('walvis','spitz',185,170,undefined,['swakop'])],['sandwich','spitzkoppe']));
    days.push(day('L’arco di Spitzkoppe e Outjo','Passeggiata a The Arch. Le pitture di Bushman Paradise si visitano con guida locale. Rifornimento a Outjo.','Etotongwe Lodge',[road('spitz','outjo',310,255)],['spitzkoppe']),
      day('Ingresso a Etosha','Andersson Gate, prime pozze e osservazione serale dal campo recintato. Verificare al cancello orari e piste aperte.','Okaukuejo Camp',[road('outjo','etosha',118,115,'etosha')],['etosha']),
      day('Etosha da Okaukuejo a Halali','Safari lungo le piste aperte con soste alle pozze. Olifantsrus è a ovest: la sua visita richiederebbe una deviazione dal tragitto verso Halali.','Halali Campsite',[road('etosha','halali',75,115,'park')],['etosha']),
      day('Dal parco al Waterberg','Uscita verso est via Namutoni, poi B1 via Tsumeb. Le 4 ore e mezza del PDF sono ottimistiche per questo percorso. Valutate il sentiero sul plateau in base all’orario di arrivo.','Waterberg Andersson Camp',[road('halali','waterberg',450,405,'waterberg',['namutoni'])],['waterberg']),
      day('Rientro a Windhoek','Riconsegna del 4×4. Aggiungere il trasferimento all’aeroporto e il margine richiesto dal noleggiatore.','Fine circuito',[road('waterberg','windhoek',300,225)],['windhoek']));
    return days;
  }
  days.push(day('Da Roma a Luanda','Volo con scalo e trasferimento dall’aeroporto NBJ. Le durate dei voli dipendono dalle coincidenze.','In viaggio',[fly('rome','luanda','con scalo')]),
    day('Arrivo in Angola','Sistemazione e organizzazione con la congregazione ospitante. Luanda è la base ipotizzata.','Luanda',[],['luanda']));
  for(let i=0;i<5;i++)days.push(day(i===2?'Servizio e visita alla Betel':'Giornata con la congregazione',i===2?'Visita alla filiale di Talatona su prenotazione. Concordare la mezza giornata con chi vi ospita.':'Giornata riservata alla predicazione. Sede e programma da confermare con i referenti locali.','Luanda',[],i===2?['luanda']:[]));
  if(id==='angola'){
    days.push(day('Volo verso Lubango','Trasferimento nella regione di Huíla e sistemazione.','Lubango',[fly('luanda','lubango','1 h 45')],['leba']),
      day('Tundavala e Serra da Leba','Due belvedere su uscite diverse da Lubango. Prevedere un mezzo locale e il ritorno con luce.','Lubango',[],['leba','tundavala']),
      day('Attraversamento della frontiera','Trasferimento via Santa Clara e Oshikango. Concordare i mezzi sui due lati e considerare l’attesa in frontiera.','Ondangwa',[road('lubango','ondangwa',484,365,'border')]),
      day('Ingresso a Etosha da nord','Verificare lo stato di King Nehale Gate prima di partire.','Namutoni',[road('ondangwa','namutoni',195,240)],['etosha']),
      day('Da Namutoni a Okaukuejo','Attraversamento del parco con soste per gli avvistamenti. Verificare le deviazioni sul posto.','Okaukuejo Camp',[road('namutoni','etosha',155,270,'park',['halali'])],['etosha']));
  }else{
    days.push(day('Volo a Windhoek','Ritiro del veicolo, prova delle tende e rifornimenti.','Windhoek',[fly('luanda','windhoek','2 h 30')],['windhoek']));
    if(id==='desert')days.push(day('Verso il deserto del Namib','Trasferimento dal centro di Windhoek fino alla zona di Sesriem.','Sesriem',[road('windhoek','sesriem',330,300,'lodge')],['sesriem']),
      day('Sossusvlei e Deadvlei','Alba sulle dune e passeggiata nella piana di argilla. Per la sabbia profonda finale è disponibile la navetta.','Sesriem',[road('sesriem','vlei',65,80,'sesriem'),road('vlei','sesriem',65,80,'sesriem')],['sossusvlei']),
      day('Dal deserto alla costa','Via Solitaire e passi del Namib. Prevedere una giornata per le soste fotografiche.','Walvis Bay',[road('sesriem','walvis',317,300,'lodge',['solitaire'])],['walvis']));
    else days.push(day('Windhoek ed Etosha','Rifornimento a Outjo. Arrivo al campo con luce.','Okaukuejo Camp',[road('windhoek','etosha',432,330,'park',['outjo'])],['etosha']),
      day('Safari a Etosha','Mattina e pomeriggio con la vostra auto sulle piste autorizzate. I chilometri locali dipendono dalle pozze aperte.','Okaukuejo Camp',[],['etosha']));
  }
  if(id!=='desert'){
    const stop=has('leopard')?'okonjima':'otji';
    days.push(day(has('leopard')?'Tracking a Okonjima':'Sosta a Otjiwarongo',has('leopard')?'Uscita guidata dedicata al leopardo, soggetta a disponibilità.':'Pernottamento intermedio lungo la B1.',places[stop][0],[road('etosha',stop,has('leopard')?290:240,has('leopard')?225:180,'okonjima')],has('leopard')?['okonjima']:[]));
    if(id==='safari'||has('coast')){
      if(has('granite'))days.push(day('Notte a Spitzkoppe','Deviazione per il massiccio di granito al tramonto.','Spitzkoppe Community Rest Camp',[road(stop,'spitz',340,285)],['spitzkoppe']));
      const leg=has('granite')?road('spitz','swakop',150,135):has('leopard')?directCoast():road('otji','swakop',380,285,'roads');
      days.push(day('Arrivo sull’Atlantico','Sosta a Swakopmund e trasferimento verso la laguna.','Walvis Bay',[leg,bay()],['walvis','swakopmund']));
    }else days.push(day('Rientro nella capitale','Riconsegna del mezzo in Namibia prima del volo per il Sudafrica.','Windhoek',[road(stop,'windhoek',has('leopard')?220:250,has('leopard')?150:175,'okonjima')],['windhoek']));
  }else if(has('granite')){
    days.push(day('Granito sotto le stelle','Da Walvis Bay via Swakopmund verso il massiccio. Pernottamento al campo comunitario.','Spitzkoppe Community Rest Camp',[road('walvis','spitz',185,170,undefined,['swakop'])],['spitzkoppe']),
      day('Ritorno sulla costa','Rientro a Walvis Bay. Lasciare il volo al giorno successivo.','Walvis Bay',[road('spitz','walvis',185,170,undefined,['swakop'])],['walvis']));
  }
  const coastal=id!=='angola'||has('coast');
  if(coastal)days.push((has('sandwich')||id==='angola')?excursion():day('La laguna e le saline','Una giornata sulla costa tra uccelli acquatici, passeggiate e saline.','Walvis Bay',[],['walvis']));
  days.push(day('Volo a Città del Capo','Riconsegna del mezzo e volo regionale.','Città del Capo',[fly(coastal?'walvis':'windhoek','cape',coastal?'2 h 05':'circa 2 h')],['cape']),
    day('Table Mountain e la città','Funivia alla prima finestra di bel tempo, poi Bo-Kaap e Waterfront.','Città del Capo',[],['cape']),
    day('La Penisola del Capo','Chapman’s Peak, Boulders Beach e Cape Point. Giornata dedicata alla penisola.','Città del Capo',[],['cape']),
    day('Robben Island o i vigneti','Scegliere fra il traghetto per Robben Island e una giornata a Franschhoek.','Città del Capo',[],['cape']),
    day('Partenza per Roma','Volo intercontinentale con scalo.','In viaggio',[fly('cape','rome','con scalo')]),day('Arrivo a Roma','Fine del viaggio.','Rientro'));
  return days;
}
