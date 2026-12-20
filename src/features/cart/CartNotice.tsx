import { useTranslation } from "react-i18next";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { dismissCartError } from "@/store/cartSlice";
import { useEffect } from "react";
import style from "./notice.module.scss";

export default function CartNotice() {
  const error = useAppSelector((state) => state.cart.error);
  const dispatch = useAppDispatch();
  const { t } = useTranslation();
  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => dispatch(dismissCartError()), 5000);
    return () => window.clearTimeout(timer);
  }, [dispatch, error]);
  return error ? (
    <div className={style.notice} role="alert">
      {t("common.validation." + error)}
    </div>
  ) : null;
}
