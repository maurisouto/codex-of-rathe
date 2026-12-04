import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import * as runtime from "./index";

const root = path.dirname(fileURLToPath(import.meta.url));
function runtimeSpecifiers(source: ts.SourceFile): string[] {
  const specifiers: string[] = [];
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const clause = node.importClause;
      const onlyNamedTypes = clause && !clause.name && clause.namedBindings && ts.isNamedImports(clause.namedBindings)
        && clause.namedBindings.elements.every(element => element.isTypeOnly);
      if (!clause?.isTypeOnly && !onlyNamedTypes) specifiers.push(node.moduleSpecifier.text);
    }
    if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      const onlyNamedTypes = node.exportClause && ts.isNamedExports(node.exportClause)
        && node.exportClause.elements.every(element => element.isTypeOnly);
      if (!node.isTypeOnly && !onlyNamedTypes) specifiers.push(node.moduleSpecifier.text);
    }
  }
  return specifiers;
}
function resolveModule(from: string, specifier: string): string {
  const candidate = path.resolve(path.dirname(from), specifier);
  const resolved = [candidate, `${candidate}.ts`, path.join(candidate, "index.ts")].find(file => existsSync(file) && file.endsWith(".ts"));
  if (!resolved) throw new Error(`Unresolved production dependency: ${from} -> ${specifier}`);
  return resolved;
}
function allFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const filename = path.join(directory, entry.name);
    return entry.isDirectory() ? allFiles(filename) : [filename];
  });
}

describe("Pitch Perfect runtime boundary", () => {
  it("exports only the five requested operations", () => {
    expect(Object.keys(runtime).sort()).toStrictEqual(["legalActions", "load", "outcome", "step", "validate"]);
    for (const operation of Object.values(runtime)) expect(typeof operation).toBe("function");
  });

  it("has no production solver file or reachable research, generation, filesystem or certification dependency", () => {
    expect(allFiles(root).filter(file => /(?:^|\/)solver\.[cm]?[jt]s$/.test(file))).toStrictEqual([]);
    const visited = new Set<string>();
    const queue = [path.join(root, "index.ts")];
    while (queue.length) {
      const filename = queue.pop()!;
      if (visited.has(filename)) continue;
      visited.add(filename);
      expect(path.relative(root, filename).startsWith(".."), filename).toBe(false);
      expect(filename, "production graph must not reach test modules").not.toMatch(/\.test\.ts$/);
      const source = ts.createSourceFile(filename, readFileSync(filename, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
      function inspect(node: ts.Node): void {
        if (ts.isCallExpression(node)) {
          expect(node.expression.kind === ts.SyntaxKind.ImportKeyword, `${filename}: dynamic import is not part of this pure engine`).toBe(false);
          expect(ts.isIdentifier(node.expression) && node.expression.text === "require", `${filename}: require is not part of this pure engine`).toBe(false);
        }
        if (ts.isFunctionDeclaration(node) && node.name) {
          expect(node.name.text, filename).not.toMatch(/^(solve|certify|checkCertificate|implementationHash)$/);
        }
        ts.forEachChild(node, inspect);
      }
      inspect(source);
      for (const specifier of runtimeSpecifiers(source)) {
        expect(specifier.startsWith("."), `${filename}: external runtime dependency ${specifier}`).toBe(true);
        expect(specifier, filename).not.toMatch(/(?:research|solver|catalog-build|certificates|perf_hooks|node:fs)/);
        queue.push(resolveModule(filename, specifier));
      }
    }
    expect(visited.size).toBeGreaterThan(1);
  });
});
