/**
 * One-shot codemod: replaces every raw hex in app/ + components/ with the
 * design token (lib/theme.ts `colors`) or its Tailwind class equivalent.
 * Run: node scripts/color-sweep.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + "/..";

/** hex (upper) → { token, class } — token for styles/SVG, class for classNames. */
const MAP = {
  // brand greens
  "#3EA35F": { token: "primary", cls: "primary" },
  "#1E4520": { token: "primaryDark", cls: "primary-dark" },
  "#F0FFF5": { token: "primarySoft", cls: "primary-soft" },
  "#369655": { token: "primaryDeep", cls: "primary-deep" },
  "#2E9E5B": { token: "primary", cls: "primary" },
  "#38A158": { token: "primary", cls: "primary" },
  "#30A856": { token: "primary", cls: "primary" },
  "#22C55E": { token: "primary", cls: "primary" },
  "#EAF7EE": { token: "primarySoft", cls: "primary-soft" },
  "#F0FDF4": { token: "primarySoft", cls: "primary-soft" },
  "#ECFDF5": { token: "primarySoft", cls: "primary-soft" },
  // splash
  "#E9FCCF": { token: "splashBg", cls: "splash" },
  "#E3F6C9": { token: "splashWatermark", cls: "splash-watermark" },
  // surfaces + lines
  "#FFFFFF": { token: "surface", cls: "surface" },
  "#FAFAFA": { token: "surfaceAlt", cls: "surface-alt" },
  "#F9FAFB": { token: "surfaceAlt", cls: "surface-alt" },
  "#F3F4F6": { token: "surfaceAlt", cls: "surface-alt" },
  "#F8FAFC": { token: "surfaceAlt", cls: "surface-alt" },
  "#F0F0F0": { token: "surfaceAlt", cls: "surface-alt" },
  "#E5E5E5": { token: "ozoneGray", cls: "ozone" },
  "#E9E9E9": { token: "ozoneGray", cls: "ozone" },
  "#E5E7EB": { token: "ozoneGray", cls: "ozone" },
  "#D1D5DB": { token: "ozoneGray", cls: "ozone" },
  // text
  "#272727": { token: "textStrong", cls: "strong" },
  "#111827": { token: "textStrong", cls: "strong" },
  "#111111": { token: "textStrong", cls: "strong" },
  "#515050": { token: "textBody", cls: "body" },
  "#6B7280": { token: "textBody", cls: "body" },
  "#4B5563": { token: "textBody", cls: "body" },
  "#374151": { token: "textBody", cls: "body" },
  "#666666": { token: "textBody", cls: "body" },
  "#868686": { token: "textMuted", cls: "muted" },
  "#9CA3AF": { token: "textMuted", cls: "muted" },
  // statuses
  "#2972FE": { token: "statusInfo", cls: "info" },
  "#3B82F6": { token: "statusInfo", cls: "info" },
  "#0EA5E9": { token: "statusInfo", cls: "info" },
  "#DC2626": { token: "statusDanger", cls: "danger" },
  "#EF4444": { token: "statusDanger", cls: "danger" },
  "#F3D413": { token: "accentHighlight", cls: "accent" },
  // chips
  "#FFCA90": { token: "chipWarnBg", cls: "warn-soft" },
  "#FFC889": { token: "chipWarnBg", cls: "warn-soft" },
  "#FFF3E6": { token: "chipWarnBg", cls: "warn-soft" },
  "#FFF7ED": { token: "chipWarnBg", cls: "warn-soft" },
  "#FF8800": { token: "chipWarnFg", cls: "warn" },
  "#D97706": { token: "chipWarnFg", cls: "warn" },
  "#F97316": { token: "chipWarnFg", cls: "warn" },
  "#E68A2E": { token: "chipWarnFg", cls: "warn" },
  "#E5EEFF": { token: "chipInfoBg", cls: "info-soft" },
  "#EFF6FF": { token: "chipInfoBg", cls: "info-soft" },
  "#005BE4": { token: "chipInfoFg", cls: "info-fg" },
  "#FFEBEB": { token: "chipDangerBg", cls: "danger-soft" },
  "#FEF2F2": { token: "chipDangerBg", cls: "danger-soft" },
  // home widgets
  "#F6FF00": { token: "accentLime", cls: "lime" },
  "#D4FF00": { token: "accentLime", cls: "lime" },
  "#0DFF00": { token: "progressNeon", cls: "neon" },
  "#FFF3DC": { token: "bannerGoldBg", cls: "gold-soft" },
  "#FFFBEB": { token: "bannerGoldBg", cls: "gold-soft" },
  "#FFA700": { token: "bannerGoldFg", cls: "gold" },
  "#FFBA57": { token: "bannerLaurel", cls: "gold-laurel" },
  "#F1FFF6": { token: "rowHighlight", cls: "row-highlight" },
  "#FFD700": { token: "medalGold", cls: "medal-gold" },
  "#C0C0C0": { token: "medalSilver", cls: "medal-silver" },
  "#CD7F32": { token: "medalBronze", cls: "medal-bronze" },
  "#0C2A40": { token: "scrim", cls: "scrim" },
};

