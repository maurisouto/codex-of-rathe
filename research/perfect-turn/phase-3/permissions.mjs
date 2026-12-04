// Generalizes Kano's source/type predicate and AP-free play semantics without editing frozen profiles.
export const IO_PERMISSION=Object.freeze({zone:'deck',class:'Mechanologist',subtype:'Item',minimumCost:0,maximumCost:1,surcharge:1,asInstant:true});
export function matchesPermission(card,permission){return Boolean(card&&(!permission.class||card.classes.includes(permission.class))&&(!permission.subtype||card.subtypes.includes(permission.subtype))&&card.cost>=(permission.minimumCost??0)&&card.cost<=(permission.maximumCost??Infinity));}
export const KANO_PERMISSION=Object.freeze({zone:'banish',subtype:'Non-Attack',asInstant:true});
