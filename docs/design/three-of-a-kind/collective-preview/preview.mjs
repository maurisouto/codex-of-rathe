const scene = document.querySelector("#scene");
const dialog = document.querySelector("#inspector");
const dialogTitle = document.querySelector("#dialog-title");
const dialogContent = document.querySelector("#dialog-content");
const sizePicker = document.querySelector("#board-size");
const scenarioPicker = document.querySelector("#scenario");
const announcement = document.querySelector("#announcement");
const { cards, boards } = await fetch("/fixture.json").then((response) => response.json());
const cardsById = new Map(cards.map((card) => [card.id, card]));
const pitchColor = { 1: "#d36163", 2: "#e2b756", 3: "#669ee4" };
const MAX_SCORE = 3000;

const states = {
  open: ["○", "In progress"],
  "so-far": ["≈", "Meets target so far"],
  satisfied: ["✓", "Satisfied"],
  impossible: ["!", "Cannot satisfy this line as placed"],
  violated: ["×", "Rule not met"],
  pending: ["…", "Checking possible completions"],
  unavailable: ["…", "Completion check unavailable"],
};
const compactLabels = { Ranger: "Rngr", Warrior: "Warr", Guardian: "Guard", Generic: "Gen.", "Defense 3": "Def 3" };

const rulesBySize = {
  3: [
    rule("row", 0, "cost", "sum", "Total cost = 2", "Cost =2", { op: "=", target: 2 }),
    rule("col", 1, "defense", "sum", "Total defense ≥ 8", "Def ≥8", { op: "≥", target: 8 }),
    rule("col", 2, "cost", "different", "All costs different", "Cost ≠"),
  ],
  4: [
    rule("row", 0, "cost", "sum", "Total cost = 2", "Cost =2", { op: "=", target: 2 }),
    rule("row", 2, "defense", "distribution", "Defense 3 ×3, 4 ×1", "Def mix", { buckets: [[3, 3], [4, 1]] }),
    rule("col", 1, "defense", "sum", "Total defense ≥ 11", "Def ≥11", { op: "≥", target: 11 }),
    rule("col", 3, "pitch", "count", "Exactly 2 blue cards", "Blue ×2", { value: 3, target: 2 }),
  ],
  5: [
    rule("row", 0, "cost", "sum", "Total cost = 3", "Cost =3", { op: "=", target: 3 }),
    rule("row", 2, "cost", "sum", "Total cost ≤ 17", "Cost ≤17", { op: "≤", target: 17 }),
    rule("row", 3, "defense", "distribution", "Defense 3 ×4, 4 ×1", "Def mix", { buckets: [[3, 4], [4, 1]] }),
    rule("col", 1, "defense", "sum", "Total defense ≥ 14", "Def ≥14", { op: "≥", target: 14 }),
    rule("col", 3, "pitch", "count", "Exactly 2 blue cards", "Blue ×2", { value: 3, target: 2 }),
  ],
};

function rule(axis, index, attribute, kind, label, compact, params = {}) {
  return { axis, index, attribute, kind, label, compact, ...params };
}

function spokenRule(rule) {
  if (rule.kind === "sum") {
    const comparison = { "=": "equals", "≥": "is at least", "≤": "is at most" };
    return `Total ${rule.attribute} ${comparison[rule.op]} ${rule.target}`;
  }
  if (rule.kind === "distribution") {
    return rule.buckets.map(([value, target]) => `Defense ${value} on ${target} card${target === 1 ? "" : "s"}`).join(", and ");
  }
  return rule.label;
}

const recovery = {
  3: { cell: 2, cardId: "blizzard-bolt", pitch: 3 },
  4: { cell: 11, cardId: "flic-flak", pitch: 1 },
  5: { cell: 8, cardId: "bolt-of-courage", pitch: 1 },
};

function node(tag, options = {}, children = []) {
  const element = document.createElement(tag);
  if (options.className) element.className = options.className;
  if (options.text !== undefined) element.textContent = options.text;
  if (options.attributes) {
    for (const [name, value] of Object.entries(options.attributes)) element.setAttribute(name, value);
  }
  element.append(...children);
  return element;
}

