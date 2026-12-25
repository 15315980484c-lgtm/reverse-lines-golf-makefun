const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const assert = require("assert");

function run(input) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "reverse-lines-"));
  const inputDir = path.join(dir, "input");
  const outputDir = path.join(dir, "output");
  fs.mkdirSync(inputDir);
  fs.mkdirSync(outputDir);
  fs.writeFileSync(path.join(inputDir, "case.in"), input);
  execFileSync(process.execPath, [path.join(__dirname, "main.ts")], {
    env: { ...process.env, MAKEFUN_INPUT_DIR: inputDir, MAKEFUN_OUTPUT_DIR: outputDir },
  });
  const result = fs.readFileSync(path.join(outputDir, "case.out"));
  fs.rmSync(dir, { recursive: true, force: true });
  return result;
}

const cases = [
  ["", ""],
  ["hello\nworld\n", "olleh\ndlrow\n"],
  ["ab cd\nno-newline-at-end", "dc ba\ndne-ta-enilwen-on\n"],
  ["\n", "\n"],
  ["a\n\nb", "a\n\nb\n"],
  ["a\n\n", "a\n\n"],
  ["\n\n\n", "\n\n\n"],
  ["ab\r\ncd\ref", "\rba\nfe\rdc\n"],
  ["  a\t \n\t", " \ta  \n\t\n"],
  ["\uFEFFab\nc\uFEFF", "ba\uFEFF\n\uFEFFc\n"],
  ["e\u0301\n\u00E9x", "\u0301e\nx\u00E9\n"],
  ["a\u{1F600}b\n\u{1F1FA}\u{1F1F8}", "b\u{1F600}a\n\u{1F1F8}\u{1F1FA}\n"],
  ["\u{1F468}\u200D\u{1F469}\u200D\u{1F467}", "\u{1F467}\u200D\u{1F469}\u200D\u{1F468}\n"],
  ["a\u2028b\u2029c\u0085d\u000Be\u000Cf\u0000g", "g\u0000f\u000Ce\u000Bd\u0085c\u2029b\u2028a\n"],
  ["\u00A0a\u3000", "\u3000a\u00A0\n"],
];

for (const [input, expected] of cases) {
  assert.deepStrictEqual(run(Buffer.from(input, "utf8")), Buffer.from(expected, "utf8"), JSON.stringify(input));
}

// Larger plumbing/performance check: many lines plus one long line.
const many = Array.from({ length: 100000 }, (_, i) => "line" + i + " \u{1F600}").join("\n");
const expectedMany = many.split("\n").map((line) => [...line].reverse().join("")).join("\n") + "\n";
assert.deepStrictEqual(run(Buffer.from(many, "utf8")), Buffer.from(expectedMany, "utf8"));
const long = "ab\u00E9\u{1F600}".repeat(200000);
assert.deepStrictEqual(run(Buffer.from(long, "utf8")), Buffer.from([...long].reverse().join("") + "\n", "utf8"));

console.log("all tests passed (" + (cases.length + 2) + " cases)");
