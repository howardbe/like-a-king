// Infers readable names for the one-letter locals that minification left behind.
// Every name produced here is a guess taken from how the value is used. It never changes behavior.
import * as t from "@babel/types";

export const MINIFIED = /^(_0x[0-9a-f]+|(?!(?:dx|dy|id)$)[a-zA-Z_$][a-zA-Z0-9_$]?)$/;
const PASSES = 5;
const RESERVED = new Set(
  ("abstract arguments await boolean break byte case catch char class const continue debugger default delete do double " +
    "else enum eval export extends false final finally float for function goto if implements import in instanceof int " +
    "interface let long native new null package private protected public return short static super switch synchronized " +
    "this throw throws transient true try typeof undefined var void volatile while with yield async of NaN Infinity").split(" "),
);
const PLAIN_VERBS = /^(get|create|make|find|load|parse|calc|calculate|check|build|read|take|fetch)(?=[A-Z])/;
const GENERIC_METHODS = new Set(["call", "apply", "bind", "then", "catch", "push", "slice", "map", "filter", "concat", "toString", "sort", "splice"]);

function clean(raw) {
  if (!raw || !/^[A-Za-z_$][\w$]*$/.test(raw)) return null;
  let name = raw.replace(/^_+/, "");
  if (/^[A-Z0-9_]+$/.test(name)) name = name.toLowerCase().replace(/_+([a-z0-9])/g, (_, c) => c.toUpperCase());
  name = name.replace(/^[A-Z]+(?=[A-Z][a-z])|^[A-Z]+/, (m) => m.toLowerCase());
  if (!name || name.length < 2 || /^\d/.test(name)) return null;
  return RESERVED.has(name) ? `${name}Value` : name;
}

function singular(name) {
  if (!name) return null;
  if (/ies$/.test(name)) return name.replace(/ies$/, "y");
  if (/(ss|us|is|news)$/i.test(name)) return `${name}Item`;
  if (/(x|ch|sh)es$/.test(name)) return name.replace(/es$/, "");
  return /s$/.test(name) ? name.slice(0, -1) : `${name}Item`;
}

/** `a ? x.damageToBuildings : x.damageToUnits` is a `damage`, not one of the two. */
function commonName(left, right) {
  if (!left || !right || left === right) return left ?? right;
  const [a, b] = [left, right].map((name) => name.split(/(?=[A-Z])/));
  const shared = a.slice(0, a.findIndex((word, i) => word !== b[i]));
  while (/^(To|By|Of|From|For|In)$/.test(shared.at(-1))) shared.pop();
  return shared.length ? clean(shared.join("")) : null;
}

const axisOf = (node) => {
  const axis = propertyName(node) ?? (t.isCallExpression(node) && t.isStringLiteral(node.arguments[0]) ? node.arguments[0].value : null);
  return axis === "x" || axis === "ix" ? "dx" : ["y", "iy", "top", "center"].includes(axis) ? "dy" : null;
};

const propertyName = (node) =>
  t.isMemberExpression(node) || t.isOptionalMemberExpression(node)
    ? node.computed
      ? t.isStringLiteral(node.property)
        ? node.property.value
        : null
      : node.property.name
    : null;

/** Name suggested by the expression that produces a value. */
function fromExpression(node) {
  if (!node) return null;
  if (t.isAwaitExpression(node) || t.isParenthesizedExpression(node)) return fromExpression(node.argument ?? node.expression);
  if (t.isNewExpression(node)) return clean(t.isIdentifier(node.callee) ? node.callee.name : propertyName(node.callee));
  if (t.isIdentifier(node)) return MINIFIED.test(node.name) ? null : clean(node.name);
  if (t.isMemberExpression(node)) {
    if (node.computed && !t.isStringLiteral(node.property)) return singular(fromExpression(node.object));
    return clean(propertyName(node));
  }
  if (t.isCallExpression(node)) {
    const method = propertyName(node.callee) ?? (t.isIdentifier(node.callee) ? node.callee.name : null);
    if (!method) return null;
    if (method === "getParam" && t.isStringLiteral(node.arguments[0])) return clean(node.arguments[0].value);
    if (method === "getById" || method === "getByKey") return singular(fromExpression(node.callee.object));
    if (method === "stringify") return "json";
    if (method === "atan2") return "angle";
    if (method === "sqrt") return "distance";
    if (["floor", "round", "ceil", "abs", "max", "min"].includes(method) && propertyName(node.callee)) return fromExpression(node.arguments[0]);
    if (GENERIC_METHODS.has(method) || MINIFIED.test(method)) return null;
    const base = method.replace(PLAIN_VERBS, "").replace(/By[A-Z]\w*$/, "");
    if (base !== method) return clean(base);
    return /^(is|has|can)[A-Z]/.test(method) ? clean(method) : null;
  }
  if (t.isLogicalExpression(node)) return fromExpression(node.left) ?? fromExpression(node.right);
  if (t.isConditionalExpression(node)) return commonName(fromExpression(node.consequent), fromExpression(node.alternate));
  if (t.isBinaryExpression(node, { operator: "-" })) return axisOf(node.left) === axisOf(node.right) ? axisOf(node.left) : null;
  return null;
}