function button(text, onClick, className = "action secondary reviewButton") {
  const element = node("button", { className, text, attributes: { type: "button" } });
  element.addEventListener("click", onClick);
  return element;
}

function findVariant(ref) {
  const card = cardsById.get(ref.cardId);
  return { ...card.variants.find(({ pitch }) => pitch === ref.pitch), name: card.name };
}

function boardFixture(size, scenario) {
  const placements = [...boards[size].cells];
  const put = (index, cardId, pitch) => { placements[index] = { cardId, pitch }; };
  if (size === 3) {
    put(3, "battlefield-blitz", 1);
    put(5, "biting-blade", 3);
  } else {
    put(3, "bolt-n-shot", 3);
    put(size + 3, "bolt-of-courage", size === 4 ? 3 : 1);
    if (size === 5) put(2 * size + 3, "distant-rumbling", 3);
    put(placements.length - size + 3, "enlightened-strike", 1);
  }
  const defenseCell = placements.length - size + 1;
  put(defenseCell, "ravenous-rabble", 2);
  if (scenario === "missing") put(defenseCell, "art-of-war", 2);
  if (scenario === "full-invalid") {
    if (size === 3) put(2, "bolt-n-shot", 3);
    else {
      put(3, "bolt-n-shot", 1);
      if (size === 5) put(2 * size + 3, "distant-rumbling", 1);
    }
  }
  if (["playing", "pending", "unavailable", "easy", "defeat"].includes(scenario)) {
    for (const index of [0, 2, size + 1, 2 * size, placements.length - 1]) placements[index] = null;
  }
  if (scenario === "deadlock" || scenario === "recovered") {
    // Preserve a contradictory line with one cell still empty.
    if (size === 3) {
      if (scenario === "deadlock") put(2, "bolt-n-shot", 3);
      placements[5] = null;
    } else {
      if (scenario === "deadlock") {
        if (size === 4) put(11, "flic-flak", 3);
        else put(8, "bolt-of-courage", 3);
      }
      placements[placements.length - size + 3] = null;
    }
  }
  if (scenario === "missing") placements[placements.length - 1] = null;
  return placements;
}

let game;
let inspectorSource;
let boardObserver;

function loadScenario() {
  const size = Number(sizePicker.value);
  const scenario = scenarioPicker.value;
  game = {
    size,
    scenario,
    placements: boardFixture(size, scenario),
    rules: scenario === "easy" ? [] : rulesBySize[size],
    score: { defeat: 0, victory: 2700, recovered: 2900 }[scenario] ?? MAX_SCORE,
    corrected: scenario === "recovered",
    selected: scenario === "easy" ? 0 : 1,
  };
  render();
  announceBoardStatus();
}

function coordinate(index) {
  return `R${Math.floor(index / game.size) + 1}/C${index % game.size + 1}`;
}

function lineIndexes(rule) {
  return Array.from({ length: game.size }, (_, index) =>
    rule.axis === "row" ? rule.index * game.size + index : index * game.size + rule.index);
}

function count(values, value) {
  return values.filter((candidate) => candidate === value).length;
}

