import { performance } from 'node:perf_hooks';
import os from 'node:os';
import { solve } from './initial-tokens/solver.mjs';
import { replay } from './initial-tokens/engine.mjs';
import { PUZZLES } from './puzzles.mjs';
const puzzles=PUZZLES.map(p=>{const s=solve(p);const start=performance.now();let actions=0;for(let i=0;i<20;i++){replay(p,s.solutions[0]);actions+=s.solutions[0].length;}return {id:p.id,status:s.status,maximum:s.maximum,scoreUnit:s.scoreUnit??'damage',states:s.states,leaves:s.leaves,revisited:s.revisited??0,solveMs:s.elapsedMs,optimalCount:s.optimalCount,replayMsPerAction:Number(((performance.now()-start)/actions).toFixed(4))};});
console.log(JSON.stringify({environment:{node:process.version,platform:process.platform,arch:process.arch,osRelease:os.release()},method:'One exhaustive solve per puzzle; 20 saved-trace replays each. Legacy profiles use exhaustive trees; schemas 3–7 use exact-state memoization excluding reporting history, with no heuristic pruning. Timing and memory are machine-specific; RSS is process high-water mark, not solver allocation.',maxRSSKiB:process.resourceUsage().maxRSS,puzzles},null,2));
