# dsh-preclaim

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Repository- vs. Paketname:** Das Repository heißt `dsh-evidence`, das npm-Paket `dsh-preclaim`. Beide bezeichnen dasselbe Plugin.

Eine Commit-Nachricht mit „tests pass“ ist eine Behauptung. Dieses Plugin prüft sie gegen das, was in der Sitzung tatsächlich gelaufen ist, und stoppt bei Abweichung. Kein Modell, kein Dienst, kein Netzwerk, kein API-Schlüssel.

## Schnellstart

```sh
dsh plugin --profile <name> add dsh-preclaim
```

Nach der Installation stehen das Werkzeug `evidence_status` und das `tools/pre-execute`-Gate bereit, um Behauptungen in Commits, Pushes und README-Änderungen deterministisch zu prüfen.

## Warum dies kein Modell ist

Der adressierte Fehler ist keine Ermessensfrage, sondern ein Faktenabgleich. `tools/post-execute` protokolliert ausgeführte Befehle in einem sitzungsinternen Speicher-Ledger, und `tools/pre-execute` prüft dieses Ledger vor jeder überwachten Aktion:

1. **Eine Behauptung beweist sich nicht selbst:** Die geprüfte Commit-Nachricht zählt niemals als eigener Nachweis.
2. **Ein fehlgeschlagener Test beweist keinen Erfolg:** `test-run` und `build-run` erfordern Erfolg; `ci-check` und `file-read` nicht.
3. **Keine Ableitung aus Prosa:** Nur vom Host gemeldete Läufe landen im Ledger.

## Installation

```sh
dsh plugin --profile <name> add dsh-preclaim
```

Der mitgelieferte Patch aktiviert das Gate beim Laden. Alle Schlüssel besitzen Standardwerte, sodass keine Vorkonfiguration nötig ist.

## Was geprüft wird

- **Shell-Aufrufe mit behauptenden Git-Verben:** `commit`, `push`, `tag`. Lesende Verben (`status`, `log`, `diff`, `show`, `branch`, `rev-parse` usw.) sowie `--dry-run`, `--help`, `-h`, `--version` werden nie blockiert.
- **README-artige Schreibvorgänge:** `README*`, `CHANGELOG*`, `docs/**/*.md`, `**/README.md`. Normale Quellcode-Änderungen und Schreibvorgänge außerhalb des Arbeitsverzeichnisses bleiben unberührt.

## Was als Behauptung zählt

Es werden 10 syntaktische Muster erkannt: `CLAIM_TEST_PASSED` und `CLAIM_RAN_CHECK` (`test-run`), `CLAIM_BUILD_OK` (`build-run`), `CLAIM_CLI_ASSERTION` (`ci-check`), `CLAIM_LINE_REF` und `CLAIM_FILE_EXISTS` (`file-read`). Vier Arten ohne beobachtbaren Nachweis (`CLAIM_VERIFIED`, `CLAIM_DEPENDENCY`, `CLAIM_COUNT`, `CLAIM_HASH_REF`) liefern `tool_unverified` zur menschlichen Prüfung.

## Was bei fehlendem Nachweis passiert

- Nicht überwachte Aktion, keine Behauptung oder vollständig belegt: `allow`.
- Unbelegte Behauptung, leeres Ledger („nicht gelaufen“ vs. „nicht gesehen“ nicht unterscheidbar), `tool_unverified` oder interner Fehler: `review` (fail-closed).
- Setzen Sie `decision` auf `deny`, um direkt abzulehnen statt nachzufragen.

## Konfiguration

Die Konfigurationsschlüssel sind `triggerTools` (überwachte Werkzeuge), `readmeGlobs` (README-Dateimuster), `decision` (nur `review` oder `deny`; `allow` wirft einen Fehler), `audit` (Audit-Protokollierung), `ledgerLimit` (Speicher-Ledger-Obergrenze) und `pushMessageLimit` (maximale Anzahl geprüfter Commits pro Push).

## Das Werkzeug `evidence_status`

```text
evidence_status({ text: "fix: tests pass" })
```

Meldet den Ledger-Status, erkannte Behauptungen im Text, vorhandene Sitzungsnachweise und das erwartete Gate-Urteil vor der eigentlichen Aktion.

## Zwei tragende Parsing-Details

- **ANSI-Escapes werden zuerst entfernt:** Verhindert, dass Farbsequenzen in gepipter Ausgabe Flags oder Befehle unkenntlich machen.
- **Trennung nur an Operatoren außerhalb von Anführungszeichen:** Verhindert, dass `git commit -m "a; b"` zerschnitten wird und die Behauptung verloren geht.

## Was es nicht tut

Es liest kein Transkript, ruft kein Modell auf, bewertet keine Arbeitsqualität und speichert das Ledger nicht auf die Festplatte. **Es ist ein Sicherheitsgurt, keine Sandbox:** Es fängt voreilige Aussagen ab, schützt aber nicht gegen absichtliche Umgehung.

## Bewusst noch nicht umgesetzt

Eine optionale zweite Ebene mit dem lokalen 150M-Phocinae-Modell für Grauzonen ist im Entwurf vorgesehen, aber nicht Teil dieser Version. Das Ergebnisobjekt enthält bereits `model_verdict` und `model_calls`, wobei `model_calls` ehrlich `0` meldet.

## Voraussetzungen

Node.js `^22.19.0 || >=24.0.0`, keine Laufzeitabhängigkeiten, `@deepseek-ai/cordis` als optionale Peer-Abhängigkeit.

## Tests

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## Lizenz

Apache-2.0

## DSH-Kompatibilität

- Kompatibel mit **DeepSeek Harness `0.4.0-rc.1`** (`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
