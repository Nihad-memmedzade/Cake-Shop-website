import Layout from "@/components/layout";
import ProductCard from "@/components/productCard/productCard";
import { useState } from "react";
import { useCatalog } from "@/features/catalog/useCatalog";
import EmptyState from "./sections/EmptyState";
import FilterDrawer from "./sections/FilterDrawer";
import FilterSidebar from "./sections/FilterSidebar";
import ShopHero from "./sections/ShopHero";
import ShopPagination from "./sections/ShopPagination";
import ShopToolbar from "./sections/ShopToolbar";
import style from "./shop.module.scss";
import PageLoader from "@/components/pageLoader/pageLoader";
import { useTranslation } from "react-i18next";

const PRODUCTS_PER_PAGE = 6;

export default function Shop() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const { t } = useTranslation();
  const {
    query,
    searchMode,
    activeFilterCount,
    filterContentProps,
    page,
    sort,
    items,
    loading,
    error,
    handleSortChange,
    handleSearchModeChange,
    handleClearFilters,
    handlePageChange,
  } = useCatalog();
  const totalPages = Math.max(1, Math.ceil(items.length / PRODUCTS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginatedItems = items.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE,
  );

  if (loading) {
    return (
      <PageLoader
        fullPage
        title={t("pages.shop.loader.title")}
        text={t("pages.shop.loader.text")}
      />
    );
  }
  return (
    <Layout>
      <main className={style.page}>
        <ShopHero />

        <FilterDrawer
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          onClearFilters={handleClearFilters}
          {...filterContentProps}
        />

        <div className={style.container}>
          <FilterSidebar
            onClearFilters={handleClearFilters}
            {...filterContentProps}
          />

          <section className={style.content}>
            <ShopToolbar
              searchMode={searchMode}
              showSearchMode={Boolean(query)}
              onSearchModeChange={handleSearchModeChange}
              sort={sort}
              itemsCount={items.length}
              loading={loading}
              activeFilterCount={activeFilterCount}
              onSortChange={handleSortChange}
              onOpenFilter={() => setIsFilterOpen(true)}
            />

            {error && <p className={style.errorText}>{error}</p>}

            {!loading && !error && items.length === 0 && <EmptyState />}

            <div className={style.grid3}>
              {paginatedItems.map((item) => (
                <ProductCard key={item.id} card={item} />
              ))}
            </div>

            {items.length > PRODUCTS_PER_PAGE && (
              <ShopPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </section>
        </div>
      </main>
    </Layout>
  );
}
