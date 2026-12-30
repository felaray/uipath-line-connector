# Line Message for UiPath

把 LINE Messaging API 做成 UiPath Integration Service 連接器的原始檔。內容改寫自 Power Platform 的 [Line Message (Independent Publisher)](https://learn.microsoft.com/en-us/connectors/linemessageip/) 連接器。

> **狀態（2026-12-30）：已在 UiPath Connector Builder 部分實測，1.1.0 已發佈到自己的 tenant（Private），未送 Marketplace。**
>
> | 作業 | 結果 |
> |---|---|
> | 查詢本月額度、查詢本月用量、取得使用者資料 | 200 |
> | push（文字訊息） | 200 |
> | 群發、廣播 | 未測（欄位和腳本已設定） |
> | 貼圖、圖片、位置訊息 | 未在 UiPath 測試，只通過本機腳本測試 |

## 檔案

| 路徑 | 用途 |
|---|---|
| `line-messaging.swagger.json` | 匯入 Connector Builder 的 Swagger 2.0 定義（6 個作業） |
| `scripts/send-message.pre-request.js` | 把扁平欄位組成 LINE 的 `messages` 陣列 |
| `samples/` | 範例回應，用來產生回應欄位 |
| `tests/script.test.js` | 腳本測試：`node tests/script.test.js` |
| `tools/build_openapi.py` | 從 Power Platform 定義重新產生 swagger |

## 建立步驟

1. Integration Service → 建立連接器 → 從 API 定義建立，上傳 `line-messaging.swagger.json`。匯入後 Base URL 是 `https://api.line.me/v2/bot`。
2. **驗證**：匯入後的類型是「API key」，改成 **Personal Access Token (PAT)**。
   - **使用者必須輸入 `Bearer <token>`，UiPath 不會自動加前綴。**
   - 試過用 Global Scripts 自動補，行不通：在「傳送請求」測試時 `request_vendor_headers`、`request_headers` 都是 undefined，`configuration` 是空的。
   - 建議在欄位的顯示名稱、說明、提示寫明格式。修改驗證欄位會中斷現有連線，需重新建立。
3. **腳本**：在 `push`、`broadcast`、`multicast` 三個 POST 資源的「腳本」分頁，把 `scripts/send-message.pre-request.js` 貼到「請求前指令碼」。不要貼在 Global Scripts。`multicast` 資源要把開頭的 `MULTICAST` 改成 `true`。
4. **請求欄位**：匯入不會產生欄位。在三個 POST 資源的「請求欄位」分頁 → ⋮ →「從有效負載產生」，貼上 `samples/push.request.json` 的內容。廣播要先拿掉 `to`，群發的 `to` 改成逗號分隔的字串。
5. 回應欄位：傳送請求時可自動產生，也可用 `samples/` 的回應內容產生。
6. 右上角「添加連接」建立連線，逐一測試後再發佈到自己的 tenant。
7. 確認可用後，按 **Publish to Marketplace** 送審，支援類型選 Community Support（此步驟尚未操作過）。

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

- token 欄位要寫明需輸入 `Bearer ` 前綴（尚未套用到 tenant 上的連接器），否則使用者會遇到 401。
- 測完群發、廣播和其他訊息類型。
- LINE 名稱與圖示的使用是否符合 LINE 的品牌規範和 Marketplace 的要求。
- 測試用的 Channel access token 不要寫進任何檔案。

## 參考

- [Building from an API definition](https://docs.uipath.com/integration-service/automation-cloud/latest/user-guide/from-an-api-definition)
- [Configuring the authentication](https://docs.uipath.com/integration-service/automation-cloud/latest/user-guide/authentication-configuration)
- [Scripts](https://docs.uipath.com/integration-service/automation-cloud/latest/user-guide/connector-builder-global-scripts)
- [Publishing](https://docs.uipath.com/integration-service/automation-cloud/latest/user-guide/connector-builder-publishing)
