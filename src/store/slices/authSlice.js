import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getLocalDb } from '../../api/localStore';
import { EMPLOYEE_PASSWORD, MANAGER_PASSWORD, ROLE_HOME } from '../../utils/constants';

const safeUser = (user) => {
  if (!user) return null;
  const { password, ...publicUser } = user;
  return publicUser;
};

export const loginUser = createAsyncThunk('auth/loginUser', async ({ role, email, password }, { rejectWithValue }) => {
  const db = getLocalDb();
  if (role === 'employee') {
    if (password !== EMPLOYEE_PASSWORD) return rejectWithValue('Incorrect employee password. Access denied.');
    return { user: safeUser(db.employees.find((item) => item.status === 'active') || { id: 'emp_session', name: 'Branch Operations', email: 'employee@northstar.bank', role: 'employee', status: 'active' }), role };
  }
  if (role === 'manager') {
    if (password !== MANAGER_PASSWORD) return rejectWithValue('Incorrect manager password. Access denied.');
    return { user: safeUser(db.managers[0]), role };
  }
  if (!email || !password) return rejectWithValue('Enter your customer email and password.');
  const customer = db.customers.find((item) => item.email.toLowerCase() === email.trim().toLowerCase());
  if (!customer) return rejectWithValue('Customer account not found with this email.');
  if (customer.status !== 'active') return rejectWithValue(customer.status === 'pending' ? 'Your account is awaiting employee approval.' : 'This account is not active. Please contact Northstar support.');
  if (customer.password !== password) return rejectWithValue('Incorrect customer password.');
  return { user: safeUser(customer), role: 'customer' };
});

const persistedUser = JSON.parse(localStorage.getItem('northstar_user') || 'null');
const persistedRole = localStorage.getItem('northstar_role');

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: persistedUser, role: persistedRole, isAuthenticated: Boolean(persistedUser && persistedRole), loading: false, error: null },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem('northstar_user');
      localStorage.removeItem('northstar_role');
    },
    clearAuthError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder.addCase(loginUser.pending, (state) => { state.loading = true; state.error = null; });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload.user;
      state.role = action.payload.role;
      state.isAuthenticated = true;
      localStorage.setItem('northstar_user', JSON.stringify(action.payload.user));
      localStorage.setItem('northstar_role', action.payload.role);
    });
    builder.addCase(loginUser.rejected, (state, action) => { state.loading = false; state.error = action.payload || 'Login failed.'; });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export { ROLE_HOME };
export default authSlice.reducer;
