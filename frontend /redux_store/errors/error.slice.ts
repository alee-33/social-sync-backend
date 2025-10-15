import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Define the shape of the error state
interface ErrorState {
  [key: string]: string | null;
}

// Initial state
const initialState: ErrorState = {};

// Create the error slice
const errorSlice = createSlice({
  name: 'error',
  initialState,
  reducers: {
    setError(state, action: PayloadAction<{ key: string; message: string }>) {
      state[action.payload.key] = action.payload.message;
    },
    clearError(state, action: PayloadAction<string | undefined>) {
      if (action.payload) {
        state[action.payload] = null;
      } else {
        return {};
      }
    },
  },
});

// Export actions
export const { setError, clearError } = errorSlice.actions;

// Export reducer
export default errorSlice.reducer;