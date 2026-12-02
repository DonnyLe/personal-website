// The brief bans purple, lavender and violet anywhere, including shadows and UI states.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
  .split("\n")
  .filter((file) => /\.(css|tsx?|mjs|glsl)$/.test(file) && !file.startsWith("scripts/"));

const COLOR = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/gi;

function toRgb(match) {
  if (match[2]) return [match[2], match[3], match[4]].map(Number);
  let hex = match[1];
  if (hex.length <= 4) hex = [...hex.slice(0, 3)].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function isPurple([r, g, b]) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const delta = max - min;
  const lightness = (max + min) / 2;
  if (delta === 0) return false;
  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue;
  if (max === r / 255) hue = ((g - b) / 255 / delta) % 6;
  else if (max === g / 255) hue = (b - r) / 255 / delta + 2;
  else hue = (r - g) / 255 / delta + 4;
  hue = (hue * 60 + 360) % 360;
  return hue >= 255 && hue <= 330 && saturation > 0.15 && lightness > 0.06 && lightness < 0.96;
}

const problems = [];
for (const file of files) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, index) => {
      for (const match of line.matchAll(COLOR)) {
        if (isPurple(toRgb(match))) problems.push(`${file}:${index + 1}  ${match[0]}`);
      }
    });
}

if (problems.length) {
  console.error("Purple, lavender or violet colors found:\n" + problems.join("\n"));
  process.exit(1);
}
console.log(`Palette check passed (${files.length} files).`);
