import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api';
export const fetchRecentReviews = createAsyncThunk('reviews/recent', async (_, { rejectWithValue }) => {
  try { return (await api.get('/reviews/recent')).data.data.items; }
  catch (error) { return rejectWithValue(error.message); }
});
export const submitReview = createAsyncThunk('reviews/create', async ({ productId, ...body }, { rejectWithValue }) => {
  try { return (await api.post(`/products/${productId}/reviews`, body)).data.data.review; }
  catch (error) { return rejectWithValue(error.message); }
});
export const updateReview = createAsyncThunk('reviews/update', async ({ id, ...body }, { rejectWithValue }) => {
  try { return (await api.patch(`/reviews/${id}`, body)).data.data.review; }
  catch (error) { return rejectWithValue(error.message); }
});
export const deleteReview = createAsyncThunk('reviews/delete', async id => {
  await api.delete(`/reviews/${id}`);
  return id;
});

const reviewSlice = createSlice({
  name: 'reviews',
  initialState: { status: 'idle', error: null, submitted: null, recent: [], recentStatus: 'idle', recentError: null },
  reducers: { clearReview(state) { state.error = null; state.submitted = null; state.status = 'idle'; } },
  extraReducers: builder => {
    builder.addCase(fetchRecentReviews.pending, state => { state.recentStatus = 'loading'; state.recentError = null; })
      .addCase(fetchRecentReviews.fulfilled, (state, action) => { state.recentStatus = 'idle'; state.recent = action.payload; })
      .addCase(fetchRecentReviews.rejected, (state, action) => { state.recentStatus = 'failed'; state.recentError = action.payload || action.error.message; })
      .addCase(submitReview.pending, state => { state.status = 'loading'; state.error = null; })
      .addCase(updateReview.pending, state => { state.status = 'loading'; state.error = null; })
      .addCase(deleteReview.pending, state => { state.status = 'loading'; state.error = null; })
      .addCase(submitReview.fulfilled, (state, action) => { state.status = 'idle'; state.submitted = action.payload; })
      .addCase(updateReview.fulfilled, (state, action) => { state.status = 'idle'; state.submitted = action.payload; })
      .addCase(deleteReview.fulfilled, state => { state.status = 'idle'; state.submitted = null; })
      .addCase(submitReview.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload || action.error.message; })
      .addCase(updateReview.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload || action.error.message; })
      .addCase(deleteReview.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload || action.error.message; });
  }
});
export const { clearReview } = reviewSlice.actions;
export default reviewSlice.reducer;
