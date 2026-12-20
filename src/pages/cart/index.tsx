import { cartTotals } from "@/features/cart/model";

import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import CheckoutSteps from "@/components/checkoutSteps/checkoutSteps";
import Layout from "@/components/layout";
import { getLocalizedPath } from "@/helpers/languagePath";
import { useCartItemActions } from "@/hooks/useCartItemActions";
import { useAppSelector, type RootState } from "@/store/store";

import styles from "./cart.module.scss";

export default function Cart() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { busy, removeItem, increaseItem, decreaseItem } = useCartItemActions();

  const cartItems = useAppSelector((state: RootState) => state.cart.items);

  const { subtotal, vat, total } = cartTotals(cartItems);
  const handleOpenProduct = (productId: number) => {
    navigate(getLocalizedPath(`/products/${productId}`));
  };

  return (
    <Layout>
      <main className={styles.cartPage}>
        <section className={styles.hero}>
          <p className={styles.kicker}>{t("pages.cart.kicker")}</p>
          <h1>{t("pages.cart.title")}</h1>
          <p className={styles.heroText}>{t("pages.cart.text")}</p>
        </section>

        <CheckoutSteps activeStep={1} />

        {cartItems.length === 0 ? (
          <section className={styles.emptyCart}>
            <p>{t("pages.cart.empty")}</p>

            <button
              type="button"
              onClick={() => navigate(getLocalizedPath("/products"))}
            >
              {t("pages.cart.goShop")}
            </button>
          </section>
        ) : (
          <section className={styles.cartGrid}>
            <div className={styles.cartTable}>
              <div className={styles.tableHead}>
                <span>{t("pages.cart.product")}</span>
                <span>{t("pages.cart.price")}</span>
                <span>{t("pages.cart.quantity")}</span>
                <span>{t("pages.cart.subtotal")}</span>
                <span />
              </div>

              <div className={styles.cartList}>
                {cartItems.map((item) => {
                  const price =
                    item.discountedPrice > 0
                      ? item.discountedPrice
                      : item.price;

                  const itemSubtotal = price * item.quantity;

                  return (
                    <article
                      key={`${item.id}:${item.selectedSize ?? "default"}`}
                      className={styles.cartItem}
                      onClick={() => handleOpenProduct(item.id)}
                    >
                      <div className={styles.productInfo}>
                        <img src={item.images[0]} alt={item.title} />

                        <div>
                          <h4>{item.title}</h4>
                          <p>
                            {t("pages.cart.category")}: {item.category}
                          </p>
                          <p>
                            {t("pages.cart.flavor")}: {item.flavor}
                          </p>
                          {item.selectedSize && <p>{item.selectedSize}</p>}
                        </div>
                      </div>

                      <p className={styles.price}>${price.toFixed(2)}</p>

                      <div className={styles.quantity}>
                        <button
                          disabled={busy}
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            decreaseItem(item);
                          }}
                        >
                          -
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          disabled={busy}
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            increaseItem(item);
                          }}
                        >
                          +
                        </button>
                      </div>

                      <p className={styles.subtotal}>
                        ${itemSubtotal.toFixed(2)}
                      </p>

                      <button
                        disabled={busy}
                        type="button"
                        className={styles.removeBtn}
                        onClick={(event) => {
                          event.stopPropagation();
                          removeItem(item);
                        }}
                      >
                        x
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>

            <aside className={styles.cartTotals}>
              <h3>{t("pages.cart.totals")}</h3>

              <div className={styles.totalLine}>
                <span>{t("pages.cart.subtotal")}</span>
                <strong>${subtotal.toFixed(2)}</strong>
              </div>

              <div className={styles.shippingBlock}>
                <span>{t("pages.cart.shipping.title")}</span>
                <p>{t("pages.cart.shipping.free")}</p>
              </div>

              <div className={styles.totalLine}>
                <span>{t("pages.cart.vat")}</span>
                <strong>${vat.toFixed(2)}</strong>
              </div>

              <div className={`${styles.totalLine} ${styles.grandTotal}`}>
                <span>{t("pages.cart.total")}</span>
                <strong>${total.toFixed(2)}</strong>
              </div>

              <button
                type="button"
                className={styles.checkoutBtn}
                onClick={() => navigate(getLocalizedPath("/checkout"))}
              >
                {t("pages.cart.checkout")}
              </button>
            </aside>
          </section>
        )}
      </main>
    </Layout>
  );
}
