import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import api from "@/api";
import type { Product } from "@/types/product";
import type { FilterContentProps } from "@/types/shop";
import {
  catalogRequest,
  changeParam,
  isValidQuery,
  type SearchMode,
} from "./query";

type CatalogResult = { url: string; items: Product[]; failed: boolean };
type SearchResponse = Product[] | { results: Product[] };

function useResults(url: string, invalid: boolean) {
  const { t } = useTranslation();
  const [result, setResult] = useState<CatalogResult>();
  useEffect(() => {
    if (invalid) return;
    const controller = new AbortController();
    const { signal } = controller;
    api
      .get<SearchResponse>(url, { signal, timeout: 60000 })
      .then(({ data }) => {
        if (!signal.aborted)
          setResult({
            url,
            items: Array.isArray(data) ? data : data.results,
            failed: false,
          });
      })
      .catch(() => {
        if (!signal.aborted) setResult({ url, items: [], failed: true });
      });
    return () => controller.abort();
  }, [url, invalid]);
  const active = result?.url === url ? result : undefined;
  return {
    items: active?.items ?? [],
    loading: !invalid && !active,
    error: invalid
      ? t("common.validation.searchLength")
      : active?.failed
        ? t("common.validation.catalogFailed")
        : null,
  };
}

export function useCatalog() {
  const [params, setParams] = useSearchParams();
  const { i18n } = useTranslation();
  const { query, mode, url } = catalogRequest(params, i18n.language);
  const results = useResults(url, Boolean(query) && !isValidQuery(query));
  const selectedCategory = params.get("category") || "";
  const update = (key: string, value: string, multi = false) =>
    setParams(changeParam(params, key, value, multi));
  const filterContentProps: FilterContentProps = {
    selectedCategory,
    selectedFlavors: params.getAll("flavors"),
    selectedTags: params.getAll("tags"),
    selectedSizes: params.getAll("sizes"),
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    onCategoryChange: (value) =>
      update("category", selectedCategory === value ? "" : value),
    onFlavorChange: (value) => update("flavors", value, true),
    onTagChange: (value) => update("tags", value, true),
    onSizeChange: (value) => update("sizes", value, true),
    onPriceChange: (min, max) => {
      const next = changeParam(params, "minPrice", min === "0" ? "" : min);
      setParams(changeParam(next, "maxPrice", max === "100" ? "" : max));
    },
  };
  const page = Number(params.get("page"));
  const activeFilterCount = [
    "category",
    "flavors",
    "tags",
    "sizes",
    "minPrice",
    "maxPrice",
  ].reduce((sum, key) => sum + params.getAll(key).length, 0);
  return {
    ...results,
    query,
    searchMode: mode,
    activeFilterCount,
    filterContentProps,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    sort: params.get("sort") || "default",
    handleSortChange: (value: string) =>
      update("sort", value === "default" ? "" : value),
    handleSearchModeChange: (value: SearchMode) =>
      update("mode", value === "ai" ? value : ""),
    handleClearFilters: () => {
      const next = new URLSearchParams();
      if (query) next.set("q", query);
      if (mode === "ai") next.set("mode", mode);
      setParams(next);
    },
    handlePageChange: (value: number) => {
      update("page", value > 1 ? String(value) : "");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  };
}
