# HomeLedger

[![Competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/encoderrrr/household-budget-26nov/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/encoderrrr/household-budget-26nov/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

**HomeLedger** is an original household budget site for the Rivera family — a working budget for a real month, November 2026. It is a make.fun entry for the [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) competition.

## What it is

A static site that runs entirely offline in a browser, on desktop and on a phone. Five sections, each reached by a link in the header:

- **Dashboard** — the month at a glance: income $5,850, spent $3,922.48, saved $1,000, $927.52 left; a donut of spending by category, budget bars, the latest expenses, savings progress and upcoming bills.
- **Budget planner** — a zero-based plan: twelve category budgets that add up to exactly the income. Edit any budget and the totals move; a 50/30/20 preset and a reset button are included.
- **Expense tracker** — all 43 November expenses, with an add form, inline edit and delete, category filter and search. Every change updates the dashboard, planner and reports at once.
- **Savings goals** — four goals ($17,550 saved of $30,500 in total) with progress bars, a contribution form on each card and a form to start a new goal.
- **Reports** — income vs spending for seven months, November broken down by category, and five insights computed from the live figures.

Every chart is drawn by the site's own SVG code (`app/charts.js`); there are no libraries, no build step and no network request. State is kept in the browser's local storage, seeded from `app/data.js`.

## Figures

The household: Maya Rivera (school nurse, $3,400/month) and Daniel Rivera (bus driver, $2,450/month), and their son Leo, age 7. November's 43 transactions are listed in full on the Expense tracker page — rent, groceries, fuel, bills, meals, gifts — and every total on the site is summed from that list, never typed in by hand. Two categories are over budget this month (dining out by $41, health by $24), and the planner shows it in red.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Open http://localhost:8080 in a browser, or open `app/index.html` directly — the site needs no server at all.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. Screenshots are real renders of the site in Chromium (desktop 1280×800 and phone 390×844), listed in `shots.json`.
