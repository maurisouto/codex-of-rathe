import { describe, expect, it } from "vitest";
import { dashIoRun } from "./fixtures.test-data";
import { describeAction, groupActions, instanceName, objectiveLabel, puzzleTitle, textSegments } from "./format";

describe("Pitch Perfect presentation", () => {
  it("titles puzzles from their IDs", () => {
    expect(puzzleTitle({ puzzleId: "ii-kano-37-crucible-or-look" })).toBe("Puzzle 37 · Crucible or Look");
    expect(puzzleTitle({ puzzleId: "value-terra-69-damage-or-might" })).toBe("Puzzle 69 · Damage or Might");
  });

  it("writes objectives without mixing damage and value", () => {
    expect(objectiveLabel({ type: "MAXIMUM_DAMAGE", threshold: null })).toBe("Maximum damage");
    expect(objectiveLabel({ type: "MINIMUM_DAMAGE", threshold: 12 })).toBe("Deal at least 12 damage");
    expect(objectiveLabel({ type: "MAXIMUM_VALUE", threshold: null })).toBe("Maximum value: damage plus generated tokens");
  });

  it("turns card symbols and keywords into readable text", () => {
    expect(textSegments("**Action** - {r}{r}: Attack. +2{p} and {r}.")).toEqual([
      { text: "Action", strong: true }, { text: " - ", strong: false }, { text: "2 resources", strong: false, symbol: true },
      { text: ": Attack. +2", strong: false }, { text: " power", strong: false, symbol: true }, { text: " and ", strong: false },
      { text: "resource", strong: false, symbol: true }, { text: ".", strong: false },
    ]);
  });

  it("names face-down instances without guessing them", () => {
    expect(instanceName(dashIoRun, "c3")).toBe("Mini Forcefield (Red)");
    expect(instanceName(dashIoRun, "c9")).toBe("a face-down card");
    expect(instanceName(dashIoRun, null)).toBe("a face-down card");
  });

  it("gives each kind of action its own wording and its payment", () => {
    const [finish, ioPlay, , load, attack, play] = dashIoRun.legalActions.map((action) => describeAction(dashIoRun, action));
    expect(finish).toMatchObject({ kind: "finish", title: "Finish the turn" });
    expect(ioPlay).toMatchObject({ kind: "card", title: "Dash I/O: play Mini Forcefield (Red) from the top of your deck", details: ["Pitch Zero to Sixty (Red), +1 and Zipper Hit (Blue), +3"] });
    expect(load).toMatchObject({ kind: "weapon", title: "Load Teklo Plasma Pistol", details: ["Pitch Zero to Sixty (Red), +1"] });
    expect(attack).toMatchObject({ kind: "weapon", title: "Attack with Teklo Plasma Pistol", details: ["Pitch nothing"] });
    expect(play).toMatchObject({ kind: "card", title: "Play Zero to Sixty (Red)", details: ["Pitch nothing", "No boost", "No crank"] });
    expect(describeAction(dashIoRun, { kind: "look" })).toMatchObject({ kind: "look", title: "Dash I/O: look at the top card of your deck" });
    expect(describeAction(dashIoRun, { kind: "resolve", banish: true })).toMatchObject({ kind: "resolve", details: ["Banish the top card of your deck"] });
  });

  it("groups legal actions by kind and decision, keeping the server's actions unchanged", () => {
    const sections = groupActions(dashIoRun, dashIoRun.legalActions);
    expect(sections.map((section) => section.kind)).toEqual(["card", "weapon", "finish"]);
    expect(sections[0]!.groups.map((group) => [group.title, group.variants.length])).toEqual([
      ["Dash I/O: play Mini Forcefield (Red) from the top of your deck", 2], ["Play Zero to Sixty (Red)", 2], ["Play Zipper Hit (Blue)", 1],
    ]);
    expect(sections[1]!.groups.map((group) => group.title)).toEqual(["Load Teklo Plasma Pistol", "Attack with Teklo Plasma Pistol"]);
    // "No boost" stays only where a sibling variant boosts; "No crank" goes, since no variant cranks.
    expect(sections[0]!.groups[1]!.variants.map((variant) => variant.details)).toEqual([["Pitch nothing", "No boost"], ["Pitch nothing", "Boost"]]);
    expect(sections[0]!.groups[2]!.variants[0]!.details).toEqual(["Pitch Zero to Sixty (Red), +1"]);
    const flattened = sections.flatMap((section) => section.groups.flatMap((group) => group.variants.map((variant) => variant.action)));
    expect(new Set(flattened)).toEqual(new Set(dashIoRun.legalActions));
  });
});
