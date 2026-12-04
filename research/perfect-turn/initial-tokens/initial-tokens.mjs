import {INITIAL_TOKEN_TYPES,MAX_INITIAL_TOKENS,CARDS} from './registry.mjs';
export function validateInitialTokens(entries){
 if(!Array.isArray(entries))return ['initialTokens must be an array.'];
 const errors=[],seen=new Set();let total=0;
 for(const entry of entries){
  if(!entry||typeof entry!=='object'||Array.isArray(entry)||Object.keys(entry).sort().join(',')!=='count,type'){errors.push('Each initial token entry must contain exactly type/count.');continue;}
  if(typeof entry.type!=='string'||!Object.hasOwn(INITIAL_TOKEN_TYPES,entry.type)||INITIAL_TOKEN_TYPES[entry.type].classification!=='ACTIVE'||CARDS[entry.type]?.status!=='SUPPORTED')errors.push('Unsupported initial token type.');
  if(!Number.isInteger(entry.count)||entry.count<1||entry.count>MAX_INITIAL_TOKENS)errors.push('Invalid initial token count.');else total+=entry.count;
  if(seen.has(entry.type))errors.push('Duplicate initial token type; use one count entry.');seen.add(entry.type);
 }
 if(total>MAX_INITIAL_TOKENS)errors.push('Initial token budget exceeded.');return errors;
}
export function expandInitialTokens(entries,occupied=[]){
 const errors=validateInitialTokens(entries);if(errors.length)throw new Error(errors.join('\n'));
 const taken=new Set(occupied),tokens=[];let serial=0;
 for(const {type,count} of entries)for(let i=0;i<count;i++){
  let uid;do{uid=`initial-token-${++serial}`;}while(taken.has(uid));taken.add(uid);
  const definition=INITIAL_TOKEN_TYPES[type];tokens.push({uid,card:type,steam:definition.steam,controller:definition.controller});
 }
 return tokens;
}
