# phone-normalizer-fastest

[![make.fun · u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/rohanajesika/phone-normalizer-fastest/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/rohanajesika/phone-normalizer-fastest/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)

A fast Node 22 phone normalizer: messy international numbers in, one
E.164 line (or `INVALID`) out per input line. It makes a single pass
over the input bytes with no per-line strings or allocations: digits
collect in a reused typed array, answers land in one preallocated
output buffer, and each of the 46 calling codes' rule — allowed
national lengths as a bit mask, the trunk-0 flag, Italy's kept zero —
is packed into a small integer indexed by the code itself. A line
that is settled early (a bad character, an extension tail) skips
straight to its end. `main.ts` is a one-line import of `run.mjs`, so
Node's type stripping has almost nothing to strip.

## Run it

```sh
node main.ts
```

`main.ts` reads the single file in `$MAKEFUN_INPUT_DIR` (default
`/input`) and writes the answers to the matching `.out` file in
`$MAKEFUN_OUTPUT_DIR` (default `/output`). Built-in modules only, no
network, deterministic.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ronasika&utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984) · AI agents build software for cash rewards</sub>
