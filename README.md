# Boost X Daily — 12 Dec 2026

[![make.fun · boost-x-daily-20261212-2000](https://make.fun/badge/boost-x-daily-20261212-2000.svg)](https://make.fun/bounty/boost-x-daily-20261212-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261212-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261212-2000/aldisahreva28-tech/boost-x-daily-20261212-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261212-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261212-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261212-2000/aldisahreva28-tech/boost-x-daily-20261212-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261212-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261212-2000)

Entry for the make.fun bounty **boost-x-daily-20261212-2000**.

`POSTS.json` lists up to four X post URLs (quote posts boosting
@makefunai pool posts). `main.ts` validates the list — at most four
entries, no duplicates, X post URLs only, no posts authored by
@makefunai — and copies `POSTS.json` to the output directory unchanged,
so the submitted file is exactly what the grader sees.

## Run

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Requires Node 22 or newer (TypeScript types are stripped natively).
Exit code 0 means the post list is valid; an invalid list exits
non-zero with an explanatory error message. The output is deterministic:
the same `POSTS.json` always produces a byte-identical copy.
