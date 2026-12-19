// Extracts the pure logic core from index.html and tests it.
// Run: node tests/run-tests.js
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const core = html.split("// CORE-START")[1].split("// CORE-END")[0];
const api = new Function(core + `
return {mulberry32,gcd,reduceFraction,fmtPct,oneIn,diceDistribution,diceProbAtLeast,
diceProbExactly,simulateDice,binomialPmf,probAtLeast,streakProb,chooseBig,hypergeometric,
birthdayProb,peopleForProb,simulateBirthdays,expectedValue,gameAnalysis,atLeastOneIn,
expectedWait,makeQuiz,QUIZ_FACTS};`)();

let pass = 0, fail = 0;
function eq(actual, expected, name) {
  const a = String(actual), e = String(expected);
  if (a === e) { pass++; } else { fail++; console.log("FAIL:", name, "\n  got:", a, "\n  want:", e); }
}
function near(actual, expected, eps, name) {
  if (Math.abs(actual - expected) <= eps) { pass++; }
  else { fail++; console.log("FAIL:", name, "\n  got:", actual, "\n  want ~", expected); }
}
function ok(cond, name) { eq(!!cond, true, name); }

// --- formatting ---
eq(api.fmtPct(0.5), "50.0%", "half = 50.0%");
eq(api.fmtPct(1 / 6), "16.7%", "1/6 = 16.7%");
eq(api.fmtPct(0.00001), "<0.1%", "tiny never shown as 0.0%");
eq(api.fmtPct(0.99999), ">99.9%", "near-certain never shown as 100.0%");
eq(api.fmtPct(0), "0.0%", "zero");
eq(api.fmtPct(1), "100.0%", "certain");
eq(api.oneIn(1 / 6), "1 in 6.0", "oneIn 1/6");
eq(api.oneIn(0), "never", "oneIn 0");
eq(api.oneIn(1), "certain", "oneIn 1");
eq(api.reduceFraction(6, 36).n + "/" + api.reduceFraction(6, 36).d, "1/6", "6/36 reduces to 1/6");

// --- dice: textbook distribution for 2d6 ---
const d2 = api.diceDistribution(2, 6);
eq(d2.total, 36n, "2d6 has 36 rolls");
eq(d2.rows.length, 11, "sums 2..12");
eq(d2.most.sum, 7, "7 is most likely");
eq(d2.most.count, 6n, "6 ways to roll 7");
near(d2.most.prob, 6 / 36, 1e-12, "P(7) = 6/36");
near(api.diceProbExactly(d2, 2), 1 / 36, 1e-12, "P(2) = 1/36");
near(api.diceProbAtLeast(d2, 10), 6 / 36, 1e-12, "P(10+) = (3+2+1)/36");
near(api.diceProbAtLeast(d2, 2), 1, 1e-12, "P(2+) = 1");
eq(api.diceProbExactly(d2, 13), 0, "impossible sum = 0");
near(d2.mean, 7, 1e-12, "2d6 mean 7");
near(d2.variance, 35 / 6, 1e-12, "2d6 variance 35/6");
near(d2.rows.reduce((s, r) => s + r.prob, 0), 1, 1e-12, "probabilities sum to 1");
const d1 = api.diceDistribution(1, 6);
ok(d1.rows.every(r => Math.abs(r.prob - 1 / 6) < 1e-12), "1d6 uniform");
near(d1.mean, 3.5, 1e-12, "1d6 mean 3.5");
const d3 = api.diceDistribution(3, 6);
eq(d3.total, 216n, "3d6 has 216 rolls");
eq(d3.most.count, 27n, "3d6 peak count 27");
near(api.diceProbExactly(d3, 18), 1 / 216, 1e-12, "P(18) = 1/216");
const d20 = api.diceDistribution(1, 20);
near(api.diceProbAtLeast(d20, 20), 0.05, 1e-12, "natural 20 = 5%");
const dBig = api.diceDistribution(6, 20);
eq(dBig.total, 64000000n, "6d20 total exact via BigInt");
near(dBig.rows.reduce((s, r) => s + r.prob, 0), 1, 1e-9, "6d20 probs sum to 1");
near(dBig.mean, 63, 1e-12, "6d20 mean 63");
// symmetry of dice sums
ok(d2.rows.every((r, i) => r.count === d2.rows[d2.rows.length - 1 - i].count), "2d6 distribution symmetric");

