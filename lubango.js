'use strict';

const lubangoFields=[
  {label:'Partenza da Luanda',values:{road2:'4×4 a G2',road3:'4×4 a G3',air2:'Aereo a G2',air3:'Aereo a G3'}},
  {label:'Cabo Ledo',values:{beach:'Spiaggia e pernottamento',beachStop:'Breve sosta in spiaggia, poi Benguela',pass:'Proseguire fino a Benguela'}},
  {label:'Benguela',values:{one:'Partire il giorno dopo',two:'Partire due giorni dopo',skipMinistry:'Solo pernottamento di transito'}},
  {label:'Da Lubango verso il Capo',values:{nam:'Via Etosha e Windhoek',viaLuanda:'Voli via Luanda'}},
  {label:'Arrivo a Città del Capo',values:{g10:'G10',g11:'G11',g12:'G12'}}
];

function spareDay(night){
  const d=night==='Namutoni'
    ? day('Giornata a Etosha','Safari locale con base al campo di Namutoni.',night,[],['etosha'])
    : day('Sosta a '+night,'Giornata sul posto prima del prossimo trasferimento.',night);
  return {...d,spareNight:true,angolaRental:night==='Cabo Ledo'};
}
function lubangoDays(choices){
  const [start,coast,benguela,exit,target]=choices;
  const arrival=Number(target.slice(1));
  const days=[arrivalInLuanda()];
  if(start.endsWith('3')) days.push(day('Giornata a Luanda','Sistemazione e tempo con gli amici prima della partenza a G3.','Luanda'));
  if(start.startsWith('air')){
    days.push(day('Volo da Luanda a Lubango','Trasferimento al terminal indicato sul biglietto e volo domestico. Verificate la partenza TAAG da NBJ sulla data scelta.','Lubango',[fly('luanda','lubango','circa 1 h 45')]));
  }else{
    const rentalStart=days.length;
    if(coast==='beach'){
      days.push(day('Spiaggia di Cabo Ledo','Ritirate un 4×4 a cinque posti a Luanda. Sosta sulla costa e notte a Cabo Ledo.','Cabo Ledo',[road('luanda','caboLedo',116,120,'aoRoutes')]),
        day('Da Cabo Ledo a Benguela','Seguite la costa via Porto Amboim e Sumbe. Lasciate margine per le soste.','Benguela',[road('caboLedo','sumbe',210,215,null),road('sumbe','benguela',208,225)]));
    }else if(coast==='beachStop'){
      days.push(day('Cabo Ledo e Benguela in giornata','Ritiro del mezzo presto a Luanda. La giornata prevede circa 9 h 20 di sola guida. Limitate la sosta in spiaggia per arrivare a Benguela con luce.','Benguela',[road('luanda','caboLedo',116,120,'aoRoutes'),road('caboLedo','sumbe',210,215,null),road('sumbe','benguela',208,225)]));
    }else{
      days.push(day('Da Luanda a Benguela','Ritiro del 4×4 e partenza presto. Circa 9 h 20 di guida prima delle pause.','Benguela',[road('luanda','sumbe',326,335),road('sumbe','benguela',208,225)]));
    }
    if(benguela==='two')days.push(day('Predicazione a Benguela','Una giornata intera con la congregazione. Concordate il programma con i referenti locali.','Benguela'));
    const service=benguela==='one';
    days.push(day(service?'Predicazione a Benguela e viaggio a Lubango':'Da Benguela a Lubango',
      (service?'Breve uscita al mattino da concordare, poi partenza con luce sufficiente per circa sei ore di strada. ':'Partenza verso l’altopiano. ')+
      'Riconsegna del 4×4 a Lubango nel giorno di arrivo, prima dei tre giorni di predicazione.','Lubango',[road('benguela','lubango',357,380,'aoRoutes')]));
    for(const d of days.slice(rentalStart))d.angolaRental=true;
    if(coast!=='pass')days[rentalStart].agenda='Spiaggia di Cabo Ledo';
    if(service)days.at(-1).agenda='Predicazione a Benguela al mattino';
  }
  for(let n=1;n<=3;n++)days.push({...day('Predicazione a Lubango · '+n+' di 3','Giornata intera riservata alla predicazione. Orari e punti di incontro da concordare con la congregazione locale.','Lubango'),lubangoService:true,lastService:n===3});
  const viaNamibia=exit==='nam';
  const slack=arrival-days.length-(viaNamibia?4:1);
  if(slack<0)return null;
  if(viaNamibia){
    days.push(day('Frontiera e notte a Ondangwa','Trasferimento separato dal noleggio angolano, via Santa Clara e Oshikango. Concordate passaggio e attese alla frontiera e il mezzo namibiano a Ondangwa.','Ondangwa',angolaBorderDrive().map(l=>({...l,transfer:true,transferName:'Trasferimento di frontiera'}))),
      day('Etosha da King Nehale a Namutoni','Ingresso da nord e pernottamento a Namutoni. Verificate apertura del cancello e posto al campo.','Namutoni',[road('ondangwa','namutoni',150,180,undefined,['gate'])],['etosha']));
    for(let i=0;i<slack;i++)days.push(spareDay('Namutoni'));
    days.push(day('Da Etosha a Windhoek','Uscita dal lato orientale, poi B1 verso Windhoek. Pernottamento prima del volo.','Windhoek',[road('namutoni','tsumeb',114,110),road('tsumeb','windhoek',429,310)],['etosha']),
      day('Volo da Windhoek al Capo','Navetta a Hosea Kutako. Voi tre volate a Città del Capo.','Città del Capo',[{...road('windhoek','wdh',45,50),transfer:true},fly('wdh','cape','circa 2 h 05')],['cape']));
  }else{
    for(let i=0;i<slack;i++)days.push(spareDay('Lubango'));
    days.push(day('Lubango → Luanda → Città del Capo','Collegamento con scalo a Luanda. Scegliete questa variante solo se la compagnia conferma una coincidenza con arrivo al Capo nella giornata scelta e i terminal corretti.','Città del Capo',[fly('lubango','luanda','circa 1 h 45'),fly('luanda','cape','circa 4 h')],['cape']));
  }
  // A saved redistribution assigns each spare night to an overnight stop
  // already on the route. Service, travel days and the arrival date stay fixed.
  if(choices[5]){
    const distribution=choices[5].slice(1).split('-').map(Number);
    const stops=lubangoFlexStops(coast,exit);
    const scheduled=[];
    for(const d of days){
      if(d.spareNight)continue;
      scheduled.push(d);
      const slot=stops.indexOf(d.night);
      if(slot<0 || (d.night==='Lubango' && !d.lastService))continue;
      for(let i=0;i<distribution[slot];i++){
        scheduled.push(spareDay(d.night));
      }
    }
    return scheduled.concat(capeStay(false,false));
  }
  return days.concat(capeStay(false,false));
}
function lubangoFlexStops(coast,exit){
  const stops=['Lubango'];
  if(coast==='beach')stops.unshift('Cabo Ledo');
  if(exit==='nam')stops.push('Ondangwa','Namutoni','Windhoek');
  return stops;
}
function* nightDistributions(nights,slots){
  if(slots===1){yield [nights];return;}
  for(let n=0;n<=nights;n++){
    for(const rest of nightDistributions(nights-n,slots-1))yield [n,...rest];
  }
}
function lubangoVariants(){
  const result=[];
  for(const start of Object.keys(lubangoFields[0].values)){
    for(const coast of start.startsWith('air')?['pass']:Object.keys(lubangoFields[1].values)){
      for(const benguela of start.startsWith('air')?['skipMinistry']:['one','two','skipMinistry']){
        for(const exit of ['nam','viaLuanda'])for(const target of ['g10','g11','g12']){
          const choices=[start,coast,benguela,exit,target];
          const base=lubangoDays(choices);
          if(!base)continue;
          result.push(choices);
          const spare=base.filter(d=>d.spareNight).length;
          if(!spare)continue;
          const stops=lubangoFlexStops(coast,exit);
          const usual=stops.indexOf(exit==='nam'?'Namutoni':'Lubango');
          for(const allocation of nightDistributions(spare,stops.length)){
            if(allocation[usual]!==spare)result.push([...choices,'n'+allocation.join('-')]);
          }
        }
      }
    }
  }
  return result;
}
