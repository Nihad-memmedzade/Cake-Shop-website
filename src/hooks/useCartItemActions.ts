import { useAppDispatch, useAppSelector } from "@/store/store";
import { changeCart } from "@/store/cartSlice";
import type { CartItem } from "@/types/cart";
import type { CartAction } from "@/features/cart/model";

export function useCartItemActions() {
  const dispatch = useAppDispatch();
  const busy = useAppSelector(
    (state) => state.cart.loading || state.orders.loading,
  );
  const apply = (action: CartAction) => (line: CartItem) =>
    dispatch(changeCart({ line, action }));
  return {
    busy,
    addItem: apply("add"),
    removeItem: apply("remove"),
    increaseItem: apply("increase"),
    decreaseItem: apply("decrease"),
  };
}
