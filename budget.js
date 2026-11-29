'use strict';

// One adult in economy. Each key follows the direction of travel.
const airFares = {
  'rome-luanda': [786, 'Roma → Luanda', 'Media storica Opodo', 'https://www.opodo.it/voli/roma-luanda/ROM/LAD/'],
  'luanda-windhoek': [316.5, 'Luanda → Windhoek', 'Trip.com, medie di febbraio (323 €) e marzo (310 €)', 'https://fr.trip.com/flights/luanda-to-windhoek/airfares-lad-wdh/'],
  'luanda-lubango': [186, 'Luanda → Lubango', 'Offerta osservata per febbraio 2027', 'https://www.routavio.com/it/voli/luanda-lubango'],
  'walvis-cape': [218, 'Walvis Bay → Città del Capo', 'Media storica eDreams', 'https://www.edreams.it/voli/walvis-bay-citta-del-capo/WVB/CPT/'],
  'windhoek-cape': [160, 'Windhoek → Città del Capo', 'Media storica Opodo', 'https://www.opodo.it/voli/windhoek-citta-del-capo/WDH/CPT/'],
  'cape-rome': [590, 'Città del Capo → Roma', 'Media storica Opodo', 'https://www.opodo.it/voli/citta-del-capo-roma/CPT/ROM/']
};
const localToEuro = amount => amount / 18.9949;
const travellers = 5;

const dieselRates = {
  AO: {name:'Angola', localPrice:'420 Kz', euro:0.418, source:'https://www.globalpetrolprices.com/Angola/diesel_prices/'},
  NA: {name:'Namibia', localPrice:'30,86 N$', euro:localToEuro(30.86), source:'https://www.globalpetrolprices.com/Namibia/diesel_prices/'},
  ZA: {name:'Sudafrica', localPrice:'33,62 R', euro:localToEuro(33.62), source:'https://www.globalpetrolprices.com/South-Africa/diesel_prices/'}
};
const angolanStops = new Set(['luanda','sumbe','benguela','lubango','leba','tundavala']);
const southAfricanStops = new Set(['springbok','clan','cape','chapmans','capepoint','boulders','fransch']);

function fuelByCountry(route, days) {
  const totals = {};
  for (const leg of days.flatMap(day => day.legs)) {
    if (leg.type !== 'road') continue;
    // Oshikango and Noordoewer are the division points of the two border drives.
    let country = 'NA';
    if (angolanStops.has(leg.a) || angolanStops.has(leg.b)) country = 'AO';
    if (southAfricanStops.has(leg.a) || southAfricanStops.has(leg.b)) country = 'ZA';
    const included = leg.guided || country === 'AO' || leg.a === 'oshikango' ||
      (country === 'ZA' && route !== 'overland');
    const distances = totals[country] ??= {rental:0, included:0};
    distances[included ? 'included' : 'rental'] += leg.km;
  }
  const rows = [];
  for (const [country, distances] of Object.entries(totals)) {
    for (const [kind, km] of Object.entries(distances)) {
      if (!km) continue;
      const rate = dieselRates[country];
      const litres = km * 1.15 * 12 / 100;
      rows.push({country, kind, km, litres, perPerson:litres * rate.euro / travellers});
    }
  }
  return rows;
}

