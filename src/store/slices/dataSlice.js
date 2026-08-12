import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ACCOUNT_STATUS, CARD_COOLDOWN_DAYS, getCardTier, REQUEST_STATUS, TRANSACTION_TYPES } from '../../utils/constants';
import { createId, getLocalDb, saveLocalDb } from '../../api/localStore';

const sync = () => getLocalDb();

export const loadData = createAsyncThunk('data/loadData', async () => sync());

export const createCustomerRequest = createAsyncThunk(
  'data/createCustomerRequest',
  async (payload, { rejectWithValue }) => {
    const db = sync();
    const email = payload.email.trim().toLowerCase();
    if (db.customers.some((customer) => customer.email.toLowerCase() === email)) {
      return rejectWithValue('An account with this email already exists.');
    }
    const record = {
      id: createId('cust'),
      name: payload.name.trim(),
      email,
      password: payload.password,
      accountNumber: `NS-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
      balance: 0,
      status: ACCOUNT_STATUS.PENDING,
      joinedAt: new Date().toISOString(),
      risk: 'Review',
      phone: payload.phone || '',
    };
    db.customers.unshift(record);
    db.notifications.unshift({
      id: createId('notice'),
      role: 'employee',
      title: 'New account awaiting review',
      body: `${record.name} submitted a new account application.`,
      createdAt: new Date().toISOString(),
      read: false,
      tone: 'warning',
    });
    saveLocalDb(db);
    return { db, record };
  },
);

export const reviewCustomerAccount = createAsyncThunk(
  'data/reviewCustomerAccount',
  async ({ id, status, reviewerRole }, { rejectWithValue }) => {
    if (reviewerRole !== 'employee') return rejectWithValue('Only an employee can approve or reject new customer accounts.');
    if (![ACCOUNT_STATUS.ACTIVE, ACCOUNT_STATUS.REJECTED].includes(status)) return rejectWithValue('Invalid account review decision.');
    const db = sync();
    const customer = db.customers.find((item) => item.id === id);
    if (!customer) return rejectWithValue('Customer application not found.');
    if (customer.status !== ACCOUNT_STATUS.PENDING) return rejectWithValue('This application has already been reviewed.');
    customer.status = status;
    customer.reviewedAt = new Date().toISOString();
    customer.reviewedBy = reviewerRole;
    db.notifications.unshift({
      id: createId('notice'),
      role: 'customer',
      customerId: customer.id,
      title: status === ACCOUNT_STATUS.ACTIVE ? 'Account approved' : 'Account application update',
      body: status === ACCOUNT_STATUS.ACTIVE ? 'Your Northstar account is now ready to use.' : 'Please contact support regarding your account application.',
      createdAt: new Date().toISOString(),
      read: false,
      tone: status === ACCOUNT_STATUS.ACTIVE ? 'success' : 'warning',
    });
    saveLocalDb(db);
    return db;
  },
);

export const submitTransaction = createAsyncThunk(
  'data/submitTransaction',
  async ({ customerId, type, amount, recipientAccount, note }, { rejectWithValue }) => {
    const value = Number(amount);
    const db = sync();
    const customer = db.customers.find((item) => item.id === customerId);
    if (!customer || customer.status !== ACCOUNT_STATUS.ACTIVE) return rejectWithValue('Only an active customer can submit a transaction.');
    if (!Number.isFinite(value) || value <= 0) return rejectWithValue('Enter a valid positive amount.');
    if (![TRANSACTION_TYPES.DEPOSIT, TRANSACTION_TYPES.WITHDRAW, TRANSACTION_TYPES.TRANSFER, TRANSACTION_TYPES.DONATION].includes(type)) return rejectWithValue('Select a valid transaction type.');
    if ((type === TRANSACTION_TYPES.WITHDRAW || type === TRANSACTION_TYPES.DONATION || type === TRANSACTION_TYPES.TRANSFER) && customer.balance < value) return rejectWithValue('This request exceeds the available balance.');
    let recipient = null;
    if (type === TRANSACTION_TYPES.TRANSFER) {
      recipient = db.customers.find((item) => item.accountNumber.toLowerCase() === String(recipientAccount || '').trim().toLowerCase() && item.id !== customerId);
      if (!recipient) return rejectWithValue('Recipient account number was not found.');
      if (recipient.status !== ACCOUNT_STATUS.ACTIVE) return rejectWithValue('Transfers can only be sent to an active account.');
    }
    const record = {
      id: createId('txn'),
      customerId,
      recipientId: recipient?.id || null,
      type,
      amount: value,
      status: REQUEST_STATUS.PENDING,
      date: new Date().toISOString(),
      reference: `${type.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      note: note || '',
    };
    db.transactions.unshift(record);
    saveLocalDb(db);
    return db;
  },
);

export const reviewTransaction = createAsyncThunk(
  'data/reviewTransaction',
  async ({ id, status, reviewerRole }, { rejectWithValue }) => {
    if (!['employee', 'manager'].includes(reviewerRole)) return rejectWithValue('Only staff can review transaction requests.');
    const db = sync();
    const transaction = db.transactions.find((item) => item.id === id);
    if (!transaction || transaction.status !== REQUEST_STATUS.PENDING) return rejectWithValue('This transaction is no longer pending.');
    const customer = db.customers.find((item) => item.id === transaction.customerId);
    if (!customer) return rejectWithValue('Customer account not found.');
    if (status === REQUEST_STATUS.APPROVED) {
      if ([TRANSACTION_TYPES.WITHDRAW, TRANSACTION_TYPES.DONATION, TRANSACTION_TYPES.TRANSFER].includes(transaction.type) && customer.balance < transaction.amount) {
        return rejectWithValue('Approval blocked because the customer balance is no longer sufficient.');
      }
      if (transaction.type === TRANSACTION_TYPES.DEPOSIT) customer.balance += transaction.amount;
      if ([TRANSACTION_TYPES.WITHDRAW, TRANSACTION_TYPES.DONATION, TRANSACTION_TYPES.TRANSFER].includes(transaction.type)) customer.balance -= transaction.amount;
      if (transaction.type === TRANSACTION_TYPES.TRANSFER) {
        const recipient = db.customers.find((item) => item.id === transaction.recipientId);
        if (!recipient) return rejectWithValue('Transfer recipient is no longer available.');
        recipient.balance += transaction.amount;
      }
      transaction.approvedBy = reviewerRole;
    }
    transaction.status = status;
    transaction.reviewedAt = new Date().toISOString();
    saveLocalDb(db);
    return db;
  },
);

export const submitLoan = createAsyncThunk(
  'data/submitLoan',
  async ({ customerId, amount, purpose, duration, notes }, { rejectWithValue }) => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0 || !purpose || !duration) return rejectWithValue('Enter an amount, purpose, and duration.');
    const db = sync();
    const record = { id: createId('loan'), customerId, amount: value, purpose, duration, notes: notes || '', status: REQUEST_STATUS.PENDING, createdAt: new Date().toISOString() };
    db.loans.unshift(record);
    saveLocalDb(db);
    return db;
  },
);

