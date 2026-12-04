import {CARDS} from '../registry.mjs';
export const card=(s,uid)=>CARDS[s.cards[uid]];
export function payments(s,cost,excluded=[]){
 const out=[];
 function visit(ids,rp,chosen){if(rp>=cost){out.push(chosen);return;}for(const uid of ids)visit(ids.filter(x=>x!==uid),rp+card(s,uid).pitch,[...chosen,uid]);}
 visit(s.hand.filter(x=>!excluded.includes(x)),s.resources,[]);return out;
}
export function pay(s,pitch,cost,emit){
 for(const uid of pitch){s.hand.splice(s.hand.indexOf(uid),1);s.pitch.push(uid);s.resources+=card(s,uid).pitch;emit('pitch',{card:uid,resources:s.resources});}
 s.resources-=cost;emit('pay',{cost,resources:s.resources});
}