// --- simulation converges (seeded, deterministic) ---
const sim = api.simulateDice(2, 6, 100000, api.mulberry32(42));
near(sim.mean, 7, 0.05, "100k simulated 2d6 mean near 7: " + sim.mean.toFixed(3));
near((sim.tally.get(7) || 0) / 100000, 6 / 36, 0.005, "simulated P(7) near exact");
const simSmall = api.simulateDice(2, 6, 100, api.mulberry32(42));
eq([...simSmall.tally.values()].reduce((a, b) => a + b, 0), 100, "tally counts every roll");

// --- binomial / coins ---
const pmf10 = api.binomialPmf(10, 0.5);
near(pmf10[5], 252 / 1024, 1e-12, "P(5 heads in 10) = 252/1024");
near(pmf10.reduce((a, b) => a + b, 0), 1, 1e-12, "binomial sums to 1");
near(api.probAtLeast(pmf10, 8), 56 / 1024, 1e-12, "P(8+ heads in 10) = 56/1024");
near(api.probAtLeast(api.binomialPmf(20, 0.5), 14), 0.0577, 0.0005, "P(14+ in 20) ~5.77%");
eq(api.binomialPmf(5, 0)[0], 1, "p=0 always 0 heads");
eq(api.binomialPmf(5, 1)[5], 1, "p=1 always all heads");
near(api.binomialPmf(100, 0.5)[50], 0.0795892, 1e-6, "P(50/100) known value");
const pmfBias = api.binomialPmf(10, 0.9);
ok(pmfBias[9] > pmfBias[5], "biased coin peaks near 9");

// --- streaks (exact DP) ---
near(api.streakProb(5, 5, 0.5), 1 / 32, 1e-12, "5 heads in 5 flips = 1/32");
near(api.streakProb(3, 2, 0.5), 3 / 8, 1e-12, "HH somewhere in 3 flips = 3/8");
eq(api.streakProb(4, 5, 0.5), 0, "streak longer than flips impossible");
near(api.streakProb(20, 5, 0.5), 0.2499, 0.001, "run of 5 in 20 flips ~25%");
ok(api.streakProb(100, 5, 0.5) > 0.8, "run of 5 in 100 flips is likely");
ok(api.streakProb(20, 6, 0.5) < api.streakProb(20, 5, 0.5), "longer streak rarer");

// --- cards / hypergeometric ---
eq(api.chooseBig(52, 5), 2598960n, "C(52,5) = 2,598,960 poker hands");
eq(api.chooseBig(52, 0), 1n, "C(52,0) = 1");
eq(api.chooseBig(5, 7), 0n, "choose more than available = 0");
const aces5 = api.hypergeometric(52, 4, 5);
near(aces5.atLeastOne, 0.34116, 0.0001, "at least one ace in 5 cards ~34.1%");
near(aces5.expected, 5 * 4 / 52, 1e-12, "expected aces = 20/52");
near(aces5.rows.reduce((s, r) => s + r.prob, 0), 1, 1e-12, "hypergeometric sums to 1");
const oneCard = api.hypergeometric(52, 4, 1);
near(oneCard.atLeastOne, 4 / 52, 1e-12, "one card: ace = 4/52");
const wholeDeck = api.hypergeometric(52, 4, 52);
eq(wholeDeck.atLeastOne, 1, "whole deck certainly has an ace");
eq(wholeDeck.expected, 4, "whole deck has exactly 4 aces expected");
const red5 = api.hypergeometric(52, 26, 5);
near(red5.expected, 2.5, 1e-12, "expected reds in 5 = 2.5");
near((red5.rows.find(r => r.k === 5) || {}).prob, 65780 / 2598960, 1e-9, "all 5 red exact count");