export const reviewLoan = createAsyncThunk(
  'data/reviewLoan',
  async ({ id, status, reviewerRole }, { rejectWithValue }) => {
    if (!['employee', 'manager'].includes(reviewerRole)) return rejectWithValue('Only staff can review loan requests.');
    const db = sync();
    const loan = db.loans.find((item) => item.id === id);
    if (!loan || loan.status !== REQUEST_STATUS.PENDING) return rejectWithValue('This loan request is no longer pending.');
    if (loan.amount > 1000000 && reviewerRole !== 'manager') return rejectWithValue('Loans above PKR 1,000,000 require manager approval.');
    if (status === REQUEST_STATUS.APPROVED) {
      const customer = db.customers.find((item) => item.id === loan.customerId);
      if (!customer) return rejectWithValue('Customer account not found.');
      customer.balance += loan.amount;
      loan.approvedBy = reviewerRole;
    }
    loan.status = status;
    loan.reviewedAt = new Date().toISOString();
    saveLocalDb(db);
    return db;
  },
);

export const createGoal = createAsyncThunk('data/createGoal', async ({ customerId, name, target, due, color }, { rejectWithValue }) => {
  if (!name || Number(target) <= 0) return rejectWithValue('Add a goal name and a positive target.');
  const db = sync();
  db.goals.unshift({ id: createId('goal'), customerId, name, target: Number(target), saved: 0, due, color: color || 'blue' });
  saveLocalDb(db);
  return db;
});

