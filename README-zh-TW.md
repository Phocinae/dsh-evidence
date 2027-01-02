# dsh-preclaim

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **倉庫名稱與套件名稱**：倉庫為 `dsh-evidence`，npm 套件名為 `dsh-preclaim`，兩者是同一個外掛。

在提交訊息裡寫「測試通過」是一項主張。本外掛將它與本次會話實際執行過的記錄比對——對不上就攔截。零模型、零服務、零聯網、不需要 API key。

## 快速上手

```sh
dsh plugin --profile <name> add dsh-preclaim
```

安裝後即可使用 `evidence_status` 工具與 `tools/pre-execute` 證據門禁，對提交、推送與 README 類檔案寫入中的主張進行確定性核對。

## 為什麼它不是一個模型

它攔截的是可判定的事實一致性問題，而非主觀判斷題。透過 `tools/post-execute` 記錄本次會話實際執行的命令到記憶體台帳，再由 `tools/pre-execute` 在受管動作前核對台帳：

1. **主張不能自證**：被檢查的提交訊息本身絕不計入證據。
2. **失敗的測試不能當作通過證據**：`test-run` 與 `build-run` 必須成功；`ci-check` 與 `file-read` 則不要求退出碼為 0。
3. **不從散文中推斷**：只信任主機回報的實際執行記錄。

## 安裝

```sh
dsh plugin --profile <name> add dsh-preclaim
```

隨附補丁會在啟用時自動掛載門禁，所有設定鍵皆有預設值，零設定即可運作。

## 門管什麼

- **Shell 呼叫中的斷言性 git 動詞**：`commit`、`push`、`tag`。唯讀動詞（`status`、`log`、`diff`、`show`、`branch`、`rev-parse` 等）與 `--dry-run`、`--help`、`-h`、`--version` 永不門管。
- **README 類寫入**：`README*`、`CHANGELOG*`、`docs/**/*.md`、`**/README.md`。一般原始碼寫入不攔截，工作目錄外的寫入不判定。

## 什麼算主張

外掛辨識 10 類語法層主張：`CLAIM_TEST_PASSED`、`CLAIM_RAN_CHECK`（需 `test-run`）、`CLAIM_BUILD_OK`（需 `build-run`）、`CLAIM_CLI_ASSERTION`（需 `ci-check`）、`CLAIM_LINE_REF` 與 `CLAIM_FILE_EXISTS`（需 `file-read`），以及 4 類無可觀察證據可回答的主張（`CLAIM_VERIFIED`、`CLAIM_DEPENDENCY`、`CLAIM_COUNT`、`CLAIM_HASH_REF`），直接標記為 `tool_unverified` 轉人工複核。

## 沒查到證據時會怎樣

- 非受管動作、無主張或主張皆有台帳支撐：`allow`。
- 有主張缺證據、台帳為空（分不清沒發生還是沒看見）、命中 `tool_unverified`，或門禁內部拋出異常：`review`（fail-closed）。
- 將 `decision` 設為 `deny` 可直接拒絕而非詢問。

## 設定

設定鍵包含 `triggerTools`（監聽工具清單）、`readmeGlobs`（README 類檔案規則）、`decision`（僅允許 `review` 或 `deny`，傳入 `allow` 會直接拋錯）、`audit`（審計開關）、`ledgerLimit`（會話台帳容量上限）與 `pushMessageLimit`（單次 push 最多核對的提交數）。

## `evidence_status` 工具

```text
evidence_status({ text: "fix: tests pass" })
```

在執行提交或寫入前先行查詢台帳狀態、文本命中的主張、會話是否具備對應證據以及預期裁決結果。

## 兩處承重的解析細節

- **先剝除 ANSI 轉義序列**：避免管線輸出夾帶色碼導致旗標與命令辨識失效。
- **僅按引號外的運算子切段**：避免將 `git commit -m "a; b"` 誤切而漏檢提交訊息中的主張。

## 它不做什麼

不讀 transcript、不呼叫模型、不評判程式碼品質，也不將台帳持久化到磁碟。**它是安全帶，不是沙箱**，用於攔截「自述比實測快半步」的常見疏漏，並非防範蓄意繞過的安全邊界。

## 刻意還沒做的部分

設計文件預留了灰區呼叫本地 150M Phocinae 模型的第二層，但本版刻意未實作；結果物件已保留 `model_verdict` 與 `model_calls` 欄位，且 `model_calls` 如實回報 `0`。

## 環境需求

Node.js `^22.19.0 || >=24.0.0`，零執行期相依套件，`@deepseek-ai/cordis` 為選用 peer dependency。

## 測試

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## 授權條款

Apache-2.0

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`）。
