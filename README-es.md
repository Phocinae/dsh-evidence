# dsh-preclaim

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Nombre del repositorio vs. paquete:** el repositorio es `dsh-evidence` y el paquete npm es `dsh-preclaim`. Son el mismo complemento.

Un mensaje de commit que dice "tests pass" es una afirmación. Este complemento la contrasta con lo que la sesión realmente ejecutó y detiene la acción si no coinciden. Sin modelo, sin servicio, sin red y sin clave API.

## Inicio rápido

```sh
dsh plugin --profile <name> add dsh-preclaim
```

Tras la instalación quedan activos la herramienta `evidence_status` y la compuerta `tools/pre-execute` para comprobar de forma determinista las afirmaciones en commits, pushes y escrituras de README.

## Por qué no es un modelo

El fallo que aborda no es una cuestión de criterio, sino de concordancia factual. `tools/post-execute` registra lo ejecutado en un libro mayor en memoria de la sesión y `tools/pre-execute` lo consulta antes de cada acción vigilada:

1. **Una afirmación no puede probarse a sí misma:** el mensaje de commit evaluado nunca cuenta como evidencia.
2. **Una prueba fallida no prueba que las pruebas pasaron:** `test-run` y `build-run` exigen éxito; `ci-check` y `file-read` no.
3. **Nada se infiere de la prosa:** solo cuenta lo que reportó el host.

## Instalación

```sh
dsh plugin --profile <name> add dsh-preclaim
```

El parche incluido activa la compuerta al cargar el complemento. Todas las claves tienen valores por defecto, por lo que funciona sin configuración previa.

## Qué se controla

- **Llamadas de shell con verbos git asertivos:** `commit`, `push`, `tag`. Los verbos de solo lectura (`status`, `log`, `diff`, `show`, `branch`, `rev-parse`, etc.) y `--dry-run`, `--help`, `-h`, `--version` nunca se bloquean.
- **Escrituras tipo README:** `README*`, `CHANGELOG*`, `docs/**/*.md`, `**/README.md`. Las ediciones normales de código fuente y escrituras fuera del directorio de trabajo no se evalúan.

## Qué cuenta como afirmación

Reconoce 10 patrones sintácticos: `CLAIM_TEST_PASSED` y `CLAIM_RAN_CHECK` (`test-run`), `CLAIM_BUILD_OK` (`build-run`), `CLAIM_CLI_ASSERTION` (`ci-check`), `CLAIM_LINE_REF` y `CLAIM_FILE_EXISTS` (`file-read`). Cuatro tipos sin evidencia observable (`CLAIM_VERIFIED`, `CLAIM_DEPENDENCY`, `CLAIM_COUNT`, `CLAIM_HASH_REF`) devuelven `tool_unverified` para revisión humana.

## Qué ocurre cuando falta evidencia

- Acción no vigilada, sin afirmaciones o con evidencia registrada: `allow`.
- Afirmación sin respaldo, libro mayor vacío (no distingue "no ocurrió" de "no lo vi"), `tool_unverified` o excepción interna: `review` (fail-closed).
- Configura `decision` en `deny` para rechazar directamente en lugar de preguntar.

## Configuración

Las claves de configuración son `triggerTools` (herramientas vigiladas), `readmeGlobs` (patrones de documentos README), `decision` (solo `review` o `deny`; `allow` lanza error), `audit` (registro de auditoría), `ledgerLimit` (límite del libro mayor en memoria) y `pushMessageLimit` (máximo de commits comprobados por push).

## La herramienta `evidence_status`

```text
evidence_status({ text: "fix: tests pass" })
```

Informa el estado del libro mayor, las afirmaciones detectadas en el texto, si existe evidencia en la sesión y el veredicto previsto antes de ejecutar la acción.

## Dos detalles críticos de análisis sintáctico

- **Eliminación previa de escapes ANSI:** evita que secuencias de color en salida redirigida impidan reconocer banderas y comandos.
- **División solo en operadores fuera de comillas:** evita partir `git commit -m "a; b"` y perder la afirmación dentro del mensaje.

## Qué no hace

No lee el historial textual, no invoca modelos, no evalúa la calidad del trabajo ni persiste el libro mayor en disco. **Es un cinturón de seguridad, no un sandbox:** atrapa afirmaciones adelantadas a los hechos, no intentos deliberados de evasión.

## Parte deliberadamente aún no construida

El diseño contempla una segunda capa opcional con un modelo local Phocinae de 150M para zonas grises, pero no forma parte de esta versión. El objeto de resultado incluye `model_verdict` y `model_calls`, que informa honestamente `0`.

## Requisitos

Node.js `^22.19.0 || >=24.0.0`, cero dependencias en tiempo de ejecución y `@deepseek-ai/cordis` como peer dependency opcional.

## Pruebas

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## Licencia

Apache-2.0

## Compatibilidad con DSH

- Compatible con **DeepSeek Harness `0.4.0-rc.1`** (`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
