// ====================== MAIN HOOKS FILE =========================

import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './store';
import { bootstrapWeddingData } from './Bootstrap/bootstrap.thunk';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

// ====================== REDUX HOOKS ==============================

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// ====================== WEDDING HOOKS ============================

export const useSelectedWedding = () => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const selectedWedding = useAppSelector((state) => state.wedding.selectedWedding);
    const loading = useAppSelector((state) => state.wedding.loading);
    const bootstrappedWeddings = useAppSelector((state) => state.bootstrap.bootstrappedWeddings);

    const hasBootstrapped = selectedWedding?.id
        ? bootstrappedWeddings.includes(selectedWedding.id)
        : false;

    useEffect(() => {
        if (!selectedWedding || hasBootstrapped) return;
        dispatch(bootstrapWeddingData(selectedWedding.id));
    }, [selectedWedding?.id, hasBootstrapped, dispatch]);

    useEffect(() => {
        if (!loading && !selectedWedding) {
            router.replace('/wedding-list');
        }
    }, [selectedWedding, loading, router]);

    return {
        wedding: selectedWedding,
        weddingId: selectedWedding?.id,
        weddingName: selectedWedding?.name,
        weddingDate: selectedWedding?.wedding_date,
        weddingBudget: selectedWedding?.budget_total,
        weddingLocation: selectedWedding?.location_city,
        userRole: selectedWedding?.role,
        isLoading: loading,
        hasWedding: !!selectedWedding,
        progress: selectedWedding?.progress,
    };
};

// ====================== SOCIAL MEDIA HOOKS ======================

// Export all social media hooks
export * from './socialMedia.hooks';

