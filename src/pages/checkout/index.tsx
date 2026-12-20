import { cartTotals } from "@/features/cart/model";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import CheckoutSteps from "@/components/checkoutSteps/checkoutSteps";
import Layout from "@/components/layout";
import { getLocalizedPath } from "@/helpers/languagePath";
import { clearCart } from "@/store/cartSlice";
import { createOrderThunk } from "@/store/orderSlice";
import { useAppDispatch, useAppSelector, type RootState } from "@/store/store";

import BillingForm from "./sections/billingForm";
import {
  getIsBillingFormValid,
  type BillingFormValues,
} from "./sections/billingForm/validation";
import OrderSummary from "./sections/orderSummary";
import type { PaymentMethod } from "@/types/order";
import PaymentMethods from "./sections/paymentMethods";

import styles from "./checkout.module.scss";

const initialBillingValues: BillingFormValues = {
  firstName: "",
  lastName: "",
  companyName: "",
  country: "",
  streetAddress: "",
  apartment: "",
  city: "",
  postcode: "",
  province: "",
  phone: "",
  email: "",
};

export default function Checkout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [billingValues, setBillingValues] =
    useState<BillingFormValues>(initialBillingValues);
  const [showBillingErrors, setShowBillingErrors] = useState(false);

  const items = useAppSelector((state: RootState) => state.cart.items);
  const user = useAppSelector((state: RootState) => state.auth.user);
  const orderLoading = useAppSelector(
    (state: RootState) => state.orders.loading,
  );
  const orderError = useAppSelector((state: RootState) => state.orders.error);

  const { shipping, vat, total } = cartTotals(items);
  const busy = useAppSelector((state) => state.cart.loading);
  const requestKey = useRef<{ items: string; key: string } | null>(null);
  const isBillingFormValid = getIsBillingFormValid(billingValues);

  const handleBillingChange = <K extends keyof BillingFormValues>(
    key: K,
    value: BillingFormValues[K],
  ) => {
    requestKey.current = null;
    setBillingValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      navigate(getLocalizedPath("/auth/login"));
      return;
    }

    if (!isBillingFormValid) {
      setShowBillingErrors(true);
      return;
    }

    const orderItems = items
      .map((item) => ({
        productId: Number(item.id),
        quantity: Number(item.quantity),
        size: item.selectedSize || null,
      }))
      .filter((item) => item.productId > 0 && item.quantity > 0);

    if (!orderItems.length) {
      return;
    }

    const snapshot = JSON.stringify(orderItems);
    if (requestKey.current?.items !== snapshot) {
      const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("");
      requestKey.current = { items: snapshot, key };
    }
    const result = await dispatch(
      createOrderThunk({
        requestKey: requestKey.current.key,
        paymentMethod,
        billingDetails: billingValues,
        items: orderItems,
      }),
    );

    if (createOrderThunk.fulfilled.match(result)) {
      requestKey.current = null;
      dispatch(clearCart());
      navigate(
        `${getLocalizedPath("/confirmation")}?orderId=${result.payload.id}`,
      );
    }
  };

  return (
    <Layout>
      <main className={styles.checkoutPage}>
        <section className={styles.hero}>
          <p className={styles.kicker}>{t("pages.checkout.kicker")}</p>
          <h1>{t("pages.checkout.title")}</h1>
          <p className={styles.heroText}>{t("pages.checkout.text")}</p>
        </section>

        <CheckoutSteps activeStep={2} />

        <section className={styles.checkoutGrid}>
          <BillingForm
            values={billingValues}
            showErrors={showBillingErrors}
            onChange={handleBillingChange}
          />

          <aside>
            <OrderSummary shipping={shipping} vat={vat} total={total} />

            <PaymentMethods
              value={paymentMethod}
              onChange={(method) => {
                requestKey.current = null;
                setPaymentMethod(method);
              }}
            />

            <button
              type="button"
              className={styles.placeOrderBtn}
              onClick={handlePlaceOrder}
              disabled={!items.length || orderLoading || busy}
            >
              {orderLoading
                ? t("pages.checkout.placingOrder")
                : t("pages.checkout.placeOrder")}
            </button>

            {!user && (
              <p className={styles.authNotice}>
                {t("pages.checkout.authNotice")}
              </p>
            )}

            {orderError && (
              <p className={styles.authNotice}>
                {t("common.validation." + orderError, {
                  defaultValue: orderError,
                })}
              </p>
            )}
          </aside>
        </section>
      </main>
    </Layout>
  );
}
