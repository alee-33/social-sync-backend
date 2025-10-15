// redux_store/Bootstrap/bootstrap.thunk.ts
import { createAsyncThunk } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { fetchCategoriesByWedding } from '../categories/category.thunk';
import { fetchTasksByWedding } from '../tasks/task.thunk';
import { fetchVendors } from '../vendor/vendor.thunk';
import { fetchCollaborators } from '../collaborators/collaborator.thunk';
import { fetchPaymentsByWedding } from '../payment/payment.thunks';

export const bootstrapWeddingData = createAsyncThunk<
  void,
  number, // weddingId
  { state: RootState; rejectValue: string }
>(
  'wedding/bootstrapWeddingData',
  async (weddingId, { dispatch, getState, rejectWithValue }) => {
    const state = getState();

    // ✅ Skip if already bootstrapped
    if (state.bootstrap.bootstrappedWeddings.includes(weddingId)) {
      return;
    }

    try {
      await Promise.all([
        dispatch(fetchCategoriesByWedding(weddingId)),
        dispatch(fetchTasksByWedding(weddingId)),
        dispatch(fetchVendors(weddingId)),
        dispatch(fetchCollaborators(weddingId)),
        dispatch(fetchPaymentsByWedding({ weddingId })),
      ]);
    } catch (err: any) {
      return rejectWithValue('Failed to bootstrap wedding data');
    }
  }
);
