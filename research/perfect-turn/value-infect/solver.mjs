import {performance} from 'node:perf_hooks';
import {solve as baselineSolve} from '../value/solver.mjs';
import {legalActions,load,step,validate,score,breakdown,stable} from './engine.mjs';
import {isInfect} from './registry.mjs';
export function solve(p,limits={}){
 if(!isInfect(p))return baselineSolve(p,limits);
 const started=performance.now(),errors=validate(p);if(errors.length)return {status:'INVALID',errors};
 // Proven bound for this resource-conserving allowlist, including loads, shots, retrieval and closes.
 const {maxStates=100000,maxMs=10000,maxDepth=40*Object.keys(p.cards).length+80}=limits;
 if(!Number.isInteger(maxStates)||maxStates<1||!Number.isFinite(maxMs)||maxMs<0||!Number.isInteger(maxDepth)||maxDepth<0)return {status:'INVALID',errors:['Invalid search limits.']};
 const seen=new Set(),active=new Set(),scores=new Set(),solutions=[];
 let states=0,leaves=0,best=-1,optimalCount=0,incomplete=false,reason=null,revisited=0;
 function visit(s,trace){
  if(states>=maxStates||performance.now()-started>=maxMs||trace.length>maxDepth){incomplete=true;reason=states>=maxStates?'state-limit':trace.length>maxDepth?'depth-limit':'time-limit';return;}
  const {history,...future}=s,key=stable(future);
  if(active.has(key)){incomplete=true;reason='cycle-detected';return;}
  if(seen.has(key)){revisited++;return;}
  seen.add(key);active.add(key);states++;
  if(s.terminal){
   leaves++;const value=score(s);scores.add(value);if(value>best){best=value;optimalCount=0;solutions.length=0;}
   if(value===best){optimalCount++;if(solutions.length<3)solutions.push(trace);}
  }else for(const action of legalActions(s)){visit(step(s,action),[...trace,action]);if(incomplete)break;}
  active.delete(key);
 }
 visit(load(p),[]);
 return {status:incomplete?'UNKNOWN-INCOMPLETE':p.objective.type==='MINIMUM_DAMAGE'&&best<p.objective.threshold?'UNSOLVABLE':'VERIFIED',complete:!incomplete,reason,maximum:incomplete?null:best,bestFound:best,solutions,optimalCount,states,leaves,revisited,terminalScores:[...scores].sort((a,b)=>a-b),elapsedMs:Number((performance.now()-started).toFixed(3)),limits:{maxStates,maxMs,maxDepth},objective:p.objective.type,scoreUnit:p.objective.type==='MAXIMUM_VALUE'?'value':'damage',referenceBreakdowns:solutions.map(t=>breakdown(t.reduce(step,load(p)))),equivalence:'Exact runtime state except append-only history; terminal/optimal counts count states, not all action traces.'};
}
