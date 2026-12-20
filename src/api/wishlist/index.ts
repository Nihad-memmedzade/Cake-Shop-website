import i18n from "@/i18n";
import api from "@/api";
import type { Product } from "@/types/product";

export const getWishlist = async () => {
  const response = await api.get<Product[]>("/wishlist", {
    params: { lang: i18n.language },
  });
  return response.data;
};

export const addWishlistProduct = async (productId: number) => {
  const response = await api.post(`/wishlist/${productId}`);
  return response.data;
};

export const removeWishlistProduct = async (productId: number) => {
  const response = await api.delete(`/wishlist/${productId}`);
  return response.data;
};
