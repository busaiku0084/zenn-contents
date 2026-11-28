# CLAUDE.md

Zenn（https://zenn.dev/busaiku0084）の記事を管理するリポジトリ。GitHub 連携でデプロイしており、**`main` にマージされた記事は Zenn にそのまま反映される**。

## 構成

- `articles/` 記事。ファイル名が slug になる（`YYYYMMDD-xxxxxxxx.md`）
- `images/` 記事で使う画像。本文からは `/images/<file>` で参照する
- `docs/writing-guide.md` 文体・表記・構成のルール。**記事を書く・直す前に必ず読む**
- `scripts/` 記事作成と front matter 検証のスクリプト
- `.claude/skills/` 記事チェック用の skills

## コマンド

```sh
npm run new:article -- --title "タイトル" --emoji 🐳   # 新規記事（slug は自動生成）
npm run preview                                      # http://localhost:8000 でプレビュー
npm run validate [-- articles/xxx.md]                # front matter を Zenn の仕様で検証
npx textlint articles/xxx.md                         # 日本語 lint（npm run lint は全記事）
```

## 記事の front matter

```yaml
---
title: "タイトル（70字以内）"
emoji: "🐳"          # 1文字
type: "tech"         # tech | idea
topics: ["docker"]   # 最大5つ、各18字以内、記号なし推奨
published: false     # boolean。クオートしない
published_at: "2026-01-01 09:00"  # 任意。予約公開に使う
---
```

## ルール

- 記事を新規作成するときは `zenn new:article` を直接使わず `npm run new:article` を使う（命名規則を守るため）
- 既存記事のファイル名（slug）は変更しない。Zenn 上の URL が変わり、別記事扱いになる
- `articles/` からファイルを削除しても Zenn 上の記事は消えない。非公開にしたいときは `published: false` にする
- `published` を `true` にする、`published_at` を変えるなど **公開状態に関わる変更はユーザーの明示的な指示があるときだけ** 行う
- 公開済み記事の本文を直すときは、変更範囲をユーザーに確認してから行う
- 文体は `docs/writing-guide.md` に従う。とくに装飾絵文字・定型の締め・誇張表現は使わない
- 記事中のコマンドやオプションは、書く前に `--help` や公式ドキュメントで存在を確認する。記憶で書かない
- トークン、メールアドレス、業務上のリポジトリ名などの個人・機密情報を記事に書かない

## 記事のチェック

公開前は `/review-article <記事パス>` を実行する。個別に行う場合は次の skill を使う。

- `/review-writing` 文章が自然か（AI っぽさがないか）
- `/fact-check` コマンド・仕様などの事実確認（出典付き）

いずれも指摘を出したあと、反映する内容をユーザーに確認してから記事を編集する。

## Git

- **このリポジトリでは GitHub アカウント `busaiku0084` だけを使う**。他のアカウント（業務用など）で issue・PR・コメントを作らない
  - `.claude/settings.json` の SessionStart フックで `GH_TOKEN` に `busaiku0084` のトークンを設定している
  - `gh` を実行する前に `gh api user --jq .login` が `busaiku0084` を返すか確認し、違えば `GH_TOKEN=$(gh auth token --user busaiku0084) gh ...` の形で実行する。`gh auth switch` は他のリポジトリにも影響するので使わない
- 作業はブランチを切って PR を作る。`main` への直接 push はしない
- コミットメッセージは日本語で、何をしたかが分かるように書く（例: 「Docker 記事の実行結果を追加」）
- PR を作ると GitHub Actions で front matter 検証と変更記事の textlint が走る