export const addGoalFunds = createAsyncThunk('data/addGoalFunds', async ({ id, customerId, amount }, { rejectWithValue }) => {
  const value = Number(amount);
  const db = sync();
  const customer = db.customers.find((item) => item.id === customerId);
  const goal = db.goals.find((item) => item.id === id && item.customerId === customerId);
  if (!goal || !customer) return rejectWithValue('Goal not found.');
  if (!Number.isFinite(value) || value <= 0 || customer.balance < value) return rejectWithValue('Enter a valid amount within your available balance.');
  customer.balance -= value;
  goal.saved += value;
  saveLocalDb(db);
  return db;
});

export const createTicket = createAsyncThunk('data/createTicket', async ({ customerId, subject, category, priority }, { rejectWithValue }) => {
  if (!subject.trim()) return rejectWithValue('Tell us what you need help with.');
  const db = sync();
  db.tickets.unshift({ id: createId('ticket'), customerId, subject: subject.trim(), category, priority, status: 'open', createdAt: new Date().toISOString(), messages: 1 });
  saveLocalDb(db);
  return db;
});

export const applyForCard = createAsyncThunk('data/applyForCard', async ({ customerId, tierId, note }, { rejectWithValue }) => {
  const db = sync();
  const customer = db.customers.find((item) => item.id === customerId);
  const tier = getCardTier(tierId);
  if (tier.id !== tierId) return rejectWithValue('Select a valid Northstar card tier.');
  if (!customer || customer.status !== ACCOUNT_STATUS.ACTIVE) return rejectWithValue('Only an active customer can apply for a card.');
  if (customer.balance < tier.minBalance) return rejectWithValue(`${tier.name} requires an available balance of at least PKR ${tier.minBalance.toLocaleString()}.`);
  if (db.cardApplications.some((application) => application.customerId === customerId && application.status === 'pending')) return rejectWithValue('You already have a card application waiting for staff review.');
  const lastCardEvent = [...db.cards.filter((card) => card.customerId === customerId), ...db.cardApplications.filter((application) => application.customerId === customerId && application.status === 'approved')].sort((a, b) => new Date(b.issuedAt || b.reviewedAt || b.createdAt) - new Date(a.issuedAt || a.reviewedAt || a.createdAt))[0];
  if (lastCardEvent) {
    const elapsedDays = (Date.now() - new Date(lastCardEvent.issuedAt || lastCardEvent.reviewedAt || lastCardEvent.createdAt).getTime()) / 86400000;
    if (elapsedDays < CARD_COOLDOWN_DAYS) return rejectWithValue(`Your next card window opens in ${Math.ceil(CARD_COOLDOWN_DAYS - elapsedDays)} days.`);
  }
  const application = { id: createId('cardapp'), customerId, tierId: tier.id, status: REQUEST_STATUS.PENDING, createdAt: new Date().toISOString(), note: note?.trim() || '', reviewedBy: null, reviewedAt: null };
  db.cardApplications.unshift(application);
  db.notifications.unshift({ id: createId('notice'), role: 'employee', title: 'Card application awaiting review', body: `${customer.name} requested a ${tier.name} card.`, createdAt: new Date().toISOString(), read: false, tone: 'warning' });
  if (tier.requiresManager) db.notifications.unshift({ id: createId('notice'), role: 'manager', title: 'Manager card approval required', body: `${customer.name} requested a ${tier.name} card.`, createdAt: new Date().toISOString(), read: false, tone: 'warning' });
  saveLocalDb(db);
  return db;
});

