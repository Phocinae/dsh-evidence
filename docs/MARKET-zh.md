# dsh-preclaim 市场详情

`dsh-preclaim`（仓库 `dsh-evidence`）是一个纯确定性、零模型、零联网的 DeepSeek Harness 证据门禁插件。它通过 `tools/post-execute` 将本会话实际运行过的测试、构建、CI 检查与文件读取写入内存台账，并在 `tools/pre-execute` 拦截带有断言的 `git commit`、`git push`、`git tag` 或 README 类文档写入，将主张与真实运行记录逐一比对。

## 核心能力

- **零模型、零联网、零外部依赖**：纯规则与会话内存台账驱动，可复现、无漂移。
- **主张不能自证**：被检查的提交信息本身永不计入证据；失败的测试或构建不计入通过证据。
- **诚实边界表达**：空台账不编造「未运行」指控；超出可观察范围的主张（如哈希、数量、平台依赖）如实返回 `tool_unverified` 转人工。
- **无静默放行开关**：`decision` 仅允许 `review` 或 `deny`，`decision: allow` 直接抛错；内部异常默认 fail-closed 转复核。
- **事前自检工具**：提供 `evidence_status`，可在提交前预览主张命中、台账状态与门禁裁决。

## 适用场景

- 防止代理或脚本在未跑测试或构建时写入「tests pass」「build ok」等提交信息。
- 避免 README / CHANGELOG 写入未经本会话核实的文件引用或行号引用。
- 作为本地研发工作流中的轻量确定性安全带（而非安全沙箱）。