const norm = (h) => "#" + h.slice(1).toUpperCase();

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith(".tsx")) out.push(p);
  }
  return out;
}

const files = [...walk(path.join(ROOT, "app")), ...walk(path.join(ROOT, "components"))];
let totalChanges = 0;
const skipped = [];

for (const file of files) {
  let src = fs.readFileSync(file, "utf8");
  const before = src;
  let changes = 0;

  // 1. className arbitrary values: bg-[#3EA35F] → bg-primary
  src = src.replace(/([a-z]+(?:-[a-z]+)*)-\[#([0-9A-Fa-f]{6})\]/g, (m, prefix, hex) => {
    const entry = MAP[norm("#" + hex)];
    if (!entry) { skipped.push(`${path.relative(ROOT, file)}: class ${m}`); return m; }
    changes++;
    return `${prefix}-${entry.cls}`;
  });

  // 2. SVG-ish attributes: fill="#272727" → fill={colors.textStrong}
  src = src.replace(/\b(fill|stroke|stopColor|color|tint)="(#[0-9A-Fa-f]{6})"/g, (m, attr, hex) => {
    const entry = MAP[norm(hex)];
    if (!entry) { skipped.push(`${path.relative(ROOT, file)}: attr ${m}`); return m; }
    changes++;
    return `${attr}={colors.${entry.token}}`;
  });

  // 3. style values: color: "#272727" → color: colors.textStrong (skip #000 shadows)
  src = src.replace(/:\s*"(#[0-9A-Fa-f]{6})"/g, (m, hex) => {
    const entry = MAP[norm(hex)];
    if (!entry) { skipped.push(`${path.relative(ROOT, file)}: style ${m}`); return m; }
    changes++;
    return `: colors.${entry.token}`;
  });

  if (changes === 0) continue;

  // 4. ensure colors import
  const rel = path.relative(path.dirname(file), path.join(ROOT, "lib/theme"));
  const relImport = "./" + rel.replace(/\\/g, "/").replace(/\.ts$/, "");
  if (!/\bcolors\./.test(before) || !/import\s+\{[^}]*colors[^}]*\}/.test(src)) {
    if (!/import\s+\{[^}]*\bcolors\b[^}]*\}\s+from\s+["'].*theme["']/.test(src)) {
      // add to an existing lib/theme import if present, else new import line
      const themeImport = new RegExp(`import \\{([^}]*)\\} from ["']${relImport.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'];?`);
      if (themeImport.test(src)) {
        src = src.replace(themeImport, (m, names) => `import {${names.includes("colors") ? names : "colors," + names}} from "${relImport}";`);
      } else {
        src = `import { colors } from "${relImport}";\n` + src;
      }
    }
  }

  fs.writeFileSync(file, src);
  totalChanges += changes;
  console.log(`${path.relative(ROOT, file)} — ${changes} replacements`);
}

console.log(`\nDone: ${totalChanges} replacements across ${files.length} files.`);
if (skipped.length) console.log("SKIPPED (no token mapping):\n" + skipped.join("\n"));
