export const archiveReasons=['paske','won','lost'];
export const archiveReason=row=>row?.archived?(archiveReasons.includes(row.archive_reason)?row.archive_reason:'paske'):null;
export const archiveLabel=(reason,label=fr=>fr)=>({paske:label('Paske 😂','Einfach so 😂'),won:label('Flammes 🔥','Gewonnen 🔥'),lost:label('On peut pas tout gagner 😕','Man kann nicht alles gewinnen 😕')})[reason]??'';
export const archiveReasonOptions=(value,label)=>archiveReasons.map(reason=>`<option value="${reason}" ${reason===value?'selected':''}>${archiveLabel(reason,label)}</option>`).join('');