function estimateBudget(route, selected, days) {
  const items = [];
  function add(label, value) {
    items.push({label, amount: Math.round(value)});
  }
  const flights = days.flatMap(d => d.legs.filter(l => l.type === 'flight'));
  for (const leg of flights) {
    const [price, label] = airFares[leg.a + '-' + leg.b];
    add('Volo · ' + label, price);
  }
  const landOnly = route === 'friends';
  const overland = route === 'overland';
  const firstRentalDay = landOnly ? 0 : days.findIndex(d =>
    d.night === 'Ondangwa' || d.legs.some(l => l.type === 'flight' && l.b === 'windhoek'));
  const capeFlightDay = days.findIndex(d => d.legs.some(l => l.type === 'flight' && l.b === 'cape'));
  const northernReturn = route === 'angola' && !selected.includes('coast');
  const departureDay = days.findIndex(d => d.legs.some(l => l.a === 'cape' && l.b === 'rome'));
  const returnDay = overland ? departureDay : landOnly ? days.length - 1 : capeFlightDay - Number(northernReturn);
  const rentalDays = days.slice(firstRentalDay, returnDay + 1);
  const billableDays = Math.max(6, rentalDays.length);
  add('4×4 condiviso · ' + billableDays + ' giorni', billableDays * 106.5 / travellers);
  if (flights.some(l => l.a === 'walvis')) add('Riconsegna a Walvis Bay · riferimento', localToEuro(5000) / travellers);
  if (overland) {
    add('Auto con autista in Angola e raccordo al confine · ipotesi per 4 giorni', 4 * 240 / travellers);
    add('Riconsegna a Città del Capo · riferimento', localToEuro(13500) / travellers);
    add('Autorizzazione transfrontaliera e oneri · accantonamento per gruppo ripartito', 150 / travellers);
  }
  if (route === 'angola' || overland) add('Consegna a Ondangwa · accantonamento', 500 / travellers);
  const fuel = fuelByCountry(route, days);
  for (const row of fuel) {
    if (row.kind === 'rental') add('Gasolio · ' + dieselRates[row.country].name, row.perPerson);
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
    else if (['Luanda', 'Lubango', 'Città del Capo', 'Sumbe', 'Benguela', 'Springbok', 'Clanwilliam'].includes(night)) lodging += 45;
    else lodging += 30;
  }
  add('Pernottamenti · ' + paidNights + ' notti a terra', lodging);
  add('Pasti e acqua · ipotesi', (landOnly ? days.length : paidNights + 1) * 25);
  add('Visto Namibia · adulto italiano', localToEuro(1600));

  const sites = days.flatMap(d => d.sites);
  const parkForSite = {etosha:'Etosha', sossusvlei:'Namib', sesriem:'Namib', fish:'Canyon', waterberg:'Waterberg'};
  const parkDays = days.reduce((count, d) => {
    const parks = new Set(d.sites.map(s => parkForSite[s]).filter(Boolean));
    if (d.legs.some(l => l.a === 'halali' && (l.b === 'waterberg' || l.b === 'namutoni'))) parks.add('Etosha');
    return count + parks.size;
  }, 0);
  if (parkDays) add('Parchi namibiani · ' + parkDays + ' giorni stimati', localToEuro(parkDays * (280 + 60 / travellers)));
  if (sites.includes('quiver')) add('Quivertree e Giant’s Playground · accantonamento', localToEuro(250));
  if (sites.includes('sossusvlei')) add('Navetta per le dune', localToEuro(180));
  if (sites.includes('okonjima')) add('Tracking del leopardo', localToEuro(1600));
  if (sites.includes('sandwich')) add('Sandwich Harbour · riferimento 2026', localToEuro(3095));
  if (!landOnly) {
    add('Trasferimenti urbani e aeroportuali · ipotesi', 100);
    add('Funivia, Boulders e Cape Point', localToEuro(475 + 282 + 592));
    if (!overland) add('Trasporti sulla penisola del Capo · ipotesi', 90);
    if (!overland) add('Terza giornata al Capo · riferimento Robben Island', localToEuro(600));
  }
  if (route === 'angola') add('Escursioni da Lubango e trasferimento di frontiera · ipotesi', 150);
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const note = landOnly
    ? 'Per adulto, solo circuito in Namibia. Voli di andata e ritorno esclusi.'
    : 'Per adulto, da Roma a Roma. Voli e spese condivise per cinque adulti inclusi.';
  return {total, items, note, fuel};
}

