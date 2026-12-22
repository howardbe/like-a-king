#!/usr/bin/env node
// Splits a Like A King RequireJS bundle into one readable ES module per original source file.
//
//   node decompile.mjs OUT_DIR BUNDLE.js [NAME=BUNDLE.js ...]
//
// NAME is the module id for files that contain a single anonymous define() or plain script.
import fs from "node:fs";
import path from "node:path";
import { webcrack } from "webcrack";
import { parse } from "@babel/parser";
import generate from "@babel/generator";
import traverse from "@babel/traverse";
import * as t from "@babel/types";
import * as prettier from "prettier";
import { inferNames, MINIFIED } from "./names.mjs";
import { decodeStrings } from "./strings.mjs";

const EXTERNAL = new Set(["sprintf"]);

const isDefine = (n) => t.isExpressionStatement(n) && t.isCallExpression(n.expression) && t.isIdentifier(n.expression.callee, { name: "define" });
const isEsModuleFlag = (n) => t.isCallExpression(n.expression) && t.isStringLiteral(n.expression.arguments[1], { value: "__esModule" });
const isMemberOf = (n, name) => t.isMemberExpression(n) && !n.computed && t.isIdentifier(n.object, { name });

/** `return __awaiter(this, void 0, void 0, function* () { ... })` becomes an async function. */
function restoreAsync(ast) {
  traverse(ast, {
    CallExpression(call) {
      if (!t.isIdentifier(call.node.callee, { name: "__awaiter" })) return;
      const generator = call.get("arguments.3");
      const fn = call.getFunctionParent();
      const last = fn.node.body.body.at(-1);
      if (!generator.isFunctionExpression({ generator: true }) || last?.argument !== call.node) throw new Error(`unexpected __awaiter shape at line ${call.node.loc?.start.line}`);
      generator.traverse({
        Function(inner) {
          if (inner.node.generator) inner.skip();
        },
        YieldExpression(y) {
          if (y.node.delegate || y.getFunctionParent().node !== generator.node) throw new Error("unexpected yield");
          y.replaceWith(t.awaitExpression(y.node.argument ?? t.identifier("undefined")));
        },
      });
      // `const e = e => super[e]` exists only because generators cannot use super.
      const helpers = fn.node.body.body.slice(0, -1);
      for (const helper of helpers) {
        const { id, init } = helper.declarations?.[0] ?? {};
        if (!t.isArrowFunctionExpression(init) || !t.isSuper(init.body.object)) throw new Error("unexpected statement before __awaiter");
        for (const ref of fn.scope.getBinding(id.name).referencePaths) {
          const access = ref.parentPath;
          if (!access.isCallExpression() || !t.isStringLiteral(access.node.arguments[0])) throw new Error(`unexpected super helper use: ${generate(access.parent).code.slice(0, 200)}`);
          const member = t.memberExpression(t.super(), t.identifier(access.node.arguments[0].value));
          const outer = access.parentPath.parentPath;
          if (access.parent.property?.name !== "call" || !outer.isCallExpression() || !t.isThisExpression(outer.node.arguments[0])) throw new Error("super helper is not called with this");
          outer.replaceWith(t.callExpression(member, outer.node.arguments.slice(1)));
        }
      }
      separateScopes(fn, generator);
      fn.node.async = true;
      fn.node.body = t.blockStatement(generator.node.body.body);
      fn.skip();
    },
  });
}

/** A generator local may shadow a method parameter. Rename it before both scopes become one. */
function separateScopes(fn, generator) {
  const params = new Set(Object.values(fn.scope.bindings).filter((b) => b.kind === "param").map((b) => b.identifier.name));
  const used = new Set();
  fn.traverse({ Identifier: (p) => void used.add(p.node.name) });
  for (const name of Object.keys(generator.scope.bindings)) {
    if (!params.has(name)) continue;
    let unique;
    for (let n = 2; used.has((unique = `${name}${n}`)); n++);
    used.add(unique);
    generator.scope.rename(name, unique);
  }
}

const relative = (from, to) => {
  if (EXTERNAL.has(to)) return to;
  const rel = path.posix.relative(path.posix.dirname(from), to);
  return `${rel.startsWith(".") ? rel : `./${rel}`}.js`;
};