export const reviewCardApplication = createAsyncThunk('data/reviewCardApplication', async ({ id, status, reviewerRole }, { rejectWithValue }) => {
  if (!['employee', 'manager'].includes(reviewerRole)) return rejectWithValue('Only staff can review card applications.');
  const db = sync();
  const application = db.cardApplications.find((item) => item.id === id);
  if (!application || application.status !== REQUEST_STATUS.PENDING) return rejectWithValue('This card application is no longer pending.');
  const tier = getCardTier(application.tierId);
  const customer = db.customers.find((item) => item.id === application.customerId);
  if (!customer) return rejectWithValue('Customer account not found.');
  if (tier.requiresManager && reviewerRole !== 'manager') return rejectWithValue(`${tier.name} applications require manager approval.`);
  if (![REQUEST_STATUS.APPROVED, REQUEST_STATUS.REJECTED].includes(status)) return rejectWithValue('Invalid card application decision.');
  if (status === REQUEST_STATUS.APPROVED) {
    if (customer.balance < tier.minBalance) return rejectWithValue('Approval blocked because the customer no longer meets the balance requirement.');
    const existingCards = db.cards.filter((card) => card.customerId === customer.id && ['active', 'frozen'].includes(card.status)).sort((a, b) => new Date(b.issuedAt || 0) - new Date(a.issuedAt || 0));
    const latestExisting = existingCards[0];
    if (latestExisting) {
      const elapsedDays = (Date.now() - new Date(latestExisting.issuedAt || 0).getTime()) / 86400000;
      if (elapsedDays < CARD_COOLDOWN_DAYS) return rejectWithValue(`Approval blocked because the customer is still within the ${CARD_COOLDOWN_DAYS}-day card window.`);
      latestExisting.status = 'replaced';
      latestExisting.replacedAt = new Date().toISOString();
    }
    const last4 = String(Math.floor(1000 + Math.random() * 9000));
    db.cards.unshift({ id: createId('card'), customerId: customer.id, tierId: tier.id, last4, type: tier.name, status: 'active', issuedAt: new Date().toISOString(), dailyLimit: tier.dailyLimit, online: true, contactless: true });
  }
  application.status = status;
  application.reviewedBy = reviewerRole;
  application.reviewedAt = new Date().toISOString();
  db.notifications.unshift({ id: createId('notice'), role: 'customer', customerId: customer.id, title: status === REQUEST_STATUS.APPROVED ? 'Card application approved' : 'Card application update', body: status === REQUEST_STATUS.APPROVED ? `Your ${tier.name} card is now enabled.` : `Your ${tier.name} card application was not approved. Contact support if you need help.`, createdAt: new Date().toISOString(), read: false, tone: status === REQUEST_STATUS.APPROVED ? 'success' : 'warning' });
  saveLocalDb(db);
  return db;
});

export const toggleCard = createAsyncThunk('data/toggleCard', async ({ id, customerId }, { rejectWithValue }) => {
  const db = sync();
  const card = db.cards.find((item) => item.id === id && item.customerId === customerId);
  if (!card) return rejectWithValue('Card not found.');
  card.status = card.status === 'active' ? 'frozen' : 'active';
  saveLocalDb(db);
  return db;
});

export const updateCardSettings = createAsyncThunk('data/updateCardSettings', async ({ id, customerId, dailyLimit, online, contactless }, { rejectWithValue }) => {
  const db = sync();
  const card = db.cards.find((item) => item.id === id && item.customerId === customerId);
  if (!card) return rejectWithValue('Card not found.');
  card.dailyLimit = Number(dailyLimit) || card.dailyLimit;
  card.online = Boolean(online);
  card.contactless = Boolean(contactless);
  saveLocalDb(db);
  return db;
});

export const payBill = createAsyncThunk('data/payBill', async ({ id, customerId }, { rejectWithValue }) => {
  const db = sync();
  const bill = db.bills.find((item) => item.id === id && item.customerId === customerId);
  const customer = db.customers.find((item) => item.id === customerId);
  if (!bill || !customer) return rejectWithValue('Bill or customer account not found.');
  if (bill.status === 'paid') return rejectWithValue('This bill has already been paid.');
  if (customer.balance < bill.amount) return rejectWithValue('Available balance is not enough to pay this bill.');
  customer.balance -= bill.amount;
  bill.status = 'paid';
  bill.paidAt = new Date().toISOString();
  db.transactions.unshift({ id: createId('txn'), customerId, type: 'withdraw', amount: bill.amount, status: 'approved', date: new Date().toISOString(), reference: `BILL-${Math.floor(1000 + Math.random() * 9000)}`, note: `${bill.merchant} bill payment`, approvedBy: 'system' });
  db.notifications.unshift({ id: createId('notice'), role: 'customer', customerId, title: 'Bill payment complete', body: `${bill.merchant} was paid from your account.`, createdAt: new Date().toISOString(), read: false, tone: 'success' });
  saveLocalDb(db);
  return db;
});

export const toggleBillAutopay = createAsyncThunk('data/toggleBillAutopay', async ({ id, customerId }, { rejectWithValue }) => {
  const db = sync();
  const bill = db.bills.find((item) => item.id === id && item.customerId === customerId);
  if (!bill) return rejectWithValue('Bill not found.');
  bill.autopay = !bill.autopay;
  if (bill.status !== 'paid') bill.status = bill.autopay ? 'scheduled' : 'due';
  saveLocalDb(db);
  return db;
});

