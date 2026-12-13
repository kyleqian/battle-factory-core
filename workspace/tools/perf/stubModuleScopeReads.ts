// esp2: in the library build an importer of a battle-code ROOT (tools/build/battleCode.ts) gets a stub whose named exports are live bindings that stay
// `undefined` until the deferred chunk binds them. A read of such a name at MODULE SCOPE (outside any function) would capture `undefined` for good.
// This lists every stubbed name per importer and every reference to it, and fails if any reference is at module scope (also: class `extends`, static
// class members, re-exports of a stubbed name, which are reported separately because a live re-export is fine but worth knowing about).
// Static analysis of direct reads only; module-scope CALLS of local functions that read a stub are covered by tools/perf/deferredCodeProbe.mjs
// (no function of a moved module runs at import / construct / draft).
//   node --experimental-strip-types tools/perf/stubModuleScopeReads.ts [--quiet]
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import ts from "typescript";
import { BATTLE_CODE_IMPORTERS, BATTLE_CODE_ROOTS } from "../build/battleCode.ts";

const src = resolve(import.meta.dirname, "../../src");
const quiet = process.argv.includes("--quiet");
const rootSet = new Set(BATTLE_CODE_ROOTS.map((rel) => resolve(src, rel)));

const FUNCTION_LIKE = (node: ts.Node): boolean =>
  ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node) || ts.isMethodDeclaration(node) || ts.isConstructorDeclaration(node) || ts.isGetAccessorDeclaration(node) || ts.isSetAccessorDeclaration(node);

function atModuleScope(identifier: ts.Identifier): { module: boolean; why: string } {
  for (let node: ts.Node = identifier; node.parent !== undefined; node = node.parent) {
    const parent = node.parent;
    if (FUNCTION_LIKE(parent)) {
      // Parameter default values and decorators belong to the function; the function body and parameters run only when it is called.
      return { module: false, why: "in a function" };
    }
    if (ts.isPropertyDeclaration(parent) && parent.initializer === node && !(ts.getCombinedModifierFlags(parent) & ts.ModifierFlags.Static)) return { module: false, why: "instance field initializer" };
    if (ts.isPropertyDeclaration(parent) && ts.getCombinedModifierFlags(parent) & ts.ModifierFlags.Static) return { module: true, why: "static class field" };
    if (ts.isClassStaticBlockDeclaration(parent)) return { module: true, why: "static block" };
    if (ts.isHeritageClause(parent)) return { module: true, why: "class heritage" };
  }
  return { module: true, why: "module level" };
}

function inTypePosition(node: ts.Node): boolean {
  for (let current: ts.Node | undefined = node; current !== undefined; current = current.parent) {
    if (ts.isTypeNode(current) && !ts.isExpressionWithTypeArguments(current)) return true;
    if (ts.isInterfaceDeclaration(current) || ts.isTypeAliasDeclaration(current)) return true;
  }
  return false;
}

function isNonReference(identifier: ts.Identifier): boolean {
  const parent = identifier.parent;
  if (ts.isPropertyAccessExpression(parent) && parent.name === identifier) return true;
  if (ts.isQualifiedName(parent) && parent.right === identifier) return true;
  if ((ts.isPropertyAssignment(parent) || ts.isPropertyDeclaration(parent) || ts.isMethodDeclaration(parent) || ts.isPropertySignature(parent) || ts.isEnumMember(parent)) && parent.name === identifier) return true;
  if (ts.isImportSpecifier(parent) || ts.isImportClause(parent) || ts.isNamespaceImport(parent)) return true;
  if (ts.isExportSpecifier(parent) && parent.parent.parent.moduleSpecifier === undefined) return true; // `export { name }` of an imported binding: a live re-export, handled below
  return false;
}

function srcFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = resolve(dir, name);
    return statSync(path).isDirectory() ? srcFiles(path) : path.endsWith(".ts") ? [path] : [];
  });
}
const allSrc = srcFiles(src);