function convertModule(name, deps, factory) {
  const file = t.file(t.program(factory.body.body, [], "module"));
  const exportsParam = factory.params[deps.indexOf("exports")]?.name;
  const taken = new Set();
  traverse(file, { Identifier: (p) => void taken.add(p.node.name) });

  // Exported names, in either `t.Name = class {}` or `class i {} ... t.Name = i` form.
  const exported = new Map();
  const placeholders = [];
  const body = [];
  for (const statement of file.program.body) {
    const e = statement.expression;
    if (t.isAssignmentExpression(e) && isMemberOf(e.left, exportsParam)) {
      const id = e.left.property.name;
      if (t.isIdentifier(e.right, { name: "undefined" })) placeholders.push(id);
      else if (t.isIdentifier(e.right)) {
        if (exported.has(e.right.name)) throw new Error(`${name}: ${exported.get(e.right.name)} and ${id} export the same value`);
        exported.set(e.right.name, id);
      } else if (t.isClassExpression(e.right)) {
        const { superClass, body: classBody } = e.right;
        body.push(t.exportNamedDeclaration(t.classDeclaration(t.identifier(id), superClass, classBody)));
      } else body.push(t.exportNamedDeclaration(t.variableDeclaration("const", [t.variableDeclarator(t.identifier(id), e.right)])));
      continue;
    }
    body.push(statement);
  }

  // Fold `i.KEY = value` that directly follows `class i {}` into static fields.
  const folded = [];
  for (const statement of body) {
    const e = statement.expression;
    const previous = folded.at(-1);
    if (t.isAssignmentExpression(e, { operator: "=" }) && t.isClassDeclaration(previous) && isMemberOf(e.left, previous.id.name)) {
      const field = t.classProperty(t.identifier(e.left.property.name), e.right);
      field.static = true;
      previous.body.body.push(field);
    } else folded.push(statement);
  }
  file.program.body = folded;

  // Restore real names for module-level bindings.
  const topLevel = new Set(["PIXI", "gsap", ...exported.values()]);
  for (const s of folded) if (t.isExportNamedDeclaration(s)) topLevel.add(s.declaration.id?.name ?? s.declaration.declarations[0].id.name);
  // TypeScript emits `t.Name = undefined` first and the real value later.
  for (const id of placeholders) if (!topLevel.has(id)) throw new Error(`${name}: ${id} is exported without a value`);
  const claim = (wanted) => {
    let unique = wanted;
    for (let n = 2; topLevel.has(unique) || taken.has(unique) && unique !== wanted; n++) unique = `${wanted}${n}`;
    topLevel.add(unique);
    return unique;
  };
  const imports = [];
  traverse(file, {
    Program(program) {
      const { scope } = program;
      // Imports first: `l.GameConfig` becomes `GameConfig`.
      deps.forEach((dep, i) => {
        const param = factory.params[i]?.name;
        if (dep === "require" || dep === "exports") return;
        const names = new Map();
        const uses = [];
        program.traverse({
          Identifier(p) {
            if (p.node.name === param && p.isReferencedIdentifier() && !p.scope.getBinding(param)) uses.push(p);
          },
        });
        let namespace = null;
        for (const use of uses) {
          if (!EXTERNAL.has(dep) && isMemberOf(use.parent, param) && use.key === "object") {
            const id = use.parent.property.name;
            if (!names.has(id)) names.set(id, claim(id));
            use.parentPath.replaceWith(t.identifier(names.get(id)));
          } else {
            namespace ??= claim(dep.split("/").at(-1));
            use.replaceWith(t.identifier(namespace));
          }
        }
        const source = t.stringLiteral(relative(name, dep));
        if (namespace) imports.push(t.importDeclaration([t.importNamespaceSpecifier(t.identifier(namespace))], source));
        if (names.size) imports.push(t.importDeclaration([...names].map(([id, as]) => t.importSpecifier(t.identifier(as), t.identifier(id))), t.cloneNode(source)));
        if (!uses.length) imports.push(t.importDeclaration([], source));
      });
      for (const [local, id] of exported) scope.rename(local, id);
      program.traverse({
        // A shadowing `const Container = PIXI.Container` alias keeps the library name.
        VariableDeclarator(p) {
          if (p.scope !== scope || !t.isIdentifier(p.node.id) || !t.isMemberExpression(p.node.init)) return;
          const { property } = p.node.init;
          let root = p.node.init;
          while (t.isMemberExpression(root) && !root.computed) root = root.object;
          if (!t.isIdentifier(root) || !["PIXI", "gsap"].includes(root.name)) return;
          const wanted = topLevel.has(property.name) ? `Pixi${property.name}` : property.name;
          scope.rename(p.node.id.name, claim(wanted));
          p.parent.kind = "const";
        },
      });
      for (const [id, binding] of Object.entries(scope.bindings)) {
        if (MINIFIED.test(id) && binding.path.isClassDeclaration()) scope.rename(id, claim(`${name.split("/").at(-1)}Internal`));
      }
    },
  });
  // Export where the class is declared.
  const exportedNames = new Set(exported.values());
  file.program.body = [
    ...imports,
    ...file.program.body.map((s) => {
      const id = s.id?.name;
      return id && exportedNames.delete(id) ? t.exportNamedDeclaration(s) : s;
    }),
  ];
  if (exportedNames.size) throw new Error(`${name}: exports without a declaration: ${[...exportedNames]}`);
  return file;
}

