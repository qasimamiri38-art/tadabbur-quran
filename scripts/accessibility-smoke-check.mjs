#!/usr/bin/env node
/**
 * Lightweight, dependency-free accessibility smoke checks for the static app shell.
 * Run with: node scripts/accessibility-smoke-check.mjs
 * This is an audit aid, not a substitute for VoiceOver/iOS device testing.
 */
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const issues = [];

const ids = new Map();
for (const match of html.matchAll(/\\bid\\s*=\\s*(["'])(.*?)\\1/gi)) {
  const id = match[2].trim();
  if (!id) continue;
  ids.set(id, (ids.get(id) || 0) + 1);
}
for (const [id, count] of ids) {
  if (count > 1) issues.push({ level: "error", message: `Duplicate id "${id}" appears ${count} times.` });
}

for (const match of html.matchAll(/<img\\b[^>]*>/gi)) {
  const tag = match[0];
  if (!/\\balt\\s*=\\s*(["']).*?\\1/i.test(tag)) {
    issues.push({ level: "warning", message: `Image is missing an alt attribute: ${tag.slice(0, 140)}` });
  }
}

for (const match of html.matchAll(/<button\\b[^>]*>([\\s\\S]*?)<\\/button>/gi)) {
  const tag = match[0];
  const attrs = tag.slice(0, tag.indexOf(">"));
  const body = match[1].replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/g, " ").trim();
  const hasLabel = /\\baria-label\\s*=\\s*(["']).+?\\1/i.test(attrs)
    || /\\baria-labelledby\\s*=\\s*(["']).+?\\1/i.test(attrs)
    || body.length > 0;
  if (!hasLabel) issues.push({ level: "warning", message: `Button may lack an accessible name: ${tag.slice(0, 160)}` });
}

const errors = issues.filter(x => x.level === "error");
console.log(`Accessibility smoke check: ${errors.length} error(s), ${issues.length - errors.length} warning(s).`);
for (const issue of issues) console.log(`[${issue.level.toUpperCase()}] ${issue.message}`);
if (errors.length) process.exitCode = 1;
