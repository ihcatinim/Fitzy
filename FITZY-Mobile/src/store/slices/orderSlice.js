import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api';

const sameOwner = (left, right) => String(left || '') === String(right || '');
const isCurrentOwner = (state, action) => sameOwner(state.ownerId, action.meta.arg?.ownerId || action.meta.arg);

export const fetchOrders = createAsyncThunk('orders/list', async ownerId => {
  const limit = 50;
  const readPage = async page => {
    const response = await api.get('/orders', { params: { page, limit } });
    const data = response?.data?.data;
    if (!data || !Array.isArray(data.items)) throw new Error('Dữ liệu lịch sử đơn hàng từ máy chủ không hợp lệ.');
    return data;
  };
  const first = await readPage(1);
  const totalPages = Number.isInteger(first.pagination?.pages) && first.pagination.pages > 0 ? first.pagination.pages : 1;
  const items = [...first.items];
  for (let page = 2; page <= totalPages; page += 1) items.push(...(await readPage(page)).items);
  return [...new Map(items.filter(order => order && typeof order === 'object').map(order => [order._id || `${order.orderNumber}:${order.createdAt}`, { ...order, items: Array.isArray(order.items) ? order.items.filter(item => item && typeof item === 'object') : [] }])).values()];
});

export const placeOrder = createAsyncThunk('orders/create', async ({ values }, { rejectWithValue }) => {
  try {
    const response = await api.post('/orders', values);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error?.message || error.message);
  }
});

export const cancelOrder = createAsyncThunk('orders/cancel', async ({ id }, { rejectWithValue }) => {
  try {
    return (await api.post(`/orders/${id}/cancel`)).data.data.order;
  } catch (error) {
    return rejectWithValue(error.response?.data?.error?.message || error.message);
  }
});

const initialState = { items: [], latest: null, status: 'idle', error: null, ownerId: null };
const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrderError(state) { state.error = null; },
    resetOrders(state, action) { return { ...initialState, ownerId: action.payload?.ownerId || null }; }
  },
  extraReducers: builder => {
    builder.addCase(fetchOrders.pending, (state, action) => { if (isCurrentOwner(state, action)) { state.status = 'loading'; state.error = null; } })
      .addCase(fetchOrders.fulfilled, (state, action) => { if (!isCurrentOwner(state, action)) return; state.status = 'idle'; state.items = action.payload; })
      .addCase(fetchOrders.rejected, (state, action) => { if (!isCurrentOwner(state, action)) return; state.status = 'failed'; state.error = action.error.message; })
      .addCase(placeOrder.pending, (state, action) => { if (isCurrentOwner(state, action)) { state.status = 'loading'; state.error = null; } })
      .addCase(placeOrder.fulfilled, (state, action) => { if (!isCurrentOwner(state, action)) return; state.status = 'idle'; state.latest = action.payload.order; state.items.unshift(action.payload.order); })
      .addCase(placeOrder.rejected, (state, action) => { if (!isCurrentOwner(state, action)) return; state.status = 'failed'; state.error = action.payload || action.error.message; })
      .addCase(cancelOrder.fulfilled, (state, action) => { if (!isCurrentOwner(state, action)) return; const index = state.items.findIndex(item => item._id === action.payload._id); if (index >= 0) state.items[index] = action.payload; })
      .addCase(cancelOrder.rejected, (state, action) => { if (isCurrentOwner(state, action)) state.error = action.payload || action.error.message; });
  }
});

export const { clearOrderError, resetOrders } = orderSlice.actions;
export default orderSlice.reducer;
