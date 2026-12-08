import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api';
export const fetchPosts = createAsyncThunk('posts/list', async () => (await api.get('/posts')).data.data.items);
const postSlice = createSlice({
  name: 'posts',
  initialState: { items: [], status: 'idle', error: null, hasLoaded: false },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchPosts.pending, state => { state.status = 'loading'; state.error = null; })
      .addCase(fetchPosts.fulfilled, (state, action) => { state.status = 'idle'; state.items = action.payload; state.error = null; state.hasLoaded = true; })
      .addCase(fetchPosts.rejected, (state, action) => { state.status = 'failed'; state.error = action.error.message; state.hasLoaded = true; });
  }
});
export default postSlice.reducer;
