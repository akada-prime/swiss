// Vendor bundles are pinned by their catalog version, independently of commercial terms.
export function catalogParameters(rows,versions){
  if(rows.length===1){
    if(versions.some(row=>row.vendor==='abacus'&&row.id===rows[0].catalog_version_id)&&rows[0].content.erp_defaults?.abacus)
      throw Error('Incomplete private catalog');
    return structuredClone(rows[0].content);
  }
  const abacus=versions.find(row=>row.vendor==='abacus');
  const vendor=rows.find(row=>row.catalog_version_id===abacus?.id);
  const common=rows.filter(row=>row!==vendor);
  if(!vendor||common.length!==1||!vendor.content.erp_defaults?.abacus||!vendor.content.publisher_rent?.abacus)
    throw Error('Incomplete private catalog');
  const out=structuredClone(common[0].content),extra=vendor.content;
  const days=extra.service_presets?.standard??{};
  if(Object.keys(days).some(key=>!key.startsWith('abacus/')))throw Error('Invalid vendor service scope');
  out.publisher_rent={...out.publisher_rent,abacus:structuredClone(extra.publisher_rent.abacus)};
  out.service_presets={...out.service_presets,standard:{...out.service_presets?.standard,...structuredClone(days)}};
  out.erp_defaults={...out.erp_defaults,abacus:structuredClone(extra.erp_defaults.abacus)};
  return out;
}
