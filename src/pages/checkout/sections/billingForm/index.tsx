import { useTranslation } from "react-i18next";

import styles from "./billingForm.module.scss";

import {
  getIsBillingFormValid,
  validBillingField,
  type BillingFormValues,
} from "./validation";

const getOnlyNumbers = (value: string) => value.replace(/\D/g, "");

type BillingFormProps = {
  values: BillingFormValues;
  showErrors: boolean;
  onChange: <K extends keyof BillingFormValues>(
    key: K,
    value: BillingFormValues[K],
  ) => void;
};

export default function BillingForm({
  values,
  showErrors,
  onChange,
}: BillingFormProps) {
  const { t } = useTranslation();

  const getInputClassName = (field: keyof BillingFormValues) => {
    return showErrors && !validBillingField(field, values[field])
      ? styles.inputError
      : "";
  };

  return (
    <section className={styles.billingForm}>
      <h3>{t("pages.checkout.billing.title")}</h3>

      <form className={styles.form}>
        <div className={styles.rowTwo}>
          <input
            type="text"
            placeholder={t("pages.checkout.billing.firstName")}
            value={values.firstName}
            className={getInputClassName("firstName")}
            onChange={(event) => onChange("firstName", event.target.value)}
          />

          <input
            type="text"
            placeholder={t("pages.checkout.billing.lastName")}
            value={values.lastName}
            className={getInputClassName("lastName")}
            onChange={(event) => onChange("lastName", event.target.value)}
          />
        </div>

        <input
          type="text"
          placeholder={t("pages.checkout.billing.company")}
          value={values.companyName}
          className={getInputClassName("companyName")}
          onChange={(event) => onChange("companyName", event.target.value)}
        />

        <select
          value={values.country}
          className={getInputClassName("country")}
          onChange={(event) => onChange("country", event.target.value)}
        >
          <option value="" disabled>
            {t("pages.checkout.billing.country")}
          </option>
          <option value="azerbaijan">
            {t("pages.checkout.billing.countries.azerbaijan")}
          </option>
          <option value="poland">
            {t("pages.checkout.billing.countries.poland")}
          </option>
          <option value="turkey">
            {t("pages.checkout.billing.countries.turkey")}
          </option>
        </select>

        <input
          type="text"
          placeholder={t("pages.checkout.billing.street")}
          value={values.streetAddress}
          className={getInputClassName("streetAddress")}
          onChange={(event) => onChange("streetAddress", event.target.value)}
        />

        <input
          type="text"
          placeholder={t("pages.checkout.billing.apartment")}
          value={values.apartment}
          className={getInputClassName("apartment")}
          onChange={(event) => onChange("apartment", event.target.value)}
        />

        <input
          type="text"
          placeholder={t("pages.checkout.billing.city")}
          value={values.city}
          className={getInputClassName("city")}
          onChange={(event) => onChange("city", event.target.value)}
        />

        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder={t("pages.checkout.billing.postcode")}
          value={values.postcode}
          className={getInputClassName("postcode")}
          onChange={(event) =>
            onChange("postcode", getOnlyNumbers(event.target.value))
          }
        />

        <input
          type="text"
          placeholder={t("pages.checkout.billing.province")}
          value={values.province}
          className={getInputClassName("province")}
          onChange={(event) => onChange("province", event.target.value)}
        />

        <input
          type="tel"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder={t("pages.checkout.billing.phone")}
          value={values.phone}
          className={getInputClassName("phone")}
          onChange={(event) =>
            onChange("phone", getOnlyNumbers(event.target.value))
          }
        />

        <input
          type="email"
          placeholder={t("pages.checkout.billing.email")}
          value={values.email}
          className={getInputClassName("email")}
          onChange={(event) => onChange("email", event.target.value)}
        />

        {showErrors && !getIsBillingFormValid(values) && (
          <p className={styles.errorText}>
            {t("pages.checkout.billing.error")}
          </p>
        )}
      </form>
    </section>
  );
}