/** Counts property names, literals, statements and unbound names, so dropped, invented or rewired code is visible. */
function fingerprint(ast) {
  const counts = new Map();
  const add = (k) => counts.set(k, (counts.get(k) ?? 0) + 1);
  traverse(ast, {
    ReferencedIdentifier: (p) => void (!p.scope.getBinding(p.node.name) && add(`global ${p.node.name}`)),
    MemberExpression: (p) => void (!p.node.computed && add(`.${p.node.property.name}`)),
    "ClassMethod|ObjectProperty|ObjectMethod": (p) => void (!p.node.computed && add(`${p.node.key.name ?? p.node.key.value}:`)),
    StringLiteral: (p) => void (!p.parentPath.isImportDeclaration() && add(JSON.stringify(p.node.value))),
    NumericLiteral: (p) => void add(String(p.node.value)),
    TemplateElement: (p) => void add(`\`${p.node.value.cooked}`),
    "IfStatement|ConditionalExpression|LogicalExpression|BinaryExpression|AssignmentExpression|UpdateExpression|UnaryExpression|ReturnStatement|ThrowStatement|ForStatement|ForInStatement|ForOfStatement|WhileStatement|DoWhileStatement|SwitchCase|BreakStatement|ContinueStatement|NewExpression|CallExpression|AwaitExpression|ThisExpression|Super"(p) {
      add(`<${p.type}${p.node.operator ? ` ${p.node.operator}` : ""}>`);
    },
  });
  return counts;
}

function compare(name, before, after) {
  const problems = [];
  for (const key of new Set([...before.keys(), ...after.keys()])) {
    const [b, a] = [before.get(key) ?? 0, after.get(key) ?? 0];
    if (a !== b) problems.push(`${key} ${b}->${a}`);
  }
  if (problems.length) throw new Error(`${name} changed during conversion: ${problems.slice(0, 12).join(", ")}`);
}

async function readBundle(file, fallbackName) {
  const source = fs.readFileSync(file, "utf8");
  const decoded = decodeStrings(source);
  const { code } = await webcrack(decoded ?? source, { unpack: false, jsx: false, mangle: false, deobfuscate: false, unminify: true });
  const ast = parse(code, { sourceType: "script" });
  restoreAsync(ast);
  const modules = [];
  const plain = [];
  for (const statement of ast.program.body) {
    if (!isDefine(statement)) {
      if (statement.declarations?.[0].id.name !== "__awaiter") plain.push(statement);
      continue;
    }
    const args = [...statement.expression.arguments];
    const name = t.isStringLiteral(args[0]) ? args.shift().value : fallbackName;
    const deps = t.isArrayExpression(args[0]) ? args.shift().elements.map((d) => d.value) : ["require", "exports", "module"];
    if (!name || !t.isFunction(args[0])) throw new Error(`${file}: unsupported define()`);
    const [factory] = args;
    factory.body.body = factory.body.body.filter((s) => !isEsModuleFlag(s));
    modules.push({ name, deps, factory });
  }
  if (plain.length) {
    if (!fallbackName) throw new Error(`${file}: has code outside define(), pass it as NAME=${file}`);
    modules.push({ name: fallbackName, plain });
  }
  console.log(`${file}: ${modules.length} modules, string array ${decoded ? "decoded" : "not used"}`);
  return modules;
}

/** Import and export plumbing disappears on conversion. Everything else must survive it. */
function withoutPlumbing(counts) {
  const plumbing = /^(\.|global undefined$|<AssignmentExpression =>)/;
  return new Map([...counts].filter(([key]) => !plumbing.test(key)));
}

const [outDir, ...bundles] = process.argv.slice(2);
if (!outDir || !bundles.length) throw new Error("usage: decompile.mjs OUT_DIR BUNDLE.js [NAME=BUNDLE.js ...]");

const modules = [];
for (const spec of bundles) {
  const [, name, file] = spec.match(/^(?:([^=]+)=)?(.+)$/);
  for (const m of await readBundle(file, name)) {
    if (modules.some((other) => other.name === m.name)) throw new Error(`duplicate module ${m.name}`);
    const original = fingerprint(t.file(t.program(m.plain ?? [t.expressionStatement(m.factory)], [], "script")));
    const converted = m.plain ? t.file(t.program(m.plain, [], "script")) : convertModule(m.name, m.deps, m.factory);
    // Reparse so that scopes and positions match the converted code.
    const ast = parse(generate(converted).code, { sourceType: m.plain ? "script" : "module" });
    compare(m.name, withoutPlumbing(original), withoutPlumbing(fingerprint(ast)));
    modules.push({ name: m.name, ast });
  }
}
const before = modules.map((m) => fingerprint(m.ast));
const renamed = inferNames(modules);
traverse.cache.clear();
modules.forEach((m, i) => compare(m.name, before[i], fingerprint(m.ast)));

fs.rmSync(outDir, { recursive: true, force: true });
for (const m of modules) {
  const target = path.join(outDir, `${m.name}.js`);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, await prettier.format(generate(m.ast).code, { parser: "babel", printWidth: 120 }));
}
console.log(`${modules.length} files written to ${outDir}, ${renamed} locals renamed`);
