# dsh-preclaim Screenshot Storyboard

1. **Pre-execute Gate Interception (Empty Ledger)**
   - Trigger: `git commit -m "fix: parser handles empty input; tests pass"` in a fresh session with no recorded test run.
   - Expected visual: `dsh-preclaim` stops the commit with `[review]`, cites `CLAIM_TEST_PASSED`, and explains that the empty ledger cannot distinguish "did not happen" from "not observed".

2. **Pre-action Self-Check with `evidence_status`**
   - Trigger: `evidence_status({ text: "fix: tests pass" })` before committing.
   - Expected visual: Structured output showing ledger counts, detected claim `CLAIM_TEST_PASSED`, missing backing evidence, and projected gate verdict.

3. **Backed Claim Allowed After Real Test Run**
   - Trigger: Run `npm test` (recorded into session ledger via `tools/post-execute`), then re-run `git commit -m "fix: parser handles empty input; tests pass"`.
   - Expected visual: Gate matches `CLAIM_TEST_PASSED` to the recorded passing `test-run` and returns `allow`.

4. **Honest `tool_unverified` Escalation**
   - Trigger: `git commit -m "reverts abc1234; verified on Windows"`.
   - Expected visual: Gate flags `CLAIM_HASH_REF` and `CLAIM_VERIFIED` as `tool_unverified` and routes to human review without making an unsupported accusation.
