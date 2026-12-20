import { useTranslation } from "react-i18next";
import React, { Suspense, useEffect } from "react";
import { Route, Routes } from "react-router-dom";

import { supportedLngs } from "@/i18n";
import publicRoutes from "@/routes";
import { LanguageMiddleware } from "@/routes/middlewares";
import { getMeThunk } from "@/store/authSlice";
import { fetchWishlist, restoreGuestWishlist } from "@/store/wishlistSlice";
import { fetchCart, restoreGuestCart } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/store";

export default function App() {
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((state) => state.auth.accessToken);

  const { i18n } = useTranslation();
  const language =
    i18n.resolvedLanguage?.split("-")[0] || i18n.language?.split("-")[0] || "en";

  useEffect(() => {
    if (accessToken) void dispatch(getMeThunk());
  }, [accessToken, dispatch]);

  useEffect(() => {
    if (accessToken) {
      void dispatch(fetchWishlist());
      void dispatch(fetchCart());
    } else {
      dispatch(restoreGuestWishlist());
      dispatch(restoreGuestCart());
    }
  }, [accessToken, dispatch, language]);

  return (
    <Suspense fallback={null}>
      <Routes>
        {publicRoutes.map((route, index) => (
          <React.Fragment key={route.path || index}>
            <Route
              path={route.path}
              element={
                <LanguageMiddleware>{route.component}</LanguageMiddleware>
              }
            />

            {supportedLngs.map((lng) => (
              <Route
                key={`${route.path}-${lng}`}
                path={`/${lng}/${route.path.replace("/", "")}`}
                element={
                  <LanguageMiddleware>{route.component}</LanguageMiddleware>
                }
              />
            ))}
          </React.Fragment>
        ))}
      </Routes>
    </Suspense>
  );
}
