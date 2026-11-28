// HomeLedger — router, state and interactions.
//
// Routes (hash-based, so the site works from plain files):
//   #/            dashboard
//   #/planner    budget planner
//   #/expenses   expense tracker
//   #/goals      savings goals
//   #/reports    reports
//
// State lives in localStorage under homeledger-v1 and starts from the seed
// data in data.js; every edit on the site writes back there, so the figures
// a visitor changes are the figures the site keeps.

import { CATEGORIES, GOALS, TRANSACTIONS } from './data.js';
import { dashboard, expenses, goals, missing, planner, reports } from './views.js';

const STORE_KEY = 'homeledger-v1';
const app = document.getElementById('app');

const seedBudgets = () => Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget]));

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.transactions) && saved.budgets && Array.isArray(saved.goals)) {
        return { income: 5850, transactions: saved.transactions, budgets: saved.budgets, goals: saved.goals };
      }
    }
  } catch {
    // Corrupt or unavailable storage: fall through to the seed data.
  }
  return { income: 5850, transactions: structuredClone(TRANSACTIONS), budgets: seedBudgets(), goals: structuredClone(GOALS) };
}

const state = loadState();
const save = () => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ transactions: state.transactions, budgets: state.budgets, goals: state.goals }));
  } catch {
    // Storage full or blocked: the page still works for this visit.
  }
};

const filter = { category: '', q: '' };
let editingTxId = null;

const FIFTY_THIRTY_TWENTY = {
  housing: 1650, groceries: 600, transport: 350, utilities: 225, health: 100,
  dining: 300, entertainment: 200, clothing: 150, household: 155, misc: 200,
  buffer: 750, savings: 1170,
};

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const [path] = hash.split('?');
  return path === '/' || path === '' ? 'dashboard' : path.slice(1);
}

function render() {
  window.__shotReady = false;
  const page = route();
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === page);
  });
  let html;
  if (page === 'dashboard') {
    document.title = 'HomeLedger — Household Budget';
    html = dashboard(state);
  } else if (page === 'planner') {
    document.title = 'Budget planner | HomeLedger';
    html = planner(state);
  } else if (page === 'expenses') {
    document.title = 'Expense tracker | HomeLedger';
    html = expenses(state, filter, editingTxId);
  } else if (page === 'goals') {
    document.title = 'Savings goals | HomeLedger';
    html = goals(state);
  } else if (page === 'reports') {
    document.title = 'Reports | HomeLedger';
    html = reports(state);
  } else {
    document.title = 'Not found | HomeLedger';
    html = missing();
  }
  app.innerHTML = html;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function money(n) {
  return `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ---- Event handling (delegation on the app root) ----

app.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  if (form.id === 'add-tx') {
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    state.transactions.push({
      id: `t${Date.now()}`,
      date: String(data.get('date') || '2026-11-27'),
      description: String(data.get('description')).trim(),
      category: String(data.get('category')),
      amount: Math.round(amount * 100) / 100,
    });
    save();
    render();
    const msg = document.getElementById('add-tx-msg');
    if (msg) msg.textContent = `Added ${money(amount)} — totals updated everywhere.`;
  } else if (form.id === 'filter-tx') {
    const data = new FormData(form);
    filter.category = String(data.get('category') || '');
    filter.q = String(data.get('q') || '').trim();
    render();
  } else if (form.id === 'add-goal') {
    const data = new FormData(form);
    state.goals.push({
      id: `g${Date.now()}`,
      name: String(data.get('name')).trim(),
      saved: 0,
      target: Number(data.get('target')),
      monthly: Number(data.get('monthly')),
      note: String(data.get('note') || '').trim() || 'A new goal — contributions start now.',
    });
    save();
    render();
    const msg = document.getElementById('add-goal-msg');
    if (msg) msg.textContent = 'Goal created — add the first contribution below it.';
  } else if (form.classList.contains('contribute')) {
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    if (goal && Number.isFinite(amount) && amount > 0) {
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      save();
      render();
    }
  } else if (form.classList.contains('edit-tx-form')) {
    const data = new FormData(form);
    const tx = state.transactions.find((x) => x.id === form.dataset.id);
    const amount = Number(data.get('amount'));
    if (tx && Number.isFinite(amount) && amount > 0) {
      tx.date = String(data.get('date'));
      tx.description = String(data.get('description')).trim();
      tx.category = String(data.get('category'));
      tx.amount = Math.round(amount * 100) / 100;
    }
    editingTxId = null;
    save();
    render();
  }
});

app.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'apply-502030') {
    state.budgets = { ...FIFTY_THIRTY_TWENTY };
    save();
    render();
  } else if (action === 'reset-plan') {
    state.budgets = seedBudgets();
    save();
    render();
  } else if (action === 'clear-filter') {
    filter.category = '';
    filter.q = '';
    editingTxId = null;
    render();
  } else if (action === 'delete-tx') {
    const tx = state.transactions.find((x) => x.id === btn.dataset.id);
    state.transactions = state.transactions.filter((x) => x.id !== btn.dataset.id);
    if (editingTxId === btn.dataset.id) editingTxId = null;
    save();
    render();
    const msg = document.getElementById('add-tx-msg');
    if (msg && tx) msg.textContent = `Deleted “${tx.description}” (${money(tx.amount)}).`;
  } else if (action === 'edit-tx') {
    editingTxId = btn.dataset.id;
    render();
    const input = app.querySelector('.edit-tx-form input[name="description"]');
    if (input) input.focus();
  } else if (action === 'cancel-edit') {
    editingTxId = null;
    render();
  }
});

// Budget inputs save as they change.
app.addEventListener('change', (event) => {
  const input = event.target;
  if (input.matches('[data-budget]')) {
    const value = Number(input.value);
    if (Number.isFinite(value) && value >= 0) {
      state.budgets[input.dataset.budget] = Math.round(value);
      save();
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
