import { cp, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "www");
const allowed = new Set([
  ".html", ".js", ".css", ".json", ".txt", ".webmanifest",
  ".png", ".jpg", ".jpeg", ".webp", ".svg", ".ico", ".mp3", ".m4a"
]);
const excluded = new Set(["node_modules", "www", "ios", "android", ".git", ".github", "scripts", "tv", "docs"]);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

const entries = await readdir(root, { withFileTypes: true });
let copied = 0;
for (const entry of entries) {
  if (!entry.isFile() || excluded.has(entry.name)) continue;
  if (!allowed.has(path.extname(entry.name).toLowerCase())) continue;
  await cp(path.join(root, entry.name), path.join(output, entry.name));
  copied += 1;
}

if (!copied) throw new Error("No web app files were staged.");
console.log(`Prepared Tadabbur Quran mobile web bundle: ${copied} files copied to www/.`);
