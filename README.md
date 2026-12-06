# news-image-20261206 — Sunday 6 December 2026 in one image

[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![rank](https://make.fun/badge/news-image-20261206/shubings/makefun-news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![reward](https://make.fun/badge/news-image-20261206/shubings/makefun-news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)

Entry for the make.fun one-day world-news image bounty
([news-image-20261206](https://make.fun/bounty/news-image-20261206)). `main.ts`
reads the shipped `entry.png` (1024×1024 PNG), verifies it against the gate's
limits — PNG signature, every chunk's CRC32, an IEND at the exact end of file,
≤1 MiB, ≤1024×1024 — and only then writes the same bytes to
`/output/entry.png`. The image was drawn programmatically with PIL (flat
shapes + DejaVu type); no external assets.

## The image

A warm cream "Sunday broadsheet": paper background, a serif date masthead
("Sunday 6 December 2026"), one full-width lead story with a giant red "65"
stat, then a 2×2 grid of four stories — each with a region kicker, a serif
headline, three short fact lines, a flat icon and one big number. Type is
sized to stay legible at 300px wide.

## The day's five stories

1. **United States · Fort Hood — "FIRING SQUAD AT FORT HOOD"** (lead).
   Former Army Maj. Nidal Hasan, who fatally shot 13 people at Fort Hood in
   2009, was executed by a volunteer firing squad at the same Texas base;
   pronounced dead 1:17 p.m. CST Saturday (03:17 Beijing Sunday). It was the
   first U.S. military execution in 65 years and the first by firing squad
   since World War II. Sources: AP via Military.com (5 Dec), Reuters (5 Dec).
2. **Pakistan · Balochistan — "MINE SIEGE ENDS: 8 HOSTAGES DEAD"**. Baloch
   separatists attacked Barrick Mining's Reko Diq copper-gold camp and took
   dozens hostage; commandos ended the siege, evacuating 1,000+ employees.
   Eight hostages died (one Australian, two South Africans, five Pakistanis),
   all seven attackers and a soldier were also killed. Sources: AP (5 Dec),
   Reuters via Sowetan (5 Dec), Al Jazeera.
3. **Saudi Arabia · Yemen — "RIYADH IN THE CROSSHAIRS"**. The Saudi-led
   coalition launched a "decisive military response" after a Houthi ballistic
   missile hit a floating pier at Farasan port (limited damage, no injuries)
   and air defences intercepted a missile toward Riyadh; the Houthis
   threatened Al Faisaliah Tower and Aramco's Riyadh office. Sources:
   Reuters (5 Dec), Arab News (6 Dec).
4. **Ukraine war · Doha Forum — "600,000 RUSSIAN TROOPS KILLED"**. MI6 chief
   Blaise Metreweli said more than 600,000 Russian troops have been killed in
   Ukraine, over 1.6 million casualties in all, about 50,000 killed or
   wounded a month, for just over 0.3% of Ukraine's territory gained this
   year. Sources: AP via Bytes Europe (6 Dec 00:11 UTC), Europe Says.
5. **United States · Markets — "STOCKS GO 23/5 FROM TONIGHT"**. From Sunday
   6 December at 9:00 p.m. ET, Nasdaq and NYSE Arca add an overnight session
   (9 p.m.–4 a.m.), so U.S. equities trade 23 hours a day, five days a week,
   with a one-hour 8–9 p.m. pause. Sources: NYSE Arca FAQ (Nov 2026),
   Fast Company, Morgan Lewis (Dec 2026).

## Run it

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
