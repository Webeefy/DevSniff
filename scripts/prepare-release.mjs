import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { marked } from "marked";

const { version } = JSON.parse(readFileSync("package.json", "utf8"));
if (typeof version !== "string" || !/^\d+\.\d+\.\d+$/.test(version)) {
  throw new Error("Expected a three-part release version in package.json.");
}

const tokens = marked.lexer(readFileSync("CHANGELOG.md", "utf8"));
const sections = tokens.flatMap((token, index) =>
  token.type === "heading" && token.depth === 2 ? [{ title: token.text, index }] : [],
);
const releaseSections = sections.filter(({ title }) => title === version);
if (releaseSections.length !== 1) {
  throw new Error(`Expected exactly one '## ${version}' section in CHANGELOG.md.`);
}

const start = releaseSections[0].index;
const end = sections.find(({ index }) => index > start)?.index;
const notes = tokens
  .slice(start + 1, end)
  .map(({ raw }) => raw)
  .join("")
  .trim();
if (!notes) {
  throw new Error(`The '${version}' section in CHANGELOG.md is empty.`);
}

mkdirSync("release", { recursive: true });
writeFileSync("release/release-notes.md", `${notes}\n`);
console.log(version);
