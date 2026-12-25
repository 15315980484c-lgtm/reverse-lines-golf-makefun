const fs = require("fs");
const input = process.env.MAKEFUN_INPUT_DIR || "/input";
const output = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = fs.readdirSync(input)[0];
const text = fs.readFileSync(input + "/" + name, "utf8");
const lines = text.split("\n");
if (text.endsWith("\n")) lines.pop();
const answer = text ? lines.map(line => [...line].reverse().join("")).join("\n") + "\n" : "";
fs.writeFileSync(output + "/" + name.slice(0, -2) + "out", answer);
