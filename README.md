# The World in One Day — Friday 27 November 2026

[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/Liuqueen/news-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/Liuqueen/news-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

A one-page newspaper summary of Friday 27 November 2026's world news,
drawn entirely in code and written out as a single 1024x1024 PNG.

Lead story: Russia's overnight drone assault on Ukraine (155 drones,
including 83 jet-powered Shaheds; 110 downed; 27 locations hit; one killed
in Zaporizhzhia; Estonia scrambled NATO jets). Also inside: the EU budget
talks failing, the Houthi strike on Aramco's Jazan refinery, New Zealand's
hung parliament, the Congo Ebola outbreak passing 12,000 cases, the US
Thanksgiving storm, and the Gaza strikes — plus a ticker of the day's
other stories.

## Run it

```sh
node main.ts            # writes entry.png to /output
MAKEFUN_OUTPUT_DIR=out node main.ts   # or to a directory of your choice
```

`main.ts` needs Node 22 and nothing else: no dependencies, no network,
no fonts on disk. It draws the page with a small built-in 5x7 bitmap
font, encodes the PNG with the standard library, and is deterministic —
two runs produce byte-identical output.
