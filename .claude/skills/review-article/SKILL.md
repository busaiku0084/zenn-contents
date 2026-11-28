---
name: review-article
description: Zenn記事の公開前チェックを一括で行う。front matter検証・textlint・文章レビュー（review-writing）・ファクトチェック（fact-check）をまとめて実行し、公開してよいかを判定する。「記事をチェックして」「公開前レビュー」「この記事出して大丈夫？」などで使用。引数は記事のパス。
argument-hint: <articles/xxx.md>
---

# 公開前の総合レビュー

対象: `$ARGUMENTS`（記事のパス。空なら `git status` と `git diff --name-only main` から変更中の記事を探し、候補が複数あればユーザーに確認する）

## 手順

1. **機械チェック**
   - `npm run -s validate -- <記事>` で front matter を検証する
   - `npx textlint <記事>` を実行する
   - 画像を参照している場合は `images/` に実在するか確認する
2. **front matter の目視確認**
   - `title` が内容と合っていて、誇張しすぎていないか
   - `topics` が記事の内容に合っているか（Zenn では記号を含まない表記が推奨。例: `githubactions`）
   - `published` / `published_at` がユーザーの意図どおりか（公開するつもりか下書きか、ユーザーに確認していなければ確認する）
3. **文章レビュー**: `.claude/skills/review-writing/SKILL.md` の手順で行う
4. **ファクトチェック**: `.claude/skills/fact-check/SKILL.md` の手順で行う
   - 3 と 4 は独立しているので、Agent で並列に実行してよい

## 出力形式

```
## 公開前レビュー: articles/xxx.md

判定: 公開OK / 修正後に公開 / 要大幅修正

| チェック | 結果 |
| --- | --- |
| front matter | OK / error N件 |
| textlint | N件 |
| 文章レビュー | 要修正 N件 / 提案 N件 |
| ファクトチェック | 誤り N件 / 古い N件 / 要補足 N件 |

### 公開前に直すべきもの
（誤り・古い情報、front matter の error、文章の要修正を重要度順に）

### 直すとよいもの
（改善提案、要補足、textlint の残り）
```

詳細は各 skill の出力形式に従って続けて記載する。

- 「誤り」が1件でもあれば判定は「公開OK」にしない
- 出力後、どの指摘を反映するかユーザーに確認してから記事を編集する。確認なしに書き換えない
