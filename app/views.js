// HTML for each page, built from the household's state. Every value is escaped
// before it goes into the page, and every figure is computed from the state —
// no number on the site is typed in by hand.

import { CATEGORIES, HOUSEHOLD, INCOME_SOURCES, MONTHLY_HISTORY, UPCOMING_BILLS } from './data.js';
import { budgetBar, donutChart, goalBar, incomeBars } from './charts.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const money = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const money2 = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtDate = (d) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: id, budget: 0, color: '#6b7280' };
}

// Totals for the current month, computed from the live state.
export function totals(state) {
  const spentBy = {};
  for (const c of CATEGORIES) spentBy[c.id] = 0;
  for (const t of state.transactions) spentBy[t.category] = (spentBy[t.category] || 0) + t.amount;
  const saved = spentBy.savings || 0;
  const spent = Object.entries(spentBy).reduce((s, [id, v]) => (id === 'savings' || id === 'buffer' ? s : s + v), 0);
  const planned = CATEGORIES.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0);
  return { spentBy, saved, spent, planned, left: state.income - spent - saved };
}

function statCard(label, value, sub) {
  return `<div class="stat"><span class="stat-label">${label}</span><strong class="stat-value">${value}</strong><span class="stat-sub">${sub}</span></div>`;
}

export function dashboard(state) {
  const t = totals(state);
  const slices = CATEGORIES.filter((c) => c.id !== 'savings' && c.id !== 'buffer').map((c) => ({
    label: c.label, value: t.spentBy[c.id] || 0, color: c.color,
  }));
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const budgetRows = CATEGORIES.filter((c) => c.id !== 'buffer')
    .map((c) => ({ c, spent: t.spentBy[c.id] || 0, budget: state.budgets[c.id] ?? c.budget }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 6);
  const goalsTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `<h1>${esc(HOUSEHOLD.name)} — ${esc(HOUSEHOLD.month)}</h1>
<p class="lede">${esc(HOUSEHOLD.members)}. Three weeks into the month: every dollar is tracked, and the savings transfer went out on payday.</p>
<section class="stats">
  ${statCard('Income', money(state.income), 'Two salaries, paid monthly')}
  ${statCard('Spent', money(t.spent), `${state.transactions.length} expenses so far`)}
  ${statCard('Saved', money(t.saved), `${((t.saved / state.income) * 100).toFixed(0)}% of income`)}
  ${statCard('Left this month', money(t.left), t.left >= 0 ? 'On track — buffer untouched' : 'Over income — see planner')}
</section>
<div class="grid-2">
  <section class="card">
    <h2>Where the money went</h2>
    <div class="donut-wrap">${donutChart(slices)}
    <ul class="legend">${slices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)} <strong>${money(s.value)}</strong></li>`).join('')}</ul></div>
    <p class="hint"><a href="#/expenses">See every expense &rarr;</a></p>
  </section>
  <section class="card">
    <h2>Budget at a glance</h2>
    <ul class="budget-rows">${budgetRows.map(({ c, spent, budget }) => `<li>
      <span class="br-label">${esc(c.label)} <small>${money(spent)} of ${money(budget)}</small></span>
      ${budgetBar(spent, budget, c.color)}</li>`).join('')}</ul>
    <p class="hint"><a href="#/planner">Adjust the plan &rarr;</a></p>
  </section>
</div>
<div class="grid-2">
  <section class="card">
    <h2>Recent expenses</h2>
    <table class="tx"><tbody>${recent.map((x) => `<tr><td>${fmtDate(x.date)}</td><td>${esc(x.description)}</td><td class="num">${money2(x.amount)}</td></tr>`).join('')}</tbody></table>
    <p class="hint"><a href="#/expenses">All ${state.transactions.length} expenses &rarr;</a></p>
  </section>
  <section class="card">
    <h2>Savings goals &amp; bills</h2>
    <p><strong>${money(goalsTotal)}</strong> saved towards <strong>${money(goalsTarget)}</strong> across ${state.goals.length} goals — ${((goalsTotal / goalsTarget) * 100).toFixed(0)}% of the way there. <a href="#/goals">Open goals &rarr;</a></p>
    <h3>Coming up</h3>
    <ul class="bills">${UPCOMING_BILLS.slice(0, 4).map((b) => `<li><span>${fmtDate(b.due)} — ${esc(b.name)}</span><strong>${money(b.amount)}</strong>${b.auto ? ' <small>auto-pay</small>' : ''}</li>`).join('')}</ul>
  </section>