function callKey(call) {
  if (t.isNewExpression(call)) return null;
  const method = propertyName(call.callee);
  return method && !GENERIC_METHODS.has(method) && !MINIFIED.test(method) ? `.${method}` : null;
}

// Names settled by reading Game.onTick, for members whose call sites do not reveal them.
const CONFIRMED = {
  "BaseBehavior#onTick": ["deltaMs", "gameplayFrames", "clientSession"],
  "BaseGPFrameBehavior#onGPTick": ["deltaMs"],
  "GameItemAI#onTick": ["deltaMs", "gameplayFrames", "clientSession"],
  "GameItem#onTick": ["deltaMs", "gameplayFrames", "clientSession"],
  "AIBase#onTick": ["deltaMs", "clientSession"],
};

/** Parameter names already known for each constructor or method, shared across all modules. */
export class Signatures {
  known = new Map();
  votes = new Map();
  parents = new Map();

  /** A class followed by its ancestors, nearest first. */
  lineage(owner) {
    const chain = [];
    for (let name = owner; name && !chain.includes(name); name = this.parents.get(name)) chain.push(name);
    return chain;
  }
  /** Looks a member up in its class, then its ancestors, then its subclasses. */
  inFamily(owner, member, index) {
    const relatives = [...this.lineage(owner), ...[...this.parents.keys()].filter((name) => this.lineage(name).includes(owner))];
    for (const name of relatives) {
      const found = this.name(`${name}#${member}`, index);
      if (found) return found;
    }
    return null;
  }

  learn(key, params) {
    const previous = this.known.get(key);
    if (!previous) this.known.set(key, params);
    // Unrelated classes can share a method name, so keep only the positions on which they agree.
    else this.known.set(key, params.map((p, i) => (previous[i] && p && previous[i] !== p ? "" : p || previous[i] || null)));
  }
  vote(key, index, name) {
    const id = `${key}#${index}`;
    if (!this.votes.has(id)) this.votes.set(id, new Map());
    const counts = this.votes.get(id);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  name(key, index) {
    return CONFIRMED[key]?.[index] ?? (this.known.get(key)?.[index] || null);
  }
  elected(key, index) {
    const counts = this.votes.get(`${key}#${index}`);
    if (!counts) return null;
    const total = [...counts.values()].reduce((a, b) => a + b, 0);
    const [name, count] = [...counts].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))[0];
    return name && count * 2 > total ? name : null;
  }
}

const ownerOf = (path) => path.findParent((p) => p.isClass())?.node;

/** Parameter name that the callee is already known to use at this position. */
function fromCallee(path, call, index, signatures) {
  const { callee } = call;
  if (t.isNewExpression(call)) return t.isIdentifier(callee) ? signatures.inFamily(callee.name, "constructor", index) : null;
  if (t.isSuper(callee)) return signatures.inFamily(ownerOf(path)?.superClass?.name, "constructor", index);
  const method = propertyName(callee);
  if (!method) return null;
  if (t.isThisExpression(callee.object)) return signatures.inFamily(ownerOf(path)?.id?.name, method, index);
  if (t.isSuper(callee.object)) return signatures.inFamily(ownerOf(path)?.superClass?.name, method, index);
  if (t.isIdentifier(callee.object) && signatures.parents.has(callee.object.name)) return signatures.inFamily(callee.object.name, method, index);
  const key = callKey(call);
  return key && signatures.name(key, index);
}

function fromUsage(binding, signatures) {
  for (const ref of binding.referencePaths) {
    const { parent, node } = ref;
    if (t.isAssignmentExpression(parent) && parent.right === node && t.isMemberExpression(parent.left) && t.isThisExpression(parent.left.object)) {
      const name = clean(propertyName(parent.left));
      if (name) return name;
    }
  }
  for (const ref of binding.referencePaths) {
    const { parent, node } = ref;
    if (!t.isCallExpression(parent) && !t.isNewExpression(parent)) continue;
    const index = parent.arguments.indexOf(node);
    if (index < 0) continue;
    if (index < 2 && propertyName(parent.callee) === "atan2") return ["dy", "dx"][index];
    const name = fromCallee(ref, parent, index, signatures);
    if (name) return name;
  }
  return null;
}

