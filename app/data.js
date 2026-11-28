// Seed data for the Rivera household, November 2026. Everything on the site is
// computed from these figures, so editing a budget or adding a transaction moves
// every total, chart and insight on the page. Amounts are US dollars.

export const HOUSEHOLD = {
  name: 'The Rivera Household',
  members: 'Maya & Daniel Rivera, and Leo (age 7)',
  month: 'November 2026',
  monthKey: '2026-11',
  currency: 'USD',
};

export const INCOME_SOURCES = [
  { source: 'Maya Rivera — salary (school nurse)', amount: 3400 },
  { source: 'Daniel Rivera — salary (bus driver)', amount: 2450 },
];

export const MONTHLY_INCOME = 5850;

// Monthly budget per category. The twelve budgets add up to exactly the
// monthly income: every dollar has a job (zero-based budgeting).
export const CATEGORIES = [
  { id: 'housing', label: 'Housing', budget: 1650, color: '#1f5c46', note: 'Rent, includes water' },
  { id: 'groceries', label: 'Groceries', budget: 720, color: '#2e8b6a', note: 'Weekly shop, two stores' },
  { id: 'transport', label: 'Transport', budget: 380, color: '#3a7ca5', note: 'Fuel, transit pass, parking' },
  { id: 'utilities', label: 'Utilities', budget: 290, color: '#7a5fb0', note: 'Electric, internet, mobile' },
  { id: 'dining', label: 'Dining out', budget: 220, color: '#c2703d', note: 'Restaurants and takeaway' },
  { id: 'entertainment', label: 'Entertainment', budget: 150, color: '#b8455e', note: 'Streaming, films, outings' },
  { id: 'health', label: 'Health', budget: 180, color: '#4d8a8a', note: 'Pharmacy, gym, dentist' },
  { id: 'clothing', label: 'Clothing', budget: 120, color: '#8a6d3b', note: 'Kids grow fast' },
  { id: 'household', label: 'Household', budget: 160, color: '#5b7a3a', note: 'Cleaning, repairs, odds' },
  { id: 'misc', label: 'Gifts & misc', budget: 180, color: '#6b7280', note: 'Gifts, books, surprises' },
  { id: 'savings', label: 'Savings', budget: 1000, color: '#d9a441', note: 'Moved out on payday' },
  { id: 'buffer', label: 'Flex buffer', budget: 800, color: '#9ca3af', note: 'Unspent by design' },
];

