const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '../../..');
const record = JSON.parse(fs.readFileSync(path.join(__dirname, 'freeze.json')));
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
const git = args => execFileSync('git', args, { cwd: root, maxBuffer: 32 * 1024 * 1024 });
const snapshot = (ref, file) => git(['show', `${ref}:${file}`]);
const pathsAt = ref => new Set(git(['ls-tree', '-r', '--name-only', ref]).toString().trim().split('\n'));
const candidatePaths = pathsAt(record.approvedCandidateCommit);
const headPaths = pathsAt('HEAD');
const auxiliary = new Map(record.preservedAuxiliaryEvidence.map(f => [f.path, f]));
const annotations = new Map(record.approvalAnnotations.map(a => [a.path, a]));
const failures = [];
const uncommittedSupplements = [];
if (sha256(snapshot(record.approvedCandidateCommit, record.approvedManifest.path)) !== record.approvedManifest.sha256) failures.push('Approved manifest');
for (const file of record.approvedArtifacts) {
  if (candidatePaths.has(file.path)) {
    if (sha256(snapshot(record.approvedCandidateCommit, file.path)) !== file.sha256) failures.push(`Approved snapshot: ${file.path}`);
  } else if (auxiliary.get(file.path)?.sha256 === file.sha256) {
    if (headPaths.has(file.path)) {
      if (sha256(snapshot('HEAD', file.path)) !== file.sha256) failures.push(`Committed auxiliary evidence: ${file.path}`);
    } else {
      uncommittedSupplements.push(file.path);
      if (!process.argv.includes('--allow-uncommitted-supplements')) failures.push(`Auxiliary evidence not committed: ${file.path}`);
    }
  } else failures.push(`Unrecorded missing candidate artifact: ${file.path}`);
  const expected = annotations.get(file.path)?.frozenCoverSha256 ?? file.sha256;
  if (sha256(fs.readFileSync(path.join(root, file.path))) !== expected) failures.push(`Frozen worktree: ${file.path}`);
}
for (const file of ['HANDOFF.md', 'FREEZE.md', 'specification.md', 'state-matrix.md', 'decisions.md', 'acceptance.md', 'prototype-access.md', 'validation.md']) {
  if (!fs.existsSync(path.join(__dirname, file))) failures.push(`Missing authority document: ${file}`);
}
console.log(JSON.stringify({ approvedCandidate: record.approvedCandidateCommit, approvedArtifactCount: record.approvedArtifacts.length, unchangedArtifacts: record.preservation.unchangedApprovedArtifacts, approvalAnnotations: annotations.size, auxiliaryEvidence: auxiliary.size, uncommittedSupplements, failures }, null, 2));
if (failures.length) process.exitCode = 1;
