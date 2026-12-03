import { performance } from 'node:perf_hooks';
import { legalActions, load, step, validate, totalDamage } from './engine.mjs';
// Exhaustive tree search: no heuristic pruning, no state equivalence assumptions.
export function solve(p,{maxStates=100000,maxMs=10000,maxDepth=Object.keys(p?.cards ?? {}).length*(p?.hero==='kano-dracai-of-aether'?4:1)+1}={}) {
  const started=performance.now(), errors=validate(p);
  if(errors.length)return {status:'INVALID',errors};
  if(!Number.isInteger(maxStates)||maxStates<1||!Number.isFinite(maxMs)||maxMs<0||!Number.isInteger(maxDepth)||maxDepth<0) return {status:'INVALID',errors:['Invalid search limits.']};
  let states=0,leaves=0,best=-1,optimalCount=0,incomplete=false,reason=null;
  const solutions=[], terminalScores=new Set();
  function visit(s,trace) {
    if(states>=maxStates || performance.now()-started>=maxMs || trace.length>maxDepth){incomplete=true;reason=states>=maxStates?'state-limit':trace.length>maxDepth?'depth-limit':'time-limit';return;}
    states++;
    if(s.terminal) {
      const damage=totalDamage(s);leaves++;terminalScores.add(damage);
      if(damage>best){best=damage;optimalCount=0;solutions.length=0;}
      if(damage===best){optimalCount++;if(solutions.length<3)solutions.push(trace);}
      return;
    }
    for(const action of legalActions(s)) {visit(step(s,action),[...trace,action]);if(incomplete)return;}
  }
  visit(load(p),[]);
  return {status:incomplete?'UNKNOWN-INCOMPLETE':p.objective.type==='MINIMUM_DAMAGE'&&best<p.objective.threshold?'UNSOLVABLE':'VERIFIED',complete:!incomplete,reason,maximum:incomplete?null:best,bestFound:best,solutions,optimalCount,states,leaves,terminalScores:[...terminalScores].sort((a,b)=>a-b),elapsedMs:Number((performance.now()-started).toFixed(3)),limits:{maxStates,maxMs,maxDepth}};
}
