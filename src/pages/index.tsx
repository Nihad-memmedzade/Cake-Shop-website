import { lazy } from "react";
export const Home = lazy(() => import("./home"));
export const Contact = lazy(() => import("./contact"));
export const Shop = lazy(() => import("./shop"));
export const ProductDetail = lazy(() => import("./shop/details"));
export const Admin = lazy(() => import("./admin/AdminDashboard"));
export const AccountDetails = lazy(() => import("./account/accountDetail"));
export const Wishlist = lazy(() => import("./account/wishlist"));
export const Orders = lazy(() => import("./account/orders"));

export const Login = lazy(() => import("./auth/login"));
export const Register = lazy(() => import("./auth/register"));
export const LostPassword = lazy(() => import("./auth/lostPassword"));

export const Cart = lazy(() => import("./cart"));
export const Checkout = lazy(() => import("./checkout"));
export const Confirmation = lazy(() => import("./confirmation"));
export const ErrorPage = lazy(() => import("./error"));