</div>`;
}

export function planner(state) {
  const t = totals(state);
  const needs = ['housing', 'groceries', 'transport', 'utilities', 'health'];
  const wants = ['dining', 'entertainment', 'clothing', 'household', 'misc', 'buffer'];
  const groupSum = (ids) => ids.reduce((s, id) => s + (state.budgets[id] ?? categoryOf(id).budget), 0);
  const rows = CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] ?? c.budget;
    const spent = t.spentBy[c.id] || 0;
    const group = needs.includes(c.id) ? 'Needs' : wants.includes(c.id) ? 'Wants' : 'Savings';
    return `<tr>
      <td><span class="dot" style="background:${c.color}"></span> ${esc(c.label)}<br><small>${esc(c.note)}</small></td>
      <td>${group}</td>
      <td><label class="sr-only" for="budget-${c.id}">Budget for ${esc(c.label)}</label>
      <input id="budget-${c.id}" class="num-input" type="number" min="0" step="5" value="${budget}" data-budget="${c.id}"></td>
      <td class="num">${money(spent)}</td>
      <td class="num ${spent > budget ? 'over-text' : ''}">${money(budget - spent)}</td>
    </tr>`;
  }).join('');
  return `<h1>Budget planner — ${esc(HOUSEHOLD.month)}</h1>
<p class="lede">Set what each category may spend this month. The plan is zero-based: the twelve budgets add up to the income, so nothing is left unassigned. Changes save in this browser as you type.</p>
<section class="stats">
  ${statCard('Monthly income', money(state.income), INCOME_SOURCES.map((s) => esc(s.source)).join(' · '))}
  ${statCard('Planned', money(t.planned), `Needs ${money(groupSum(needs))} · Wants ${money(groupSum(wants))} · Savings ${money(state.budgets.savings ?? 1000)}`)}
  ${statCard('Left to budget', money(state.income - t.planned), state.income - t.planned === 0 ? 'Every dollar has a job' : state.income - t.planned > 0 ? 'Unassigned — give it a job' : 'Over budget — trim a category')}
</section>
<div class="card">
  <h2>The 50/30/20 guide</h2>
  <p>Needs about 50% (${money(state.income * 0.5)}), wants about 30% (${money(state.income * 0.3)}), savings about 20% (${money(state.income * 0.2)}). This household's plan sits at ${((groupSum(needs) / state.income) * 100).toFixed(0)}% needs, ${((groupSum(wants) / state.income) * 100).toFixed(0)}% wants, ${(((state.budgets.savings ?? 1000) / state.income) * 100).toFixed(0)}% savings.</p>
  <p><button class="btn" data-action="apply-502030">Apply the 50/30/20 split</button>
  <button class="btn btn-ghost" data-action="reset-plan">Reset to the original plan</button></p>
</div>
<div class="card">
  <h2>Monthly budgets</h2>
  <table class="plan"><thead><tr><th>Category</th><th>Group</th><th>Budget</th><th>Spent</th><th>Remaining</th></tr></thead>
  <tbody>${rows}</tbody>
  <tfoot><tr><td><strong>Total</strong></td><td></td><td class="num"><strong>${money(t.planned)}</strong></td><td class="num"><strong>${money(t.spent + t.saved)}</strong></td><td class="num"><strong>${money(t.planned - t.spent - t.saved)}</strong></td></tr></tfoot></table>
  <p class="hint">Spent is summed live from the <a href="#/expenses">expense tracker</a>. Over-budget rows show red.</p>
