import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api';

const sameOwner = (left, right) => String(left || '') === String(right || '');

export const fetchFavorites = createAsyncThunk('favorites/list', async () => (await api.get('/favorites')).data.data.items.filter(item => item.product));
export const addFavorite = createAsyncThunk('favorites/add', async ({ productId }) => (await api.post(`/favorites/${productId}`)).data.data.item);
export const removeFavorite = createAsyncThunk('favorites/remove', async ({ productId }) => { await api.delete(`/favorites/${productId}`); return productId; });

const initialState = { items: [], status: 'idle', error: null, ownerId: null };
const isCurrentOwner = (state, action) => sameOwner(state.ownerId, action.meta.arg?.ownerId || action.meta.arg);

const favoriteSlice = createSlice({ name: 'favorites', initialState, reducers: {
  resetFavorites(state, action) { return { ...initialState, ownerId: action.payload?.ownerId || null }; }
}, extraReducers: builder => {
  builder.addCase(fetchFavorites.pending, (state, action) => { if (isCurrentOwner(state, action)) { state.status = 'loading'; state.error = null; } })
    .addCase(fetchFavorites.fulfilled, (state, action) => { if (!isCurrentOwner(state, action)) return; state.status = 'idle'; state.items = action.payload; })
    .addCase(fetchFavorites.rejected, (state, action) => { if (!isCurrentOwner(state, action)) return; state.status = 'failed'; state.error = action.error.message; })
    .addCase(addFavorite.fulfilled, (state, action) => { if (!isCurrentOwner(state, action)) return; if (!state.items.some(item => item.product?._id === action.payload.product?._id)) state.items.push(action.payload); })
    .addCase(removeFavorite.fulfilled, (state, action) => { if (!isCurrentOwner(state, action)) return; state.items = state.items.filter(item => item.product?._id !== action.payload); });
} });

export const { resetFavorites } = favoriteSlice.actions;
export default favoriteSlice.reducer;
