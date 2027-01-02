# dsh-preclaim

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Nome do repositório vs. pacote:** o repositório é `dsh-evidence` e o pacote npm é `dsh-preclaim`. São o mesmo plugin.

Uma mensagem de commit dizendo "tests pass" é uma afirmação. Este plugin a confronta com o que a sessão realmente executou e interrompe a ação se houver divergência. Sem modelo, sem serviço, sem rede e sem chave de API.

## Início rápido

```sh
dsh plugin --profile <name> add dsh-preclaim
```

Após a instalação, a ferramenta `evidence_status` e o portão `tools/pre-execute` ficam ativos para verificar de forma determinística afirmações em commits, pushes e edições de README.

## Por que não é um modelo

O problema tratado não é julgamento subjetivo, mas consistência factual. `tools/post-execute` grava o que foi executado em um livro-razão em memória da sessão, e `tools/pre-execute` consulta esse registro antes da ação controlada:

1. **Uma afirmação não pode provar a si mesma:** a mensagem de commit analisada nunca conta como evidência.
2. **Teste que falhou não comprova aprovação:** `test-run` e `build-run` exigem sucesso; `ci-check` e `file-read` não.
3. **Nada é inferido da prosa:** apenas eventos reportados pelo host entram no registro.

## Instalação

```sh
dsh plugin --profile <name> add dsh-preclaim
```

O patch incluído ativa o portão automaticamente. Todas as chaves possuem valores padrão, dispensando configuração inicial.

## O que é controlado

- **Chamadas de shell com verbos git assertivos:** `commit`, `push`, `tag`. Verbos somente leitura (`status`, `log`, `diff`, `show`, `branch`, `rev-parse`, etc.) e `--dry-run`, `--help`, `-h`, `--version` nunca são bloqueados.
- **Escritas no formato README:** `README*`, `CHANGELOG*`, `docs/**/*.md`, `**/README.md`. Edições comuns de código-fonte e escritas fora do diretório de trabalho não são avaliadas.

## O que conta como afirmação

Reconhece 10 padrões sintáticos: `CLAIM_TEST_PASSED` e `CLAIM_RAN_CHECK` (`test-run`), `CLAIM_BUILD_OK` (`build-run`), `CLAIM_CLI_ASSERTION` (`ci-check`), `CLAIM_LINE_REF` e `CLAIM_FILE_EXISTS` (`file-read`). Quatro categorias sem evidência observável (`CLAIM_VERIFIED`, `CLAIM_DEPENDENCY`, `CLAIM_COUNT`, `CLAIM_HASH_REF`) retornam `tool_unverified` para revisão humana.

## O que acontece quando falta evidência

- Ação não vigiada, sem afirmações ou totalmente respaldada: `allow`.
- Afirmação sem evidência, livro-razão vazio (não distingue "não aconteceu" de "não vi"), `tool_unverified` ou exceção interna: `review` (fail-closed).
- Defina `decision` como `deny` para recusar diretamente em vez de perguntar.

## Configuração

As chaves de configuração são `triggerTools` (ferramentas monitoradas), `readmeGlobs` (padrões de documentos README), `decision` (apenas `review` ou `deny`; `allow` lança erro), `audit` (registro de auditoria), `ledgerLimit` (limite do livro-razão em memória) e `pushMessageLimit` (máximo de commits verificados por push).

## A ferramenta `evidence_status`

```text
evidence_status({ text: "fix: tests pass" })
```

Exibe o estado do livro-razão, quais afirmações o texto contém, se há evidência na sessão e qual seria o veredito antes de executar a ação.

## Dois detalhes críticos de análise

- **Remoção prévia de escapes ANSI:** impede que sequências de cor em saídas redirecionadas quebrem o reconhecimento de opções e comandos.
- **Divisão apenas em operadores fora de aspas:** evita quebrar `git commit -m "a; b"` ao meio e perder a afirmação na mensagem.

## O que ele não faz

Não lê a transcrição, não chama modelos, não avalia a qualidade do trabalho nem persiste o livro-razão em disco. **É um cinto de segurança, não uma sandbox:** captura afirmações apressadas, não tentativas deliberadas de burla.

## Parte deliberadamente ainda não construída

O projeto prevê uma segunda camada opcional com o modelo local Phocinae 150M para zonas cinzas, mas ela não está nesta versão. O objeto de resultado já traz `model_verdict` e `model_calls`, reportando `0`.

## Requisitos

Node.js `^22.19.0 || >=24.0.0`, zero dependências em tempo de execução e `@deepseek-ai/cordis` como peer dependency opcional.

## Testes

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## Licença

Apache-2.0

## Compatibilidade com DSH

- Compatível com **DeepSeek Harness `0.4.0-rc.1`** (`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
