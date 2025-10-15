import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Define the shape of the loading state
interface LoadingState {
  [key: string]: boolean;
}

// Initial state
const initialState: LoadingState = {};

// Create the loading slice
const loadingSlice = createSlice({
  name: 'loading',
  initialState,
  reducers: {
    setLoading(state, action: PayloadAction<{ key: string; value: boolean }>) {
      state[action.payload.key] = action.payload.value;
    },
  },
});

// Export actions
export const { setLoading } = loadingSlice.actions;

// Export reducer
export default loadingSlice.reducer;