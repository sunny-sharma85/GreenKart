import { createSlice } from '@reduxjs/toolkit';

const getUserCartKey = () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;

    const rawUser = localStorage.getItem('user');
    if (!rawUser) return null;

    const user = JSON.parse(rawUser);
    const userId = user?._id || user?.id || user?.email;
    return userId ? `cartItems_${userId}` : null;
  } catch {
    return null;
  }
};

const loadCartFromStorage = (customKey) => {
  const key = customKey !== undefined ? customKey : getUserCartKey();
  if (!key) return [];
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const saveCartToStorage = (items, customKey) => {
  const key = customKey !== undefined ? customKey : getUserCartKey();
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(items));
};

const initialKey = getUserCartKey();

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    activeKey: initialKey,
    items: loadCartFromStorage(initialKey),
    isOpen: false,
  },
  reducers: {
    openCart: (state) => {
      const key = getUserCartKey();
      if (state.activeKey !== key) {
        state.activeKey = key;
        state.items = loadCartFromStorage(key);
      }
      state.isOpen = true;
    },
    closeCart: (state) => {
      state.isOpen = false;
    },
    syncUserCart: (state) => {
      const key = getUserCartKey();
      state.activeKey = key;
      state.items = loadCartFromStorage(key);
    },
    resetCartSession: (state) => {
      state.activeKey = null;
      state.items = [];
      state.isOpen = false;
    },
    addToCart: (state, action) => {
      const key = getUserCartKey();
      if (!key) return;

      if (state.activeKey !== key) {
        state.activeKey = key;
        state.items = loadCartFromStorage(key);
      }

      const product = action.payload;
      const productId = product._id || product.id;
      const existingItem = state.items.find(
        (item) => (item._id || item.id) === productId
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ ...product, _id: productId, quantity: 1 });
      }

      state.isOpen = true;
      saveCartToStorage(state.items, key);
    },
    incrementQty: (state, action) => {
      const key = state.activeKey || getUserCartKey();
      const item = state.items.find((i) => (i._id || i.id) === action.payload);
      if (item) {
        item.quantity += 1;
        saveCartToStorage(state.items, key);
      }
    },
    decrementQty: (state, action) => {
      const key = state.activeKey || getUserCartKey();
      const index = state.items.findIndex(
        (i) => (i._id || i.id) === action.payload
      );
      if (index !== -1) {
        if (state.items[index].quantity > 1) {
          state.items[index].quantity -= 1;
        } else {
          state.items.splice(index, 1);
        }
        saveCartToStorage(state.items, key);
      }
    },
    removeFromCart: (state, action) => {
      const key = state.activeKey || getUserCartKey();
      state.items = state.items.filter(
        (i) => (i._id || i.id) !== action.payload
      );
      saveCartToStorage(state.items, key);
    },
    clearCart: (state) => {
      const key = state.activeKey || getUserCartKey();
      state.items = [];
      saveCartToStorage([], key);
    },
  },
});

export const {
  openCart,
  closeCart,
  syncUserCart,
  resetCartSession,
  addToCart,
  incrementQty,
  decrementQty,
  removeFromCart,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;