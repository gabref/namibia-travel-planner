'use strict';

(function () {
  const nad = value => value / 18.8463;
  const aoa = value => value / 1018.89;
  const add = (...ranges) => ranges.reduce(([a,b],[c,d]) => [a+c,b+d], [0,0]);
  const times = (range,n) => range.map(x=>x*n);
  const fixed = n => [n,n];
  const fuel = (km,price,consumption=[11,13]) => [km*price*consumption[0]/100, km*price*consumption[1]/100];
  const euro = new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0});
  const money = n => euro.format(n);
  const range = ([a,b]) => Math.round(a)===Math.round(b) ? money(a) : money(a)+'–'+money(b);
  const quotes = {
    plain:{base:15840, handover:10200, hold:35000},
    tent:{base:17340, handover:10200, hold:35000},
    angola:{base:3000000, hold:1000000}
  };
  const routes = [
    {id:'short',title:'Windhoek essenziale · Etosha',label:'Opzione più economica; 11 giorni anche contando il rientro con il volo del lunedì',route:'Lubango → Oshikango/Ondangwa → Etosha → Windhoek → volo al Capo',out:750,returnN:800,returnZA:0,parkDays:1,sharedDays:3,backDays:2,cape:'windhoek',stops:'G1 frontiera e ritiro; G2 Etosha (Namutoni o Halali secondo disponibilità); G3 Windhoek e separazione. Coppia: G4 verso nord, G5 frontiera e Lubango. Per il volo, meglio lasciare margine o pernottare a Windhoek.',split:'Windhoek'},
    {id:'full',title:'Windhoek panoramica · Etosha e dune',label:'Include le dune: verifica se il limite finisce alla separazione',route:'Lubango → Etosha → tappa di transito (o costa, con un giorno in più) → Sesriem/Sossusvlei → Windhoek → volo al Capo',out:1500,returnN:800,returnZA:0,parkDays:3,sharedDays:5,backDays:2,cape:'windhoek',stops:'G1 frontiera; G2 Etosha; G3 transito verso sud; G4 Sesriem/Sossusvlei; G5 Windhoek. Coppia: G6 verso nord e G7 Lubango. Swakopmund o Walvis Bay meritano una notte in più invece di incastrarle nella giornata di guida.',split:'Windhoek'},
    {id:'south-air',title:'Upington · canyon e volo al Capo',label:'Solo con autorizzazione scritta del noleggiatore per il Sudafrica',route:'Lubango → Etosha → Sesriem → Keetmanshoop → Fish River Canyon/Hobas → Noordoewer → Upington → volo al Capo',out:1750,outZA:345,returnN:1400,returnZA:345,parkDays:4,sharedDays:7,backDays:3,cape:'upingtonAir',stops:'G1–G2 frontiera ed Etosha; G3–G4 transito e Sesriem; G5 Keetmanshoop; G6 canyon; G7 Upington. Coppia: G8–G10 rientro via Namibia. Il diretto Airlink è da allineare a un feriale; il weekend può richiedere attesa o scalo.',split:'Upington'},
    {id:'south-road',title:'Upington · canyon e strada al Capo',label:'Tre giorni di strada dopo la separazione; non la sceglierei solo per risparmiare',route:'Come sopra fino a Upington; poi Augrabies → Springbok → Città del Capo, circa 950–970 km in tre',out:1750,outZA:345,returnN:1400,returnZA:345,parkDays:4,sharedDays:7,backDays:3,cape:'upingtonRoad',stops:'Stessa separazione e stesso rientro della coppia. I tre proseguono con una seconda auto, idealmente due notti di transito; confermare il supplemento di riconsegna e l’attrezzatura da campeggio.',split:'Upington'}
  ];
  const rentalOptions = {
    // Solo i prezzi realmente ricevuti sono importi fissi. Le varianti non confermate non diventano una prenotazione.
    savanna:{label:'Savanna · Oshikango A/R (quotato)',type:'nam',legs:2,status:'Prezzo su 10 giorni e due consegne confermato; disponibilità da verificare.'},
    'savanna-one':{label:'Savanna · Oshikango → Windhoek (ipotesi)',type:'nam',legs:1,bus:true,status:'Ipotesi: un solo supplemento di 10.200 N$ e riconsegna in sede a Windhoek. Da far confermare; la coppia torna senza noleggio.'},
    ondangwa:{label:'Ondangwa · ritiro e riconsegna in sede (in attesa)',type:'nam',legs:0,status:'Preventivo richiesto; non sostituire l’ipotesi con un prezzo ricevuto.'},
    angola:{label:'Auto da Lubango · solo riferimento FormulaSul',type:'angola',status:'Riferimento Angola: niente tenda; autorizzazione e copertura Namibia/Sudafrica non confermate.'}
  };
  function estimate(route, settings) {
    const {arrival='air', rental='savanna', tent=false, capeNights=4, capFrom='together', coupleLuanda=false, ondangwaRate=null} = settings;
    const provider=rentalOptions[rental];
    if (!provider || (provider.bus && route.split!=='Windhoek')) return {unavailable:true};
    const angola=provider.type==='angola';
    const southern=route.split==='Upington';
    const shared=[];
    const three=[];
    const pair=[];
    const row=(bucket,label,value)=>bucket.push({label,value});
    const preDays=arrival==='road'?7:6;
    const travelDays=route.sharedDays+route.backDays;
    const fullDays=preDays+travelDays;
    const splitDays=preDays+route.sharedDays;
    const counted=capFrom==='join'?fullDays:capFrom==='together'?splitDays:travelDays;
    const sharedLodging=route.sharedDays-1; // la notte dopo la separazione è già nei costi dei sottogruppi
    row(shared,'Luanda → Lubango in cinque',arrival==='road'?[450,750]:times([150,200],5));
    row(shared,'Pernotti Angola e pasti (incluse 3 giornate già riservate)',times(add(times([20,40],preDays),times([15,25],preDays)),5));
    row(shared,'Carburante condiviso prima della separazione',add(fuel(route.out,nad(30)),fuel(route.outZA||0,33.62/18.8463),angola?fuel(429,aoa(420)):fixed(0)));
    row(shared,'Campeggi e notti di transito in Namibia/Sudafrica',times([20,36],sharedLodging*5));
    row(shared,'Pasti e acqua prima della separazione',times([18,27],route.sharedDays*5));
    row(shared,'Parchi: accantonamento (5 adulti, 1 auto)',times([75,87],route.parkDays));
    row(shared,'Visti Namibia: riserva se tutti e cinque devono pagarli', [0,nad(1600*5)]);
    if (!angola) {
      row(shared,'Lubango → Santa Clara per cinque (stima da quotare)',[150,300]);
      row(pair,'Santa Clara → Lubango per la coppia (stima da quotare)',[150,300]);
    }
    if (rental==='ondangwa') {
      row(shared,'Raccordo Oshikango → Ondangwa per cinque (stima)',[nad(315),85]);
      row(pair,'Raccordo Ondangwa → Oshikango per la coppia (stima)',[nad(138),35]);
      row(shared,ondangwaRate!==null?'Ondangwa · prezzo inserito per 10 giorni':'Ondangwa · simulazione per 10 giorni, NON preventivo',ondangwaRate!==null?fixed(ondangwaRate):[900,1200]);
    } else if (angola) {
      row(shared,'FormulaSul · riferimento nazionale, non autorizzato per il circuito',fixed(aoa(quotes.angola.base)));
    } else {
      row(shared,'Savanna · 10 giorni con IVA, pulizia e contratto',fixed(nad(quotes[tent?'tent':'plain'].base)));
      row(shared,'Savanna · consegna/ritiro a Oshikango',fixed(nad(provider.legs*quotes.plain.handover)));
    }
    if (southern) row(shared,'Secondo confine: riserva per oneri del veicolo (da confermare)',[60,160]);
    row(three,'Roma → Luanda + Città del Capo → Roma · stime precedenti, 3 persone',times([1250,1550],3));
    const onwards={windhoek:[450,660],upingtonAir:[510,690],upingtonRoad:[510,750]};
    row(three,route.cape==='upingtonRoad'?'Upington → Capo: seconda auto, riconsegna, carburante, notti, pasti e ingresso':'Voli fino al Capo per 3 · stima, escluso supplemento tenda',onwards[route.cape]);
    row(three,'Trasferimenti, trasporti e attività base al Capo', [150,300]);
    row(three,'Città del Capo: pernotti e pasti per tre',times([55,85],(capeNights + 1)*3));
    if (provider.bus) row(pair,'Coppia: posti Windhoek → Oshikango, non verificati per la data',[nad(806),100]);
    else row(pair,'Coppia: gasolio dopo la separazione',add(fuel(route.returnN,nad(30)),fuel(route.returnZA,33.62/18.8463),angola?fuel(429,aoa(420)):fixed(0)));
    row(pair,'Coppia: pernotti e pasti del rientro',times([40,65],2*route.backDays));
    if (coupleLuanda) row(pair,'Coppia: Lubango → Luanda in aereo (stima)',[300,400]);
    const sum = rows => add(...rows.map(r=>r.value));
    const sharedTotal=sum(shared), threeTotal=sum(three), pairTotal=sum(pair);
    return {shared,three,pair,sharedTotal,threeTotal,pairTotal,group:add(sharedTotal,threeTotal,pairTotal),
      perThree:add(times(sharedTotal,1/5),times(threeTotal,1/3)),
      perPair:add(times(sharedTotal,1/5),times(pairTotal,1/2)),
      travelDays,fullDays,splitDays,counted,dayOk:counted<=11,
      incompatible: southern || angola,
      hold:angola?aoa(quotes.angola.hold):rental==='ondangwa'?null:nad(quotes.plain.hold),
      landTotal:add(sharedTotal,pairTotal),coupleLuanda,rental,tent,arrival};
  }
  if (typeof module !== 'undefined') module.exports={routes,rentalOptions,quotes,estimate};
  if (typeof document === 'undefined') return;
  const root=document.getElementById('preventivi-reali');
  if (!root) return;
  const byId=id=>document.getElementById(id);
  const form=byId('group-budget-form');
  const results=byId('group-budget-results');
  const options=Object.entries(rentalOptions).map(([id,opt])=>'<option value="'+id+'">'+opt.label+'</option>').join('');
  byId('group-rental').innerHTML=options;
  function lineList(rows) {
    return '<ul class="group-cost-list">'+rows.map(r=>'<li><span>'+r.label+'</span><strong>'+range(r.value)+'</strong></li>').join('')+'</ul>';
  }
  function render() {
    const val=id=>byId(id).value;
    const rate=val('group-ond-rate');
    const settings={arrival:val('group-arrival'),rental:val('group-rental'),capeNights:Number(val('group-cape')),
      capFrom:val('group-cap'),tent:byId('group-tent').checked,coupleLuanda:byId('group-return').checked,
      ondangwaRate:rate!==''&&Number.isFinite(Number(rate))&&Number(rate)>=0?Number(rate):null};
    byId('group-ond-field').hidden=settings.rental!=='ondangwa';
    byId('group-tent-field').hidden=!settings.rental.startsWith('savanna');
    byId('group-rental-status').textContent=rentalOptions[settings.rental].status+
      (settings.tent&&settings.rental.startsWith('savanna')?' Tenda e attrezzatura SOLO per 1–2: gli altri posti letto vanno organizzati.':'');
    const list=routes.map(route=>({route,b:estimate(route,settings)}));
    const preferred=list.find(({b})=>!b.unavailable&&b.dayOk&&!b.incompatible)?.route.id;
    const benchmarkRoute=routes[0];
    byId('group-rental-compare').innerHTML=Object.entries(rentalOptions).map(([id,opt])=>{
      const b=estimate(benchmarkRoute,{...settings,rental:id});
      const selected=[...b.shared,...b.pair].filter(r=>/^(Savanna|Ondangwa|FormulaSul|Raccordo)/.test(r.label));
      const direct=add(...selected.map(r=>r.value));
      return '<li><span>'+opt.label+'</span><strong>'+range(direct)+'</strong></li>';
    }).join('');
    results.innerHTML=list.map(({route,b})=>{
      if(b.unavailable) return '<article class="group-card"><h3>'+route.title+'</h3><p>Non combinabile con la riconsegna a Windhoek. Cambia la formula del noleggio per stimarlo.</p></article>';
      return '<article class="group-card'+(preferred===route.id?' group-card-pick':'')+'">'+
        '<p class="eyebrow">'+route.label+'</p><h3>'+route.title+'</h3><p>'+route.route+'</p>'+
        '<p><strong>'+b.counted+' giorni</strong> nel conteggio scelto · '+b.travelDays+' da Lubango a Lubango · '+b.splitDays+' insieme fino alla separazione · '+b.fullDays+' dall’arrivo a Luanda fino al rientro della coppia a Lubango.'+
        (b.dayOk?'':' <strong>Fuori dal limite di 11.</strong>')+
        (settings.coupleLuanda?' Il volo della coppia per Luanda va allineato al rientro; può aggiungere un giorno.':'')+'</p>'+
        (b.incompatible?'<p><strong>Solo simulazione.</strong> '+(route.split==='Upington'?'Richiedere autorizzazione e assicurazione per il Sudafrica. ':'')+
        (settings.rental==='angola'?'FormulaSul non ha confermato il permesso né la copertura in Namibia.':'')+'</p>':'')+
        '<dl><div><dt>Parte comune + rientro della coppia</dt><dd>'+range(b.landTotal)+'</dd></div><div><dt>Totale per tutti e 5</dt><dd>'+range(b.group)+'</dd></div><div><dt>Per ciascuno dei 3 (Roma–Roma)</dt><dd>'+range(b.perThree)+'</dd></div>'+
        '<div><dt>Per ciascuno della coppia</dt><dd>'+range(b.perPair)+'</dd></div><div><dt>Cauzione / blocco separato</dt><dd>'+(b.hold===null?'Da confermare':money(b.hold))+'</dd></div></dl>'+
        '<details><summary>Giornate e voci di costo</summary><p>'+route.stops+'</p><h4>Spese comuni divise in cinque</h4>'+lineList(b.shared)+
        '<h4>Spese solo per i tre</h4>'+lineList(b.three)+'<h4>Spese solo per la coppia</h4>'+lineList(b.pair)+'</details></article>';
    }).join('');
  }
  form.addEventListener('input',render);
  form.addEventListener('submit',e=>e.preventDefault());
  render();
})();
