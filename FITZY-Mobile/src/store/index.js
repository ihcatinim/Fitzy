import { configureStore } from '@reduxjs/toolkit';
import auth from './slices/authSlice';
import products from './slices/productSlice';
import categories from './slices/categorySlice';
import cart, { hydrateCart, prepareCartForUser, saveCart } from './slices/cartSlice';
import orders, { resetOrders } from './slices/orderSlice';
import favorites, { resetFavorites } from './slices/favoriteSlice';
import reviews from './slices/reviewSlice';
import posts from './slices/postSlice';
import promotions from './slices/promotionSlice';
import ai from './slices/aiSlice';

const accountId = user => user?._id || user?.id || user?.uid || null;

const isolateAccountData = store => next => action => {
  const previousAccountId = accountId(store.getState().auth.user);
  const result = next(action);
  const currentAccountId = accountId(store.getState().auth.user);

  if (String(previousAccountId || '') !== String(currentAccountId || '')) {
    store.dispatch(prepareCartForUser(currentAccountId));
    store.dispatch(resetOrders({ ownerId: currentAccountId }));
    store.dispatch(resetFavorites({ ownerId: currentAccountId }));
    if (currentAccountId) store.dispatch(hydrateCart(String(currentAccountId)));
  }

  return result;
};

export const store = configureStore({
  reducer: { auth, products, categories, cart, orders, favorites, reviews, posts, promotions, ai },
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(isolateAccountData, saveCart)
});
