'use strict';

// One adult in economy. Each key follows the direction of travel.
const airFares = {
  'rome-luanda': [786, 'Roma → Parigi → Luanda · Air France, stima di tratta', 'Media storica Roma–Luanda, riferimento Opodo', 'https://www.opodo.it/voli/roma-luanda/ROM/LAD/'],
  'luanda-windhoek': [316.5, 'Luanda → Windhoek', 'Trip.com, medie di febbraio (323 €) e marzo (310 €)', 'https://fr.trip.com/flights/luanda-to-windhoek/airfares-lad-wdh/'],
  'luanda-lubango': [186, 'Luanda → Lubango', 'Offerta osservata per febbraio 2027', 'https://www.routavio.com/it/voli/luanda-lubango'],
  'walvis-cape': [218, 'Walvis Bay → Città del Capo', 'Media storica eDreams', 'https://www.edreams.it/voli/walvis-bay-citta-del-capo/WVB/CPT/'],
  'windhoek-cape': [160, 'Windhoek → Città del Capo', 'Media storica Opodo', 'https://www.opodo.it/voli/windhoek-citta-del-capo/WDH/CPT/'],
  'cape-rome': [590, 'Città del Capo → Roma', 'Media storica Opodo', 'https://www.opodo.it/voli/citta-del-capo-roma/CPT/ROM/']
};
const localToEuro = amount => amount / 18.9949;

const dieselRates = {
  AO: {name:'Angola', localPrice:'420 Kz', euro:0.418, source:'https://www.globalpetrolprices.com/Angola/diesel_prices/'},
  NA: {name:'Namibia', localPrice:'30,86 N$', euro:localToEuro(30.86), source:'https://www.globalpetrolprices.com/Namibia/diesel_prices/'},
  ZA: {name:'Sudafrica', localPrice:'33,62 R', euro:localToEuro(33.62), source:'https://www.globalpetrolprices.com/South-Africa/diesel_prices/'}
};
const angolanStops = new Set(['caboLedo','luanda','sumbe','benguela','lubango','leba','tundavala']);
const southAfricanStops = new Set(['springbok','clan','cape','chapmans','capepoint','boulders','fransch']);

function fuelByCountry(route, days) {
  const totals = {};
  for (const {leg,people} of days.flatMap(day => day.legs.map(leg => ({leg, people:day.people})))) {
    if (leg.type !== 'road') continue;
    // Oshikango and Noordoewer are the division points of the two border drives.
    let country = 'NA';
    if (angolanStops.has(leg.a) || angolanStops.has(leg.b)) country = 'AO';
    if (southAfricanStops.has(leg.a) || southAfricanStops.has(leg.b)) country = 'ZA';
    const included = leg.transfer || leg.guided || (!['airport','lubango'].includes(route) && (country === 'AO' || leg.a === 'oshikango')) ||
      (country === 'ZA' && route !== 'overland');
    const distances = totals[country+'-'+people] ??= {country, people, km:{rental:0, included:0}};
    distances.km[included ? 'included' : 'rental'] += leg.km;
  }
  const rows = [];
  for (const {country, people, km:distances} of Object.values(totals)) {
    for (const [kind, km] of Object.entries(distances)) {
      if (!km) continue;
      const rate = dieselRates[country];
      const litres = km * 1.15 * 12 / 100;
      rows.push({country, people, kind, km, litres, perPerson:litres * rate.euro / people});
    }
  }
  return rows;
}

const petrolSA = {name:'Sudafrica',localPrice:'29,81 R',euro:localToEuro(29.81),source:'https://www.globalpetrolprices.com/South-Africa/gasoline_prices/'};

