import {populationForQuote} from './population.js?v=20261204-population-r1';

// Same canonical reference as the table and quote; delivery counts stay explicitly separate.
export function municipalityTsv(rows,options={}) {
  const fields = [
    ['#', (_row,index)=>index+1],['Num OFS',row=>row.id],['Nom',row=>row.name],
    ['Canton',row=>row.canton],['Client',row=>row.isPrime?'Oui':'Non'],
    ['Population',row=>populationForQuote(row,options)],
    ['Date de référence population',row=>row.populationReference.referenceDate],
    ['Source population',row=>`${row.populationReference.source} ${row.populationReference.year}`],
    ['Marché',row=>row.market],['District',row=>row.district],
    ['Intégrateur',row=>row.integrator],['Métier',row=>row.software],['ERP',row=>row.erp],
    ['Modules',row=>(row.products||[]).join(' | ')],['Hébergeur',row=>row.hosting],
    ['Notes',row=>row.notes],['Statut OFS',row=>row.deliveryStatus],
    ['Population attendue (Delimo)',row=>row.delimoExpectedPopulation],
    ['Personnes livrées (Delimo)',row=>row.receivedPopulation],
    ['Date de réception',row=>row.receivedOn],['Erreur EWID',row=>row.ewidErrorRate],
    ['EWID manquants',row=>row.missingEwid],['Version eCH',row=>row.echVersion],
    ['Commentaire OFS',row=>row.comment]
  ];
  const cell=value=>{
    const text=String(value??'').replace(/[\t\r\n]+/g,' ').trim();
    return /^[=+@-]/.test(text)&&typeof value==='string'?`'${text}`:text;
  };
  return [fields.map(([label])=>label).join('\t'),
    ...rows.map((row,index)=>fields.map(([,value])=>cell(value(row,index))).join('\t'))].join('\n');
}