// This mirrors displayed fixture totals and full line checks. Feasibility scenarios below are scripted.
function progress(rule) {
  const line = lineIndexes(rule).flatMap((index) => {
    const ref = game.placements[index];
    return ref ? [{ index, ...findVariant(ref) }] : [];
  });
  const known = line.map((card) => card[rule.attribute]).filter(Number.isFinite);
  const missing = line.filter((card) => !Number.isFinite(card[rule.attribute]));
  const full = line.length === game.size;
  const occupied = `${line.length} of ${game.size} cards placed`;
  let value;
  let compact;
  let description;
  let meets;
  let contradictory = false;
  if (rule.kind === "sum") {
    value = known.reduce((sum, amount) => sum + amount, 0);
    compact = String(value);
    description = `Current ${rule.attribute} ${value}, ${rule.op === "≥" ? "minimum" : rule.op === "≤" ? "maximum" : "target"} ${rule.target}.`;
    meets = rule.op === "≥" ? value >= rule.target : rule.op === "≤" ? value <= rule.target : value === rule.target;
  } else if (rule.kind === "count") {
    value = count(known, rule.value);
    compact = String(value);
    description = `${value} blue cards placed, target ${rule.target}.`;
    meets = value === rule.target;
    contradictory = value > rule.target;
  } else if (rule.kind === "distribution") {
    const fits = rule.buckets.reduce((sum, [value, target]) => sum + Math.min(target, count(known, value)), 0);
    const unexpected = [...new Set(known)].filter((value) => !rule.buckets.some(([bucket]) => bucket === value));
    value = `${fits}/${game.size} fit`;
    compact = `${fits}/${game.size}`;
    description = rule.buckets.map(([value, target]) => `Defense ${value}: ${count(known, value)} of ${target}.`).join(" ");
    if (unexpected.length) description += ` Other defense values: ${unexpected.join(", ")}.`;
    meets = fits === game.size;
  } else {
    const distinct = [...new Set(known)];
    const duplicates = distinct.filter((value) => count(known, value) > 1);
    value = `${distinct.length}/${game.size} different`;
    compact = `${distinct.length}/${game.size}`;
    description = `${distinct.length} distinct costs, ${game.size} required.`;
    if (duplicates.length) description += ` Repeated costs: ${duplicates.join(", ")}.`;
    meets = distinct.length === game.size;
    contradictory = duplicates.length > 0;
  }
  const state = full ? meets && !missing.length ? "satisfied" : "violated"
    : missing.length || contradictory ? "impossible"
    : ["pending", "unavailable"].includes(game.scenario) ? game.scenario
    : meets ? "so-far" : "open";
  if (missing.length) {
    const missingDescription = `${missing.length} card${missing.length === 1 ? " has" : "s have"} no supported ${rule.attribute} value.`;
    const knownDescription = rule.kind === "sum" ? `Known ${rule.attribute} total ${value}.` : description;
    description = known.length ? `${knownDescription} ${missingDescription}` : missingDescription;
  }
  return {
    state, missing, occupied, description, compact: missing.length && !known.length ? "" : compact,
    visible: missing.length && !known.length ? "" : typeof value === "number" ? `${value} ${missing.length ? "known" : "now"}` : value,
  };
}

function showDialog(title, content, source = document.activeElement) {
  inspectorSource = source;
  dialogTitle.textContent = title;
  dialogContent.replaceChildren(...content);
  dialog.showModal();
  dialogTitle.focus();
}

dialog.addEventListener("close", () => {
  if (inspectorSource?.isConnected) inspectorSource.focus();
});

function openCondition(title, individual, lineRule, status) {
  const content = [node("section", {}, [
    node("h3", { text: "Individual condition" }),
    node("p", { text: individual.label }),
  ])];
  if (lineRule) {
    const collective = [
      node("h3", { text: "Collective rule" }),
      node("p", { text: spokenRule(lineRule) }),
      node("p", { text: `${status.description} ${status.occupied}.` }),
      node("p", {}, [node("strong", { text: states[status.state][1] })]),
    ];
    for (const card of status.missing) {
      collective.push(node("p", { text: `${coordinate(card.index)} · ${card.name} has no supported ${lineRule.attribute} value. This rule needs a supported value on every card.` }));
    }
    content.push(node("section", {}, collective));
  }
  showDialog(title, content);
}

