import test from "node:test";
import assert from "node:assert/strict";
import {
  cartLine,
  cartTotals,
  changeLine,
} from "../src/features/cart/model.ts";
import {
  catalogRequest,
  changeParam,
  isValidQuery,
} from "../src/features/catalog/query.ts";

const cake = {
  id: 1,
  quantity: 5,
  price: 45,
  discountedPrice: 39,
  sizes: [
    { id: 2, label: "Medium" },
    { id: 3, label: "Large" },
  ],
};
test("one quick add never copies warehouse stock into order quantity", () => {
  const item = cartLine(cake);
  assert.equal(item.quantity, 1);
  assert.equal(item.stock, 5);
  assert.equal(item.selectedSize, "Medium");
  assert.equal(changeLine([item], item, "add")[0].quantity, 2);
});
test("variants are separate but share the same stock", () => {
  const a = cartLine(cake, 3),
    b = cartLine(cake, 2, "Large");
  const rows = changeLine([a], b, "add");
  assert.equal(rows.length, 2);
  assert.equal(changeLine(rows, a, "increase"), null);
  assert.deepEqual(changeLine(rows, a, "remove"), [b]);
  assert.equal(changeLine([b], b, "decrease")[0].quantity, 1);
});
test("5% VAT is rounded in cents on the full subtotal", () => {
  assert.deepEqual(cartTotals([cartLine(cake)]), {
    subtotal: 39,
    vat: 1.95,
    total: 40.95,
    shipping: 0,
    cartCount: 1,
  });
  assert.equal(
    cartTotals([cartLine({ ...cake, price: 49, discountedPrice: 0 })]).total,
    51.45,
  );
  assert.equal(
    cartTotals([cartLine({ ...cake, price: 1.1, discountedPrice: 0 })]).vat,
    0.06,
  );
});
test("queries respect the backend length rules", () => {
  for (const q of ["", "  ", " x ", "a".repeat(301)])
    assert.equal(isValidQuery(q), false);
  assert.equal(isValidQuery("şokoladlı tort"), true);
});
test("hybrid is the default and sorting preserves repeated filters", () => {
  const params = new URLSearchParams(
    "q=chocolate&page=2&flavors=Oreo&flavors=Chocolate",
  );
  const sorted = changeParam(params, "sort", "priceLow");
  const url = new URL(catalogRequest(sorted, "pl").url, "http://localhost");
  assert.equal(url.pathname, "/hybrid-search/");
  assert.equal(url.searchParams.get("q"), "chocolate");
  assert.equal(url.searchParams.get("lang"), "pl");
  assert.equal(url.searchParams.get("sort"), "priceLow");
  assert.deepEqual(url.searchParams.getAll("flavors"), ["Oreo", "Chocolate"]);
  assert.equal(sorted.has("page"), false);
});
test("semantic search stays active when filtering a multilingual query", () => {
  const params = changeParam(
    new URLSearchParams("mode=ai&q=limonlu+tort"),
    "sizes",
    "Medium",
    true,
  );
  const url = new URL(catalogRequest(params, "az").url, "http://localhost");
  assert.equal(url.pathname, "/ai-search/");
  assert.equal(url.searchParams.get("sizes"), "Medium");
  assert.equal(url.searchParams.get("q"), "limonlu tort");
});

import {
  getIsBillingFormValid,
  validBillingField,
} from "../src/pages/checkout/sections/billingForm/validation.ts";

test("billing field feedback uses the same limits as submission", () => {
  const form = {
    firstName: "Test",
    lastName: "User",
    country: "Poland",
    streetAddress: "Long street",
    postcode: "00100",
    city: "Warsaw",
    phone: "0000000",
    email: "test@example.test",
    companyName: "",
    apartment: "",
    province: "",
  };
  assert.ok(getIsBillingFormValid(form));
  for (const [field, value] of [
    ["firstName", " a "],
    ["phone", "1234"],
    ["email", "a@@b.co"],
    ["province", "a".repeat(101)],
  ]) {
    assert.equal(validBillingField(field, value), false);
    assert.equal(getIsBillingFormValid({ ...form, [field]: value }), false);
  }
});
