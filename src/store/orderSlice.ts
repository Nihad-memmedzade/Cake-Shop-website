import { commerceError } from "@/helpers/apiError";
import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { createOrderRequest, getOrderById, getOrders } from "@/api/order";

import {
  getMeThunk,
  loginThunk,
  logout,
  registerThunk,
} from "@/store/authSlice";
import type { CreateOrderPayload, Order } from "@/types/order";

type OrderState = {
  orders: Order[];
  lastOrder: Order | null;
  loading: boolean;
  error: string | null;
};

const initialState: OrderState = {
  orders: [],
  lastOrder: null,
  loading: false,
  error: null,
};

export const fetchOrders = createAsyncThunk("orders/fetchOrders", async () => {
  const data = await getOrders();
  return data;
});

export const fetchOrderById = createAsyncThunk(
  "orders/fetchOrderById",
  async (id: number) => {
    const data = await getOrderById(id);
    return data;
  },
);

export const createOrderThunk = createAsyncThunk(
  "orders/createOrder",
  async (
    { requestKey, ...payload }: CreateOrderPayload & { requestKey: string },
    api,
  ) => {
    try {
      return await createOrderRequest(payload, requestKey);
    } catch (error) {
      return api.rejectWithValue(commerceError(error, "checkout"));
    }
  },
);

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    selectOrder: (state, action: PayloadAction<number>) => {
      const order = state.orders.find((item) => item.id === action.payload);

      if (order) {
        state.lastOrder = order;
      }
    },

    clearLastOrder: (state) => {
      state.lastOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
        state.error = null;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : action.error.message || "Error";
      })

      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.lastOrder = action.payload;
        state.error = null;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : action.error.message || "Error";
      })

      .addCase(createOrderThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrderThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.orders.unshift(action.payload);
        state.lastOrder = action.payload;
        state.error = null;
      })
      .addCase(createOrderThunk.rejected, (state, action) => {
        state.loading = false;
        state.error =
          typeof action.payload === "string"
            ? action.payload
            : action.error.message || "Error";
      })
      .addCase(logout, (state) => {
        state.orders = [];
        state.lastOrder = null;
        state.error = null;
      })
      .addCase(getMeThunk.rejected, (state) => {
        state.orders = [];
        state.lastOrder = null;
      })
      .addCase(loginThunk.fulfilled, (state) => {
        state.orders = [];
        state.lastOrder = null;
      })
      .addCase(registerThunk.fulfilled, (state) => {
        state.orders = [];
        state.lastOrder = null;
      });
  },
});

export const { selectOrder, clearLastOrder } = orderSlice.actions;

export default orderSlice.reducer;
