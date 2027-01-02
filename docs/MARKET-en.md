# dsh-preclaim Market Details

`dsh-preclaim` (repository `dsh-evidence`) is a deterministic, model-free, offline DeepSeek Harness evidence gate. It records actual session runs (tests, builds, CI checks, and file reads) in an in-memory ledger via `tools/post-execute`, and checks asserting `git commit`, `git push`, `git tag`, and README-shaped document writes against that ledger via `tools/pre-execute`.

## Key Capabilities

- **Zero model, zero network, zero runtime dependencies**: fully deterministic and reproducible.
- **Claims cannot self-verify**: the inspected commit message never counts as its own evidence, and failed test or build runs never count as passing evidence.
- **Honest boundaries**: an empty ledger never fabricates a "tests did not run" accusation, and unobservable claims (hashes, counts, platform dependencies) return `tool_unverified` for human review.
- **No bypass switch**: `decision` accepts only `review` or `deny` (`decision: allow` throws), and internal gate errors fail closed to `review`.
- **Pre-action inspection**: `evidence_status` previews detected claims, ledger status, and gate verdict before running a commit or edit.

## When to Use

- Stopping premature "tests pass" or "build ok" commit messages before the session actually ran those checks.
- Guarding README and CHANGELOG edits against unverified file or line references.
- Adding a lightweight deterministic seatbelt (not a security sandbox) to local engineering workflows.
