# dsh-preclaim

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Nom du dépôt vs nom du paquet :** le dépôt est `dsh-evidence` et le paquet npm est `dsh-preclaim`. Il s'agit du même plugin.

Un message de commit affirmant « tests pass » est une assertion. Ce plugin la vérifie face à ce que la session a réellement exécuté et bloque l'action en cas de désaccord. Sans modèle, sans service, sans réseau et sans clé API.

## Démarrage rapide

```sh
dsh plugin --profile <name> add dsh-preclaim
```

Une fois installé, l'outil `evidence_status` et la porte `tools/pre-execute` vérifient de manière déterministe les affirmations dans les commits, pushes et écritures de README.

## Pourquoi ce n'est pas un modèle

L'erreur ciblée n'est pas un jugement subjectif, mais un accord factuel. `tools/post-execute` enregistre les exécutions réelles dans un journal en mémoire de la session, et `tools/pre-execute` le consulte avant toute action contrôlée :

1. **Une affirmation ne se prouve pas elle-même :** le message de commit inspecté ne compte jamais comme preuve.
2. **Un test échoué ne prouve pas que les tests passent :** `test-run` et `build-run` exigent un succès ; `ci-check` et `file-read` non.
3. **Rien n'est déduit de la prose :** seul ce que l'hôte a rapporté figure au journal.

## Installation

```sh
dsh plugin --profile <name> add dsh-preclaim
```

Le correctif intégré arme la porte dès l'activation. Chaque clé dispose d'une valeur par défaut pour fonctionner sans configuration.

## Ce qui est contrôlé

- **Appels shell avec verbes git assertifs :** `commit`, `push`, `tag`. Les verbes en lecture seule (`status`, `log`, `diff`, `show`, `branch`, `rev-parse`, etc.) ainsi que `--dry-run`, `--help`, `-h`, `--version` ne sont jamais contrôlés.
- **Écritures de type README :** `README*`, `CHANGELOG*`, `docs/**/*.md`, `**/README.md`. Les écritures ordinaires de code source et celles hors du répertoire de travail sont ignorées.

## Ce qui compte comme affirmation

10 motifs syntaxiques sont reconnus : `CLAIM_TEST_PASSED` et `CLAIM_RAN_CHECK` (`test-run`), `CLAIM_BUILD_OK` (`build-run`), `CLAIM_CLI_ASSERTION` (`ci-check`), `CLAIM_LINE_REF` et `CLAIM_FILE_EXISTS` (`file-read`). Quatre types sans preuve observable (`CLAIM_VERIFIED`, `CLAIM_DEPENDENCY`, `CLAIM_COUNT`, `CLAIM_HASH_REF`) renvoient `tool_unverified` pour revue humaine.

## Ce qui se passe en l'absence de preuve

- Action non surveillée, sans affirmation ou entièrement étayée : `allow`.
- Affirmation sans preuve, journal vide (impossible de distinguer « non exécuté » de « non observé »), `tool_unverified` ou exception interne : `review` (fail-closed).
- Définissez `decision` sur `deny` pour refuser directement au lieu de demander.

## Configuration

Les clés de configuration sont `triggerTools` (outils surveillés), `readmeGlobs` (motifs de fichiers README), `decision` (`review` ou `deny` uniquement ; `allow` lève une erreur), `audit` (journal d'audit), `ledgerLimit` (plafond du journal en mémoire) et `pushMessageLimit` (nombre maximal de commits inspectés par push).

## L'outil `evidence_status`

```text
evidence_status({ text: "fix: tests pass" })
```

Indique l'état du journal, les affirmations détectées dans le texte, la présence de preuves dans la session et le verdict prévu avant d'agir.

## Deux détails essentiels d'analyse

- **Suppression préalable des séquences ANSI :** évite que des codes couleur dans un flux empêchent de reconnaître les options et commandes.
- **Découpage uniquement sur les opérateurs hors guillemets :** évite de couper `git commit -m "a; b"` en deux et de manquer l'affirmation du message.

## Ce qu'il ne fait pas

Il ne lit pas la transcription, n'appelle aucun modèle, ne juge pas la qualité du travail et ne persiste pas le journal sur disque. **C'est une ceinture de sécurité, pas un bac à sable :** il intercepte les affirmations prématurées, pas la fraude délibérée.

## Partie volontairement non encore implémentée

Une seconde couche optionnelle interrogeant un modèle local Phocinae 150M en zone grise est prévue par la conception mais absente de cette version. L'objet de résultat expose `model_verdict` et `model_calls`, qui rapporte `0`.

## Prérequis

Node.js `^22.19.0 || >=24.0.0`, zéro dépendance d'exécution et `@deepseek-ai/cordis` en peer dependency optionnelle.

## Tests

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## Licence

Apache-2.0

## Compatibilité DSH

- Compatible avec **DeepSeek Harness `0.4.0-rc.1`** (`engines.dsh` : `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