function upingtonBudget(days, drive) {
  const items=[], fuel=[];
  const add=(label,value)=>items.push({label, amount:Math.round(value)});
  function addFuel(km, rate, consumption, people, label) {
    const litres=km*1.15*consumption/100;
    const perPerson=litres*rate.euro/people;
    fuel.push({kind:'rental',rate,km,litres,perPerson,people});
    add(label,perPerson);
  }
  const [namibia, southAfrica]=days[0].legs;
  addFuel(namibia.km,dieselRates.NA,12,days[0].people,'Fino a Upington · gasolio Namibia in 5');
  addFuel(southAfrica.km,dieselRates.ZA,12,days[0].people,'Fino a Upington · gasolio Sudafrica in 5');
  add('Upington · notte e pasti della prima giornata, ipotesi per adulto',45+25);
  const extraUpington=days.filter(d=>d.extra && d.night==='Upington').length;
  if(extraUpington)add('Notti aggiuntive a Upington',extraUpington*45);
  const shared=items.reduce((sum,item)=>sum+item.amount,0);
  if(drive){
    const km=days.slice(1).flatMap(d=>d.legs).reduce((sum,leg)=>sum+leg.km,0);
    const carDays=3+days.filter(d=>d.extra && d.night!=='Upington').length;
    add('Compatta · '+carDays+' giorni a 35 € per veicolo, divisi in 3',carDays*35/3);
    add('Riconsegna al Capo · riferimento Avis di 2.337 R, divisi in 3',localToEuro(2337)/3);
    addFuel(km,petrolSA,7,3,'Benzina della compatta · in 3');
    add('Augrabies · piazzola per tre (497 R totali)',localToEuro(497)/3);
    add('Augrabies · ingresso internazionale per adulto (un giorno)',localToEuro(325));
    add('Springbok · piazzola, ipotesi 30 € totali',30/3);
    for(const d of days.filter(d=>d.extra && d.night!=='Upington')){
      if(d.night.startsWith('Augrabies')) add('Notte e ingresso aggiuntivi ad Augrabies',localToEuro(497)/3+localToEuro(325));
      else add('Notte aggiuntiva a Springbok',30/3);
    }
  }else{
    add('Volo diretto UTN–CPT · sola andata a persona',171);
    add('Trasferimenti aeroportuali · ipotesi per persona',15);
  }
  const continuation=items.reduce((sum,item)=>sum+item.amount,0)-shared;
  add('Pasti da Upington all’arrivo · 25 € per persona al giorno',(days.length-1)*25);
  const total=items.reduce((sum,item)=>sum+item.amount,0);
  const note='Quota per uno dei tre fino all’arrivo a Città del Capo. Da Upington: circa '+continuation+' € a testa ('+(continuation*3)+' € in tre) per '+(drive?'auto, carburante, due campeggi e ingresso':'volo e trasferimenti')+', più i pasti. Prima di Upington consideriamo il carburante di un mezzo condiviso in cinque e una notte di transito. Eventuale noleggio del primo mezzo, permessi di frontiera, attrezzatura da campeggio e soggiorno al Capo da quotare a parte.';
  return {items,fuel,total,note};
}

