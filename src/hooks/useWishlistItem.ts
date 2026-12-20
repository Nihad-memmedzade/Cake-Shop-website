import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  fetchWishlist,
  syncAddWishlist,
  syncRemoveWishlist,
  toggleGuestWishlist,
  toggleWishlist,
} from "@/store/wishlistSlice";
import type { Product } from "@/types/product";

export function useWishlistItem(product: Product) {
  const dispatch = useAppDispatch();
  const loggedIn = useAppSelector((state) => Boolean(state.auth.accessToken));
  const isInWishlist = useAppSelector((state) =>
    state.wishlist.items.some((item) => item.id === product.id),
  );
  async function handleWishlist() {
    if (!loggedIn) {
      dispatch(toggleGuestWishlist(product));
      return;
    }
    dispatch(toggleWishlist(product));
    const result = isInWishlist
      ? await dispatch(syncRemoveWishlist(product.id))
      : await dispatch(syncAddWishlist(product.id));
    if (result.meta.requestStatus === "rejected")
      await dispatch(fetchWishlist());
  }
  return { isInWishlist, handleWishlist };
}