function fromCallback(path, index) {
  const { parent } = path;
  if (t.isNewExpression(parent) && parent.callee.name === "Promise") return ["resolve", "reject"][index] ?? null;
  if (!t.isCallExpression(parent)) return null;
  const method = propertyName(parent.callee);
  if (method === "catch" && index === 0) return "error";
  if (method === "sort") return ["left", "right"][index] ?? null;
  if (method === "then" && index === 0) return parent.arguments[0] === path.node ? fromExpression(parent.callee.object) : "error";
  if (["forEach", "map", "filter", "find", "some", "every"].includes(method))
    return index === 0 ? singular(fromExpression(parent.callee.object)) : index === 1 ? "index" : null;
  if (["addListener", "on", "once", "addEventListener"].includes(method) && index === 0) return "event";
  return null;
}

function suggest(binding, signatures) {
  const { path } = binding;
  if (binding.kind === "param") {
    if (path.isCatchClause()) return "error";
    const fn = path.getFunctionParent();
    const index = fn?.node.params.findIndex((p) => p === path.node || (t.isAssignmentPattern(p) && p.left === binding.identifier));
    if (index === undefined || index < 0) return null;
    const owner = fn.isClassMethod() ? ownerOf(fn)?.id?.name : null;
    const member = owner && fn.node.key.name;
    const confirmed = owner && signatures.lineage(owner).map((name) => CONFIRMED[`${name}#${member}`]?.[index]).find(Boolean);
    return (
      confirmed ??
      fromUsage(binding, signatures) ??
      (owner ? signatures.inFamily(owner, member, index) ?? signatures.elected(`${owner}#${member}`, index) ?? signatures.elected(`.${member}`, index) : null) ??
      (fn.isClassMethod({ kind: "set" }) ? clean(fn.node.key.name) : null) ??
      fromCallback(fn, index)
    );
  }
  if (path.isCatchClause()) return "error";
  if (!path.isVariableDeclarator()) return null;
  const loop = path.parentPath.parentPath;
  if (path.parentPath.key === "left" && loop.isForOfStatement()) return singular(fromExpression(loop.node.right));
  if (path.parentPath.key === "left" && loop.isForInStatement()) {
    const name = singular(fromExpression(loop.node.right));
    return name && `${name}Key`;
  }
  if (path.parentPath.key === "init" && loop.isForStatement() && t.isNumericLiteral(path.node.init)) return "index";
  if (path.node.init) return fromExpression(path.node.init) ?? fromUsage(binding, signatures);
  for (const write of binding.constantViolations) {
    if (write.isAssignmentExpression({ operator: "=" })) {
      const name = fromExpression(write.node.right);
      if (name) return name;
    }
    if (write.isForInStatement()) return `${singular(fromExpression(write.node.right)) ?? "item"}Key`;
    if (write.isForOfStatement()) return singular(fromExpression(write.node.right));
  }
  return fromUsage(binding, signatures);
}

/** Broad name for a local whose own meaning is unclear, taken only from its shape: "a list", "an index". */
function describe(binding) {
  const uses = binding.referencePaths;
  const reads = new Set(uses.filter((ref) => ref.key === "object" && !ref.parent.computed).map((ref) => propertyName(ref.parent)));
  const has = (...names) => names.some((name) => reads.has(name));
  const returned = uses.some((ref) => ref.parentPath.isReturnStatement());
  const values = binding.path.isVariableDeclarator()
    ? [binding.path.node.init, ...binding.constantViolations.map((write) => write.node.right)].filter(Boolean)
    : [];
  const every = (test) => values.length > 0 && values.every(test);

  if (binding.kind === "param") {
    const fn = binding.path.getFunctionParent();
    const member = fn?.node.key?.name ?? "";
    if (/^(equals|isEquals)$/.test(member)) return "other";
    if (binding.path.key === 0 && /^set[A-Z]/.test(member) && uses.length) return clean(member.replace(/^set/, ""));
    if (binding.path.key === 0 && /By(Id|Key|Type|Name|Index)$/.test(member)) return clean(member.match(/By(\w+)$/)[1]);
  }
  const counted = binding.constantViolations.some((write) => write.isUpdateExpression() || /^[-+]=$/.test(write.node.operator));
  if (every((value) => t.isBinaryExpression(value, { operator: "-" }) && propertyName(value.left) === "length" && t.isNumericLiteral(value.right, { value: 1 }))) return "lastIndex";
  if (every((value) => t.isCallExpression(value) && propertyName(value.callee) === "indexOf")) return "index";
  if (every((value) => t.isCallExpression(value) && t.isIdentifier(value.callee.object, { name: "Date" }))) return "now";
  if (every((value) => t.isBooleanLiteral(value))) return "flag";
  if (every((value) => t.isStringLiteral(value) || t.isTemplateLiteral(value))) return "text";
  if (every((value) => t.isNumericLiteral(value)) && counted) return "count";
  if (uses.some((ref) => ref.key === "callee")) return "callback";
  if (values.some((value) => t.isArrayExpression(value)) || has("push", "forEach", "indexOf", "splice", "concat", "map", "filter", "sort")) return returned ? "result" : "list";
  if (values.some((value) => t.isObjectExpression(value))) return returned ? "result" : "map";
  if (has("structure", "owner", "guide", "getOwnerUID")) return "item";
  if (has("cartX", "cartY", "items")) return "tile";
  if (has("x") && has("y")) return "point";
  if (has("length")) return "list";
  if (uses.some((ref) => ref.parentPath.isForOfStatement() && ref.key === "right")) return "list";
  if (every((value) => t.isNumericLiteral(value) || t.isBinaryExpression(value) || t.isUnaryExpression(value, { operator: "-" }))) return "value";
  return returned && values.length ? "result" : null;
}

