import { cards } from '@flesh-and-blood/cards';
import { createRequire } from 'node:module';
import { realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CatalogCard, CatalogSnapshot } from '../../src/server/pitch-perfect/engine/types';

type Definition = [text: string, effects: CatalogCard['effects'], mechanics: string[]];
type SourceCard = (typeof cards)[number];
const require = createRequire(import.meta.url);
const version = (require('@flesh-and-blood/cards/package.json') as { version: string }).version;
// Exact full-text allowlist: metadata/keyword inference never silently enables a card.
const definitions: Record<string, Definition> = {
  'Lead the Charge': ['The next time you play an action card with cost 0 or greater this turn, gain 1 action point.\n\n**Go again**', { goAgain: true, nextActionPoint: true }, ['next-action-point', 'go-again']],
  'Head Jab': ['**Go again**', { goAgain: true }, ['go-again']],
  'Leg Tap': ['**Go again**', { goAgain: true }, ['go-again']],
  'Surging Strike': ['**Go again**', { goAgain: true }, ['go-again']],
  'Wounding Blow': ['', {}, []],
  'Nimblism': ['The next attack action card with cost 1 or less you play this turn gains +3{p}.\n\n**Go again**', { goAgain: true, nextBuff: true }, ['next-power', 'go-again']],
  'Snatch': ['When this hits, draw a card.', { drawOnHit: true }, ['on-hit-draw']],
  'Enlightened Strike': ['As an additional cost to play Enlightened Strike, put a card from your hand on the bottom of your deck.\n\nChoose 1;\n- When you attack with Enlightened Strike, draw a card.\n- Enlightened Strike gains +2{p}.\n- Enlightened Strike gains **go again**.', { modal: true }, ['bottom-cost', 'modal', 'attack-draw', 'go-again']],
  'Zero to Sixty': ['**Boost**', { boost: true }, ['boost']],
  'Zipper Hit': ['**Boost**', { boost: true }, ['boost']],
  'Throttle': ['**Boost**', { boost: true }, ['boost']],
  'Maximum Velocity': ["Play this only if you've **boosted** 3 or more times this turn.", { minimumBoosts: 3 }, ['boost-gate']],
  'Command and Conquer': ["Defense reaction cards can't be played this chain link. When this hits a hero, destroy all cards in their arsenal.", {}, ['opponent-defense-restriction', 'opponent-arsenal']],
};
const wizardDefinitions: Record<string, (pitch: number | undefined) => Definition> = {
  'Zap': pitch => [`Deal ${4-pitch!} arcane damage to target hero.`, {arcane:4-pitch!}, ['arcane']],
  'Scalding Rain': pitch => [`Deal ${5-pitch!} arcane damage to target hero.`, {arcane:5-pitch!}, ['arcane']],
  'Voltic Bolt': pitch => [`Deal ${6-pitch!} arcane damage to target hero.`, {arcane:6-pitch!}, ['arcane']],
  'Aether Flare': pitch => [`Deal ${4-pitch!} arcane damage to target opposing hero.\n\nThe next card you play this turn with an effect that deals arcane damage, instead deals that much arcane damage plus X, where X is the damage dealt by Aether Flare.`, {arcane:4-pitch!, arcaneAmplifier:true}, ['arcane','next-arcane']],
};
const excluded: Record<string, [CatalogCard['status'], string]> = {
  'Aether Wildfire': ['UNSUPPORTED', 'Opposing-turn and turn-wide replacement effects are outside the own-turn Kano experiment.'],
  'Scar for a Scar': ['UNSUPPORTED', 'Opponent life comparison affects go again.'],
  'Pummel': ['UNSUPPORTED', 'Own attack reactions require a Level C timing extension.'],
  'Demolition Crew': ['PARTIAL', 'Dominate is neutralized, but reveal-as-additional-cost is not implemented.'],
  'Overblast': ['PARTIAL', 'Combat-chain boost count differs from the implemented turn counter; not interchangeable.'],
};
const heroNames = ['Ira, Crimson Haze', 'Dash, Inventor Extraordinaire', 'Kano, Dracai of Aether'];
const names = [...Object.keys(definitions), ...Object.keys(wizardDefinitions), ...Object.keys(excluded), ...heroNames];
const subset = cards.filter(c => names.includes(c.name));
const normalize = (c: SourceCard) => ({ id:c.cardIdentifier, name:c.name, text:c.functionalText ?? '', cost:c.cost ?? null, pitch:c.pitch ?? null, power:c.power ?? null, classes:c.classes ?? [], talents:c.talents ?? [], types:c.types ?? [], subtypes:c.subtypes ?? [], legalHeroes:c.legalHeroes ?? [], legalFormats:c.legalFormats ?? [], art: c.printings?.find(p=>p.tcgplayer?.productId)?.tcgplayer?.productId ? `https://tcgplayer-cdn.tcgplayer.com/product/${c.printings!.find(p=>p.tcgplayer?.productId)!.tcgplayer!.productId}_in_1000x1000.jpg` : null });
const entries = subset.map(c => {
  const data = normalize(c), definition = definitions[c.name] ?? wizardDefinitions[c.name]?.(c.pitch), hero = heroNames.includes(c.name);
  const matched = definition && data.text === definition[0] && Number.isInteger(data.cost) && Number.isInteger(data.pitch);
  const status = hero ? 'HERO' : matched ? 'SUPPORTED' : excluded[c.name]?.[0] ?? 'UNSUPPORTED';
  const mechanics = matched ? definition[2] : [];
  const abilities = mechanics.map((id): CatalogCard['abilities'][number]=>({ id, classification: id.startsWith('opponent-') ? 'NEUTRALIZED' : 'ACTIVE' }));
  if (!matched && !hero) abilities.push({ id:'unresolved-full-text', classification:'UNSUPPORTED' });
  if (c.name === 'Demolition Crew') abilities.push({ id:'dominate', classification:'NEUTRALIZED' });
  return {...data, status, effects:matched ? definition[1] : {}, mechanics, abilities, reason:hero ? 'Hero registry separately validates exact text.' : matched ? 'Complete functionalText matches reviewed primitive definition.' : excluded[c.name]?.[1] ?? 'Unknown or changed functionalText; fail closed.', printings:c.printings?.length ?? 0};
}).sort((a,b)=>a.id.localeCompare(b.id));
const report: CatalogSnapshot = {catalogVersion:version, scope:'Exact named families relevant to Ira/Dash and the optional Kano subset, plus boundary examples; no full catalog compatibility claim.', counts:{targetNames:names.length, matchedNames:new Set(entries.map(c=>c.name)).size, identities:entries.length, supportedIdentities:entries.filter(c=>c.status==='SUPPORTED').length, printings:entries.reduce((n,c)=>n+c.printings,0)}, entries};
// Generation is an explicit offline action. No production runtime imports this script.
const argument = process.argv[2];
if (!argument) throw new Error('Usage: tsx apps/api/scripts/pitch-perfect/catalog-build.ts OUTPUT_PATH');
const engineRoot = realpathSync(fileURLToPath(new URL('../../src/server/pitch-perfect/engine/', import.meta.url)));
const resolvedOutput = resolve(argument);
const output = resolve(realpathSync(dirname(resolvedOutput)), basename(resolvedOutput));
const target = relative(engineRoot, output);
if (!target || target.startsWith('..' + sep) || target === '..' || !output.endsWith('.ts')) {
  throw new Error('OUTPUT_PATH must be a TypeScript snapshot inside the production pitch-perfect/engine directory.');
}
let typesPath = relative(dirname(output), resolve(engineRoot, 'types')).split(sep).join('/');
if (!typesPath.startsWith('.')) typesPath = './' + typesPath;
writeFileSync(output, '// Generated by the offline Pitch Perfect catalog builder; do not edit.\nimport type { CatalogSnapshot } from '
  + JSON.stringify(typesPath) + ';\n\nconst catalog: CatalogSnapshot = ' + JSON.stringify(report, null, 2) + ';\n\nexport default catalog;\n');
console.log(JSON.stringify(report.counts));
