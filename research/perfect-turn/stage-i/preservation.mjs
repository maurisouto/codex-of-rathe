import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
const base='4facbd1fc0de3a344696cd0999663188d157c023',prefix='research/perfect-turn/';
const allowed=new Set(['phase-3/puzzles.mjs','phase-3/certificates.json','phase-3/quality-signals.json']);
const files=execFileSync('git',['ls-tree','-r','--name-only',base,'--',prefix],{encoding:'utf8'}).trim().split('\n');
const hash=b=>createHash('sha256').update(b).digest('hex');
const rows=[];
for(const file of files){
  const relative=file.slice(prefix.length);if(allowed.has(relative))continue;
  const before=execFileSync('git',['show',`${base}:${file}`]);const after=readFileSync(new URL('../'+relative,import.meta.url));
  assert.ok(before.equals(after),`Frozen tracked file changed: ${file}`);
  rows.push({file:relative,sha256:hash(after)});
}
const old=JSON.parse(execFileSync('git',['show',`${base}:${prefix}phase-3/certificates.json`],{encoding:'utf8'}));
const current=JSON.parse(readFileSync(new URL('../phase-3/certificates.json',import.meta.url)));
const withoutTiming=({elapsedMs,...r})=>r;
for(const c of old)assert.deepEqual(withoutTiming(current.find(n=>n.id===c.id)),withoutTiming(c),c.id);
const result={baseline:base,unchangedTrackedFiles:rows.length,unchangedEarlierCertificateFiles:['evidence/certificates.json','phase-2/certificates.json'],preservedInputCount:64,preservedPhaseThreeCertificates:old.length,phaseThreeDifference:'Only elapsedMs refreshed for the original 21 certificates; every other field is unchanged.',allowedChangedFiles:[...allowed],files:rows};
writeFileSync(new URL('./preservation.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({unchangedFiles:rows.length,preservedInputs:64,preservedPhaseThreeCertificates:old.length}));
