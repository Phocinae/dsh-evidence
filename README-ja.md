# dsh-preclaim

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **リポジトリ名とパッケージ名**：リポジトリは `dsh-evidence`、npm パッケージ名は `dsh-preclaim` であり、同一のプラグインです。

コミットメッセージに「テスト通過」と書くことは一つの主張です。本プラグインはその主張をセッション内で実際に実行された記録と照合し、一致しなければ停止します。モデルなし・サービスなし・ネットワークなし・API キー不要。

## クイックスタート

```sh
dsh plugin --profile <name> add dsh-preclaim
```

インストール後、`evidence_status` ツールと `tools/pre-execute` ゲートが有効になり、commit・push・README 書き込みの主張を決定論的に検証できます。

## なぜモデルを使わないのか

対象となる失敗は主観的な判断ではなく、事実の一致確認です。`tools/post-execute` が実行結果をセッション内メモリ台帳に記録し、`tools/pre-execute` がゲート対象アクション前にその台帳を参照します：

1. **主張は自らを証明できない**：検査対象のコミットメッセージ自体は証拠になりません。
2. **失敗したテストは通過の証拠にならない**：`test-run` と `build-run` は成功が必要ですが、`ci-check` と `file-read` は終了コードに依存しません。
3. **散文から推測しない**：ホストが報告した実行記録のみを根拠とします。

## インストール

```sh
dsh plugin --profile <name> add dsh-preclaim
```

同梱パッチにより有効化時にゲートが組み込まれます。すべての設定キーにデフォルト値があるため設定不要で動作します。

## ゲート対象

- **シェル呼び出しの主張を伴う git サブコマンド**：`commit`、`push`、`tag`。読み取り専用コマンド（`status`、`log`、`diff`、`show`、`branch`、`rev-parse` 等）および `--dry-run`、`--help`、`-h`、`--version` は対象外です。
- **README 系の書き込み**：`README*`、`CHANGELOG*`、`docs/**/*.md`、`**/README.md`。通常のソース編集や作業ディレクトリ外の書き込みは対象外です。

## 主張として認識されるもの

10 種類の構文パターンを検出します：`CLAIM_TEST_PASSED`・`CLAIM_RAN_CHECK`（`test-run` で検証）、`CLAIM_BUILD_OK`（`build-run`）、`CLAIM_CLI_ASSERTION`（`ci-check`）、`CLAIM_LINE_REF`・`CLAIM_FILE_EXISTS`（`file-read`）。観測可能な証拠が存在しない 4 種（`CLAIM_VERIFIED`、`CLAIM_DEPENDENCY`、`CLAIM_COUNT`、`CLAIM_HASH_REF`）は `tool_unverified` として人手確認に回します。

## 証拠が見つからない場合の動作

- 対象外アクション、主張なし、または全主張が台帳で裏付け済み：`allow`。
- 証拠不足、空台帳（未実行と未観測を区別不可）、`tool_unverified`、またはゲート内部例外：`review`（fail-closed）。
- `decision` を `deny` にすると確認せず即座に拒否します。

## 設定

設定キーは `triggerTools`（監視ツール一覧）、`readmeGlobs`（README 系グロブ）、`decision`（`review` または `deny` のみ、`allow` は例外送出）、`audit`（監査ログ有無）、`ledgerLimit`（台帳上限）、`pushMessageLimit`（1 回の push で検査する最大コミット数）です。

## `evidence_status` ツール

```text
evidence_status({ text: "fix: tests pass" })
```

実行前に台帳の状態、検出される主張、裏付け証拠の有無、および予想判定を確認できます。

## 重要な 2 つのパース仕様

- **ANSI エスケープの事前除去**：パイプ出力に含まれる制御コードでフラグ認識が壊れるのを防ぎます。
- **クォート外の演算子のみで分割**：`git commit -m "a; b"` を誤分割して主張を見落とす事態を防ぎます。

## しないこと

トランスクリプト読解、モデル呼び出し、コード品質評価、台帳のディスク永続化は行いません。**これはシートベルトでありサンドボックスではありません**。悪意ある回避を防ぐ防御機構ではなく、確認前の先走り主張を防ぐ仕組みです。

## あえて未実装の部分

設計上の任意第 2 層（ローカル 150M Phocinae モデル問い合わせ）は本リリースに含まれていません。結果オブジェクトには `model_verdict` と `model_calls` を備えており、`model_calls` は実測値 `0` を返します。

## 動作要件

Node.js `^22.19.0 || >=24.0.0`、ランタイム依存なし、`@deepseek-ai/cordis` は任意の peer dependency。

## テスト

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## ライセンス

Apache-2.0

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`）。