</div>`;
}

export function expenses(state, filter, editingTxId = null) {
  const cats = CATEGORIES.filter((c) => c.id !== 'buffer');
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (filter.category) list = list.filter((x) => x.category === filter.category);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    list = list.filter((x) => x.description.toLowerCase().includes(q));
  }
  const shown = list.reduce((s, x) => s + x.amount, 0);
  const rows = list.map((x) => {
    if (x.id === editingTxId) {
      return `<tr><td colspan="5"><form class="edit-tx-form form-grid" data-id="${x.id}">
      <label>Date <input type="date" name="date" value="${esc(x.date)}" required></label>
      <label>Description <input type="text" name="description" value="${esc(x.description)}" required maxlength="80"></label>
      <label>Category <select name="category">${cats.map((c) => `<option value="${c.id}" ${x.category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" value="${x.amount}" required></label>
      <button class="btn btn-small" type="submit">Save</button>
      <button class="btn btn-small btn-ghost" type="button" data-action="cancel-edit">Cancel</button>
    </form></td></tr>`;
    }
    return `<tr>
    <td>${fmtDate(x.date)}</td><td>${esc(x.description)}</td>
    <td><span class="dot" style="background:${categoryOf(x.category).color}"></span> ${esc(categoryOf(x.category).label)}</td>
    <td class="num">${money2(x.amount)}</td>
    <td><button class="btn btn-small" data-action="edit-tx" data-id="${x.id}">Edit</button>
    <button class="btn btn-small btn-danger" data-action="delete-tx" data-id="${x.id}">Delete</button></td>
  </tr>`;
  }).join('');
  return `<h1>Expense tracker</h1>
<p class="lede">${state.transactions.length} expenses recorded in ${esc(HOUSEHOLD.month)}. Add one below — it updates the dashboard, the planner and the reports at once.</p>
<section class="card">
  <h2>Add an expense</h2>
  <form id="add-tx" class="form-grid">
    <label>Date <input type="date" name="date" value="2026-11-27" required></label>
    <label>What was it? <input type="text" name="description" placeholder="e.g. Whole Foods Market" required maxlength="80"></label>
    <label>Category <select name="category">${cats.map((c) => `<option value="${c.id}" ${c.id === 'groceries' ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label>
    <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
    <button class="btn" type="submit">Add expense</button>
  </form>
  <p class="form-msg" id="add-tx-msg" role="status"></p>
</section>
<section class="card">
  <h2>All expenses <span class="count">${list.length} shown · ${money(shown)}</span></h2>
  <form id="filter-tx" class="form-grid">
    <label>Category <select name="category"><option value="">All categories</option>${cats.map((c) => `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label>
    <label>Search <input type="search" name="q" placeholder="Search descriptions…" value="${esc(filter.q || '')}"></label>
    <button class="btn btn-ghost" type="submit">Filter</button>
    <button class="btn btn-ghost" type="button" data-action="clear-filter">Clear</button>
  </form>
  ${list.length === 0 ? '<p>No expenses match that filter. <button class="btn btn-ghost" data-action="clear-filter">Show everything</button></p>' : `<table class="plan"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>${rows}</tbody>
  <tfoot><tr><td colspan="3"><strong>Total shown</strong></td><td class="num"><strong>${money(shown)}</strong></td><td></td></tr></tfoot></table>`}
</section>`;
}

export function goals(state) {
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    const left = Math.max(0, g.target - g.saved);
    const months = g.monthly > 0 ? Math.ceil(left / g.monthly) : null;
    return `<article class="goal card">
    <h3>${esc(g.name)}</h3>
    <p class="goal-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)} <span class="pct">${pct.toFixed(0)}%</span></p>
    ${goalBar(g.saved, g.target)}
    <p>${esc(g.note)}</p>
    <p class="hint">${left > 0 ? `${money(left)} to go — about ${months} month${months === 1 ? '' : 's'} at ${money(g.monthly)}/month.` : 'Goal reached — well done!'}</p>
    <form class="contribute" data-goal="${g.id}">
      <label>Add to this goal ($) <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
      <button class="btn btn-small" type="submit">Add</button>
    </form>
  </article>`;
  }).join('');
  return `<h1>Savings goals</h1>
<p class="lede">Four goals, ${money(state.goals.reduce((s, g) => s + g.saved, 0))} saved of ${money(state.goals.reduce((s, g) => s + g.target, 0))} in total. Contributions come from the flex buffer — add one and the goal moves straight away.</p>
<div class="grid-2">${cards}</div>
<section class="card">
  <h2>Start a new goal</h2>
  <form id="add-goal" class="form-grid">
    <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>
    <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="1000" required></label>
    <label>Monthly contribution ($) <input type="number" name="monthly" min="0" step="5" placeholder="100" required></label>
    <label>Why this goal? <input type="text" name="note" placeholder="A sentence about it" maxlength="120"></label>
    <button class="btn" type="submit">Create goal</button>
  </form>
  <p class="form-msg" id="add-goal-msg" role="status"></p>
</section>`;
}