// --- birthday paradox ---
eq(api.birthdayProb(1), 0, "one person cannot match");
near(api.birthdayProb(23), 0.5073, 0.0005, "23 people = 50.7%");
near(api.birthdayProb(57), 0.9901, 0.0005, "57 people = 99.0%");
near(api.birthdayProb(70), 0.9992, 0.0005, "70 people = 99.92%");
eq(api.birthdayProb(366), 1, "366 people guarantee a match");
eq(api.peopleForProb(0.5), 23, "23 people for 50%");
eq(api.peopleForProb(0.99), 57, "57 people for 99%");
ok(api.birthdayProb(30) > api.birthdayProb(23), "more people, more matches");
const bSim = api.simulateBirthdays(23, 20000, api.mulberry32(7));
near(bSim, api.birthdayProb(23), 0.02, "simulated rooms agree with exact: " + bSim.toFixed(3));

// --- expected value / fair price ---
near(api.expectedValue([{ prob: 1 / 6, payoff: 5 }, { prob: 5 / 6, payoff: 0 }]), 5 / 6, 1e-12, "EV of dice game = 5/6");
const g = api.gameAnalysis(100 / 6, 5, 1);
near(g.ev, 5 / 6, 1e-9, "game EV $0.833");
near(g.edge, 1 / 6, 1e-9, "house edge 16.7% at $1");
near(g.after100, -16.667, 0.01, "100 plays expect -$16.67");
const fair = api.gameAnalysis(50, 2, 1);
near(fair.netPerPlay, 0, 1e-12, "coin game at fair price breaks even");
near(fair.edge, 0, 1e-12, "no edge at fair price");
const good = api.gameAnalysis(50, 3, 1);
ok(good.netPerPlay > 0 && good.edge < 0, "player-advantage game detected");
eq(api.gameAnalysis(0, 100, 1).ev, 0, "impossible win has EV 0");

// --- at-least-one / waiting ---
near(api.atLeastOneIn(1 / 6, 6), 1 - Math.pow(5 / 6, 6), 1e-12, "six in 6 rolls ~66.5%");
near(api.atLeastOneIn(0.5, 1), 0.5, 1e-12, "one try");
eq(api.expectedWait(1 / 6), 6, "expected wait for a six = 6 rolls");
eq(api.expectedWait(0), Infinity, "impossible event waits forever");

// --- quiz integrity over seeds ---
for (let seed = 1; seed <= 50; seed++) {
  const quiz = api.makeQuiz(seed);
  eq(quiz.length, api.QUIZ_FACTS.length, "quiz length seed " + seed);
  for (const item of quiz) {
    ok(item.a >= 0 && item.a < item.opts.length, "answer index valid seed " + seed);
    eq(new Set(item.opts).size, item.opts.length, "options unique seed " + seed);
  }
}
// quiz answers match the facts the core computes
near(api.birthdayProb(23), 0.5073, 0.001, "quiz birthday fact true");
near(api.hypergeometric(52, 4, 5).atLeastOne, 0.341, 0.001, "quiz ace fact true");

// --- UI wiring: every id the script touches exists in the page ---
const ids = [...html.matchAll(/\$\("([A-Za-z0-9]+)"\)/g)].map(m => m[1]);
for (const id of new Set(ids)) ok(html.includes(`id="${id}"`), "element exists: " + id);
ok(!/https?:\/\/(?!adin-company\.netlify\.app)/.test(html.replace(/<!--[\s\S]*?-->/g, "")), "no external requests (offline)");

console.log(`\n${pass}/${pass + fail} tests passed`);
process.exit(fail ? 1 : 0);
