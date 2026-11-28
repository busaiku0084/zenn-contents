#!/usr/bin/env node
// articles/*.md の front matter を Zenn の仕様に沿って検証する。
// ルールは zenn-cli のプレビュー画面で使われているバリデーションに合わせている。
//
// 使い方:
//   node scripts/validate-articles.mjs              # 全記事
//   node scripts/validate-articles.mjs articles/xxx.md ...  # 指定した記事のみ
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { load as loadYaml } from "js-yaml";

const ARTICLES_DIR = "articles";
const SLUG_RE = /^[0-9a-z\-_]{12,50}$/;
const FILENAME_RE = /^\d{8}-[0-9a-z]{8}$/;
const PUBLISHED_AT_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}(\s[0-9]{2}:[0-9]{2})?$/;
const TOPIC_SYMBOL_RE = /[ -/:-@[-`{-~]/;

const targets = process.argv.slice(2).filter((p) => p.endsWith(".md"));
const files =
  targets.length > 0
    ? targets
    : readdirSync(ARTICLES_DIR)
        .filter((f) => f.endsWith(".md"))
        .map((f) => join(ARTICLES_DIR, f));

const isNonEmptyString = (v) => typeof v === "string" && v.length > 0;
const countGraphemes = (s) => [...new Intl.Segmenter().segment(s)].length;

function parseFrontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/);
  if (!m) return null;
  return loadYaml(m[1]) ?? {};
}

function validate(file) {
  const errors = [];
  const warnings = [];
  const slug = basename(file, ".md");

  if (!SLUG_RE.test(slug)) {
    errors.push("slug（ファイル名）は a-z0-9・ハイフン・アンダースコアの12〜50字にしてください");
  } else if (!FILENAME_RE.test(slug)) {
    warnings.push("ファイル名がリポジトリの命名規則 YYYYMMDD-xxxxxxxx に沿っていません");
  }

  let fm;
  try {
    fm = parseFrontMatter(readFileSync(file, "utf8"));
  } catch (e) {
    return { errors: [`front matter の YAML を解釈できません: ${e.message}`], warnings };
  }
  if (!fm) return { errors: ["front matter（--- で囲まれたヘッダー）がありません"], warnings };

  // title
  if (!isNonEmptyString(fm.title)) errors.push("title を文字列で指定してください");
  else if (fm.title.length > 70) errors.push(`title は70字以内にしてください（現在 ${fm.title.length} 字）`);

  // emoji
  if (!isNonEmptyString(fm.emoji)) warnings.push("emoji（アイキャッチ）を指定してください");
  else if (countGraphemes(fm.emoji) !== 1) errors.push("emoji は1つだけ指定してください");

  // type
  if (fm.type !== "tech" && fm.type !== "idea") errors.push("type は tech か idea を指定してください");

  // topics
  if (fm.tags || fm.tag) warnings.push("tags ではなく topics を使ってください");
  if (!Array.isArray(fm.topics) || fm.topics.length === 0) {
    warnings.push("topics を配列で1つ以上指定してください");
  } else {
    if (fm.topics.length > 5) errors.push(`topics は最大5つまでです（現在 ${fm.topics.length} 個）`);
    for (const t of fm.topics) {
      if (!isNonEmptyString(t)) {
        errors.push(`topics はすべて文字列で指定してください: ${JSON.stringify(t)}`);
        continue;
      }
      if (t.length > 18) errors.push(`topic "${t}" は18字以内にしてください`);
      if (TOPIC_SYMBOL_RE.test(t)) warnings.push(`topic "${t}" に記号やスペースが含まれています`);
    }
  }

  // published
  if (typeof fm.published !== "boolean") {
    errors.push('published は true か false で指定してください（" で囲まない）');
  }

  // published_at
  if (fm.published_at != null) {
    const v = fm.published_at;
    if (typeof v !== "string" || !PUBLISHED_AT_RE.test(v) || isNaN(Date.parse(v.replace(" ", "T")))) {
      errors.push('published_at は "YYYY-MM-DD" または "YYYY-MM-DD hh:mm" の文字列で指定してください');
    } else if (fm.published !== true && Date.parse(v.replace(" ", "T")) > Date.now()) {
      errors.push("published_at に未来の日時を指定する場合は published: true にしてください");
    }
  }

  // publication_name
  if (fm.publication_name && !/^[0-9a-z_]{2,15}$/.test(fm.publication_name)) {
    errors.push("publication_name は a-z0-9・アンダースコアの2〜15字にしてください");
  }

  return { errors, warnings };
}

let errorCount = 0;
let warningCount = 0;
for (const file of files) {
  const { errors, warnings } = validate(file);
  errorCount += errors.length;
  warningCount += warnings.length;
  if (errors.length === 0 && warnings.length === 0) continue;
  console.log(file);
  for (const e of errors) console.log(`  error   ${e}`);
  for (const w of warnings) console.log(`  warning ${w}`);
}

console.log(`\n${files.length} files checked: ${errorCount} errors, ${warningCount} warnings`);
process.exit(errorCount > 0 ? 1 : 0);