function keetExtensionBudget(exit,days) {
  const coastal=exit==='keetWalvis', city=coastal?'walvis':'windhoek';
  const [price,label]=airFares[city+'-cape'];
  const items=[],fuel=fuelByCountry('upington',days);
  const add=(label,value)=>items.push({label,amount:Math.round(value)});
  add('Volo · '+label,price);
  add('Trasferimenti aeroportuali ai due estremi · ipotesi',25);
  for(const row of fuel.filter(r=>r.kind==='rental')){
    add('Gasolio Namibia · in '+row.people,row.perPerson);
  }
  add('Pernottamenti in Namibia · ipotesi 30 € per notte',30*(days.length-1));
  add('Pasti e acqua · ipotesi',25*days.length);
  const tours=days.filter(d=>d.sites.includes('sandwich')).length;
  if(tours)add('Tour a Sandwich Harbour',localToEuro(3095)*tours);
  return {items,fuel,total:items.reduce((sum,item)=>sum+item.amount,0),
    note:'Quota per uno di voi tre da Keetmanshoop all’arrivo al Capo. Ipotizza il mezzo della coppia fino a '+keetAirports[exit]+'. Comprende il volo, il gasolio condiviso, le notti, i pasti e i trasferimenti aeroportuali. Un eventuale noleggio, il rientro della coppia e il soggiorno al Capo sono da quotare a parte.'};
}
function budgetParks(d){
  const parkForSite = {etosha:'Etosha', sossusvlei:'Namib', sesriem:'Namib', fish:'Canyon', waterberg:'Waterberg'};
  const parks = new Set((d.parkSites || d.sites).map(s => parkForSite[s]).filter(Boolean));
  if (d.legs.some(l => l.a === 'halali' && (l.b === 'waterberg' || l.b === 'namutoni'))) parks.add('Etosha');
  return parks;
}
function estimateBudget(route, selected, days) {
  const exit=keetExit(selected);
  if(route==='upington' && exit)return keetExtensionBudget(exit,days);
  if(route==='upington')return upingtonBudget(days,selected.includes('campDrive'));
  const items = [];
  function add(label, value) {
    items.push({label, amount: Math.round(value)});
  }
  const flights = days.flatMap(d => d.legs.filter(l => l.type === 'flight'));
  const compact=route==='lubango';
  const viaNamibia=compact && selected.includes('nam');
  for (const leg of flights) {
    if(compact && leg.a==='lubango' && leg.b==='luanda'){
      add('Volo Lubango → Città del Capo via Luanda · biglietto con scalo',localToEuro(11583));
      continue;
    }
    if(compact && leg.a==='luanda' && leg.b==='cape')continue;
    const [price, label] = airFares[({wdh:'windhoek',wvb:'walvis'}[leg.a] || leg.a) + '-' + leg.b];
    add('Volo · ' + label, price);
  }
  const landOnly = route === 'friends';
  const overland = route === 'overland';
  const carAtCape = !exit && ((overland && !selected.includes('flySouth')) || selected.includes('roadSouth'));
  if(compact){
    const rental=days.filter(d=>d.angolaRental);
    if(rental.length){
      add('4×4 Luanda → Lubango · '+rental.length+' giorni a 236,70 € per il mezzo, divisi in cinque',rental.reduce((sum,d)=>sum+236.7/d.people,0));
      add('Riconsegna a Lubango · accantonamento ipotizzato 300 € per veicolo',300/rental[0].people);
    }
    if(viaNamibia){
      add('Trasferimento Lubango → Ondangwa · ipotesi con carburante incluso',150);
      add('Consegna del mezzo a Ondangwa · accantonamento',500/5);
    }
  }
  if (route !== 'airport' && (!compact || viaNamibia)) {
    const firstRentalDay = landOnly ? 0 : days.findIndex(d =>
      d.night === 'Ondangwa' || d.legs.some(l => l.type === 'flight' && l.b === 'windhoek'));
    const capeFlightDay = days.findIndex(d => d.legs.some(l => l.type === 'flight' && l.b === 'cape'));
    const northernReturn = route === 'angola' && !selected.includes('coast');
    const departureDay = days.findIndex(d => d.legs.some(l => l.a === 'cape' && l.b === 'rome'));
    const returnDay = exit ? days.findIndex(d=>d.endCar) : carAtCape ? departureDay : landOnly ? days.length - 1 : capeFlightDay - Number(northernReturn || viaNamibia);
    const rentalDays = days.slice(firstRentalDay, returnDay + 1);
    const billableDays = Math.max(6, rentalDays.length);
    const pickupPeople = days[firstRentalDay].people;
    const returnPeople = days[returnDay].people;
    for (const people of new Set(rentalDays.map(d => d.people))) {
      let count = rentalDays.filter(d => d.people === people).length;
      if (people === returnPeople) count += billableDays - rentalDays.length;
      add('4×4 · ' + count + ' giorni in ' + people, count * 106.5 / people);
    }
    if (flights.some(l => l.a === 'walvis' || l.a === 'wvb')) add('Riconsegna a Walvis Bay · in '+returnPeople, localToEuro(5000) / returnPeople);
    if (overland) {
      const driverDays = days.filter(d => d.legs.some(l => l.type === 'road' && angolanStops.has(l.a)));
      add('Auto con autista in Angola e raccordo al confine', driverDays.reduce((sum,d)=>sum+240/d.people,0));
    }
    if (carAtCape) {
      add('Riconsegna a Città del Capo · in '+returnPeople, localToEuro(13500) / returnPeople);
      const crossing = days.find(d => d.legs.some(l => l.b === 'springbok'));
      add('Autorizzazione transfrontaliera e oneri · in '+crossing.people, 150 / crossing.people);
    }
    if (route === 'angola' || overland) add('Consegna a Ondangwa · in '+pickupPeople, 500 / pickupPeople);
  }
  const fuel = fuelByCountry(carAtCape ? 'overland' : overland ? 'angola' : route, days);
  for (const row of fuel) {
    if (row.kind === 'rental') add('Gasolio · ' + dieselRates[row.country].name+' · in '+row.people, row.perPerson);
  }

  let lodging = 0;
  let paidNights = 0;
  for (const {night} of days.slice(0, -1)) {
    if (night === 'In viaggio') continue;
    paidNights++;
    if (night === 'Okaukuejo Camp') lodging += localToEuro(460);
    else if (night === 'Okonjima') lodging += localToEuro(880 + 385);
    else if (night.includes('Spitzkoppe')) lodging += localToEuro(320);
    else if (/Sesriem/.test(night)) lodging += localToEuro(670);
    else if (['Luanda', 'Lubango', 'Città del Capo', 'Sumbe', 'Cabo Ledo', 'Benguela', 'Springbok', 'Clanwilliam'].includes(night)) lodging += 45;
    else lodging += 30;
  }
  add('Pernottamenti · ' + paidNights + ' notti a terra', lodging);
  add('Pasti e acqua · ipotesi', (landOnly ? days.length : paidNights + 1) * 25);
  if(!compact || viaNamibia)add('Visto Namibia · adulto italiano', localToEuro(1600));

  const sites = days.flatMap(d => d.sites);
  let parkCost = 0;
  const parkDays = days.reduce((count, d) => {
    const parks=budgetParks(d);
    parkCost += parks.size * (280 + 60 / d.people);
    return count + parks.size;
  }, 0);
  if (parkDays) add('Parchi namibiani · ' + parkDays + ' giorni stimati', localToEuro(parkCost));
  const visitFees={
    quiver:['Quivertree e Giant’s Playground · accantonamento',250],
    sossusvlei:['Navetta per le dune',180], okonjima:['Tracking del leopardo',1600],
    sandwich:['Sandwich Harbour · riferimento 2026',3095]
  };
  for(const [id,[label,fee]] of Object.entries(visitFees)){
    const count=sites.filter(site=>site===id).length;
    if(count)add(label+(count>1?' × '+count:''),localToEuro(fee*count));
  }
  if (!landOnly) {
    add('Trasferimenti urbani e aeroportuali · ipotesi', 100);
    const capeDays=days.filter(d=>d.capeChoice);
    if(capeDays.length){
      for(const d of capeDays){
        if(d.capeChoice==='table') add('Funivia di Table Mountain',localToEuro(475));
        if(d.capeChoice==='peninsula'){
          if(d.capePoint) add('Cape Point',localToEuro(592));
          if(d.boulders) add('Boulders Beach',localToEuro(282));
        }
        if(d.capeChoice==='robben') add('Robben Island',localToEuro(600));
        if(!carAtCape && d.legs.length) add('Trasporto locale · '+d.title,90);
      }
    }else if(!days.some(d=>d.token)){
      add('Funivia, Boulders e Cape Point', localToEuro(475 + 282 + 592));
      if (!carAtCape) add('Trasporti sulla penisola del Capo · ipotesi', 90);
      if (!carAtCape) add('Terza giornata al Capo · riferimento Robben Island', localToEuro(600));
    }
  }
  if (route === 'angola') add('Escursioni da Lubango e trasferimento di frontiera · ipotesi', 150);
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const note = landOnly
    ? 'Circuito di riferimento del PDF. Simulazione per cinque sul posto, senza voli internazionali.'
    : 'Quota per uno di voi tre, da Roma a Roma. A Luanda si unisce la coppia. Le spese del veicolo seguono il numero di presenti per giornata. Il rientro separato della coppia a Luanda è da organizzare e quotare a parte.';
  if(compact)return {total,items,fuel,note:'Stima per uno di voi tre, compresi i voli Roma–Luanda e Città del Capo–Roma. I giorni si contano dall’arrivo a Luanda. Il viaggio separato della coppia è da quotare a parte.'+(selected[0]?.startsWith('air')?'':' Il supplemento di riconsegna del 4×4 è provvisorio. Richiedete conferma scritta per cinque posti, disponibilità e prezzo Luanda–Lubango.')};
  return {total, items, note:route === 'airport' ? note+' Stima con auto già disponibile per cinque. Comprende il gasolio di andata in Angola e Namibia. Permessi del mezzo, copertura oltreconfine ed eventuale noleggio sono da quotare.' : note, fuel};
}