function conditionButton(axis, index, individual) {
  const title = `${axis === "row" ? "Row" : "Column"} ${index + 1}`;
  const code = `${axis === "row" ? "R" : "C"}${index + 1}`;
  const lineRule = game.rules.find((rule) => rule.axis === axis && rule.index === index);
  const child = [
    node("span", { className: "conditionCode", text: code }),
    node("span", { className: "conditionLabel", text: individual.label }),
    node("span", { className: "shortCondition", text: compactLabels[individual.shortLabel] ?? individual.shortLabel }),
  ];
  let name = `${title}. Individual condition: ${individual.label}.`;
  let status;
  if (lineRule) {
    status = progress(lineRule);
    const [symbol, label] = states[status.state];
    name += ` Collective rule: ${spokenRule(lineRule)}. ${status.description} ${status.occupied}. ${label}.`;
    const visibleProgress = [
      node("span", { className: "ruleCue", text: symbol }),
      node("span", { className: "fullProgress", text: status.visible }),
      node("span", { className: "compactProgress", text: status.compact }),
    ];
    if (status.missing.length) visibleProgress.splice(1, 0, node("span", { text: "—" }));
    child.push(node("span", {
      className: "lineRule", attributes: { "data-state": status.state, "aria-hidden": "true" },
    }, [
      node("span", { className: "fullRule", text: lineRule.label }),
      node("span", { className: "compactRule", text: lineRule.compact }),
      node("span", { className: "lineProgress" }, visibleProgress),
    ]));
  }
  const header = button("", () => openCondition(title, individual, lineRule, status), "condition");
  header.setAttribute("aria-label", name);
  header.setAttribute("data-line", code);
  header.append(...child);
  return header;
}

function previewCard(index, card) {
  const preview = node("img", { className: "previewImage", attributes: { src: card.artUrl, alt: card.name } });
  const actions = [node("p", { text: `${coordinate(index)} · ${card.pitch ? `Pitch ${card.pitch}` : "No pitch"}` }), preview];
  const correction = recovery[game.size];
  const resolvesDeadlock = game.scenario === "deadlock" && index === correction.cell;
  const completesBoard = game.size === 3 && game.scenario === "full-invalid" && index === 2;
  if (resolvesDeadlock || completesBoard) {
    const fix = button("Apply sample correction · −100", () => {
      game.placements[index] = { cardId: correction.cardId, pitch: correction.pitch };
      game.scenario = completesBoard ? "victory" : "recovered";
      game.score -= 100;
      game.corrected = true;
      scenarioPicker.value = game.scenario;
      dialog.close();
      render();
      if (completesBoard) {
        scene.querySelector("h1").focus();
        announcement.textContent = "Grid completed. All collective rules satisfied.";
      } else {
        scene.querySelector(`[data-cell="${coordinate(index)}"]`).focus();
        announceBoardStatus();
      }
    }, "action reviewButton");
    actions.push(node("div", { className: "actions" }, [fix]));
  }
  showDialog(card.name, actions);
}

function cellButton(index, conditions, terminal) {
  const ref = game.placements[index];
  const position = coordinate(index);
  const title = `${position} · ${conditions}`;
  const cell = button("", () => {
    if (!terminal) selectCell(index);
    if (ref) previewCard(index, findVariant(ref));
    else showDialog(position, [node("p", { text: conditions })]);
  }, "cell");
  cell.setAttribute("data-filled", String(Boolean(ref)));
  cell.setAttribute("data-cell", position);
  if (!ref) {
    if (terminal) cell.disabled = true;
    cell.setAttribute("aria-label", `${title}. Empty.`);
    cell.append(node("span", { className: "emptyCell", text: "+", attributes: { "aria-hidden": "true" } }));
    return cell;
  }
  const card = findVariant(ref);
  cell.setAttribute("data-fixture-variant", `${ref.cardId}:${ref.pitch}`);
  cell.setAttribute("aria-label", `${title}. ${card.name}, pitch ${card.pitch}. View full card.`);
  const pitch = node("span", { className: "pitch", attributes: { "aria-hidden": "true" } });
  pitch.style.background = pitchColor[card.pitch] ?? "#a0aaa3";
  cell.append(
    node("span", { className: "art" }, [node("img", { attributes: { src: card.artUrl, alt: "" } })]),
    pitch,
    node("span", { className: "cellName", attributes: { "aria-hidden": "true" } }, [
      node("strong", { text: card.name }),
      node("small", { text: card.pitch ? `P${card.pitch}` : "—" }),
    ]),
  );
  return cell;
}

