# 学習管理ダッシュボード

Next.js (App Router)、Tailwind CSS、Lucide React を使用した学習管理ダッシュボードです。

## 機能

- **期間指定カレンダー**: 2026年3月15日から2026年5月31日までの期間を表示
- **GitHub草風カレンダーUI**: 学習時間に応じて色の濃淡が変わるビジュアル表示
- **日次記録**: 各日の学習内容と学習時間を記録
- **週次テーマ設定**: 週ごとに「Knowledge」または「Vibe Coding」のテーマを設定
- **学習の振り返り**: 記録をカテゴリ別に要約表示
- **リフレッシュ機能**: 学びタブで記録を再集計

## セットアップ

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

## データ保存

データはブラウザのローカルストレージに自動保存されます。

## 技術スタック

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Lucide React
