import { createSlice, createAsyncThunk, isAnyOf } from "@reduxjs/toolkit";
import {
  getCart,
  addCartProduct,
  updateCartProduct,
  removeCartProduct,
} from "@/api/cart";
import { getStoredJson, setStoredJson } from "@/helpers/storage";
import { changeLine, sameLine, type CartAction } from "@/features/cart/model";
import type { CartItem } from "@/types/cart";
import type { RootState } from "./store";
import { commerceError } from "@/helpers/apiError";
import { logout, loginThunk, registerThunk, getMeThunk } from "./authSlice";

type CartState = {
  items: CartItem[];
  loading: boolean;
  error: string | null;
  requestId?: string;
};
type Change = { line: CartItem; action: CartAction };
const KEY = "guestCart";
function guestItems() {
  const stored = getStoredJson<CartItem[]>(KEY, []);
  return Array.isArray(stored) ? stored : [];
}
const initialState: CartState = { items: [], loading: false, error: null };

export const fetchCart = createAsyncThunk("cart/load", getCart);
export const changeCart = createAsyncThunk<
  CartItem[],
  Change,
  { state: RootState; rejectValue: string }
>(
  "cart/change",
  async ({ line, action }, { getState, rejectWithValue }) => {
    const { cart, auth } = getState();
    const rows = changeLine(cart.items, line, action);
    if (!auth.accessToken) {
      if (!rows) return rejectWithValue("stock");
      setStoredJson(KEY, rows);
      return rows;
    }
    const payload = { productId: line.id, size: line.selectedSize ?? null };
    try {
      if (action === "remove") await removeCartProduct(payload);
      else if (action === "add")
        await addCartProduct({ ...payload, quantity: line.quantity });
      else {
        const current = cart.items.find((row) => sameLine(row, line));
        if (!current) return getCart();
        const quantity = current.quantity + (action === "increase" ? 1 : -1);
        if (quantity < 1) return cart.items;
        await updateCartProduct({ ...payload, quantity });
      }
      return await getCart();
    } catch (error) {
      return rejectWithValue(commerceError(error, "cart"));
    }
  },
  {
    condition: (_, api) =>
      !api.getState().cart.loading && !api.getState().orders.loading,
  },
);

const slice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCart: () => initialState,
    restoreGuestCart: () => ({ ...initialState, items: guestItems() }),
    dismissCartError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(
        isAnyOf(
          logout,
          getMeThunk.rejected,
          loginThunk.fulfilled,
          registerThunk.fulfilled,
        ),
        () => initialState,
      )
      .addMatcher(
        isAnyOf(fetchCart.pending, changeCart.pending),
        (state, { meta }) => {
          state.loading = true;
          state.error = null;
          state.requestId = meta.requestId;
        },
      )
      .addMatcher(
        isAnyOf(fetchCart.fulfilled, changeCart.fulfilled),
        (state, { meta, payload }) => {
          if (state.requestId !== meta.requestId) return;
          state.loading = false;
          state.items = payload;
          state.requestId = undefined;
        },
      )
      .addMatcher(
        isAnyOf(fetchCart.rejected, changeCart.rejected),
        (state, { meta, payload }) => {
          if (state.requestId !== meta.requestId) return;
          state.loading = false;
          state.error = typeof payload === "string" ? payload : "cart";
          state.requestId = undefined;
        },
      );
  },
});
export const { clearCart, restoreGuestCart, dismissCartError } = slice.actions;
export default slice.reducer;
