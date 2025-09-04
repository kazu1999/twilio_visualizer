# Twilio Flow History Viewer

Twilio Studio Flows の実行履歴と Functions のログを一元管理できるWebアプリケーションです。

## 🚀 機能

### ✨ Studio Flows
- **フロー一覧表示**: アカウント内の全てのStudio Flowsを表示
- **実行履歴**: 選択したフローの実行履歴をリアルタイムで確認
- **詳細情報**: 各実行の詳細情報をモーダルで表示
- **自動更新**: 定期的な自動更新機能

### 🔧 Functions
- **動的検索**: 全てのServerless ServicesからFunctionsを自動検出
- **包括的表示**: 特定のService SIDに限定せず、全Functionsを表示
- **ログ表示**: Classic Functionsの詳細情報とログを表示
- **リアルタイム監視**: 最新のFunctions情報を取得

### 📊 ログ管理
- **サーバーログ**: 全てのAPI処理ログをブラウザコンソールで確認
- **タイムスタンプ**: 各ログに正確なタイムスタンプを付与
- **エラーハンドリング**: 詳細なエラー情報とデバッグログ

## 🛠️ 技術スタック

- **Backend**: Node.js + Express.js
- **Frontend**: Vanilla JavaScript + HTML5 + CSS3
- **Twilio SDK**: twilio-node v4.19.0
- **開発環境**: Nodemon (自動サーバー再起動)

## 📋 必要条件

- Node.js (v14以上)
- Twilio アカウント
- Twilio Account SID
- Twilio Auth Token

## 🚀 セットアップ

### 1. リポジトリのクローン
```bash
git clone <repository-url>
cd ueki
```

### 2. 依存関係のインストール
```bash
npm install
```

### 3. 環境変数の設定
`.env`ファイルを作成し、Twilio認証情報を設定：
```env
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
PORT=3000
NODE_ENV=development
```

### 4. サーバーの起動
```bash
# 開発モード（自動再起動）
npm run dev

# 本番モード
npm start
```

### 5. ブラウザでアクセス
```
http://localhost:3000
```

## 📖 使用方法

### Studio Flows の確認
1. **フロー一覧**セクションで利用可能なFlowsを確認
2. **実行履歴**セクションでフローを選択
3. **更新**ボタンで最新の実行履歴を取得
4. **自動更新開始**でリアルタイム監視を開始

### Functions の確認
1. **Functions ログ**セクションで**Functions 読み込み**ボタンをクリック
2. 全てのFunctionsが表示される
3. 個別のFunctionをクリックして詳細情報を表示

### ログの確認
1. **ブラウザの管理者ツール**（F12）を開く
2. **Console**タブでサーバーサイドのログを確認
3. Functions APIとログAPIの実行時に詳細ログが表示

## 🔍 API エンドポイント

### Studio Flows
- `GET /api/flows` - 全Flowsの一覧
- `GET /api/flows/:flowSid/executions` - 特定フローの実行履歴
- `GET /api/executions/:executionSid` - 実行詳細

### Functions
- `GET /api/functions` - 全Functionsの一覧
- `GET /api/functions/:functionSid/logs` - Functionログ

## 🎨 UI/UX の特徴

- **レスポンシブデザイン**: モバイル・デスクトップ両対応
- **モダンなインターフェース**: 直感的で使いやすいUI
- **リアルタイム更新**: 自動更新機能で最新情報を表示
- **エラー表示**: 分かりやすいエラーメッセージ
- **ローディング状態**: 処理中の状態を視覚的に表示

## 🔧 開発・デバッグ

### ログの確認
- **サーバーサイド**: ターミナルでリアルタイムログを確認
- **フロントエンド**: ブラウザのコンソールでAPIログを確認

### エラーハンドリング
- 詳細なエラーメッセージとスタックトレース
- フォールバック機能で複数のAPIパスを試行
- ユーザーフレンドリーなエラー表示

### 自動再起動
```bash
# 開発中は nodemon が自動でサーバーを再起動
npm run dev
```

## 🚨 トラブルシューティング

### よくある問題

#### 1. ポートが既に使用中
```bash
pkill -f "node server.js"
npm run dev
```

#### 2. Twilio認証エラー
- `.env`ファイルの認証情報を確認
- Account SIDとAuth Tokenが正しいか確認

#### 3. Functionsが表示されない
- ブラウザのコンソールでログを確認
- TwilioアカウントにFunctionsが存在するか確認

#### 4. モーダルが表示されない
- ブラウザのコンソールでエラーを確認
- HTMLの要素IDが正しく設定されているか確認

## 📝 更新履歴

- **v1.0.0**: 初期リリース
  - Studio Flows実行履歴表示
  - Functions一覧表示
  - リアルタイム更新機能
  - サーバーログ表示機能

## 🤝 貢献

バグ報告や機能要望は、GitHubのIssuesでお知らせください。

## 📄 ライセンス

MIT License

## 🙏 謝辞

- Twilio チーム - 素晴らしいAPIとSDKの提供
- オープンソースコミュニティ - 使用しているライブラリの開発者

---

**注意**: このアプリケーションは開発・テスト目的で作成されています。本番環境での使用前に、セキュリティとパフォーマンスの検証を行ってください。
