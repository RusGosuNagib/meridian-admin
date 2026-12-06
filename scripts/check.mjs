#!/usr/bin/env node
/**
 * Lightweight repository check:
 *  - every local href/src used by an HTML page exists
 *  - no duplicate element ids inside a page
 *  - every data-icon name exists in assets/js/icons.js
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";

const root = resolve(process.cwd());
const errors = [];
const warnings = [];

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".git" || entry === "dist") {
      continue;
    }
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      out.push(...walk(full));
    } else if (extname(entry) === ".html") {
      out.push(full);
    }
  }
  return out;
}

const htmlFiles = walk(root);
const iconsSource = readFileSync(join(root, "assets/js/icons.js"), "utf8");
const knownIcons = new Set(
  [...iconsSource.matchAll(/^\s{4}(["']?)([\w-]+)\1:/gm)].map((m) => m[2])
);

function existsCaseSensitive(file) {
  try {
    return statSync(file).isFile() || statSync(file).isDirectory();
  } catch {
    return false;
  }
}

for (const file of htmlFiles) {
  const source = readFileSync(file, "utf8");
  const rel = file.replace(root + "/", "");
  const ids = new Map();

  for (const match of source.matchAll(/\sid="([^"]+)"/g)) {
    const id = match[1];
    ids.set(id, (ids.get(id) || 0) + 1);
  }
  for (const [id, count] of ids) {
    if (count > 1) {
      errors.push(`${rel}: duplicate id "${id}" (${count} times)`);
    }
  }

  for (const match of source.matchAll(/data-icon="([^"]+)"/g)) {
    if (!knownIcons.has(match[1])) {
      errors.push(`${rel}: unknown icon "${match[1]}"`);
    }
  }

  for (const match of source.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = match[1];
    if (
      !target ||
      /^(https?:|mailto:|tel:|data:|#)/.test(target)
    ) {
      continue;
    }
    const clean = target.split("#")[0].split("?")[0];
    if (!clean) {
      continue;
    }
    const resolved = resolve(dirname(file), clean);
    if (!existsCaseSensitive(resolved)) {
      errors.push(`${rel}: missing local target "${target}"`);
    }
  }
}

if (errors.length) {
  console.error(`\n✖ ${errors.length} problem(s):`);
  for (const error of errors) {
    console.error("  - " + error);
  }
  process.exit(1);
}

console.log(`✓ ${htmlFiles.length} HTML pages checked, no broken local links or duplicate ids.`);
if (warnings.length) {
  for (const warning of warnings) {
    console.warn("  ! " + warning);
  }
}
