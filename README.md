# TransPop - 翻訳ポップアップ

ブラウザで選択したテキストをショートカットキーで瞬時に翻訳するChrome/Edge拡張機能です。Ollamaを使用したローカル翻訳で、プライバシーを守りながら無料で利用できます。

## 特徴

- **簡単操作**: テキストを選択して `Ctrl+Shift+X` を押すだけ
- **無料**: Ollamaを使用したローカル翻訳（外部APIキー不要）
- **プライバシー**: 翻訳データは全てローカル処理（外部サーバーに送信されません）
- **軽量**: シンプルな設計で動作が軽快

## 必要な環境

### 1. Ollamaのインストール

1. [Ollama公式サイト](https://ollama.ai/)からダウンロード＆インストール
2. 日本語対応モデルをダウンロード:
   ```bash
   ollama pull gemma3:4b
   ```

3. Ollamaが起動していることを確認:
   ```bash
   ollama list
   ```

4. **重要: CORS設定（ブラウザ拡張機能用）**

   ブラウザ拡張機能からOllama APIにアクセスするには、環境変数の設定が必要です。
   PowerShellで以下を実行:

   ```powershell
   [System.Environment]::SetEnvironmentVariable('OLLAMA_ORIGINS', '*', 'User')
   ```

   設定後、**Ollamaを再起動**してください。この設定をしないと403エラーが発生します。

### 2. ブラウザ

- Google Chrome または Microsoft Edge

## インストール手順

### 1. このリポジトリをクローンまたはダウンロード

```bash
git clone https://github.com/mejirot/transpop.git
```

### 2. ブラウザへの拡張機能読み込み

#### Chrome / Edgeの場合

1. ブラウザで `chrome://extensions/` (Edgeの場合は `edge://extensions/`) を開く
2. 右上の「デベロッパーモード」を**オン**にする
3. 「パッケージ化されていない拡張機能を読み込む」をクリック
4. クローンしたフォルダ（`transpop`）を選択

### 3. 動作確認

1. 任意のWebページを開く（例: Wikipedia英語版）
2. 英語のテキストを選択
3. `Ctrl+Shift+X` を押す
4. ポップアップに翻訳結果が表示されることを確認

## 使い方

1. ブラウザで任意のページを開く
2. 翻訳したい英語テキストをマウスで選択
3. キーボードで `Ctrl+Shift+X` を押す
4. 選択範囲の下にポップアップが表示され、翻訳結果が表示されます
5. ポップアップを閉じるには:
   - `×` ボタンをクリック
   - `ESC` キーを押す
   - ポップアップ外をクリック

## トラブルシューティング

### 翻訳エラーが出る場合

1. **Ollamaが起動しているか確認**:
   ```bash
   ollama list
   ```
   リストが表示されない場合は、Ollamaを起動してください。

2. **モデルがダウンロードされているか確認**:
   ```bash
   ollama list
   ```
   `gemma3:4b` が表示されない場合は:
   ```bash
   ollama pull gemma3:4b
   ```

3. **CORS設定を確認**:
   環境変数 `OLLAMA_ORIGINS` が設定されているか確認してください。

4. **Ollamaのポートを確認**:
   デフォルトは `http://localhost:11434` です。
   別のポートを使用している場合は、`background.js` の URLを変更してください。

### ショートカットキーが効かない場合

1. ブラウザで `chrome://extensions/shortcuts` (Edgeの場合は `edge://extensions/shortcuts`) を開く
2. "TransPop - 翻訳ポップアップ" の設定を確認
3. 必要に応じてショートカットキーを変更

### 翻訳精度を上げたい場合

より高精度なモデルを使用してください:
```bash
ollama pull llama3:8b
```

`background.js` の `model` を変更:
```javascript
model: "llama3:8b"
```

## ファイル構成

```
transpop/
├── manifest.json      # 拡張機能の設定ファイル
├── background.js      # バックグラウンドスクリプト（Ollama API呼び出し）
├── content.js         # コンテンツスクリプト（翻訳処理、ポップアップ表示）
├── popup.css          # ポップアップのスタイル
└── README.md          # このファイル
```

## カスタマイズ

### 翻訳モデルの変更

`background.js` の `model` パラメータを編集:
```javascript
model: "llama3:8b"  // より高精度なモデル
```

### 翻訳プロンプトの変更

より正確な翻訳が必要な場合、`background.js` のプロンプトを編集:
```javascript
const prompt = `以下の英語を自然な日本語に翻訳してください。専門用語は適切に訳してください。\n\n${text}`;
```

### ポップアップのデザイン変更

`popup.css` を編集してください。

### ショートカットキーの変更

`manifest.json` の `commands` セクションを編集、またはブラウザの拡張機能設定から変更できます。

## 技術仕様

- **Manifest Version**: 3
- **対応ブラウザ**: Chrome, Edge (Manifest V3対応ブラウザ)
- **翻訳エンジン**: Ollama (ローカルLLM)
- **デフォルトモデル**: gemma3:4b

## ライセンス

MIT License
