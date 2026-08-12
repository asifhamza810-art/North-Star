const now = new Date();
const daysAgo = (days) => new Date(now.getTime() - days * 86400000).toISOString();

export const SEED_DATA = {
  customers: [
    { id: 'cust_001', name: 'Ahmed Khan', email: 'ahmed@gmail.com', password: 'demo123', accountNumber: 'NS-1001-4827', balance: 250000, status: 'active', joinedAt: daysAgo(48), risk: 'Low', phone: '+92 300 1234567' },
    { id: 'cust_002', name: 'Fatima Zahra', email: 'fatima@gmail.com', password: 'demo123', accountNumber: 'NS-1002-7391', balance: 480000, status: 'active', joinedAt: daysAgo(30), risk: 'Low', phone: '+92 301 7654321' },
    { id: 'cust_003', name: 'Muhammad Bilal', email: 'bilal@gmail.com', password: 'demo123', accountNumber: 'NS-1003-2164', balance: 120000, status: 'active', joinedAt: daysAgo(18), risk: 'Medium', phone: '+92 302 5550199' },
    { id: 'cust_004', name: 'Hira Siddiqui', email: 'hira@gmail.com', password: 'demo123', accountNumber: 'NS-1004-9042', balance: 0, status: 'pending', joinedAt: daysAgo(1), risk: 'Review', phone: '+92 303 8882211' },
  ],
  employees: [
    { id: 'emp_001', name: 'Ali Raza', email: 'ali@northstar.bank', salary: 60000, role: 'employee', status: 'active', lastActive: daysAgo(0) },
    { id: 'emp_002', name: 'Sara Ahmed', email: 'sara@northstar.bank', salary: 65000, role: 'employee', status: 'active', lastActive: daysAgo(1) },
  ],
  managers: [{ id: 'mgr_001', name: 'Usman Malik', email: 'manager@northstar.bank', role: 'manager', status: 'active' }],
  transactions: [
    { id: 'txn_001', customerId: 'cust_001', type: 'deposit', amount: 50000, status: 'approved', date: daysAgo(3), reference: 'DEP-8021', note: 'Branch cash deposit', approvedBy: 'employee' },
    { id: 'txn_002', customerId: 'cust_001', type: 'withdraw', amount: 20000, status: 'pending', date: daysAgo(1), reference: 'WDR-2190', note: 'ATM withdrawal request' },
    { id: 'txn_003', customerId: 'cust_002', type: 'deposit', amount: 100000, status: 'approved', date: daysAgo(5), reference: 'DEP-7102', note: 'Salary credit', approvedBy: 'employee' },
    { id: 'txn_004', customerId: 'cust_003', type: 'donation', amount: 5000, status: 'pending', date: daysAgo(0), reference: 'DON-1108', note: 'Education fund donation' },
  ],
  loans: [
    { id: 'loan_001', customerId: 'cust_001', amount: 800000, purpose: 'Business Expansion', duration: '12 months', status: 'approved', createdAt: daysAgo(12), approvedBy: 'employee' },
    { id: 'loan_002', customerId: 'cust_001', amount: 1500000, purpose: 'Property Purchase', duration: '24 months', status: 'pending', createdAt: daysAgo(2) },
    { id: 'loan_003', customerId: 'cust_002', amount: 400000, purpose: 'Vehicle Financing', duration: '18 months', status: 'pending', createdAt: daysAgo(4) },
  ],
  goals: [
    { id: 'goal_001', customerId: 'cust_001', name: 'Emergency reserve', target: 500000, saved: 250000, due: '2026-12-31', color: 'blue' },
    { id: 'goal_002', customerId: 'cust_002', name: 'Home upgrade', target: 1200000, saved: 480000, due: '2027-06-30', color: 'violet' },
  ],
  tickets: [
    { id: 'ticket_001', customerId: 'cust_001', subject: 'Change registered phone number', category: 'Profile', priority: 'Normal', status: 'open', createdAt: daysAgo(2), messages: 1 },
    { id: 'ticket_002', customerId: 'cust_003', subject: 'Question about donation request', category: 'Transactions', priority: 'Low', status: 'resolved', createdAt: daysAgo(8), messages: 3 },
  ],
  cards: [
    { id: 'card_001', customerId: 'cust_001', tierId: 'plus', last4: '4827', type: 'Northstar Plus', status: 'active', issuedAt: daysAgo(48), dailyLimit: 75000, online: true, contactless: true },
    { id: 'card_002', customerId: 'cust_002', tierId: 'premium', last4: '7391', type: 'Northstar Premium', status: 'active', issuedAt: daysAgo(30), dailyLimit: 150000, online: true, contactless: true },
  ],
  cardApplications: [
    { id: 'cardapp_001', customerId: 'cust_003', tierId: 'standard', status: 'pending', createdAt: daysAgo(1), note: 'Everyday spending card requested.', reviewedBy: null, reviewedAt: null },
  ],
  notifications: [
    { id: 'notice_001', role: 'employee', title: 'New account awaiting review', body: 'Hira Siddiqui submitted a new account application.', createdAt: daysAgo(1), read: false, tone: 'warning' },
    { id: 'notice_002', role: 'customer', customerId: 'cust_001', title: 'Statement ready', body: 'Your monthly statement is ready to review.', createdAt: daysAgo(2), read: false, tone: 'info' },
  ],
  bills: [
    { id: 'bill_001', customerId: 'cust_001', merchant: 'K-Electric', category: 'Utilities', amount: 8200, dueDate: '2026-08-18', autopay: false, status: 'due', icon: 'bolt' },
    { id: 'bill_002', customerId: 'cust_001', merchant: 'Northstar Mobile', category: 'Mobile', amount: 2400, dueDate: '2026-08-22', autopay: true, status: 'scheduled', icon: 'phone' },
    { id: 'bill_003', customerId: 'cust_001', merchant: 'Streamline Fiber', category: 'Internet', amount: 4900, dueDate: '2026-08-28', autopay: false, status: 'due', icon: 'wifi' },
    { id: 'bill_004', customerId: 'cust_002', merchant: 'Metro Gas', category: 'Utilities', amount: 6100, dueDate: '2026-08-20', autopay: true, status: 'scheduled', icon: 'flame' },
  ],
  beneficiaries: [
    { id: 'bene_001', customerId: 'cust_001', name: 'Fatima Zahra', accountNumber: 'NS-1002-7391', bank: 'Northstar Banking', trusted: true, createdAt: daysAgo(14) },
  ],
  disputes: [
    { id: 'dispute_001', customerId: 'cust_001', transactionId: 'txn_001', subject: 'Deposit amount needs review', reason: 'Amount differs from my receipt', status: 'open', createdAt: daysAgo(1), reference: 'DSP-4401' },
  ],
  preferences: {
    cust_001: { loginAlerts: true, transactionAlerts: true, biometricUnlock: false, marketing: false },
    cust_002: { loginAlerts: true, transactionAlerts: true, biometricUnlock: true, marketing: false },
  },
};

