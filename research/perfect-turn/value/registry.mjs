// Adjustable PO product hypothesis, not a rules claim or future damage estimate.
export const VALUE_VERSIONS=Object.freeze({schema:'5',rules:'pt-value-0.1',engine:'0.4.0+value.1',registry:'value-weights-0.1',catalog:'3.6.239',legality:'catalog-open-partial-3'});
export const TOKEN_VALUE=Object.freeze({
 might:Object.freeze({classification:'ACTIVE',weight:1}),
 gold:Object.freeze({classification:'ACTIVE',weight:1}),
 'golden-cog':Object.freeze({classification:'ACTIVE',weight:1}),
});
export const DAMAGE_WEIGHT=1;
export const isValue=p=>p?.versions?.schema==='5'||p?.objective?.type==='MAXIMUM_VALUE';