let importersChecked = 0;
let namesTotal = 0;
let refsTotal = 0;
const violations: string[] = [];
const rows: string[] = [];

for (const rel of BATTLE_CODE_IMPORTERS) {
  const file = resolve(src, rel);
  const sourceFile = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
  const stubbed = new Map<string, string>(); // local name -> "root:exported"
  const reexports: string[] = [];
  const visitImports = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) && node.moduleSpecifier.text.startsWith(".")) {
      const target = resolve(dirname(file), node.moduleSpecifier.text);
      if (rootSet.has(target)) {
        const clause = node.importClause;
        if (clause !== undefined && !clause.isTypeOnly) {
          if (clause.name !== undefined) violations.push(`${rel}: default import from a root`);
          const bindings = clause.namedBindings;
          if (bindings !== undefined && ts.isNamespaceImport(bindings)) violations.push(`${rel}: namespace import from a root (${bindings.name.text})`);
          if (bindings !== undefined && ts.isNamedImports(bindings)) {
            for (const element of bindings.elements) if (!element.isTypeOnly) stubbed.set(element.name.text, `${target.slice(src.length + 1)}:${(element.propertyName ?? element.name).text}`);
          }
        }
      }
    }
    if (ts.isExportDeclaration(node) && node.moduleSpecifier !== undefined && ts.isStringLiteral(node.moduleSpecifier) && rootSet.has(resolve(dirname(file), node.moduleSpecifier.text)) && !node.isTypeOnly) {
      reexports.push(node.getText(sourceFile).slice(0, 80));
    }
    ts.forEachChild(node, visitImports);
  };
  visitImports(sourceFile);
  if (stubbed.size === 0 && reexports.length === 0) continue;
  importersChecked += 1;
  namesTotal += stubbed.size;
  const refs = new Map<string, { fn: number; bad: string[] }>();
  for (const name of stubbed.keys()) refs.set(name, { fn: 0, bad: [] });
  const visit = (node: ts.Node): void => {
    if (ts.isExportSpecifier(node) && node.parent.parent.moduleSpecifier === undefined && refs.has((node.propertyName ?? node.name).text)) {
      // A live re-export of a stubbed name: fine by itself, but every consumer of the re-export must not read it at module scope either.
      const local = (node.propertyName ?? node.name).text;
      const consumers = allSrc.filter((other) => other !== file && new RegExp(`\\b${node.name.text}\\b`).test(readFileSync(other, "utf8")));
      reexports.push(`export { ${node.name.text} } (stub ${local}); other src files naming it: ${consumers.map((c) => c.slice(src.length + 1)).join(", ") || "none"}`);
    }
    if (ts.isIdentifier(node) && refs.has(node.text) && !isNonReference(node) && !inTypePosition(node)) {
      const entry = refs.get(node.text)!;
      const where = atModuleScope(node);
      const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
      if (where.module) entry.bad.push(`${rel}:${line} (${where.why})`);
      else entry.fn += 1;
      refsTotal += 1;
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  for (const [name, entry] of refs) {
    rows.push(`${rel}  ${name}  <- ${stubbed.get(name)}  refs in functions: ${entry.fn}${entry.bad.length > 0 ? `  MODULE SCOPE: ${entry.bad.join("; ")}` : ""}`);
    for (const bad of entry.bad) violations.push(`${name} (${stubbed.get(name)}) read at module scope: ${bad}`);
  }
  for (const text of reexports) rows.push(`${rel}  re-export (live binding, ok): ${text}`);
}

if (!quiet) for (const row of rows) console.log(row);
console.log(`${importersChecked} importers, ${namesTotal} stubbed names, ${refsTotal} value references, ${violations.length} module-scope reads`);
for (const violation of violations) console.log(`VIOLATION ${violation}`);
process.exit(violations.length === 0 ? 0 : 1);
