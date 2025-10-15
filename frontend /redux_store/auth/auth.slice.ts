// src/store/auth/auth.slice.ts

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { loginUser, googleLogin, registerUser, refreshAccessToken, logoutUser } from './auth.thunk';

// Define shape of state
interface AuthState {
    isAuthenticated: boolean;
    token: string | null;
    userId: number | null;
    email: string | null;
    first_name: string | null;
    last_name: string | null;
    loading: boolean;
    error: string | null;
}


const initialState: AuthState = {
    isAuthenticated: false,
    token: null,
    userId: null,
    email: null,
    first_name: null,
    last_name: null,
    loading: false,
    error: null,
};

function handleAuthFulfilled(
    state: AuthState,
    action: PayloadAction<{
        accessToken: string;
        user: {
            id: number;
            email: string;
            first_name: string;
            last_name: string;
        };
    }>
) {
    const { accessToken, user } = action.payload;

    state.loading = false;
    state.isAuthenticated = true;
    state.token = accessToken;
    state.userId = user.id;
    state.email = user.email;
    state.first_name = user.first_name;
    state.last_name = user.last_name;

}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout(state) {

            state.isAuthenticated = false;
            state.token = null;
            state.userId = null;
            state.email = null;
            state.first_name = null;
            state.last_name = null;
            state.error = null;
        },
        clearError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.loading = false;
                // Intentionally not updating state with user data
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Registration failed';
            })
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
            })
            .addCase(loginUser.fulfilled, handleAuthFulfilled)
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Login failed';
            })
            .addCase(refreshAccessToken.fulfilled, (state, action) => {
                state.token = action.payload.accessToken;
            })
            .addCase(refreshAccessToken.rejected, (state) => {
                state.token = null;
                state.isAuthenticated = false;
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.isAuthenticated = false;
                state.token = null;
                state.userId = null;
                state.email = null;
                state.first_name = null;
                state.last_name = null;
                state.error = null;
            })
            .addCase(googleLogin.pending, (state) => {
                state.loading = true;
            })
            .addCase(googleLogin.fulfilled, handleAuthFulfilled)
            .addCase(googleLogin.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? 'Google login failed';
            });

    },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
