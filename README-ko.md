# dsh-preclaim

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **저장소 이름과 패키지 이름**: 저장소는 `dsh-evidence`, npm 패키지 이름은 `dsh-preclaim`이며 동일한 플러그인입니다.

커밋 메시지에 "테스트 통과"라고 적는 것은 하나의 주장입니다. 이 플러그인은 그 주장을 현재 세션에서 실제로 실행된 기록과 대조하고, 불일치하면 중단합니다. 모델 없음, 서비스 없음, 네트워크 없음, API 키 불필요.

## 빠른 시작

```sh
dsh plugin --profile <name> add dsh-preclaim
```

설치 후 `evidence_status` 도구와 `tools/pre-execute` 게이트가 활성화되어 commit, push, README 쓰기의 주장을 결정론적으로 검증합니다.

## 왜 모델이 아닌가

막으려는 오류는 주관적 판단이 아니라 사실 일치 여부입니다. `tools/post-execute`가 실제 실행 내역을 세션 메모리 원장에 기록하고, `tools/pre-execute`가 게이트 대상 동작 전에 해당 원장을 확인합니다:

1. **주장은 스스로를 증명할 수 없음**: 검사 대상 커밋 메시지 자체는 증거로 인정되지 않습니다.
2. **실패한 테스트는 통과 증거가 아님**: `test-run`과 `build-run`은 성공이 필요하며, `ci-check`와 `file-read`는 종료 코드에 구애받지 않습니다.
3. **산문에서 추론하지 않음**: 호스트가 보고한 실행 기록만 신뢰합니다.

## 설치

```sh
dsh plugin --profile <name> add dsh-preclaim
```

번들 패치가 활성화 시점에 게이트를 장착합니다. 모든 설정 키에 기본값이 있어 별도 설정 없이 바로 동작합니다.

## 게이트 대상

- **셸 호출의 주장성 git 명령**: `commit`, `push`, `tag`. 읽기 전용 명령(`status`, `log`, `diff`, `show`, `branch`, `rev-parse` 등)과 `--dry-run`, `--help`, `-h`, `--version`은 제외됩니다.
- **README 유형 쓰기**: `README*`, `CHANGELOG*`, `docs/**/*.md`, `**/README.md`. 일반 소스 파일 편집이나 작업 디렉터리 외부 쓰기는 제외됩니다.

## 주장으로 인식되는 항목

10가지 구문 패턴을 감지합니다: `CLAIM_TEST_PASSED`, `CLAIM_RAN_CHECK`(`test-run`), `CLAIM_BUILD_OK`(`build-run`), `CLAIM_CLI_ASSERTION`(`ci-check`), `CLAIM_LINE_REF` 및 `CLAIM_FILE_EXISTS`(`file-read`). 관측 가능한 증거가 없는 4종(`CLAIM_VERIFIED`, `CLAIM_DEPENDENCY`, `CLAIM_COUNT`, `CLAIM_HASH_REF`)은 `tool_unverified`로 표시해 사람 검토로 넘깁니다.

## 증거가 없을 때의 동작

- 비대상 동작, 주장 없음, 또는 모든 주장에 증거가 있음: `allow`.
- 증거 부족, 빈 원장(미실행과 미관측 구분 불가), `tool_unverified`, 또는 게이트 내부 예외: `review`(fail-closed).
- `decision`을 `deny`로 설정하면 묻지 않고 즉시 거부합니다.

## 설정

설정 키는 `triggerTools`(감시 도구 목록), `readmeGlobs`(README 패턴), `decision`(`review` 또는 `deny`만 허용, `allow`는 예외 발생), `audit`(감사 기록 여부), `ledgerLimit`(메모리 원장 상한), `pushMessageLimit`(한 번의 push에서 검사할 최대 커밋 수)입니다.

## `evidence_status` 도구

```text
evidence_status({ text: "fix: tests pass" })
```

실행 전에 원장 상태, 감지된 주장, 세션 증거 보유 여부 및 예상 게이트 판정을 미리 확인할 수 있습니다.

## 핵심 파싱 세부 사항 2가지

- **ANSI 이스케이프 우선 제거**: 파이프 출력에 섞인 이스케이프 시퀀스로 인해 플래그 인식이 실패하는 문제를 방지합니다.
- **따옴표 밖 연산자로만 분할**: `git commit -m "a; b"`가 잘못 잘려 커밋 메시지의 주장을 놓치는 문제를 방지합니다.

## 하지 않는 일

트랜스크립트를 읽지 않고, 모델을 호출하지 않으며, 코드 품질을 평가하거나 원장을 디스크에 영속화하지 않습니다. **안전벨트이지 샌드박스가 아닙니다**. 의도적 우회를 막는 보안 경계가 아니라, 검증보다 앞선 서술을 잡아내는 장치입니다.

## 의도적으로 아직 구현하지 않은 부분

설계상 선택적 2단계(로컬 150M Phocinae 모델 질의)는 이번 릴리스에 포함되지 않았습니다. 결과 객체에는 `model_verdict`와 `model_calls` 필드가 있으며 `model_calls`는 실제 값 `0`을 보고합니다.

## 요구 사항

Node.js `^22.19.0 || >=24.0.0`, 런타임 의존성 없음, `@deepseek-ai/cordis`는 선택적 peer dependency.

## 테스트

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## 라이선스

Apache-2.0

## DSH 호환성

- **DeepSeek Harness `0.4.0-rc.1`** 호환 (`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
