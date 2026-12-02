/**
 * Hand-curated text-effect questions. Each entry asks whether the rules text literally contains a
 * phrase, so the answer is checkable against the printed card. Entries are added by hand and each
 * one is pinned by examples and a match count in catalog-effects.test.ts; free text is never mined.
 */
export type FutureSightCuratedEffect = {
  id: string;
  text: string;
  pattern: RegExp;
  matches: (functionalText: string) => boolean;
};

const N = String.raw`(?:a|an|one|two|three|four|five|x|\d+)`;

const effects: Omit<FutureSightCuratedEffect, "matches">[] = [
  { id: "when-this-hits", text: 'Does its text say "When this hits"?', pattern: /\bwhen this hits\b/i },
  { id: "when-this-defends", text: 'Does its text say "When this defends"?', pattern: /\bwhen this defends\b/i },
  { id: "draw-cards", text: "Does its text tell a player to draw cards?", pattern: new RegExp(String.raw`\bdraws? ${N} cards?\b`, "i") },
  { id: "gain-life", text: "Does its text make a hero gain life ({h})?", pattern: /\bgains? (?:\d+|x) ?\{h\}/i },
  { id: "arcane-damage", text: "Does its text mention arcane damage?", pattern: /\barcane damage\b/i },
  { id: "deal-damage", text: "Does its text deal a set amount of non-arcane damage (deal N damage)?", pattern: /\bdeals? (?:\d+|x) damage\b/i },
  { id: "prevent-damage", text: "Does its text prevent damage?", pattern: /\bprevent (?:the next )?(?:(?:\d+|x|all) )?(?:arcane )?damage\b/i },
  { id: "create-token", text: "Does its text create a token?", pattern: new RegExp(String.raw`\bcreates? ${N}\b[^.:\n]{0,40}?\btokens?\b`, "i") },
  { id: "banish", text: "Does its text mention banishing?", pattern: /\bbanish/i },
  { id: "discard", text: "Does its text mention discarding?", pattern: /\bdiscards?\b/i },
  { id: "destroy", text: "Does its text mention destroying something?", pattern: /\bdestroy/i },
  { id: "search-deck", text: "Does its text search a deck?", pattern: /\bsearch (?:your|their|a) deck\b/i },
  { id: "reveal", text: "Does its text reveal cards?", pattern: /\breveal/i },
  { id: "graveyard", text: "Does its text mention the graveyard?", pattern: /\bgraveyard\b/i },
  { id: "arsenal", text: "Does its text mention the arsenal?", pattern: /\barsenal\b/i },
  { id: "soul", text: "Does its text mention a hero's soul?", pattern: /\bsoul\b/i },
  { id: "counters", text: "Does its text use counters?", pattern: /\bcounters?\b/i },
  { id: "dagger", text: "Does its text mention daggers?", pattern: /\bdaggers?\b/i },
  { id: "power-bonus", text: "Does its text give a +N power ({p}) bonus?", pattern: /\+(?:\d+|x)\{p\}/i },
  { id: "defense-bonus", text: "Does its text give a +N defense ({d}) bonus?", pattern: /\+(?:\d+|x)\{d\}/i },
  { id: "cost-reduction", text: "Does its text make something cost less to play?", pattern: /\bcosts? (?:\{r\})+ less\b|\bcosts? (?:\d+|x) less\b/i },
  { id: "cant-be-defended", text: 'Does its text say something "can\'t be defended"?', pattern: /\bcan't be defended\b/i },
];

export const FUTURE_SIGHT_CURATED_EFFECTS: readonly FutureSightCuratedEffect[] = effects.map((effect) => ({
  ...effect,
  matches: (functionalText: string) => effect.pattern.test(functionalText),
}));