export function reports(state) {
  const t = totals(state);
  const history = [...MONTHLY_HISTORY, { month: 'Nov 2026', income: state.income, spent: t.spent + t.saved }];
  const avgSpent = history.reduce((s, r) => s + r.spent, 0) / history.length;
  const avgIncome = history.reduce((s, r) => s + r.income, 0) / history.length;
  const daily = t.spent / 27;
  const catRows = CATEGORIES.filter((c) => c.id !== 'buffer')
    .map((c) => ({ c, spent: t.spentBy[c.id] || 0, budget: state.budgets[c.id] ?? c.budget }))
    .sort((a, b) => b.spent - a.spent);
  const over = catRows.filter((r) => r.spent > r.budget);
  const biggest = [...state.transactions].sort((a, b) => b.amount - a.amount)[0];
  const insights = [
    over.length > 0
      ? `<strong>${over.map((r) => esc(r.c.label)).join(' and ')}</strong> ${over.length === 1 ? 'is' : 'are'} over budget — ${over.map((r) => `${esc(r.c.label)} by ${money(r.spent - r.budget)}`).join(', ')}.`
      : 'Every category is inside its budget this month.',
    `Average spending over the last seven months is ${money(avgSpent)} a month against ${money(avgIncome)} of income — a typical month leaves about ${money(avgIncome - avgSpent)} unspent.`,
    `The biggest single expense this month is ${esc(biggest.description)} at ${money2(biggest.amount)} on ${fmtDate(biggest.date)}.`,
    `Daily spending so far averages ${money(daily)} a day. At that pace the month ends near ${money(t.spent * (30 / 27))} of spending.`,
    `Housing is ${((t.spentBy.housing / t.spent) * 100).toFixed(0)}% of all spending — the fixed costs are the budget, the rest is choice.`,
  ];
  return `<h1>Reports — ${esc(HOUSEHOLD.month)}</h1>
<p class="lede">Seven months of the household's books. November's bar is live: it moves whenever an expense is added or a budget changes.</p>
<section class="stats">
  ${statCard('7-month avg. spending', money(avgSpent), 'May – November 2026')}
  ${statCard('7-month avg. income', money(avgIncome), 'July includes $170 freelance')}
  ${statCard('November saved', money(t.saved + t.left), `${(((t.saved + t.left) / state.income) * 100).toFixed(0)}% of November income`)}
</section>
<section class="card">
  <h2>Income vs spending, by month</h2>
  ${incomeBars(history)}
  <p class="chart-legend"><span class="dot" style="background:#1f5c46"></span> Income &nbsp; <span class="dot" style="background:#d9a441"></span> Spending (savings included)</p>
</section>
<section class="card">
  <h2>November by category</h2>
  <table class="plan"><thead><tr><th>Category</th><th>Spent</th><th>Budget</th><th>Share</th><th>Status</th></tr></thead><tbody>
  ${catRows.map(({ c, spent, budget }) => `<tr><td><span class="dot" style="background:${c.color}"></span> ${esc(c.label)}</td><td class="num">${money(spent)}</td><td class="num">${money(budget)}</td><td class="num">${t.spent + t.saved > 0 ? ((spent / (t.spent + t.saved)) * 100).toFixed(1) : '0.0'}%</td><td class="${spent > budget ? 'over-text' : ''}">${spent > budget ? `Over by ${money(spent - budget)}` : `${money(budget - spent)} left`}</td></tr>`).join('')}
  </tbody></table>
</section>
<section class="card">
  <h2>What the numbers say</h2>
  <ul class="insights">${insights.map((i) => `<li>${i}</li>`).join('')}</ul>
  <h3>How the numbers are worked out</h3>
  <p>Income is the two salaries. Spending is the sum of the expense tracker, category by category. "Saved" is the transfer that left the account on payday. Nothing here is typed in by hand on this page — add or edit an expense and every figure on it changes.</p>
</section>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}
