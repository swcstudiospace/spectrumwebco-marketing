// Rstest source shims (Wave 3 step 6; test helper). Applied by
// tests/rstest-vi-loader.mjs as an Rspack pre-loader on `*.test.*` files,
// for Rstest only. Vitest never sees it: test files and vitest.config.mts
// are untouched, so both runners stay green on the same sources.
//
// Why this exists (all verified against @rstest/core 0.12.6, 2026-11-26):
// - Tests import from "vitest" and use the `vi` binding. Rstest exports
//   only `rs`; its Rspack transform hoists `rs.mock()`/`rstest.mock()`
//   lexically, so a call through an aliased `vi` throws at runtime
//   ("mock() was not transformed by Rstest").
// - The documented codemod (`vi` -> `rs` + "@rstest/core" import) breaks
//   under Vitest (no `rs` export), so dual parity is impossible per file.
// This loader instead rewrites, in order:
//   1. `vi.` -> `rs.` rename (import specifier + property-access bases).
//      The "vitest" specifier still resolves through the rstest.config.ts
//      alias to tests/vitest-compat.ts, which exports `rs`, so the hoisting
//      transform recognizes the calls.
//   2. Async mock factories -> sync: an `async` factory containing
//      `await importOriginal()` or `await import("x")` becomes a sync
//      factory. Rstest requires sync factories; this rewrite is mechanical.
//      Other `await`s inside the factory (own level only) abort the rewrite.
//      - `importOriginal()` (the mocked module itself) becomes a hoisted
//        namespace import with an import attribute: the loader inserts
//        `import * as __rstestImportActualN from "<mocked>" with { rstest:
//        "importActual" }` after the file's last import and replaces the
//        await with that identifier. `rs.requireActual()` was tried first
//        and failed for animejs: it returns a distinct module instance, so
//        a side-effect registration on the real module (three adapter)
//        never reaches the mock's `animate` (probed 2026-11-26).
//      - `await import("x")` becomes `rs.requireActual("x")`, except a
//        single-`default` destructure (`const { default: p } = await
//        import("node:path")`) becomes `{ default: rs.requireActual("x") }`:
//        requireActual exposes a CJS-shaped object without `.default`, so
//        the bare destructure yielded undefined (`path.join` crash).
//   3. Hook expressions returning rs utilities (`() => rs.stubEnv(...)`,
//      `() => rs.useFakeTimers()`, `unstubAll*`, `useRealTimers`) get braced:
//      rs returns a Disposable/proxy and Rstest awaits hook returns, so
//      the value corrupts the next test ("callback is not a function").
//      Wrapping in a block keeps the side effect and returns undefined,
//      matching Vitest semantics (probed 2026-11-26).
//   4. A factory returning a bare promise (`return catalog.promise`) gets
//      a handler attached: Rstest rejects promise-returning factories
//      ("async mock factory is not supported"), discarding the promise, so
//      its later rejection surfaced as a file-level unhandledRejection.
//      Wrapping as `((p) => (p.then(() => {}, () => {}), p))(expr)`
//      registers a handler through the factory itself; the import still
//      rejects via the registry, matching the asserted outcome.
//   5. A factory that throws at its own level gets a try/catch that calls
//      `rs.resetModules()` before rethrowing: webpack caches the failed
//      module evaluation, so a retry import returned the empty cached
//      exports instead of re-running the factory (WalletPicker retry).
//      Vitest does not cache failed evaluations; resetModules evicts the
//      failed entry so the next import re-runs the factory (probed).
// Usage-shape guards (verified): every `vi` reference outside the import is
// a `vi.<method>` property access; factory `await`s are only the two
// patterns above; renames never touch property names, strings, or comments.
import ts from "typescript";

const HOOK_DISPOSABLE_METHODS = new Set([
  "stubEnv",
  "stubGlobal",
  "useFakeTimers",
  "useRealTimers",
  "unstubAllEnvs",
  "unstubAllGlobals",
]);