function selectCell(index) {
  game.selected = index;
  const row = Math.floor(index / game.size);
  const col = index % game.size;
  const { rows, columns } = boards[game.size];
  const context = scene.querySelector("[data-intersection]");
  if (context) context.textContent = `R${row + 1} / C${col + 1} · ${rows[row].label} ∩ ${columns[col].label}`;
  for (const header of scene.querySelectorAll("[data-line]")) {
    header.dataset.active = String(header.dataset.line === `R${row + 1}` || header.dataset.line === `C${col + 1}`);
  }
  for (const cell of scene.querySelectorAll("[data-cell]")) {
    const selected = cell.dataset.cell === coordinate(index);
    cell.dataset.selected = String(selected);
    if (selected) cell.setAttribute("aria-current", "true");
    else cell.removeAttribute("aria-current");
  }
}

function renderBoard(terminal) {
  const { rows, columns } = boards[game.size];
  const board = node("div", {
    className: "board",
    attributes: { role: "group", "aria-label": `${game.size} by ${game.size} card grid`, "data-size": game.size },
  });
  board.style.setProperty("--board-size", game.size);
  board.append(node("div", { className: "boardCorner", text: "Row / Col" }));
  columns.forEach((condition, col) => board.append(conditionButton("col", col, condition)));
  rows.forEach((condition, row) => {
    board.append(conditionButton("row", row, condition));
    columns.forEach((column, col) => {
      board.append(cellButton(row * game.size + col, `${condition.label}; ${column.label}`, terminal));
    });
  });
  const viewport = node("div", { className: "boardViewport" }, [board]);
  boardObserver = new ResizeObserver(() => {
    if (viewport.scrollWidth > viewport.clientWidth + 1) {
      viewport.setAttribute("tabindex", "0");
      viewport.setAttribute("role", "region");
      viewport.setAttribute("aria-label", "Card grid, scroll to see all columns");
    } else {
      viewport.removeAttribute("tabindex");
      viewport.removeAttribute("role");
      viewport.removeAttribute("aria-label");
    }
  });
  boardObserver.observe(viewport);
  boardObserver.observe(board);
  return viewport;
}

const notices = {
  pending: ["Checking possible completions", "Your placed cards and score are up to date."],
  unavailable: ["Completion check unavailable", "You can keep playing."],
  deadlock: ["Board cannot currently be completed", "Your placement is valid. Change a placed card to continue toward a solution. No extra points deducted."],
  missing: ["Board cannot currently be completed", "A placed card has no supported value for its collective rule. Open a line header to inspect its rule. No extra points deducted."],
  "full-invalid": ["All cells are filled", "A collective rule still needs attention. Change a placed card to meet the remaining rules. No extra points deducted."],
  recovered: ["The board can be completed again", "Correction deducted 100 points."],
};

function announceBoardStatus() {
  const notice = notices[game.scenario];
  announcement.textContent = notice ? `${notice[0]}. ${notice[1]}` : "";
}

function statusNotice() {
  const notice = notices[game.scenario];
  if (!notice) return null;
  const neutral = ["pending", "unavailable", "recovered"].includes(game.scenario);
  return node("div", { className: neutral ? "strip" : "strip warning" }, [
    node("strong", { text: notice[0] }),
    node("p", { text: notice[1] }),
  ]);
}

function placedCount() {
  return game.placements.filter(Boolean).length;
}

function difficulty() {
  if (game.scenario === "easy") return "Easy";
  return { 3: "Normal", 4: "Hard", 5: "Expert" }[game.size];
}

function renderPlaying() {
  scene.append(node("div", { className: "hud" }, [
    node("div", {}, [
      node("p", { className: "eyebrow", text: `${game.size} × ${game.size} · ${difficulty()}` }),
      node("h1", { className: "srOnly", text: "Three of a Kind grid" }),
      node("p", { className: "reserve" }, [
        document.createTextNode(game.score.toLocaleString("en") + " "),
        node("small", { text: `/ ${MAX_SCORE.toLocaleString("en")} points` }),
      ]),
    ]),
    node("div", { className: "metrics" }, [["Time", "0:42"], ["Completed", `${placedCount()} / ${game.size ** 2}`]].map(([label, value]) =>
      node("div", {}, [node("p", { className: "muted", text: label }), node("p", { text: value })]))),
  ]));
  scene.append(node("div", { className: "costs" }, ["Incorrect answer −200", "Correction −100", "No time limit"].map((text) => node("span", { text }))));
  const notice = statusNotice();
  if (notice) scene.append(notice);
  const context = [node("p", { attributes: { "data-intersection": "" } })];
  if (game.rules.length) context.push(node("span", { className: "ruleLegend", text: "Collective rules apply to the whole row or column." }));
  scene.append(node("div", { className: "intersection" }, context), renderBoard(false));
  selectCell(game.selected);
}