function budgetSourcesHtml(route,selected=[]) {
  if(route==='lubango')return '<p>Per il 4×4 abbiamo preso come riferimento un Hilux a Luanda da 236,70 € al giorno. Ritiro e riconsegna contano entrambi come giorni di noleggio. Per la riconsegna a Lubango accantoniamo 300 € per veicolo, ipotesi da sostituire con il preventivo. La presenza di un noleggiatore a Lubango non conferma la disponibilità di sola andata. '+link('Tariffe indicative a Luanda','https://www.travelpitstop.com/en/4x4/angola/city/luanda.aspx')+' · '+link('Noleggio a Lubango','https://www.formulasul.com/')+'.</p>'+
    '<p>Tempi stradali prima delle soste. Per Cabo Ledo–Sumbe usiamo una stima di percorso. Il diesel è calcolato sui chilometri in auto a 12 l/100 km con il 15% di margine. '+link('Tratte angolane',sources.aoRoutes[1])+'.</p>'+
    '<p>Luanda–Lubango diretto dura circa 1 h 45. Per Lubango–Città del Capo con scalo usiamo 11.583 rand a persona, riferimento osservato per il 27 aprile 2027, da riquotare sulle vostre date. Verificate un biglietto con coincidenza protetta e arrivo nella giornata scelta. Per Windhoek–Città del Capo il riferimento è 160 € a persona. '+link('Volo Luanda–Lubango','https://www.flightsfrom.com/NBJ-SDD')+' · '+link('Collegamenti Lubango–Città del Capo','https://www.flightconnections.com/flights-from-sdd-to-cpt')+' · '+link('Riferimento tariffario con scalo','https://www.skyscanner.co.za/routes/sdd/cpt/lubango-to-cape-town.html')+' · '+link('Tariffe da Windhoek',airFares['windhoek-cape'][3])+'.</p>'+
    '<p>Via Etosha il primo 4×4 viene lasciato a Lubango. Per il raccordo fino a Ondangwa ipotizziamo 150 € a testa. In Namibia stimiamo 106,50 € al giorno per un secondo 4×4, con tariffa minima di sei giorni, più 500 € per la consegna a Ondangwa per gruppo. Confermate mezzi, valico, ingresso al parco e restituzione a Windhoek. '+ref('rate')+'.</p>';
  const exit=keetExit(selected);
  if(route==='upington' && exit){
    const fare=airFares[(exit==='keetWalvis'?'walvis':'windhoek')+'-cape'];
    return '<p>Volo diretto di sola andata. La stima usa la media storica di '+fare[0]+' € a persona. Verificate la data e i bagagli. '+link(fare[2],fare[3])+'.</p><p>Per questa estensione ipotizziamo un 4×4 già disponibile, 12 l/100 km con un margine del 15%, notti a 30 € e pasti a 25 € al giorno per adulto. Per la navetta al terminal namibiano e il trasferimento in città al Capo accantoniamo in tutto 25 € a persona. Le fonti stradali sono nelle singole tappe.</p>';
  }
  if(route==='airport')return '<p>La quota di uno dei tre comprende voli, pernottamenti, pasti, visto Namibia, ingressi, trasferimenti locali e carburante. Per il volo da Windhoek usiamo la media storica di 160 € a persona. '+link('Tariffe WDH–CPT',airFares['windhoek-cape'][3])+'.</p>'+
    '<p>In Angola e Namibia il calcolo divide il gasolio in cinque. I prezzi al litro sono nel dettaglio carburante. L’ipotesi è un’auto disponibile a Luanda che rientri con la coppia. Verificate i documenti richiesti per la frontiera, i relativi costi e la copertura del mezzo. '+link('Polizia namibiana · documenti del veicolo','https://nampol.gov.na/vehicle-clearance')+'.</p>'+
    '<p>Per Etosha stimiamo due giornate di ingresso. La notte a Namutoni e quella vicino a WDH sono ipotesi da 30 € a persona ciascuna. Concordate pernottamento e navetta prima di fissare il volo. '+link('Namutoni · Namibia Wildlife Resorts','https://www.nwr.com.na/resorts/namutoni-resort/')+' · '+link('Tariffe di Etosha','https://www.etoshanationalpark.org/times-fees')+'.</p>';
  if(route==='upington')return '<p>Per arrivare al Capo in giornata valutate Airlink. Il diretto impiega circa 1 h 15. Abbiamo usato un prezzo osservato di 171 € a persona il 26 febbraio 2027. Orari, prezzo per tre posti e bagagli da verificare sulle vostre date. '+link('Volo e tariffa osservata','https://zbordirect.com/en/low-cost/from-south-africa/to-south-africa/upington-cape-town')+'.</p>'+
    '<p>La strada diretta Upington–Città del Capo è di circa 829 km e 9 h 25 di guida prima delle soste. La variante in mappa passa dalle cascate e dal Namaqualand: circa 1.001 km in tre giorni. Stimiamo 35 €/giorno per una compatta e usiamo come riferimento 2.337 R per la riconsegna in altra città. Richiedete il totale UTN–CPT con chilometri illimitati, assicurazione e bagagli per tre. '+link('Ritiro a Upington','https://www.avis.co.za/drive-avis/car-hire-locations/africa/south-africa/upington/upington-airport')+' · '+link('Condizioni e supplementi Avis','https://production.rent-at-avis.com/avisonline/terms.nsf/TermsByCountryAndLngCategories/ZA-GB-Common')+'.</p>'+
    '<p>Ad Augrabies stimiamo 375 R per due più 122 R per il terzo adulto e 325 R di ingresso per adulto internazionale. A Springbok il campeggio comunica il prezzo su richiesta. Verificate se potete tenere tenda e materassini dopo la separazione dalla coppia. '+link('Piazzole Augrabies','https://augrabiesnationalpark.co.za/accommodation-and-prices/camping/')+' · '+ref('cape')+' · '+link('Springbok Caravan Park','https://www.springbokkaravaanpark.co.za/')+'. Cambio di riferimento 1 € = 18,9949 R.</p>';

  const flightList = Object.values(airFares).map(([price, title, method, url]) =>
    '<li>' + title + ' · ' + price.toLocaleString('it-IT') + ' €. ' + link(method,url) + '</li>').join('');
  return '<h3>Come leggere la stima</h3><p>Verifica del 29 novembre 2026 per febbraio–marzo 2027. Importi in euro per adulto. Ogni voce è arrotondata prima della somma. Biglietti, camere e mezzo richiedono conferma sulle stesse date.</p>' +
    (route==='overland'?'<h3>'+presets.overland.name+'</h3><p>Per le giornate di trasferimento su strada in Angola, compreso il raccordo per Ondangwa, ipotizziamo 240 € al giorno per gruppo con autista e carburante. Il 4×4 è conteggiato dal ritiro a Ondangwa alla riconsegna prevista dalle tratte selezionate. Se proseguite su strada in Sudafrica usiamo 13.500 N$ per la riconsegna al Capo e 150 € per gruppo per gli oneri transfrontalieri. Richiedere un preventivo unico che confermi ritiro, copertura in Sudafrica e riconsegna. Le notti di transito in Angola e Sudafrica sono stimate a 45 € per adulto. '+link('Riconsegne Advanced Car Hire','https://www.advancedcarhire.com/one-way-fees/')+'.</p>':'') +
    '<h3>Voli di sola andata</h3><ul>' + flightList + '</ul><p>Le medie riflettono le vendite storiche degli intermediari. Per Lubango usiamo un prezzo osservato. Bagagli acquistati a parte, scelta del posto e differenze da biglietti multidestinazione sono esclusi.</p>' +
    '<h3>Fuoristrada e carburante</h3><p>Hilux attrezzato per 3–5 persone. Media semplice di due categorie Asco, Budget VTT e standard T. Fino al 14 marzo 2027 costano 93 e 120 € al giorno per veicolo, quindi usiamo 106,50 €. Dal 15 marzo il riferimento sale a 116 € (102 e 130 €). Il totale usa la prima fascia. Contiamo i giorni di calendario dal ritiro alla riconsegna inclusi, con almeno sei giorni per applicare il listino. Confermare orari, quinto letto e capacità bagagli. ' +
    link('Listino Asco 2027','https://www.ascocarhire.com/rates-2027.html') + '.</p>' +
    '<p>Per la costa usiamo come confronto i 5.000 N$ di Advanced Car Hire per veicolo. Per il ritiro a Ondangwa accantoniamo 500 € per gruppo, da quotare. Franchigia, coperture aggiuntive e cauzione sono escluse. ' +
    link('Riconsegne Advanced Car Hire','https://www.advancedcarhire.com/one-way-fees/') + '.</p>' +
    '<h3>Notti, attività e spese locali</h3><p>Per adulto a notte: Okaukuejo 460 N$, Sesriem 670 N$, Spitzkoppe 320 N$ con accesso incluso e Okonjima 880 N$ più 385 N$ di contributo alla riserva. Per le altre notti ipotizziamo 45 € a testa in Angola o al Capo, 30 € in Namibia. Pasti e acqua 25 € per giornata a terra. Per i parchi namibiani di gruppo 1 stimiamo un ingresso per parco e giorno di visita previsto, inclusi Etosha e Waterberg nella giornata di trasferimento fra i due. Applichiamo 280 N$ per adulto internazionale più 60 N$ per il veicolo namibiano ripartiti fra i presenti quel giorno. Gli orari di ingresso e uscita possono modificare le giornate addebitate. Le spese di trasferimento sono ipotesi per persona. Le guide facoltative di Spitzkoppe e le degustazioni nei vigneti sono escluse. A Quivertree accantoniamo 250 N$ a persona da confermare sul posto. Nei percorsi con l’opzione Robben Island usiamo 600 R a testa come riferimento per la terza giornata al Capo. Assicurazione sanitaria, mance, acquisti personali e costi aggiuntivi per documenti restano da quotare. ' +
    link('Quivertree','https://www.namibiareise.de/en/sights/quiver-tree-forest/') + ' · ' + link('Spitzkoppe','https://www.nwrnamibia.com/spitzkoppe-community-campsite-prices.htm') + ' · ' + link('Robben Island Museum','https://www.robben-island.org.za/tour-types/') + ' · ' + link('Tariffe dei parchi','https://www.nwr.com.na/wp-content/uploads/2026/10/Namibia-Park-Entrance-Fees-April-2026.pdf') + ' · ' + link('Okaukuejo','https://www.nwr.com.na/resorts/okaukuejo-resort/') + ' · ' + link('Sesriem e navetta','https://www.nwr.com.na/resorts/sesriem-campsite/') + '.</p>' +
    '<p>Visto Namibia 1.600 N$ per passaporto italiano. Tracking Okonjima 1.600 N$ in bassa stagione. Sandwich Harbour 3.095 N$ dal listino 2026, da riquotare per il 2027. Al Capo includiamo funivia A/R online (475 R), Boulders (282 R) e Cape Point (592 R). ' +
    link('Farnesina','https://www.viaggiaresicuri.it/schede_paese/pdf/NAM.pdf') + ' · ' +
    link('Okonjima','https://okonjima.com/rates/') + ' · ' +
    link('Sandwich Harbour','https://www.sandwich-harbour.com/activities/half-day-sandwich-harbour-4x4-excursion/') + ' · ' +
    link('Funivia','https://www.tablemountain.net/plan-your-visit/buy-tickets') + ' · ' +
    link('SANParks','https://www.sanparks.org/wp-content/uploads/2026/02/daily_conservation_fees_2026_27.pdf') + '.</p>' +
    '<p>Conversione di riferimento al 27 novembre 2026, 1 € = 18,9949 ZAR, con dollaro namibiano alla pari con il rand. ' +
    link('Cambio BCE','https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2026/11/20261127.pdf') + '.</p>';
}
