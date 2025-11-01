// バックグラウンドスクリプト（Service Worker）

// ショートカットキーコマンドのリスナー
chrome.commands.onCommand.addListener((command) => {
  if (command === "translate") {
    // アクティブなタブにメッセージを送信
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        const tabId = tabs[0].id;
        const tabUrl = tabs[0].url;

        // chrome:// や edge:// などの特殊ページではコンテンツスクリプトが動作しない
        if (tabUrl && (tabUrl.startsWith("chrome://") || tabUrl.startsWith("edge://") || tabUrl.startsWith("about:"))) {
          console.log("このページでは翻訳機能は利用できません:", tabUrl);
          return;
        }

        chrome.tabs.sendMessage(tabId, { action: "translate" }, () => {
          // エラーハンドリング: コンテンツスクリプトが読み込まれていない場合
          if (chrome.runtime.lastError) {
            console.log("コンテンツスクリプトが読み込まれていないか、メッセージを受信できませんでした:", chrome.runtime.lastError.message);
            // 必要に応じて、ユーザーにページをリロードするよう促すこともできます
          }
        });
      }
    });
  }
});

// content scriptからのメッセージを受信（Ollama API呼び出し）
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "callOllama") {
    // Ollama APIを呼び出す
    translateWithOllama(message.text)
      .then(result => {
        sendResponse({ success: true, translation: result });
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });

    // 非同期レスポンスを返すためにtrueを返す
    return true;
  }
});

// Ollama APIを使用して翻訳
async function translateWithOllama(text) {
  const prompt = `以下の英語を日本語に翻訳してください。翻訳結果のみを出力してください。説明や補足は不要です。\n\n${text}`;

  console.log("Ollama APIリクエスト開始:", text.substring(0, 50));

  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gemma3:4b",
        prompt: prompt,
        stream: false
      })
    });

    console.log("Ollama APIレスポンスステータス:", response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Ollama APIエラー詳細:", errorText);
      throw new Error(`Ollama APIエラー: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    console.log("翻訳成功:", data.response.substring(0, 50));
    return data.response.trim();
  } catch (error) {
    console.error("translateWithOllama エラー:", error);
    throw error;
  }
}

console.log("TransPop background service worker loaded");
