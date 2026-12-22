// Statically undoes the obfuscator.io string array used by the loader and the older bundles.
// The bundle is only parsed. None of its code is executed.
import { parse } from "@babel/parser";
import _generate from "@babel/generator";
import _traverse from "@babel/traverse";
import * as t from "@babel/types";

const generate = _generate.default ?? _generate;
const traverse = _traverse.default ?? _traverse;

const declarator = (statement) => (t.isVariableDeclaration(statement) && statement.declarations.length === 1 ? statement.declarations[0] : null);

function evaluate(node, decode) {
  if (t.isNumericLiteral(node)) return node.value;
  // The oldest bundle passes its indexes as strings: decode("0x1a").
  if (t.isStringLiteral(node) && /^0x[0-9a-f]+$/.test(node.value)) return Number(node.value);
  if (t.isUnaryExpression(node, { operator: "-" })) return -evaluate(node.argument, decode);
  if (t.isBinaryExpression(node)) {
    const [l, r] = [evaluate(node.left, decode), evaluate(node.right, decode)];
    if (node.operator === "+") return l + r;
    if (node.operator === "-") return l - r;
    if (node.operator === "*") return l * r;
    if (node.operator === "/") return l / r;
  }
  if (t.isCallExpression(node) && node.callee.name === "parseInt") return Number.parseInt(decode(evaluate(node.arguments[0].arguments[0], decode)));
  throw new Error(`unsupported node in the string rotation: ${generate(node).code}`);
}

/** Returns the source with every encoded string inlined, or null if it has no string array. */
export function decodeStrings(source) {
  const ast = parse(source, { sourceType: "script" });
  const { body } = ast.program;
  // The array is a constant, or the first local of a function that returns it.
  const arrayOf = (s) => (t.isFunctionDeclaration(s) ? declarator(s.body.body[0])?.init : declarator(s)?.init);
  const arrayStatement = body.find((s) => t.isArrayExpression(arrayOf(s)) && arrayOf(s).elements.length > 20 && arrayOf(s).elements.every((e) => t.isStringLiteral(e)));
  if (!arrayStatement) return null;
  const arrayName = arrayStatement.id?.name ?? declarator(arrayStatement).id.name;
  const strings = arrayOf(arrayStatement).elements.map((e) => e.value);

  const decoder = body.find((s) => {
    const fn = t.isFunctionDeclaration(s) ? s : declarator(s)?.init;
    return s !== arrayStatement && t.isFunction(fn) && new RegExp(`\\b${arrayName}(\\[|\\(\\))`).test(generate(fn).code);
  });
  const decoderFn = t.isFunctionDeclaration(decoder) ? decoder : declarator(decoder).init;
  const decoderName = decoderFn.id?.name ?? declarator(decoder).id.name;
  // `index = index - OFFSET` is the only subtraction in the decoder.
  const offset = Number(generate(decoderFn).code.match(/= *\w+ - (0x[0-9a-f]+|\d+)/)?.[1]);
  if (!Number.isInteger(offset)) throw new Error("unsupported string decoder");
  const decode = (index) => {
    const value = strings[index - offset];
    if (value === undefined) throw new Error(`string index ${index} is out of range`);
    return value;
  };

  const rotator = body.find((s) => t.isCallExpression(s.expression) && s.expression.arguments[0]?.name === arrayName);
  if (rotator) {
    const target = evaluate(rotator.expression.arguments[1], decode);
    let checksum;
    traverse(t.file(t.program([rotator])), {
      TryStatement(path) {
        checksum = path.node.block.body[0].declarations[0].init;
        path.stop();
      },
    });
    if (checksum) {
      let turns = 0;
      while (evaluate(checksum, decode) !== target) {
        if (++turns > strings.length) throw new Error("string array rotation never matches its checksum");
        strings.push(strings.shift());
      }
    } else {
      // The oldest bundle has no checksum. It calls `rotate(++count)`, which loops on `while (--count)`.
      const code = generate(rotator).code;
      if (!/while \(--\w+\)/.test(code) || !/\w+\(\+\+\w+\)/.test(code)) throw new Error("unsupported string array rotation");
      for (let turn = 0; turn < target; turn++) strings.push(strings.shift());
    }
  }

  const plumbing = new Set([arrayStatement, decoder, rotator]);
  ast.program.body = body.filter((s) => !plumbing.has(s));
  // Every scope makes its own alias of the decoder: `const a = decoder; const b = a;`.
  const queue = [];
  traverse(ast, {
    VariableDeclarator(path) {
      if (t.isIdentifier(path.node.init, { name: decoderName })) queue.push(path);
    },
    CallExpression(path) {
      if (t.isIdentifier(path.node.callee, { name: decoderName })) path.replaceWith(t.stringLiteral(decode(evaluate(path.node.arguments[0], decode))));
    },
  });
  while (queue.length) {
    const alias = queue.pop();
    const binding = alias.scope.getBinding(alias.node.id.name);
    for (const ref of binding.referencePaths) {
      if (ref.key === "callee") ref.parentPath.replaceWith(t.stringLiteral(decode(evaluate(ref.parent.arguments[0], decode))));
      else if (ref.key === "init") queue.push(ref.parentPath);
      else throw new Error("unexpected use of the string decoder");
    }
    alias.remove();
  }
  return generate(ast).code;
}