function renderResult() {
  const victory = game.scenario === "victory";
  const satisfied = game.rules.filter((rule) => progress(rule).state === "satisfied").length;
  const score = game.score.toLocaleString("en");
  scene.append(
    node("p", { className: "eyebrow", text: victory ? "The grid is complete" : "The grid has ended" }),
    node("h1", { text: victory ? "Grid completed" : "Score depleted", attributes: { tabindex: "-1" } }),
    node("p", { className: "lead resultContext", text: `${game.size} × ${game.size} · ${difficulty()}` }),
    node("div", { className: "statsGrid" }, [
      ["Final score", `${score} / 3,000`], ["Score retained", `${Math.round(game.score / MAX_SCORE * 100)}%`],
      ["Completed cells", `${placedCount()} / ${game.size ** 2}`], ["Elapsed time", "0:42"],
      ["Incorrect answers", game.corrected ? "0" : victory ? "1" : "15"], ["Corrections", game.corrected || victory ? "1" : "0"],
    ].map(([label, value]) => node("div", { className: "stat" }, [node("span", { text: label }), node("strong", { text: value })]))),
    node("p", { className: "strip", text: "Guest result. No leaderboard entry created." }),
    node("details", { className: "breakdown" }, [
      node("summary", { text: `Score breakdown · ${MAX_SCORE - game.score} points lost` }),
      node("p", { text: game.corrected ? "Card replacement · R1/C3 · Blizzard Bolt, pitch 3 · −100"
        : victory ? "Incorrect answer −200 · Correction −100" : "Incorrect answers −3,000" }),
    ]),
    node("h2", { className: "sectionHeading", text: "Final board" }),
  );
  if (game.rules.length) scene.append(node("p", { className: "ruleSummary", text: `Collective rules · ${satisfied} of ${game.rules.length} satisfied` }));
  scene.append(renderBoard(true));
}

function render() {
  boardObserver?.disconnect();
  scene.replaceChildren();
  if (["victory", "defeat"].includes(game.scenario)) renderResult();
  else renderPlaying();
}

const faq = [
  ["How do collective rules work?", "Some lines have a rule for the cards together. Tap its header to see the target and what your cards contribute."],
  ["Can a valid placement leave my grid stuck?", "Yes. A card can fit its cell and leave no way to complete the grid. Change a placed card to open up options. The warning itself costs no points."],
  ["What if a card has no number for a rule?", "A missing value cannot satisfy that numeric rule. If the card fits its cell, you may still place it. Tap the line header to see which value is unavailable."],
  ["Why is a filled grid still active?", "Every collective rule must also be met. If points remain, you can correct the grid. The existing correction cost applies."],
  ["Which difficulties have collective rules?", "Easy uses individual conditions and unique card names. Other difficulties can add line rules."],
];

document.querySelector("#how-to").addEventListener("click", () => showDialog("How to play & FAQ", [
  node("section", {}, [
    node("h3", { text: "Read the whole line" }),
    node("p", { text: "Each card meets its row and column conditions. A collective rule applies to all the cards in its line. Open a header to see progress toward the target." }),
    node("p", { text: "For a Ranger row that needs total cost 2, Three of a Kind red contributes 1, Amplifying Arrow yellow contributes 0, and Blizzard Bolt blue contributes 1." }),
    node("p", { text: "Bolt’n’ Shot blue also fits the third cell. With that card, the total would be 1 and the board would stay active. Correct the line while you have points left." }),
  ]),
  node("section", { className: "faq" }, [node("h3", { text: "FAQ" }), ...faq.map(([question, answer]) =>
    node("details", {}, [node("summary", { text: question }), node("p", { text: answer })]))]),
]));
sizePicker.addEventListener("change", loadScenario);
scenarioPicker.addEventListener("change", loadScenario);
loadScenario();
