export type FilterContentProps = {
  selectedCategory: string;
  selectedFlavors: string[];
  selectedTags: string[];
  selectedSizes: string[];
  minPrice: string;
  maxPrice: string;
  onCategoryChange: (category: string) => void;
  onFlavorChange: (flavor: string) => void;
  onTagChange: (tag: string) => void;
  onSizeChange: (size: string) => void;
  onPriceChange: (min: string, max: string) => void;
};