function renameInModule(ast, traverse, name) {
  let renamed = 0;
  traverse(ast, {
    Program(program) {
      const taken = new Set(Object.keys(program.scope.globals));
      const bindings = [];
      const collect = (scope) => {
        for (const binding of Object.values(scope.bindings)) {
          if (!bindings.includes(binding)) bindings.push(binding);
          taken.add(binding.identifier.name);
        }
      };
      collect(program.scope);
      program.traverse({ Scope: (p) => collect(p.scope) });
      const local = new Map();
      for (const binding of bindings) {
        const current = binding.identifier.name;
        if (binding.scope === program.scope || !MINIFIED.test(current)) continue;
        const wanted = name(binding);
        if (!wanted) continue;
        // Names stay unique per outermost function, so no rename can capture or shadow another local.
        const root = binding.scope.path.findParent((p) => p.isFunction() && !p.getFunctionParent()) ?? binding.scope.path;
        if (!local.has(root.node)) {
          const used = new Set([...program.scope.getAllBindings ? Object.keys(program.scope.bindings) : [], ...Object.keys(program.scope.globals)]);
          root.traverse({ Identifier: (p) => void ((p.isReferencedIdentifier() || p.isBindingIdentifier()) && used.add(p.node.name)) });
          for (const p of root.node.params ?? []) used.add(t.isAssignmentPattern(p) ? p.left.name : p.name);
          local.set(root.node, used);
        }
        const used = local.get(root.node);
        let unique = wanted;
        for (let n = 2; used.has(unique); n++) unique = `${wanted}${n}`;
        used.add(unique);
        binding.scope.rename(current, unique);
        renamed++;
      }
    },
  });
  return renamed;
}

function learnFromModule(ast, traverse, signatures) {
  traverse(ast, {
    Class(path) {
      if (path.node.id) signatures.parents.set(path.node.id.name, path.node.superClass?.name ?? null);
    },
    ClassMethod(path) {
      const owner = ownerOf(path)?.id?.name;
      if (!owner) return;
      const params = path.node.params
        .map((p) => (t.isAssignmentPattern(p) ? p.left.name : p.name))
        .map((p) => (p && !MINIFIED.test(p) ? p.replace(/\d+$/, "") : null));
      signatures.learn(`${owner}#${path.node.key.name}`, params);
      if (path.node.kind !== "constructor") signatures.learn(`.${path.node.key.name}`, params);
    },
    "CallExpression|NewExpression"(path) {
      const { callee } = path.node;
      const receiver = t.isIdentifier(callee.object) && signatures.parents.has(callee.object.name) ? callee.object.name : t.isThisExpression(callee.object) ? ownerOf(path)?.id?.name : null;
      const key = t.isNewExpression(path.node) ? callee.name && `${callee.name}#constructor` : receiver ? `${receiver}#${propertyName(callee)}` : callKey(path.node);
      if (!key) return;
      // Unnamed arguments also vote, so a few odd calls cannot name a parameter.
      path.node.arguments.forEach((arg, i) => {
        const name = fromExpression(arg)?.replace(/\d+$/, "") ?? null;
        signatures.vote(key, i, name === "index" ? null : name);
      });
    },
  });
}

export function inferNames(modules, traverse) {
  const renameAll = (name) =>
    modules.reduce((total, { ast }) => {
      traverse.cache.clear();
      return total + renameInModule(ast, traverse, name);
    }, 0);
  let total = 0;
  for (let pass = 0; pass < PASSES; pass++) {
    const signatures = new Signatures();
    for (const { ast } of modules) learnFromModule(ast, traverse, signatures);
    const renamed = renameAll((binding) => suggest(binding, signatures));
    total += renamed;
    if (!renamed) break;
  }
  // Last, so that broad names never spread to other modules.
  total += renameAll(describe);
  // An obfuscator name carries no information, so say plainly that the local has no name.
  return total + renameAll((binding) => (binding.identifier.name.startsWith("_0x") ? "unnamed" : null));
}
