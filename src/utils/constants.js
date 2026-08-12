export const ROLES = {
  CUSTOMER: 'customer',
  EMPLOYEE: 'employee',
  MANAGER: 'manager',
};

export const ACCOUNT_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  REJECTED: 'rejected',
  INACTIVE: 'inactive',
};

export const REQUEST_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export const TRANSACTION_TYPES = {
  DEPOSIT: 'deposit',
  WITHDRAW: 'withdraw',
  TRANSFER: 'transfer',
  DONATION: 'donation',
};

export const CURRENCY = 'PKR';
export const EMPLOYEE_PASSWORD = 'employee5656';
export const MANAGER_PASSWORD = 'manager5454';
export const LOAN_APPROVAL_THRESHOLD = 1000000;

export const CARD_COOLDOWN_DAYS = 120;
export const CARD_TIERS = [
  { id: 'standard', name: 'Northstar Essential', label: 'Standard', minBalance: 100, dailyLimit: 25000, color: 'slate', benefits: ['Everyday debit access', 'Contactless payments', 'PKR 25,000 daily limit'] },
  { id: 'plus', name: 'Northstar Plus', label: 'Plus', minBalance: 500, dailyLimit: 75000, color: 'teal', benefits: ['Higher daily headroom', 'Online purchase controls', 'PKR 75,000 daily limit'] },
  { id: 'premium', name: 'Northstar Premium', label: 'Premium', minBalance: 1200, dailyLimit: 150000, color: 'violet', benefits: ['Priority support lane', 'Travel-ready controls', 'PKR 150,000 daily limit'] },
  { id: 'elite', name: 'Northstar Reserve', label: 'Reserve', minBalance: 5500, dailyLimit: 300000, color: 'gold', requiresManager: true, benefits: ['Manager-approved access', 'Highest daily headroom', 'PKR 300,000 daily limit'] },
];

export const getCardTier = (tierId) => CARD_TIERS.find((tier) => tier.id === tierId) || CARD_TIERS[0];
export const getEligibleCardTiers = (balance) => CARD_TIERS.filter((tier) => Number(balance) >= tier.minBalance);

export const ROLE_LABELS = {
  customer: 'Customer',
  employee: 'Employee',
  manager: 'Manager',
};

export const ROLE_HOME = {
  customer: '/customer/dashboard',
  employee: '/employee/dashboard',
  manager: '/manager/dashboard',
};

export const formatMoney = (value) =>
  new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export const formatDate = (value) =>
  new Intl.DateTimeFormat('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
