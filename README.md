# Line Message for UiPath

把 LINE Messaging API 做成 UiPath Integration Service 連接器的原始檔。內容改寫自 Power Platform 的 [Line Message (Independent Publisher)](https://learn.microsoft.com/en-us/connectors/linemessageip/) 連接器。

> **狀態：尚未在 UiPath tenant 實測。** 腳本只通過本機的 Node 測試。下列步驟依照 UiPath 文件撰寫，畫面和欄位名稱請以實際產品為準。

## 檔案

| 路徑 | 用途 |
|---|---|
| `line-messaging.swagger.json` | 匯入 Connector Builder 的 Swagger 2.0 定義（6 個作業） |
| `scripts/send-message.pre-request.js` | 把扁平欄位組成 LINE 的 `messages` 陣列 |
| `samples/` | 範例回應，用來產生回應欄位 |
| `tests/script.test.js` | 腳本測試：`node tests/script.test.js` |
| `tools/build_openapi.py` | 從 Power Platform 定義重新產生 swagger |

## 建立步驟

1. Integration Service → Connector Builder → 從 API 定義建立，上傳 `line-messaging.swagger.json`。確認 Base URL 是 `https://api.line.me`。
2. **驗證**：選 **Personal Access Token**。欄位顯示名稱改成 `Channel Access Token`。文件寫此類型預設會加上 `Bearer` 前綴，使用者只要貼 token。
   - 文件對 header 名稱的說法不一致（`Authorization` 或 `X-Access-Token`），請確認是 `Authorization`。
3. **腳本**：在 `push`、`broadcast`、`multicast` 三個 POST 資源的 Scripts 分頁，貼上 `scripts/send-message.pre-request.js`。不要貼在 Global Scripts。
4. 檢查三個 POST 資源的 Request Fields 是否有匯入下表的欄位，缺的手動新增。
5. 回應欄位：用 `samples/` 的內容「Generate from payload」。廣播與群發回傳空物件 `{}`。
6. 建立連線並逐一測試 6 個作業，再 Publish 到自己的 tenant。
7. 確認可用後，按 **Publish to Marketplace** 送審，支援類型選 Community Support。

## 訊息欄位

每次呼叫送一則訊息。

| `messageType` | 要填的欄位 |
|---|---|
| `text`（預設） | `text` |
| `sticker` | `packageId`, `stickerId` |
| `image` | `originalContentUrl`, `previewImageUrl`（公開的 HTTPS 網址） |
| `location` | `title`, `address`, `latitude`, `longitude` |

- `to`：使用者 ID（`U...`），不是 LINE ID。push 也可用群組 ID（`C...`）或聊天室 ID（`R...`）。
- 群發的 `to`：陣列，或以逗號分隔的字串，最多 500 個使用者 ID。

## 和 Power Platform 版的差異

- 一次只能送一則訊息（Power Platform 版最多 5 則）。原因是 UiPath 文件註明不支援巢狀陣列物件。
- `Bearer` 前綴由內建的驗證類型處理，不需要 `script.csx`。

## 上架前要確認

- 腳本讀到的欄位名稱是否和上表一致。UiPath 文件沒有說明活動欄位如何對應到 `request_body_map`，可以先用 `console.log(request_body_map)` 檢查。
- LINE 名稱與圖示的使用是否符合 LINE 的品牌規範和 Marketplace 的要求。
- 測試用的 Channel access token 不要寫進任何檔案。

## 參考

- [Building from an API definition](https://docs.uipath.com/integration-service/automation-cloud/latest/user-guide/from-an-api-definition)
- [Configuring the authentication](https://docs.uipath.com/integration-service/automation-cloud/latest/user-guide/authentication-configuration)
- [Scripts](https://docs.uipath.com/integration-service/automation-cloud/latest/user-guide/connector-builder-global-scripts)
- [Publishing](https://docs.uipath.com/integration-service/automation-cloud/latest/user-guide/connector-builder-publishing)