export default function rstestViCompatLoader(source) {
  if (typeof source !== "string") return source;
  if (!source.includes("vitest") || !source.includes("vi.")) return source;

  const file = ts.createSourceFile(
    this.resourcePath,
    source,
    ts.ScriptTarget.Latest,
    /* setParentNodes */ true,
  );

  const edits = []; // [start, end, replacement]
  let renamed = false;

  const renameVi = (node) => {
    if (
      ts.isImportDeclaration(node) &&
      node.moduleSpecifier.text === "vitest" &&
      node.importClause?.namedBindings &&
      ts.isNamedImports(node.importClause.namedBindings)
    ) {
      for (const el of node.importClause.namedBindings.elements) {
        if (el.propertyName === undefined && el.name.text === "vi") {
          edits.push([el.name.getStart(), el.name.getEnd(), "rs"]);
          renamed = true;
        }
      }
    } else if (
      ts.isPropertyAccessExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "vi"
    ) {
      edits.push([node.expression.getStart(), node.expression.getEnd(), "rs"]);
      renamed = true;
    }
  };

  // Hoisted `import * as ns from "<mocked>" with { rstest: "importActual" }`
  // imports for importOriginal() rewrites, shared across factories in
  // this file (same mocked path -> same namespace). Insertion edits are
  // emitted only after the owning factory passes validation, so a bailed
  // rewrite never leaves an orphaned eager import behind.
  const importActualByPath = new Map();
  const importActualEmitted = new Set();
  const importActualFor = (pathText) => {
    if (importActualByPath.has(pathText)) return importActualByPath.get(pathText);
    let name = `__rstestImportActual${importActualByPath.size}`;
    while (source.includes(name)) name = `${name}_`;
    importActualByPath.set(pathText, name);
    return name;
  };
  const emitImportActual = (pathText) => {
    if (importActualEmitted.has(pathText)) return;
    importActualEmitted.add(pathText);
    let insertAt = 0;
    for (const stmt of file.statements) {
      if (ts.isImportDeclaration(stmt)) insertAt = stmt.getEnd();
    }
    const name = importActualByPath.get(pathText);
    edits.push([insertAt, insertAt, `\nimport * as ${name} from ${pathText} with { rstest: "importActual" };`]);
  };

  // True for `const { default: x } = <await>` (single default binding).
  const isSingleDefaultDestructure = (aw) => {
    const parent = aw.parent;
    if (!ts.isVariableDeclaration(parent) || !ts.isObjectBindingPattern(parent.name)) return false;
    if (parent.name.elements.length !== 1) return false;
    const el = parent.name.elements[0];
    return el.propertyName ? el.propertyName.text === "default" : el.name.text === "default";
  };

  // Own-level statements of the factory body, descending through blocks
  // and if-branches but not into nested functions.
  const ownStatements = (factory) => {
    const out = [];
    const walk = (node) => {
      if (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
        if (node !== factory) return;
      }
      if (ts.isReturnStatement(node) || ts.isThrowStatement(node)) out.push(node);
      ts.forEachChild(node, walk);
    };
    walk(factory);
    return out;
  };
  const isBarePromise = (node) => ts.isPropertyAccessExpression(node) && node.name.text === "promise";

  // Sync-factory rewrite for one rs.mock/rs.doMock call. Returns early
  // (leaving the factory alone, failing visibly) on an unknown `await`
  // shape. Bare-promise returns and own-level throws are rewritten even
  // when the factory has no awaits (see header rules 4 and 5).
  const rewriteFactory = (mockCall) => {
    const factory = mockCall.arguments[1];
    if (!factory || (!ts.isArrowFunction(factory) && !ts.isFunctionExpression(factory))) return;
    const pathText = mockCall.arguments[0]?.getText();
    if (!pathText) return;

    const awaits = [];
    const collect = (node) => {
      if (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
        if (node === factory || (ts.isArrowFunction(factory) && node === factory)) {
          // factory itself: continue into its body
        } else {
          return; // nested function: its awaits are unaffected by the rename
        }
      }
      if (ts.isAwaitExpression(node)) awaits.push(node);
      ts.forEachChild(node, collect);
    };
    collect(factory);

    const replacements = [];
    const usedImportActualPaths = [];
    for (const aw of awaits) {
      const expr = aw.expression;
      const isOriginalCall =
        ts.isCallExpression(expr) &&
        ts.isIdentifier(expr.expression) &&
        expr.expression.text === "importOriginal";
      const isDynamicImport = ts.isCallExpression(expr) && expr.expression.kind === ts.SyntaxKind.ImportKeyword;
      if (!isOriginalCall && !isDynamicImport) return; // unknown await: bail
      if (isOriginalCall) {
        replacements.push([aw.getStart(), aw.getEnd(), importActualFor(pathText)]);
        usedImportActualPaths.push(pathText);
      } else {
        const argText = expr.arguments[0]?.getText();
        if (!argText) return;
        const actual = `rs.requireActual(${argText})`;
        replacements.push([
          aw.getStart(),
          aw.getEnd(),
          isSingleDefaultDestructure(aw) ? `{ default: ${actual} }` : actual,
        ]);
      }
    }

    const extra = [];
    // Rule 4: bare-promise return -> attach a handler to the returned
    // promise so its rejection is not unhandled once the registry throws.
    for (const stmt of ownStatements(factory)) {
      if (ts.isReturnStatement(stmt) && stmt.expression && isBarePromise(stmt.expression)) {
        const exprText = stmt.expression.getText();
        extra.push([
          stmt.expression.getStart(),
          stmt.expression.getEnd(),
          `((__rstestPromise) => (__rstestPromise.then(() => {}, () => {}), __rstestPromise))(${exprText})`,
        ]);
      }
    }
    if (!ts.isBlock(factory.body) && isBarePromise(factory.body)) {
      const exprText = factory.body.getText();
      extra.push([
        factory.body.getStart(),
        factory.body.getEnd(),
        `((__rstestPromise) => (__rstestPromise.then(() => {}, () => {}), __rstestPromise))(${exprText})`,
      ]);
    }
    // Rule 5: own-level throw -> evict the failed module cache entry so a
    // retry import re-runs the factory instead of reading cached empties.
    const hasOwnThrow = ownStatements(factory).some((s) => ts.isThrowStatement(s));
    if (hasOwnThrow && ts.isBlock(factory.body)) {
      extra.push([factory.body.getStart() + 1, factory.body.getStart() + 1, " try {"]);
      extra.push([
        factory.body.getEnd() - 1,
        factory.body.getEnd() - 1,
        " } catch (__rstestFactoryError) { rs.resetModules(); throw __rstestFactoryError; }",
      ]);
    }

    const isAsync = factory.modifiers?.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword);
    if (replacements.length === 0 && !isAsync && extra.length === 0) return;

    if (isAsync) {
      const asyncMod = factory.modifiers.find((m) => m.kind === ts.SyntaxKind.AsyncKeyword);
      if (asyncMod) {
        const after = source.indexOf(asyncMod.getText(), asyncMod.getStart()) + asyncMod.getText().length;
        edits.push([asyncMod.getStart(), after, ""]);
      }
    }
    for (const p of usedImportActualPaths) emitImportActual(p);
    edits.push(...replacements, ...extra);
  };

  const visit = (node) => {
    renameVi(node);

    // mock factories: callee is vi.mock / vi.doMock (before rename, `vi`)
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === "vi" &&
      (node.expression.name.text === "mock" || node.expression.name.text === "doMock")
    ) {
      rewriteFactory(node);
    }

    // hook expressions returning rs utilities -> brace them
    if (
      ts.isArrowFunction(node) &&
      !ts.isBlock(node.body) &&
      ts.isCallExpression(node.body) &&
      ts.isPropertyAccessExpression(node.body.expression) &&
      ts.isIdentifier(node.body.expression.expression) &&
      node.body.expression.expression.text === "vi" &&
      HOOK_DISPOSABLE_METHODS.has(node.body.expression.name.text) &&
      // only when this arrow is a direct callback argument (beforeEach(...))
      ts.isCallExpression(node.parent)
    ) {
      const bodyText = node.body.getText().replace(/^\s*vi\./, "rs.");
      edits.push([node.body.getStart(), node.body.getEnd(), `{ ${bodyText}; }`]);
    }

    ts.forEachChild(node, visit);
  };
  visit(file);

  if (edits.length === 0 || !renamed) return source;
  edits.sort((a, b) => a[0] - b[0]);
  let out = "";
  let last = 0;
  for (const [start, end, replacement] of edits) {
    if (start < last) continue; // overlapping edits (defensive)
    out += source.slice(last, start) + replacement;
    last = end;
  }
  return out + source.slice(last);
}
