import { performance } from 'node:perf_hooks';
import os from 'node:os';
import { solve } from './solver.mjs';
import { replay } from './engine.mjs';
import { PUZZLES } from './puzzles.mjs';
const puzzles=PUZZLES.map(p=>{const s=solve(p);const start=performance.now();let actions=0;for(let i=0;i<20;i++){replay(p,s.solutions[0]);actions+=s.solutions[0].length;}return {id:p.id,status:s.status,maximum:s.maximum,states:s.states,leaves:s.leaves,solveMs:s.elapsedMs,optimalCount:s.optimalCount,replayMsPerAction:Number(((performance.now()-start)/actions).toFixed(4))};});
console.log(JSON.stringify({environment:{node:process.version,platform:process.platform,arch:process.arch,osRelease:os.release()},method:'One exhaustive solve per puzzle; 20 saved-trace replays each. No deduplication/pruning. Timing and memory are machine-specific; RSS is process high-water mark, not solver allocation.',maxRSSKiB:process.resourceUsage().maxRSS,puzzles},null,2));
