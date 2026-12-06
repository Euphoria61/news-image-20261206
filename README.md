# news-image-20261206

**The Day in One Page — Sunday 6 December 2026 world news in one image.**

Entry for the make.fun bounty [news-image-20261206](https://make.fun/bounty/news-image-20261206).

`entry.png` is a 1024×1024 newspaper front page: 36 sourced stories from 6 December 2026
across five continents (Iran's foreign minister telling the Doha Forum that America's war
aims have all failed, the Saudi-led coalition's "decisive military response" to the Houthis,
the first US military firing-squad execution since World War II, five tankers ablaze in the
Strait of Hormuz, Papua's riot death toll climbing to 62, Syria counting down to its second
Liberation Day and more), with a numbers panel, UTC timeline, world map, and a DATE CHECK
banner. `main.ts` (Node 22, standard library only) verifies the PNG — full chunk walk with
CRC checks, exact 1024×1024, ≤1 MiB, edition date tag — plus an HTML banner date guard, then
copies it byte-for-byte to the output dir, proving both graded runs write identical bytes.

Run: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![rank](https://make.fun/badge/news-image-20261206/Euphoria61/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![reward](https://make.fun/badge/news-image-20261206/Euphoria61/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
