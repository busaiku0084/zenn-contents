# zenn-contents

[Zenn](https://zenn.dev/busaiku0084) のコンテンツ（記事・本・画像）を管理するリポジトリです。Zenn の GitHub 連携でデプロイしているので、`main` に入った変更がそのまま Zenn に反映されます。

## 構成

```
.
├── articles/            # 記事（ファイル名 = slug = YYYYMMDD-xxxxxxxx.md）
├── books/               # 本（未使用）
├── images/              # 記事で使う画像（本文からは /images/xxx.png で参照）
├── docs/
│   └── writing-guide.md # 文体・表記・構成のルール
├── scripts/
│   ├── new-article.mjs       # 命名規則どおりに記事を作成
│   └── validate-articles.mjs # front matter を Zenn の仕様で検証
├── .claude/             # Claude Code の設定と skills
├── CLAUDE.md            # AI エージェント向けのリポジトリ説明
└── .textlintrc.json     # 日本語文章の lint 設定
```

## セットアップ

```sh
nvm use   # .nvmrc の Node.js を使う
npm install
```

## 記事を書く流れ

1. 記事を作る

   ```sh
   npm run new:article -- --title "タイトル" --emoji 🐳
   ```

   `articles/YYYYMMDD-xxxxxxxx.md` が `published: false` で作成されます。

2. プレビューしながら書く

   ```sh
   npm run preview
   ```

3. チェックする

   ```sh
   npm run validate -- articles/xxx.md   # front matter の検証
   npx textlint articles/xxx.md          # 日本語の lint
   ```

   Claude Code を使っている場合は、文章レビューとファクトチェックを skill で実行できます。

   | コマンド | 内容 |
   | --- | --- |
   | `/review-writing articles/xxx.md` | AI っぽさや不自然な言い回しがないか |
   | `/fact-check articles/xxx.md` | コマンド・オプション・仕様に誤りがないか（出典付き） |
   | `/review-article articles/xxx.md` | 上の2つと機械チェックをまとめて実行 |

4. `published: true` にして PR を作り、`main` にマージすると公開されます

## 記事を非公開にしたいとき

`articles/` からファイルを削除しても、Zenn 上の記事は消えません。非公開にしたいときは `published: false` にして `main` に反映します。完全に削除したい場合は、ファイルを削除したうえで Zenn のダッシュボードからも削除します。

また、ファイル名（slug）を変えると Zenn では別の記事として扱われるので、公開済みの記事のファイル名は変えないでください。

## npm scripts

| コマンド | 内容 |
| --- | --- |
| `npm run preview` | ローカルでプレビュー（http://localhost:8000） |
| `npm run new:article` | 新しい記事を作成 |
| `npm run list` | 記事の一覧を表示 |
| `npm run validate` | front matter を検証（引数なしで全記事） |
| `npm run lint` / `npm run lint:fix` | 全記事に textlint を実行 / 自動修正（既存記事の指摘も出ます） |

## CI

PR を作ると GitHub Actions で次のチェックが走ります。

- 全記事の front matter 検証
- 変更した記事への textlint

## 参考

- [Zenn CLI で記事・本を管理する方法](https://zenn.dev/zenn/articles/zenn-cli-guide)
- [GitHub リポジトリで Zenn のコンテンツを管理する](https://zenn.dev/zenn/articles/connect-to-github)
