// Official demographic reference. Delimo counts are delivery diagnostics, never a fallback.
export const POPULATION_SOURCE='OFS / STATPOP';
export const POPULATION_DEFINITION='permanent-resident-population';
export const POPULATION_API='https://www.pxweb-admin-a.bfs.admin.ch/api/v1/fr/px-x-0103010000_201/px-x-0103010000_201.px';
export const POPULATION_URL='https://www.pxweb-admin-a.bfs.admin.ch/pxweb/fr/px-x-0103010000_201/-/px-x-0103010000_201.px/';
export function minimumPopulationYear(now=new Date()) {
  // Annual definitive results are expected by the end of September of the following year.
  return now.getUTCFullYear()-(now.getUTCMonth()>=9?1:2);
}
export function validatePopulationReference(data,{now=new Date(),ids=[]}={}) {
  const meta=data?.meta;
  if(meta?.source!==POPULATION_SOURCE||meta.definition!==POPULATION_DEFINITION||meta.api!==POPULATION_API||!Number.isInteger(meta.year)||meta.referenceDate!==`${meta.year}-12-31`||meta.year>now.getUTCFullYear()-1)throw new Error('Référence démographique OFS invalide / Ungültige BFS-Bevölkerungsreferenz.');
  if(meta.year<minimumPopulationYear(now))throw new Error(`Population OFS ${meta.year} périmée : actualisation requise / BFS-Bevölkerung veraltet: Aktualisierung erforderlich.`);
  const byId=new Map();
  for(const row of data.municipalities??[]) {
    if(!Number.isInteger(row.bfs_id)||row.bfs_id<=0||!Number.isInteger(row.population)||row.population<0||byId.has(row.bfs_id))throw new Error('Population OFS : identifiant ou effectif invalide / Ungültige BFS-Nummer oder Bevölkerung.');
    byId.set(row.bfs_id,row);
  }
  if(!byId.size||meta.rowCount!==byId.size||!Number.isInteger(meta.nationalTotal)||meta.nationalTotal<=0||[...byId.values()].reduce((sum,r)=>sum+r.population,0)!==meta.nationalTotal)throw new Error('Population OFS : contrôle du total national échoué / BFS-Bevölkerung: Kontrollsumme ungültig.');
  const missing=ids.filter(id=>!byId.has(Number(id)));
  if(missing.length)throw new Error(`Population OFS manquante pour ${missing.join(', ')} / BFS-Bevölkerung fehlt. Aucun remplacement par Delimo.`);
  return {meta,byId};
}
export function attachPopulationReference(rows,data,options={}) {
  const {meta,byId}=validatePopulationReference(data,{...options,ids:rows.map(row=>row.id)});
  if(rows.length!==byId.size||new Set(rows.map(row=>Number(row.id))).size!==rows.length)throw new Error('Registre communal incomplet ou dupliqué / Gemeinderegister unvollständig oder doppelt.');
  return rows.map(row=>{
    const value=byId.get(Number(row.id)).population;
    return {...row,delimoExpectedPopulation:row.delimoExpectedPopulation??row.expectedPopulation,
      population:value,expectedPopulation:value, // Legacy view alias, normalized once for every consumer.
      populationReference:{source:meta.source,definition:meta.definition,year:meta.year,referenceDate:meta.referenceDate,url:meta.url,value}};
  });
}
export function populationForQuote(row,{now=new Date()}={}) {
  const ref=row?.populationReference;
  if(!Number.isInteger(ref?.year)||ref?.source!==POPULATION_SOURCE||ref.definition!==POPULATION_DEFINITION||!Number.isInteger(ref.value)||ref.value<0||ref.value!==row.population||ref.value!==row.expectedPopulation||ref.referenceDate!==`${ref.year}-12-31`||ref.year<minimumPopulationYear(now)||ref.year>now.getUTCFullYear()-1)throw new Error('Population officielle absente, périmée ou incohérente : actualisez les communes avant de chiffrer / Offizielle Bevölkerung fehlt, ist veraltet oder widersprüchlich: Gemeinden aktualisieren.');
  return ref.value;
}
export function populationReferenceText(ref,language='fr') {
  if(!ref)return '';
  const date=ref.referenceDate.split('-').reverse().join('.');
  return language==='de'?`Ständige Wohnbevölkerung · BFS/STATPOP ${ref.year} · Stand ${date}. Delimo-Liefermengen sind ein separater Indikator.`:`Population résidante permanente · OFS/STATPOP ${ref.year} · au ${date}. Les effectifs livrés à Delimo sont un indicateur distinct.`;
}
