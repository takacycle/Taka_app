/**
 * One-shot codemod: point every `Text` import from react-native at
 * components/ui/app-text (the DM Sans wrapper). Idempotent.
 * Run: node scripts/font-swap.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + "/..";

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith(".tsx")) out.push(p);
  }
  return out;
}

const files = [...walk(path.join(ROOT, "app")), ...walk(path.join(ROOT, "components"))];
let changed = 0;

for (const file of files) {
  if (file.endsWith("app-text.tsx")) continue;
  let src = fs.readFileSync(file, "utf8");

  // already swapped?
  if (/import\s+\{[^}]*\bText\b[^}]*\}\s+from\s+".*app-text"/.test(src)) continue;
  // does it import Text from react-native?
  const rnImport = /import\s+\{([^}]*)\}\s+from\s+"react-native";?/.exec(src);
  if (!rnImport) continue;
  const names = rnImport[1];
  if (!/(^|[,{\s])Text([},\s]|$)/.test(names)) continue;

  // remove Text (and stray duplicate commas) from the react-native import
  let cleaned = names
    .replace(/(^|[,{\s])Text\b\s*,?/, (m, p1) => (p1.trim() === "{" ? "" : p1.replace(/,\s*$/, "")))
    .replace(/\bText\s*,\s*/g, "")
    .replace(/,\s*,/g, ",")
    .replace(/\{\s*,/, "{")
    .replace(/,\s*\}/, " }");
  if (cleaned.trim() === "") {
    // the react-native import only exported Text — drop the whole line
    src = src.replace(/import\s+\{[^}]*\}\s+from\s+"react-native";?\n/, "");
  } else {
    src = src.replace(rnImport[0], `import {${cleaned}} from "react-native";`);
  }

  // relative path from this file to components/ui/app-text
  const rel = path.relative(path.dirname(file), path.join(ROOT, "components/ui/app-text"));
  const relImport = "./" + rel.replace(/\\/g, "/").replace(/\.tsx$/, "");
  src = src.replace(/(from "react-native";?\n)/, `$1import { Text } from "${relImport}";\n`);

  fs.writeFileSync(file, src);
  changed++;
  console.log(path.relative(ROOT, file));
}

console.log(`\nDone: ${changed} files swapped to app-text.`);
