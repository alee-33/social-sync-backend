import { combineReducers } from '@reduxjs/toolkit';
import authReducer from './auth/auth.slice';
import bootstrapReducer from './Bootstrap/bootstrap.slice';

import errorSlice from './errors/error.slice'

// Facebook Reducers
import facebookAuthReducer from './facebook/facebookAuth.slice';
import facebookPostsReducer from './facebook/facebookPosts.slice';
import facebookCommentsReducer from './facebook/facebookComments.slice';
import facebookUsersReducer from './facebook/facebookUsers.slice';

// Instagram Reducers
import instagramAuthReducer from './instagram/instagramAuth.slice';
import instagramPostsReducer from './instagram/instagramPosts.slice';
import instagramMessagingReducer from './instagram/instagramMessaging.slice';
import instagramCommentsReducer from './instagram/instagramComments.slice';
import instagramUsersReducer from './instagram/instagramUsers.slice';

// Shopify Reducers
import shopifyAuthReducer from './shopify/shopifyAuth.slice';
import shopifyProductsReducer from './shopify/shopifyProducts.slice';
import shopifyOrdersReducer from './shopify/shopifyOrders.slice';
import shopifyCustomersReducer from './shopify/shopifyCustomers.slice';

export const rootReducer = combineReducers({
    auth: authReducer,
    bootstrap: bootstrapReducer,
    errors: errorSlice,
    
    // Facebook Modules
    facebookAuth: facebookAuthReducer,
    facebookPosts: facebookPostsReducer,
    facebookComments: facebookCommentsReducer,
    facebookUsers: facebookUsersReducer,
    
    // Instagram Modules
    instagramAuth: instagramAuthReducer,
    instagramPosts: instagramPostsReducer,
    instagramMessaging: instagramMessagingReducer,
    instagramComments: instagramCommentsReducer,
    instagramUsers: instagramUsersReducer,
    
    // Shopify Modules
    shopifyAuth: shopifyAuthReducer,
    shopifyProducts: shopifyProductsReducer,
    shopifyOrders: shopifyOrdersReducer,
    shopifyCustomers: shopifyCustomersReducer,
});

export type RootState = ReturnType<typeof rootReducer>;