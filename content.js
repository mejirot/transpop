// コンテンツスクリプト：ページ内でテキスト選択と翻訳を処理

let currentPopup = null;
let selectedText = "";
let selectionRect = null;

// バックグラウンドからのメッセージを受信
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "translate") {
    handleTranslate();
  }
});

// 翻訳処理のメインハンドラー
async function handleTranslate() {
  // 選択されたテキストを取得
  const selection = window.getSelection();
  selectedText = selection.toString().trim();

  if (!selectedText) {
    console.log("テキストが選択されていません");
    return;
  }

  // 選択範囲の位置を取得
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  selectionRect = {
    top: rect.top + window.scrollY,
    left: rect.left + window.scrollX,
    width: rect.width,
    height: rect.height
  };

  console.log("翻訳開始:", selectedText);

  // ポップアップを表示
  showPopup("翻訳中...", true);

  // Ollamaで翻訳
  try {
    const translation = await translateWithOllama(selectedText);
    showPopup(translation, false);
  } catch (error) {
    console.error("翻訳エラー:", error);
    showPopup(`エラー: ${error.message}`, false);
  }
}

// Ollama APIを使用して翻訳（background経由）
async function translateWithOllama(text) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      { action: "callOllama", text: text },
      (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        if (response.success) {
          resolve(response.translation);
        } else {
          reject(new Error(response.error));
        }
      }
    );
  });
}

// ポップアップを表示
function showPopup(content, isLoading) {
  // 既存のポップアップを削除
  if (currentPopup) {
    currentPopup.remove();
  }

  // 新しいポップアップを作成
  const popup = document.createElement("div");
  popup.className = "transpop-popup" + (isLoading ? " transpop-loading" : "");
  popup.innerHTML = `
    <div class="transpop-header">
      <span class="transpop-title">${isLoading ? "翻訳中..." : "翻訳結果"}</span>
      <button class="transpop-close">×</button>
    </div>
    <div class="transpop-content">${escapeHtml(content)}</div>
  `;

  // 位置を計算（選択範囲の下に表示）
  popup.style.position = "absolute";
  popup.style.top = `${selectionRect.top + selectionRect.height + 10}px`;
  popup.style.left = `${selectionRect.left}px`;

  // ページに追加
  document.body.appendChild(popup);
  currentPopup = popup;

  // 閉じるボタンのイベント
  const closeButton = popup.querySelector(".transpop-close");
  closeButton.addEventListener("click", () => {
    popup.remove();
    currentPopup = null;
  });

  // ESCキーで閉じる
  const escHandler = (e) => {
    if (e.key === "Escape") {
      popup.remove();
      currentPopup = null;
      document.removeEventListener("keydown", escHandler);
    }
  };
  document.addEventListener("keydown", escHandler);

  // ポップアップ外をクリックで閉じる
  setTimeout(() => {
    const clickHandler = (e) => {
      if (!popup.contains(e.target)) {
        popup.remove();
        currentPopup = null;
        document.removeEventListener("click", clickHandler);
      }
    };
    document.addEventListener("click", clickHandler);
  }, 100);
}

// HTMLエスケープ
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

console.log("TransPop content script loaded");
