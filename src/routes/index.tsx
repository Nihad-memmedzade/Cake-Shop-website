import * as Pages from "@/pages";

export const routes = [
  { path: "/admin", component: <Pages.Admin /> },

  { path: "/", component: <Pages.Home /> },

  { path: "/contact", component: <Pages.Contact /> },

  { path: "/products", component: <Pages.Shop /> },

  { path: "/products/:id", component: <Pages.ProductDetail /> },

  { path: "/auth/login", component: <Pages.Login /> },

  { path: "/auth/register", component: <Pages.Register /> },

  { path: "/auth/lost-password", component: <Pages.LostPassword /> },

  { path: "/account/details", component: <Pages.AccountDetails /> },

  { path: "/account/wishlist", component: <Pages.Wishlist /> },

  { path: "/account/orders", component: <Pages.Orders /> },

  { path: "/cart", component: <Pages.Cart /> },

  { path: "/checkout", component: <Pages.Checkout /> },

  { path: "/confirmation", component: <Pages.Confirmation /> },

  { path: "/error", component: <Pages.ErrorPage /> },

  { path: "*", component: <Pages.ErrorPage /> },
];

export default routes;
