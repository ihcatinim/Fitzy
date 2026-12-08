import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../services/api';

const cartStorageKey = userId => `fitzy.cart.${userId}`;

export const hydrateCart = createAsyncThunk('cart/hydrate', async userId => {
  const saved = await AsyncStorage.getItem(cartStorageKey(userId));
  const items = saved ? JSON.parse(saved) : [];
  return { userId, items: Array.isArray(items) ? items : [] };
});

export const checkPromotion = createAsyncThunk('cart/promotion', async ({ code, items }, { rejectWithValue }) => {
  try { return (await api.post('/promotions/check', { code, items })).data.data; }
  catch (error) { return rejectWithValue(error.message); }
});

const emptyCart = { items: [], selectedPromotion: null, error: null, ownerId: null, hydrated: true };

const cartSlice = createSlice({ name: 'cart', initialState: emptyCart, reducers: {
  prepareCartForUser(state, action) {
    return { ...emptyCart, items: [], ownerId: action.payload || null, hydrated: !action.payload };
  },
  addItem(state, action) { const incoming = action.payload; const existing = state.items.find(item => item.productId === incoming.productId && item.variantId === incoming.variantId); if (existing) existing.quantity = Math.min(20, existing.quantity + 1); else state.items.push({ ...incoming, quantity: 1, selected: true }); state.selectedPromotion = null; },
  addItems(state, action) { for (const incoming of action.payload) { const existing = state.items.find(item => item.productId === incoming.productId && item.variantId === incoming.variantId); if (existing) existing.quantity = Math.min(20, existing.quantity + incoming.quantity); else state.items.push({ ...incoming, quantity: Math.min(20, incoming.quantity), selected: true }); } state.selectedPromotion = null; state.error = null; },
  setQuantity(state, action) { const item = state.items.find(entry => entry.key === action.payload.key); if (item) item.quantity = Math.max(1, Math.min(20, Number(action.payload.quantity) || 1)); state.selectedPromotion = null; },
  toggleItem(state, action) { const item = state.items.find(entry => entry.key === action.payload); if (item) item.selected = !item.selected; state.selectedPromotion = null; },
  removeItem(state, action) { state.items = state.items.filter(item => item.key !== action.payload); state.selectedPromotion = null; },
  clearCart(state) { state.items = []; state.selectedPromotion = null; },
  clearPromotion(state) { state.selectedPromotion = null; state.error = null; },
  setError(state, action) { state.error = action.payload; },
  reset() { return { ...emptyCart }; }
}, extraReducers: builder => {
  builder.addCase(hydrateCart.pending, (state, action) => {
    if (state.ownerId === action.meta.arg) { state.hydrated = false; state.error = null; }
  }).addCase(hydrateCart.fulfilled, (state, action) => {
    if (state.ownerId !== action.payload.userId) return;
    state.items = action.payload.items;
    state.hydrated = true;
  }).addCase(hydrateCart.rejected, (state, action) => {
    if (state.ownerId !== action.meta.arg) return;
    state.items = [];
    state.hydrated = true;
    state.error = action.error.message;
  }).addCase(checkPromotion.fulfilled, (state, action) => {
    if (String(state.ownerId || '') !== String(action.meta.arg?.ownerId || '')) return;
    state.selectedPromotion = action.payload;
    state.error = null;
  }).addCase(checkPromotion.rejected, (state, action) => {
    if (String(state.ownerId || '') !== String(action.meta.arg?.ownerId || '')) return;
    state.error = action.payload;
    state.selectedPromotion = null;
  });
} });

export const { prepareCartForUser, addItem, addItems, setQuantity, toggleItem, removeItem, clearCart, clearPromotion, setError, reset } = cartSlice.actions;

const cartMutationTypes = new Set([addItem.type, addItems.type, setQuantity.type, toggleItem.type, removeItem.type, clearCart.type]);
export const saveCart = store => next => action => {
  const result = next(action);
  if (cartMutationTypes.has(action.type)) {
    const { auth, cart } = store.getState();
    const userId = auth.user?._id || auth.user?.id || auth.user?.uid;
    if (cart.hydrated && cart.ownerId && String(cart.ownerId) === String(userId)) {
      AsyncStorage.setItem(cartStorageKey(cart.ownerId), JSON.stringify(cart.items)).catch(() => {});
    }
  }
  return result;
};

export default cartSlice.reducer;