export const addBeneficiary = createAsyncThunk('data/addBeneficiary', async ({ customerId, name, accountNumber }, { rejectWithValue }) => {
  const db = sync();
  const normalized = String(accountNumber || '').trim().toLowerCase();
  const recipient = db.customers.find((item) => item.accountNumber.toLowerCase() === normalized && item.id !== customerId && item.status === 'active');
  if (!recipient) return rejectWithValue('We could not verify an active Northstar account with that number.');
  if (db.beneficiaries.some((item) => item.customerId === customerId && item.accountNumber.toLowerCase() === normalized)) return rejectWithValue('That beneficiary is already saved.');
  db.beneficiaries.unshift({ id: createId('bene'), customerId, name: name?.trim() || recipient.name, accountNumber: recipient.accountNumber, bank: 'Northstar Banking', trusted: false, createdAt: new Date().toISOString() });
  saveLocalDb(db);
  return db;
});

export const toggleBeneficiaryTrust = createAsyncThunk('data/toggleBeneficiaryTrust', async ({ id, customerId }, { rejectWithValue }) => {
  const db = sync();
  const beneficiary = db.beneficiaries.find((item) => item.id === id && item.customerId === customerId);
  if (!beneficiary) return rejectWithValue('Beneficiary not found.');
  beneficiary.trusted = !beneficiary.trusted;
  saveLocalDb(db);
  return db;
});

export const createDispute = createAsyncThunk('data/createDispute', async ({ customerId, transactionId, subject, reason }, { rejectWithValue }) => {
  if (!subject?.trim() || !reason?.trim()) return rejectWithValue('Add a subject and a short explanation for the dispute.');
  const db = sync();
  db.disputes.unshift({ id: createId('dispute'), customerId, transactionId: transactionId || null, subject: subject.trim(), reason: reason.trim(), status: 'open', createdAt: new Date().toISOString(), reference: `DSP-${Math.floor(1000 + Math.random() * 9000)}` });
  saveLocalDb(db);
  return db;
});

export const updateSecurityPreferences = createAsyncThunk('data/updateSecurityPreferences', async ({ customerId, preferences }, { rejectWithValue }) => {
  const db = sync();
  if (!db.customers.some((item) => item.id === customerId)) return rejectWithValue('Customer account not found.');
  db.preferences[customerId] = { ...(db.preferences[customerId] || {}), ...preferences };
  saveLocalDb(db);
  return db;
});

export const markNotificationsRead = createAsyncThunk('data/markNotificationsRead', async ({ role, customerId }) => {
  const db = sync();
  db.notifications = db.notifications.map((notice) => {
    const matches = notice.role === role && (role !== 'customer' || notice.customerId === customerId);
    return matches ? { ...notice, read: true } : notice;
  });
  saveLocalDb(db);
  return db;
});

export const resetDemo = createAsyncThunk('data/resetDemo', async () => {
  localStorage.removeItem('northstar_banking_db');
  return sync();
});

const initialState = { data: sync(), loading: false, error: null, success: null };

const dataSlice = createSlice({
  name: 'data',
  initialState,
  reducers: { clearMessages: (state) => { state.error = null; state.success = null; } },
  extraReducers: (builder) => {
    const pending = (state) => { state.loading = true; state.error = null; state.success = null; };
    const fulfilled = (state, action) => { state.loading = false; state.data = action.payload.db || action.payload; state.success = 'Saved successfully.'; };
    const rejected = (state, action) => { state.loading = false; state.error = action.payload || 'Something went wrong.'; };
    builder.addCase(loadData.pending, pending).addCase(loadData.fulfilled, (state, action) => { state.loading = false; state.data = action.payload; }).addCase(loadData.rejected, rejected);
    [createCustomerRequest, reviewCustomerAccount, submitTransaction, reviewTransaction, submitLoan, reviewLoan, createGoal, addGoalFunds, createTicket, applyForCard, reviewCardApplication, toggleCard, updateCardSettings, payBill, toggleBillAutopay, addBeneficiary, toggleBeneficiaryTrust, createDispute, updateSecurityPreferences, markNotificationsRead, resetDemo].forEach((thunk) => {
      builder.addCase(thunk.pending, pending).addCase(thunk.fulfilled, fulfilled).addCase(thunk.rejected, rejected);
    });
  },
});

export const { clearMessages } = dataSlice.actions;
export default dataSlice.reducer;
