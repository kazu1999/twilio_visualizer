# Twilio Flow History Viewer

Twilio Studio Flows の実行履歴をリアルタイムで確認できるWebアプリケーションです。

## 機能

- 🚀 **フロー一覧表示**: アカウント内のすべてのStudio Flowsを表示
- 📊 **実行履歴表示**: 選択したフローの実行履歴を詳細表示
- 🔄 **リアルタイム更新**: 自動更新機能で最新の実行状況を確認
- 📱 **レスポンシブデザイン**: モバイル・デスクトップ両対応
- 🎨 **モダンUI**: 美しく使いやすいインターフェース

## セットアップ

### 前提条件

- Node.js (v14以上)
- npm または yarn
- Twilioアカウント（Account SID と Auth Token）

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env` ファイルを作成し、以下の内容を設定してください：

```env
# Twilio Account Credentials
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here

# Server Configuration
PORT=3000
NODE_ENV=development
```

**重要**: `.env` ファイルは `.gitignore` に追加して、認証情報をGitにコミットしないでください。

### 3. アプリケーションの起動

```bash
# 開発モード（nodemon使用）
npm run dev

# 本番モード
npm start
```

アプリケーションは `http://localhost:3000` で起動します。

## 使用方法

1. **フロー選択**: 左側のフロー一覧から確認したいフローをクリック
2. **履歴表示**: 選択したフローの実行履歴が右側に表示されます
3. **詳細確認**: 実行履歴の項目をクリックすると詳細モーダルが表示されます
4. **自動更新**: 「自動更新開始」ボタンで10秒間隔での自動更新が可能

## API エンドポイント

### フロー一覧取得
```
GET /api/flows
```

### フロー実行履歴取得
```
GET /api/flows/{flowSid}/executions?limit=50&pageSize=20
```

### 実行詳細取得
```
GET /api/executions/{executionSid}
```

### ヘルスチェック
```
GET /api/health
```

## 技術スタック

- **バックエンド**: Node.js, Express.js
- **フロントエンド**: Vanilla JavaScript, HTML5, CSS3
- **Twilio SDK**: twilio-node
- **スタイリング**: CSS Grid, Flexbox, CSS Variables
- **アイコン**: Font Awesome

## セキュリティ

- CORS設定済み
- 環境変数による認証情報管理
- 入力値の適切なサニタイゼーション

## トラブルシューティング

### よくある問題

1. **フローが表示されない**
   - Twilio認証情報が正しく設定されているか確認
   - アカウントにStudio Flowsが存在するか確認

2. **実行履歴が取得できない**
   - 選択したフローが正しく選択されているか確認
   - Twilio APIの制限に達していないか確認

3. **エラーが発生する**
   - ブラウザのコンソールでエラーメッセージを確認
   - サーバーのログを確認

### ログの確認

```bash
# サーバーログの確認
npm start

# 開発モードでのログ確認
npm run dev
```

## カスタマイズ

### 自動更新間隔の変更

`public/script.js` の `startAutoRefresh()` メソッド内の値を変更：

```javascript
// 現在: 10秒間隔
setInterval(() => {
    // ...
}, 10000);

// 例: 30秒間隔に変更
setInterval(() => {
    // ...
}, 30000);
```

### 表示件数の変更

`public/script.js` の `loadExecutions()` メソッド内のクエリパラメータを変更：

```javascript
// 現在: 100件
const response = await fetch(`/api/flows/${this.selectedFlow}/executions?limit=100`);

// 例: 50件に変更
const response = await fetch(`/api/flows/${this.selectedFlow}/executions?limit=50`);
```

## ライセンス

MIT License

## サポート

問題が発生した場合や質問がある場合は、GitHubのIssuesページで報告してください。