export const clone = (value) => JSON.parse(JSON.stringify(value));

const normalizeDb = (raw = {}) => {
  const base = {
    ...clone(SEED_DATA),
    ...raw,
    bills: raw.bills || clone(SEED_DATA.bills),
    beneficiaries: raw.beneficiaries || clone(SEED_DATA.beneficiaries),
    disputes: raw.disputes || clone(SEED_DATA.disputes),
    cardApplications: raw.cardApplications || clone(SEED_DATA.cardApplications),
    preferences: { ...clone(SEED_DATA.preferences), ...(raw.preferences || {}) },
  };
  const legacyTier = (card) => card.tierId || (String(card.type || '').toLowerCase().includes('signature') ? 'premium' : String(card.type || '').toLowerCase().includes('platinum') ? 'plus' : 'standard');
  base.cards = (base.cards || []).map((card) => {
    const tierId = legacyTier(card);
    const tierLimits = { standard: 25000, plus: 75000, premium: 150000, elite: 300000 };
    const tierNames = { standard: 'Northstar Essential', plus: 'Northstar Plus', premium: 'Northstar Premium', elite: 'Northstar Reserve' };
    return { ...card, tierId, type: tierNames[tierId] || card.type || 'Northstar Essential', dailyLimit: tierLimits[tierId] || card.dailyLimit || 25000, issuedAt: card.issuedAt || base.customers.find((customer) => customer.id === card.customerId)?.joinedAt || new Date().toISOString() };
  });
  return base;
};

export const initLocalStore = () => {
  if (!localStorage.getItem('northstar_banking_db')) {
    localStorage.setItem('northstar_banking_db', JSON.stringify(SEED_DATA));
  }
};

export const getLocalDb = () => {
  initLocalStore();
  try {
    return normalizeDb(JSON.parse(localStorage.getItem('northstar_banking_db')) || clone(SEED_DATA));
  } catch {
    const fresh = clone(SEED_DATA);
    localStorage.setItem('northstar_banking_db', JSON.stringify(fresh));
    return normalizeDb(fresh);
  }
};

export const saveLocalDb = (db) => {
  localStorage.setItem('northstar_banking_db', JSON.stringify(db));
  return db;
};

export const resetLocalDb = () => {
  const fresh = clone(SEED_DATA);
  saveLocalDb(fresh);
  return fresh;
};

export const createId = (prefix) => `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