function budgetSourcesHtml(route) {
  const flightList = Object.values(airFares).map(([price, title, method, url]) =>
    '<li>' + title + ' · ' + price.toLocaleString('it-IT') + ' €. ' + link(method,url) + '</li>').join('');
  return '<h3>Come leggere la stima</h3><p>Verifica del 29 novembre 2026 per febbraio–marzo 2027. Importi in euro per adulto. Ogni voce è arrotondata prima della somma. Biglietti, camere e mezzo per cinque persone richiedono conferma sulle stesse date.</p>' +
    (route==='overland'?'<h3>Da Luanda al Capo in auto</h3><p>Per i quattro giorni di strada in Angola, compreso il raccordo per Ondangwa, ipotizziamo 240 € al giorno per gruppo con autista e carburante. Il 4×4 namibiano è conteggiato dal ritiro a Ondangwa alla partenza da Città del Capo. Usiamo il riferimento di 13.500 N$ per la riconsegna al Capo e accantoniamo 150 € per gruppo per gli oneri transfrontalieri. Richiedere un preventivo unico che confermi ritiro, copertura in Sudafrica e riconsegna. Le notti di transito in Angola e Sudafrica sono stimate a 45 € per adulto. '+link('Riconsegne Advanced Car Hire','https://www.advancedcarhire.com/one-way-fees/')+'.</p>':'') +
    '<h3>Voli di sola andata</h3><ul>' + flightList + '</ul><p>Le medie riflettono le vendite storiche degli intermediari. Per Lubango usiamo un prezzo osservato. Bagagli acquistati a parte, scelta del posto e differenze da biglietti multidestinazione sono esclusi.</p>' +
    '<h3>Fuoristrada e carburante</h3><p>Hilux attrezzato per 3–5 persone. Media semplice di due categorie Asco, Budget VTT e standard T. Fino al 14 marzo 2027 costano 93 e 120 € al giorno per veicolo, quindi usiamo 106,50 €. Dal 15 marzo il riferimento sale a 116 € (102 e 130 €). Il totale usa la prima fascia. Contiamo i giorni di calendario dal ritiro alla riconsegna inclusi, con almeno sei giorni per applicare il listino. Confermare orari, quinto letto e capacità bagagli. ' +
    link('Listino Asco 2027','https://www.ascocarhire.com/rates-2027.html') + '.</p>' +
    '<p>Per la costa usiamo come confronto i 5.000 N$ di Advanced Car Hire per veicolo. Per il ritiro a Ondangwa accantoniamo 500 € per gruppo, da quotare. Franchigia, coperture aggiuntive e cauzione sono escluse. ' +
    link('Riconsegne Advanced Car Hire','https://www.advancedcarhire.com/one-way-fees/') + '.</p>' +
    '<h3>Notti, attività e spese locali</h3><p>Per adulto a notte: Okaukuejo 460 N$, Sesriem 670 N$, Spitzkoppe 320 N$ con accesso incluso e Okonjima 880 N$ più 385 N$ di contributo alla riserva. Per le altre notti ipotizziamo 45 € a testa in Angola o al Capo, 30 € in Namibia. Pasti e acqua 25 € per giornata a terra. Per i parchi namibiani di gruppo 1 stimiamo un ingresso per parco e giorno di visita previsto, inclusi Etosha e Waterberg nella giornata di trasferimento fra i due. Applichiamo 280 N$ per adulto internazionale più 60 N$ per il veicolo namibiano divisi fra cinque. Gli orari di ingresso e uscita possono modificare le giornate addebitate. Le spese di trasferimento sono ipotesi per persona. Le guide facoltative di Spitzkoppe e le degustazioni nei vigneti sono escluse. A Quivertree accantoniamo 250 N$ a persona da confermare sul posto. Nei percorsi con l’opzione Robben Island usiamo 600 R a testa come riferimento per la terza giornata al Capo. Assicurazione sanitaria, mance, acquisti personali e costi aggiuntivi per documenti restano da quotare. ' +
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
