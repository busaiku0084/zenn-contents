#!/usr/bin/env node
// 命名規則 YYYYMMDD-xxxxxxxx（8桁のランダム英数字）で新しい記事を作成する。
// 追加の引数はそのまま `zenn new:article` に渡される。
//
// 例:
//   npm run new:article
//   npm run new:article -- --title "記事タイトル" --emoji 🐳 --type tech
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { randomInt } from "node:crypto";

const CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";

function makeSlug() {
  const now = new Date();
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const rand = Array.from({ length: 8 }, () => CHARS[randomInt(CHARS.length)]).join("");
  return `${date}-${rand}`;
}

let slug = makeSlug();
while (existsSync(`articles/${slug}.md`)) slug = makeSlug();

execFileSync("npx", ["zenn", "new:article", "--slug", slug, ...process.argv.slice(2)], {
  stdio: "inherit",
});
