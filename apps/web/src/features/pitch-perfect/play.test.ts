import type { ReactElement, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PitchPerfectRun } from "@gac/shared/pitch-perfect";
import { ApiError } from "./api";
import { dashIoRun } from "./fixtures.test-data";

// The play screen's session logic, driven through the real component. React's four hooks are replaced by a
// minimal single-component implementation, so the test needs no DOM; it reads the element tree that renders.
const hooks = vi.hoisted(() => {
  const state = { slots: [] as { value?: unknown; current?: unknown; deps?: unknown[]; fn?: unknown; cleanup?: unknown }[], cursor: 0, effects: [] as (() => void)[] };
  const same = (a?: unknown[], b?: unknown[]) => !!a && !!b && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
  const slot = () => (state.slots[state.cursor] ??= {}) && state.slots[state.cursor++]!;
  return {
    state,
    useState<T>(initial: T) {
      const entry = slot();
      if (!("value" in entry)) entry.value = initial;
      return [entry.value as T, (next: T | ((value: T) => T)) => { entry.value = typeof next === "function" ? (next as (value: T) => T)(entry.value as T) : next; }] as const;
    },
    useRef<T>(initial: T) { const entry = slot(); if (!("current" in entry)) entry.current = initial; return entry as { current: T }; },
    useCallback<T>(fn: T, deps: unknown[]) { const entry = slot(); if (!same(entry.deps, deps)) { entry.fn = fn; entry.deps = deps; } return entry.fn as T; },
    useEffect(fn: () => void | (() => void), deps: unknown[]) {
      const entry = slot();
      if (same(entry.deps, deps)) return;
      entry.deps = deps;
      state.effects.push(() => { (entry.cleanup as (() => void) | undefined)?.(); entry.cleanup = fn(); });
    },
  };
});

vi.mock("react", async (original) => ({ ...await original<typeof import("react")>(), useState: hooks.useState, useRef: hooks.useRef, useCallback: hooks.useCallback, useEffect: hooks.useEffect }));
vi.mock("@/components/auth/auth-context", () => ({ useAuth: () => ({ user: null, isLoading: false }) }));
const api = vi.hoisted(() => ({ start: vi.fn(), run: vi.fn(), act: vi.fn() }));
vi.mock("./api", async (original) => ({ ...await original<typeof import("./api")>(), api }));

const { PitchPerfectPlay } = await import("./play");

type Node = ReactElement<{ children?: ReactNode; [key: string]: unknown }>;
const PUZZLE = dashIoRun.puzzle.puzzleId;
const saved = new Map<string, string>();

function render(): Node {
  hooks.state.cursor = 0;
  const outer = PitchPerfectPlay({ puzzleId: PUZZLE }) as Node;
  const tree = (outer.type as (props: unknown) => Node)(outer.props);
  const effects = hooks.state.effects.splice(0);
  effects.forEach((effect) => effect());
  return tree;
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
async function rerender() { await settle(); await settle(); return render(); }
const nodes = (node: ReactNode): Node[] => {
  if (!node || typeof node !== "object") return [];
  if (Array.isArray(node)) return node.flatMap(nodes);
  const element = node as Node;
  return [element, ...nodes(element.props?.children)];
};
const find = (tree: Node, predicate: (node: Node) => boolean) => {
  const found = nodes(tree).find(predicate);
  if (!found) throw new Error("Expected element not rendered.");
  return found;
};
const named = (name: string) => (node: Node) => typeof node.type === "function" && node.type.name === name;
const runB: PitchPerfectRun = { ...dashIoRun, runId: "0d4f1c9e-2b7a-4c55-8e1f-6a3b9d2c7e40" };

beforeEach(() => {
  hooks.state.slots = []; hooks.state.effects = [];
  saved.clear();
  vi.stubGlobal("sessionStorage", { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => saved.set(key, value) });
  api.start.mockReset(); api.run.mockReset(); api.act.mockReset();
});

describe("Pitch Perfect play session", () => {
  it("does not let an action unsent by a network failure block the run started after it", async () => {
    api.start.mockImplementation(async (body: { restart: boolean }) => (body.restart ? runB : dashIoRun));
    api.act.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    let tree = render();
    tree = await rerender();
    (find(tree, named("Decision")).props.onAct as (action: unknown) => void)(dashIoRun.legalActions[4]);
    tree = await rerender();
    expect(nodes(tree).some((node) => node.props?.role === "alert")).toBe(true);

    // Retrying resends the very same request while the run is unchanged.
    api.act.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    const failed = api.act.mock.calls[0]![1];
    (find(tree, (node) => node.type === "button" && node.props.children === "Try again").props.onClick as () => void)();
    tree = await rerender();
    expect(api.act.mock.calls[1]![1]).toBe(failed);

    // Restart instead; the new run accepts a move.
    (find(tree, (node) => named("ConfirmModal")(node) && node.props.title === "Restart this puzzle?").props.onConfirm as () => void)();
    tree = await rerender();
    const decision = find(tree, named("Decision"));
    expect((decision.props.run as PitchPerfectRun).runId).toBe(runB.runId);
    api.act.mockResolvedValueOnce({ ...runB, revision: 1 });
    (decision.props.onAct as (action: unknown) => void)(runB.legalActions[4]);
    await rerender();
    expect(api.act).toHaveBeenCalledTimes(3);
    expect(api.act.mock.calls[2]).toEqual([runB.runId, expect.objectContaining({ expectedRevision: 0, action: runB.legalActions[4] })]);
  });

  it("retries the saved run's GET after a transient failure instead of starting a new attempt", async () => {
    saved.set(`pitch-perfect-run:guest:${PUZZLE}`, dashIoRun.runId);
    api.run.mockRejectedValueOnce(new ApiError("Service unavailable.", 503));
    let tree = render();
    tree = await rerender();
    expect(api.start).not.toHaveBeenCalled();
    const retry = find(tree, (node) => node.type === "button" && node.props.children === "Try again");

    api.run.mockResolvedValueOnce({ ...dashIoRun, revision: 3 });
    (retry.props.onClick as () => void)();
    tree = await rerender();
    expect(api.run.mock.calls.map(([runId]) => runId)).toEqual([dashIoRun.runId, dashIoRun.runId]);
    expect(api.start).not.toHaveBeenCalled();
    expect((find(tree, named("Decision")).props.run as PitchPerfectRun).revision).toBe(3);
  });

  it("falls back to start, which resumes any active run, only when the saved run is gone", async () => {
    saved.set(`pitch-perfect-run:guest:${PUZZLE}`, "6a1e3b55-0c1d-4f2a-9b8e-7d6c5b4a3f21");
    api.run.mockRejectedValueOnce(new ApiError("Pitch Perfect run not found.", 404));
    api.start.mockResolvedValueOnce(dashIoRun);
    render();
    await rerender();
    expect(api.start).toHaveBeenCalledTimes(1);
    expect(api.start.mock.calls[0]![0]).toMatchObject({ puzzleId: PUZZLE, restart: false });
  });
});
