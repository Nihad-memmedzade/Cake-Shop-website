import { isValidEmail } from "../../../../helpers/validation.ts";
import type { BillingDetails } from "../../../../types/order";

export type BillingFormValues = Required<BillingDetails>;
const limits: Record<keyof BillingFormValues, [number, number]> = {
  firstName: [2, 80],
  lastName: [2, 80],
  country: [2, 80],
  city: [2, 80],
  streetAddress: [3, 180],
  postcode: [2, 30],
  phone: [5, 40],
  email: [1, 160],
  companyName: [0, 160],
  apartment: [0, 120],
  province: [0, 100],
};

export function validBillingField(
  field: keyof BillingFormValues,
  input: string,
) {
  const [minimum, maximum] = limits[field];
  const value = input.trim();
  return (
    value.length >= minimum &&
    value.length <= maximum &&
    (field !== "email" || isValidEmail(value))
  );
}

export function getIsBillingFormValid(values: BillingFormValues) {
  return (Object.keys(limits) as Array<keyof BillingFormValues>).every(
    (field) => validBillingField(field, values[field]),
  );
}