// November transactions, 1–27 November 2026. Category totals on the site are
// summed from this list, never typed in by hand.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: 'Rent — Maple Street apartment', category: 'housing', amount: 1650.0 },
  { id: 't02', date: '2026-11-01', description: 'Savings transfer to emergency fund', category: 'savings', amount: 1000.0 },
  { id: 't03', date: '2026-11-02', description: 'Whole Foods Market', category: 'groceries', amount: 86.4 },
  { id: 't04', date: '2026-11-02', description: 'Shell — fuel', category: 'transport', amount: 42.1 },
  { id: 't05', date: '2026-11-03', description: 'Netflix', category: 'entertainment', amount: 15.49 },
  { id: 't06', date: '2026-11-04', description: 'Olive Garden — family dinner', category: 'dining', amount: 68.5 },
  { id: 't07', date: '2026-11-05', description: 'Monthly transit pass', category: 'transport', amount: 120.0 },
  { id: 't08', date: '2026-11-05', description: 'CVS Pharmacy', category: 'health', amount: 34.2 },
  { id: 't09', date: '2026-11-06', description: 'Costco — weekly shop', category: 'groceries', amount: 98.4 },
  { id: 't10', date: '2026-11-07', description: 'Uber — airport run', category: 'transport', amount: 18.4 },
  { id: 't11', date: '2026-11-07', description: 'AMC — family film night', category: 'entertainment', amount: 32.0 },
  { id: 't12', date: '2026-11-08', description: 'Electric bill — October usage', category: 'utilities', amount: 118.6 },
  { id: 't13', date: '2026-11-08', description: 'Concert tickets — school fundraiser', category: 'entertainment', amount: 68.0 },
  { id: 't14', date: '2026-11-09', description: 'Whole Foods Market', category: 'groceries', amount: 73.15 },
  { id: 't15', date: '2026-11-10', description: 'Shell — fuel', category: 'transport', amount: 38.9 },
  { id: 't16', date: '2026-11-10', description: 'Mobile plan — two lines', category: 'utilities', amount: 54.0 },
  { id: 't17', date: '2026-11-11', description: 'Chipotle — lunch', category: 'dining', amount: 24.6 },
  { id: 't18', date: '2026-11-12', description: 'Internet — fibre 300', category: 'utilities', amount: 65.0 },
  { id: 't19', date: '2026-11-12', description: 'Amazon — vacuum bags, bulbs', category: 'household', amount: 42.3 },
  { id: 't20', date: '2026-11-13', description: "Trader Joe's", category: 'groceries', amount: 61.8 },
  { id: 't21', date: '2026-11-14', description: 'Sushi dinner — Maya’s birthday', category: 'dining', amount: 84.2 },
  { id: 't22', date: '2026-11-14', description: 'Parking — downtown', category: 'transport', amount: 28.0 },
  { id: 't23', date: '2026-11-15', description: 'Gym membership — monthly', category: 'health', amount: 45.0 },
  { id: 't24', date: '2026-11-15', description: 'Target — Leo’s winter coat', category: 'clothing', amount: 58.4 },
  { id: 't25', date: '2026-11-15', description: 'Birthday gift — Grandma Rosa', category: 'misc', amount: 62.0 },
  { id: 't26', date: '2026-11-16', description: 'Whole Foods Market', category: 'groceries', amount: 91.25 },
  { id: 't27', date: '2026-11-17', description: 'Uber — late shift home', category: 'transport', amount: 22.75 },
  { id: 't28', date: '2026-11-18', description: 'Water bill', category: 'utilities', amount: 52.4 },
  { id: 't29', date: '2026-11-19', description: 'Costco — weekly shop', category: 'groceries', amount: 128.6 },
  { id: 't30', date: '2026-11-20', description: 'Pizza night — takeaway', category: 'dining', amount: 38.9 },
  { id: 't31', date: '2026-11-21', description: 'Dentist — Leo’s check-up copay', category: 'health', amount: 75.0 },
  { id: 't32', date: '2026-11-21', description: 'Hardware store — tap washers', category: 'household', amount: 32.5 },
  { id: 't33', date: '2026-11-22', description: 'Shell — fuel', category: 'transport', amount: 44.15 },
  { id: 't34', date: '2026-11-22', description: 'Spotify — family plan', category: 'entertainment', amount: 11.99 },
  { id: 't35', date: '2026-11-23', description: 'H&M — Leo’s shoes', category: 'clothing', amount: 27.6 },
  { id: 't36', date: '2026-11-24', description: 'Amazon — storage boxes', category: 'household', amount: 54.7 },
  { id: 't37', date: '2026-11-25', description: 'Thanksgiving groceries', category: 'groceries', amount: 96.3 },
  { id: 't38', date: '2026-11-25', description: 'Uber Eats — Thanksgiving eve', category: 'dining', amount: 44.8 },
  { id: 't39', date: '2026-11-26', description: 'Pharmacy — flu medicine', category: 'health', amount: 49.8 },
  { id: 't40', date: '2026-11-26', description: 'Car wash', category: 'transport', amount: 15.0 },
  { id: 't41', date: '2026-11-27', description: 'Whole Foods Market', category: 'groceries', amount: 64.1 },
  { id: 't42', date: '2026-11-27', description: 'Bookshop — Leo’s bedtime books', category: 'misc', amount: 38.2 },
  { id: 't43', date: '2026-11-27', description: 'Gift — Aunt Carmen’s housewarming', category: 'misc', amount: 45.0 },
];

// Savings goals. "saved" moves when a contribution is added on the Goals page.
export const GOALS = [
  { id: 'g1', name: 'Emergency fund', saved: 8400, target: 10000, monthly: 400, note: 'Six months of rent and bills, nearly there.' },
  { id: 'g2', name: 'Family holiday — Kyoto', saved: 1850, target: 3000, monthly: 150, note: 'Flights in spring, if the fund holds.' },
  { id: 'g3', name: 'New car', saved: 6200, target: 15000, monthly: 300, note: 'Replacing the 2011 sedan before next winter.' },
  { id: 'g4', name: 'Home repairs', saved: 900, target: 2500, monthly: 100, note: 'Bathroom grout, then the back fence.' },
];

// Bills still to come this month and the first ones of December.
export const UPCOMING_BILLS = [
  { due: '2026-11-28', name: 'Credit card — minimum', amount: 210, auto: false },
  { due: '2026-12-01', name: 'Rent — December', amount: 1650, auto: true },
  { due: '2026-12-05', name: 'Electric bill — November usage', amount: 120, auto: false },
  { due: '2026-12-08', name: 'Internet — fibre 300', amount: 65, auto: true },
  { due: '2026-12-12', name: 'Car insurance — quarterly', amount: 142, auto: true },
  { due: '2026-12-15', name: 'Water bill', amount: 55, auto: false },
];

// Six months of income vs spending, for the Reports page. November's spending
// is the live total from TRANSACTIONS, so the chart always agrees with the
// dashboard; the earlier months are the household's closed books.
export const MONTHLY_HISTORY = [
  { month: 'May 2026', income: 5850, spent: 4680 },
  { month: 'Jun 2026', income: 5850, spent: 4915 },
  { month: 'Jul 2026', income: 6020, spent: 5230 },
  { month: 'Aug 2026', income: 5850, spent: 4720 },
  { month: 'Sep 2026', income: 5850, spent: 5105 },
  { month: 'Oct 2026', income: 5850, spent: 4890 },
];
