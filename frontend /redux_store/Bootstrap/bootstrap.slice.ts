// redux_store/Bootstrap/bootstrap.slice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { bootstrapWeddingData } from './bootstrap.thunk';

interface BootstrapState {
  loading: boolean;
  error: string | null;
  bootstrappedWeddings: number[]; // ✅ list of already bootstrapped wedding IDs
}

const initialState: BootstrapState = {
  loading: false,
  error: null,
  bootstrappedWeddings: [],
};

const bootstrapSlice = createSlice({
  name: 'bootstrap',
  initialState,
  reducers: {
    resetBootstrapForWedding: (state, action: PayloadAction<number>) => {
      state.bootstrappedWeddings = state.bootstrappedWeddings.filter(
        (id) => id !== action.payload
      );
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapWeddingData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(bootstrapWeddingData.fulfilled, (state, action) => {
        state.loading = false;
        const weddingId = action.meta.arg;
        if (!state.bootstrappedWeddings.includes(weddingId)) {
          state.bootstrappedWeddings.push(weddingId);
        }
      })
      .addCase(bootstrapWeddingData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to bootstrap wedding data';
      });
  },
});

export const { resetBootstrapForWedding } = bootstrapSlice.actions;
export default bootstrapSlice.reducer;
