import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { LEGACY_PUZZLES as PUZZLES } from '../puzzles.mjs';
import { legalActions, load, step, outcome, stable } from '../engine.mjs';
import { checkCertificate } from '../validator.mjs';

const certificates = JSON.parse(readFileSync(new URL('../evidence/certificates.json', import.meta.url)));
const accepted = PUZZLES;
function playLine(p, instructions) {
  let state = load(p);
  for (const [id, options = {}] of instructions) {
    const action = legalActions(state).find(a => a.kind === 'play' && p.cards[a.card] === id
      && Object.entries(options).every(([key, value]) => key === 'pitchId'
        ? a.pitch.length === 1 && p.cards[a.pitch[0]] === value
        : key === 'bottomId' ? p.cards[a.bottom] === value : a[key] === value));
    assert.ok(action, `Missing legal play: ${id} ${JSON.stringify(options)}`);
    state = step(state, action);
  }
  return step(state, { kind: 'finish' });
}

const examples = [
  { id: 'ira-09-empty-library-refund', best: 16, wrong: 15,
    good: [['nimblism-red'], ['lead-the-charge-red'], ['enlightened-strike-red', { mode: 'draw', bottomId: 'head-jab-red' }], ['head-jab-red'], ['wounding-blow-red']],
    bad: [['nimblism-red'], ['lead-the-charge-red'], ['enlightened-strike-red', { mode: 'power', bottomId: 'head-jab-red' }], ['wounding-blow-red']] },
  { id: 'ira-10-buff-beyond-the-toll', best: 16, wrong: 12,
    good: [['lead-the-charge-red'], ['nimblism-red'], ['surging-strike-red', { pitchId: 'head-jab-blue' }], ['snatch-red'], ['head-jab-red']],
    bad: [['lead-the-charge-red'], ['nimblism-red'], ['head-jab-blue'], ['snatch-red'], ['head-jab-red']] },
  { id: 'dash-11-clear-the-draw', best: 17, wrong: 15,
    good: [['lead-the-charge-red'], ['zero-to-sixty-red', { boost: true }], ['snatch-red'], ['zipper-hit-red', { boost: true, pitchId: 'throttle-blue' }], ['zipper-hit-yellow', { boost: false }]],
    bad: [['lead-the-charge-red'], ['snatch-red'], ['zero-to-sixty-red', { boost: true }], ['zero-to-sixty-yellow', { boost: true }], ['zipper-hit-yellow', { boost: true, pitchId: 'throttle-blue' }]] },
  { id: 'ira-12-draw-fuel-late', best: 13, wrong: 12,
    good: [['lead-the-charge-red'], ['lead-the-charge-red'], ['snatch-blue'], ['snatch-red'], ['leg-tap-red', { pitchId: 'head-jab-red' }], ['head-jab-yellow']],
    bad: [['lead-the-charge-red'], ['lead-the-charge-red'], ['snatch-blue'], ['head-jab-red'], ['snatch-red'], ['head-jab-yellow']] },
];
for (const example of examples) {
  test(`${example.id}: distinct decision has an attainable payoff and a losing alternative`, () => {
    const p = accepted.find(p => p.id === example.id);
    const certificate = certificates.find(c => c.id === p.id);
    assert.deepEqual(checkCertificate(p, certificate), []);
    const good = playLine(p, example.good), bad = playLine(p, example.bad);
    assert.equal(good.physical, example.best);
    assert.equal(bad.physical, example.wrong);
    assert.equal(certificate.maximum, example.best);
    assert.equal(outcome(p, good, certificate.maximum).success, true);
    assert.equal(outcome(p, bad, certificate.maximum).success, false);
    assert.equal(stable(playLine(p, example.good)), stable(good));
  });
}

test('the original eight input hashes and maxima remain unchanged', () => {
  const original = JSON.parse(execFileSync('git', ['show', 'edb7c490c9653052cf4a247990deb04475fe99ab:research/perfect-turn/evidence/certificates.json'], { encoding: 'utf8' }));
  for (const old of original) {
    const now = certificates.find(c => c.id === old.id);
    // Validation corrections invalidate the old implementation fingerprint, not puzzle behavior.
    assert.deepEqual(checkCertificate(PUZZLES.find(p => p.id === old.id), now), []);
    for (const key of ['inputHash', 'maximum', 'states', 'leaves', 'solutions']) {
      assert.equal(stable(now[key]), stable(old[key]), `${old.id}: ${key}`);
    }
  }
});
