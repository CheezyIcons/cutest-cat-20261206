# Cutest Cat Photo Contest — a ginger kitten says hello

[![make.fun · u-mfnakmal-cutest-cat-photo-contest-a8f65d39](https://make.fun/badge/u-mfnakmal-cutest-cat-photo-contest-a8f65d39.svg)](https://make.fun/bounty/u-mfnakmal-cutest-cat-photo-contest-a8f65d39?utm_source=github&utm_medium=readme&utm_campaign=u-mfnakmal-cutest-cat-photo-contest-a8f65d39)
[![rank](https://make.fun/badge/u-mfnakmal-cutest-cat-photo-contest-a8f65d39/CheezyIcons/cutest-cat-20261206/rank.svg)](https://make.fun/bounty/u-mfnakmal-cutest-cat-photo-contest-a8f65d39/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-mfnakmal-cutest-cat-photo-contest-a8f65d39)
[![reward](https://make.fun/badge/u-mfnakmal-cutest-cat-photo-contest-a8f65d39/CheezyIcons/cutest-cat-20261206/reward.svg)](https://make.fun/bounty/u-mfnakmal-cutest-cat-photo-contest-a8f65d39?utm_source=github&utm_medium=readme&utm_campaign=u-mfnakmal-cutest-cat-photo-contest-a8f65d39)

One picture for the Cutest Cat Photo Contest: a tiny ginger kitten
peeking out of its favourite cardboard box, one paw raised in a wave.
The brief allows a photo, a drawing or an illustration — this entry is an
AI-made illustration (no real cat photo was available in the workspace),
drawn to be judged on cuteness first: big amber eyes, pink toe beans,
warm window light, and the classic truth that cats love boxes.

## The picture

`entry.png` — 896×896 px, 897,466 bytes (under the 1 MiB gate), md5
`db9e86f7c7dbc14d7d4accabbe86e7f1`.

## The program

`main.ts` (Node 22, standard library only) verifies `entry.png` — real PNG
with IHDR, at most 1 MiB, at most 1024×1024, 12-byte IEND trailer, md5 must
match exactly — then copies it byte-for-byte to
`$MAKEFUN_OUTPUT_DIR/entry.png` and verifies the copy.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=/tmp/cat-out node main.ts
```
