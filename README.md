# ADIN Probability Lab

**Chance, without the lies.**

Why is 7 the most common dice roll? Why do 23 people almost always share a
birthday? Why is a coin never "due"? This free, offline lab puts the exact
maths next to honest simulation, in simple words, so you can watch them agree.

![Preview](screenshot.png)

## The problem

Chance feels unfair because intuition is bad at it:

- Streaks look like signs ("tails is due!") when they are just normal.
- Rare events feel impossible until pairs and repeated tries make them likely.
- Games and bets hide their real price: what you get back *on average*.

## What it does

1. **Dice lab** — 1–6 dice, 4–20 sides. The exact distribution of sums,
   counted roll by roll with BigInt arithmetic (nothing rounded), most likely
   sum, average, spread, chance of a target or more. Then simulate up to
   100,000 rolls and watch the simulated share crawl toward the exact bars —
   the law of large numbers, visible.
2. **Coin & streaks** — exact binomial chances for any number of flips, fair
   or biased coin, plus the exact chance a run of heads appears somewhere
   (dynamic programming, not a guess). The "due" myth, answered with numbers.
3. **Cards** — drawing from a real 52-card deck without putting cards back:
   exact hypergeometric chances for aces, face cards, hearts, reds, or one
   exact card. At least one ace in 5 cards: 34.1%.
4. **Birthday paradox** — slide the room size and see the match chance climb:
   23 people = 50.7%, 57 people = 99%. Simulate 10,000 rooms to check.
5. **Fair price** — type any game's win chance, prize and price. Get its
   expected value, the break-even fair price, the house edge, and the
   expected result after 100 plays.
6. **Probability in simple words** — five ideas that explain every result
   above, plus a quiz whose answers the lab itself can prove.

## Honest limits

- Dice and coins are assumed fair unless you set the coin bias yourself;
  real physical dice can be slightly imperfect.
- Birthdays are assumed spread evenly over 365 days. Real birthdays cluster
  a little by season, which makes matches slightly *more* likely.
- Simulation uses your browser's random generator — good enough to learn
  from, not for cryptography or real-money decisions.
- Educational maths only — not gambling or financial advice. Expected value
  is the long-run average; any single play can still win or lose everything.
- Everything runs locally in one HTML file. No account, no tracking, works
  offline.

## How to use

Open `index.html` in any browser. That is all — one file, no build step.

## Tests

The pure logic core inside `index.html` is extracted and tested with Node:

```bash
node tests/run-tests.js
# 791/791 tests passed
```

Coverage includes textbook values (2d6 peak 6/36 at sum 7, P(5 heads in 10) =
252/1024, run-of-5-in-20 ≈ 25%, C(52,5) = 2,598,960, at-least-one-ace ≈
34.1%, 23 people = 50.7%, 57 people = 99%, fair price of a $5-at-1-in-6 game
= $0.83), seeded simulation converging to the exact answers, the quiz over
50 seeds, UI element wiring, and a no-external-requests check.

## Status

Working and tested as described above. It is a learning tool with no users
or revenue claims — just maths you can check.

## Licence

MIT — see [LICENSE](LICENSE).

Built by ADIN — https://adin-company.netlify.app
