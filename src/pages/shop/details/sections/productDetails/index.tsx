import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getLocalizedPath, removeLanguageFromPath } from "@/helpers/languagePath";
import { useMemo, useState } from "react";
import { Heart, Star } from "lucide-react";
import type { Product } from "@/types/product";
import { cartLine } from "@/features/cart/model";
import { useCartItemActions } from "@/hooks/useCartItemActions";
import { useWishlistItem } from "@/hooks/useWishlistItem";
import styles from "./productDetails.module.scss";

type ProductDetailProps = {
  product: Product;
};

export default function ProductDetails({ product }: ProductDetailProps) {
  const { t } = useTranslation();

  const firstSize = product.sizes?.[0]?.label ?? null;
  const [selectedSize, setSelectedSize] = useState(firstSize);
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  const { isInWishlist, handleWishlist } = useWishlistItem(product);
  const { addItem, busy } = useCartItemActions();

  const location = useLocation();

  const breadcrumbState = location.state as {
    from?: string;
    fromLabel?: string;
  } | null;

  const fromPath = breadcrumbState?.from || "/products";
  const source = removeLanguageFromPath(fromPath.split("?")[0]);
  const showSourcePage = source !== "/";
  const fromLabel = useMemo(() => {
    if (source.startsWith("/account/wishlist")) return t("common.links.wishlist");
    if (source.startsWith("/cart")) return t("common.cart.title");
    if (source.startsWith("/products")) return t("pages.shop.detail.details.shop");
    return breadcrumbState?.fromLabel || t("pages.shop.detail.details.shop");
  }, [source, breadcrumbState?.fromLabel, t]);

  const finalPrice =
    product.discountedPrice > 0 ? product.discountedPrice : product.price;

  const hasDiscount = product.discountedPrice > 0;

  const ratingStars = useMemo(() => {
    return Array.from(
      { length: 5 },
      (_, index) => index < Math.round(product.rating),
    );
  }, [product.rating]);

  const stock = product.stock ?? product.quantity;
  const increaseQty = () =>
    setSelectedQuantity((prev) => Math.min(stock, prev + 1));

  const decreaseQty = () => {
    setSelectedQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleAddCart = () =>
    addItem(cartLine(product, selectedQuantity, selectedSize));

  return (
    <section className={styles.productDetails}>
      <div className={styles.breadcrumb}>
        <Link className={styles.breadcrumbLink} to={getLocalizedPath("/")}>
          {t("pages.shop.detail.details.home")}
        </Link>

        {showSourcePage && (
          <>
            <span>/</span>
            <Link
              className={styles.breadcrumbLink}
              to={getLocalizedPath(fromPath)}
            >
              {fromLabel}
            </Link>
          </>
        )}

        <span>/</span>
        <span className={styles.breadcrumbCurrent}>{product.title}</span>
      </div>

      <p className={styles.category}>{product.category}</p>
      <h1 className={styles.title}>{product.title}</h1>

      <div className={styles.ratingRow}>
        <div className={styles.stars}>
          {ratingStars.map((filled, index) => (
            <Star
              key={index}
              size={16}
              fill={filled ? "#c59b5f" : "none"}
              stroke="#c59b5f"
            />
          ))}
        </div>
        <span>
          {t("pages.shop.detail.details.rating", {
            rating: product.rating,
          })}
        </span>
      </div>

      <div className={styles.prices}>
        {hasDiscount && (
          <span className={styles.oldPrice}>${product.price}</span>
        )}
        <span className={styles.price}>${finalPrice}</span>
      </div>

      <p className={styles.description}>{product.description}</p>

      {product.sizes.length > 0 && (
        <div className={styles.optionRow}>
          <p className={styles.optionLabel}>
            {t("pages.shop.detail.details.size")}
          </p>

          <div className={styles.sizes}>
            {product.sizes.map((size) => (
              <button
                key={size.id}
                type="button"
                className={`${styles.sizeBtn} ${
                  selectedSize === size.label ? styles.activeSize : ""
                }`}
                onClick={() => setSelectedSize(size.label)}
              >
                {size.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={styles.cartRow}>
        <div className={styles.quantityBox}>
          <button
            type="button"
            onClick={decreaseQty}
            aria-label={t("pages.shop.detail.details.decreaseQuantity")}
          >
            -
          </button>
          <span>{selectedQuantity}</span>
          <button
            type="button"
            onClick={increaseQty}
            disabled={selectedQuantity >= stock}
            aria-label={t("pages.shop.detail.details.increaseQuantity")}
          >
            +
          </button>
        </div>

        <button
          type="button"
          className={styles.addToCart}
          onClick={handleAddCart}
          disabled={busy || stock < 1}
        >
          {t("pages.shop.detail.details.addToCart")}
        </button>
      </div>

      <button
        type="button"
        className={styles.wishlistBtn}
        onClick={handleWishlist}
      >
        <Heart
          size={17}
          fill={isInWishlist ? "#b94867" : "none"}
          stroke={isInWishlist ? "#b94867" : "currentColor"}
        />
        {isInWishlist
          ? t("pages.shop.detail.details.removeFromWishlist")
          : t("pages.shop.detail.details.addToWishlist")}
      </button>

      <div className={styles.meta}>
        <p>
          <span>{t("pages.shop.detail.details.brand")}</span> {product.brand}
        </p>
        <p>
          <span>{t("pages.shop.detail.details.flavor")}</span> {product.flavor}
        </p>
        <p>
          <span>{t("pages.shop.detail.details.selectedSize")}</span>{" "}
          {selectedSize || "-"}
        </p>
      </div>
    </section>
  );
}
