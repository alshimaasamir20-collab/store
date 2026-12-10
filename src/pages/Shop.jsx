import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { getProductEffectivePrice, getProducts } from "../api/products.api";
import ProductCard from "../components/common/ProductCard";

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const selectedCategory = searchParams.get("category") || "all";
  const searchQuery = searchParams.get("search") || "";
  const sortBy = searchParams.get("sort") || "default";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        setLoading(true);
        setError("");
        const data = await getProducts({ limit: 100 }, { signal: controller.signal });
        setAllProducts(Array.isArray(data?.products) ? data.products : []);
      } catch (err) {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          setError("Failed to load products.");
        }
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
    return () => controller.abort();
  }, []);

  const categories = useMemo(() => {
    const set = new Set();
    for (const p of allProducts) {
      if (p?.category?.trim()) set.add(p.category.trim());
    }
    return Array.from(set);
  }, [allProducts]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "all" || value === "default") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const min = minPrice !== "" ? Number(minPrice) : null;
    const max = maxPrice !== "" ? Number(maxPrice) : null;

    let list = allProducts.filter((product) => {
      if (
        selectedCategory !== "all" &&
        String(product.category || "").toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }

      if (q) {
        const haystack = [
          product.name,
          product.shortDescription,
          product.description,
          product.brand,
          product.category,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      const price = getProductEffectivePrice(product);
      if (min !== null && Number.isFinite(min) && price < min) return false;
      if (max !== null && Number.isFinite(max) && price > max) return false;

      return true;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort(
        (a, b) => getProductEffectivePrice(a) - getProductEffectivePrice(b),
      );
    } else if (sortBy === "price-desc") {
      list = [...list].sort(
        (a, b) => getProductEffectivePrice(b) - getProductEffectivePrice(a),
      );
    } else if (sortBy === "rating") {
      list = [...list].sort((a, b) => Number(b.averageRating || 0) - Number(a.averageRating || 0));
    } else if (sortBy === "newest") {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
      );
    }

    return list;
  }, [allProducts, selectedCategory, searchQuery, minPrice, maxPrice, sortBy]);

  const hasActiveFilters =
    selectedCategory !== "all" ||
    searchQuery !== "" ||
    sortBy !== "default" ||
    minPrice !== "" ||
    maxPrice !== "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Controls */}
      <div className="mb-10 flex flex-col gap-6 rounded-[32px] border border-[#CFE3D8] bg-white p-8 shadow-lg shadow-[#123C35]/5 transition-all duration-300 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924] md:p-10">
        <div className="flex flex-wrap items-center justify-between gap-5">
  <div>
    <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#187A63] dark:text-[#D6A85C]">
      Store Catalog
    </p>

    <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-[#123C35] dark:text-[#E9F5EF]">
      All Products
    </h1>
  </div>
          <span className="rounded-2xl border border-[#CFE3D8] bg-[#F3F8F5] px-5 py-2.5 text-sm font-bold text-[#123C35] shadow-sm transition-all duration-300 hover:shadow-md dark:border-[#D6A85C]/20 dark:bg-[#123C35] dark:text-[#D6A85C]">
  {filteredProducts.length} {filteredProducts.length === 1 ? "Product" : "Products"}
</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => updateParam("search", e.target.value)}
              placeholder="Search products by name, brand, or keyword..."
              aria-label="Search products"
              className="w-full rounded-2xl border border-[#CFE3D8] bg-[#F3F8F5] py-3.5 pl-11 pr-4 text-sm text-[#123C35] shadow-sm transition-all duration-300 placeholder-[#4C695E] hover:border-[#A4C9B7] focus:border-[#187A63] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#187A63]/10 dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:text-[#E9F5EF] dark:placeholder-[#A4BDB2] dark:focus:border-[#D6A85C] dark:focus:ring-[#D6A85C]/10"
            />
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            aria-expanded={filtersOpen}
className="inline-flex items-center gap-2 rounded-2xl border border-[#CFE3D8] bg-white px-5 py-3.5 text-sm font-semibold text-[#123C35] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#187A63] hover:shadow-md dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:text-[#E9F5EF] dark:hover:border-[#D6A85C]"          >
            <SlidersHorizontal size={16} />
            <span>Filters</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
className="inline-flex items-center gap-2 rounded-2xl border border-[#D6A85C]/50 bg-[#D6A85C]/10 px-4 py-3.5 text-xs font-bold text-[#8C6320] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#D6A85C]/20 hover:shadow-md dark:border-[#D6A85C]/30 dark:text-[#D6A85C]"            >
              <X size={14} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {/* Filter Panel */}
        {filtersOpen && (
          <div className="grid gap-6 border-t border-[#CFE3D8] pt-5 md:grid-cols-3 dark:border-[#E9F5EF]/10">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#187A63] dark:text-[#D6A85C]">
                Category
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updateParam("category", "all")}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    selectedCategory === "all"
                      ? "bg-[#187A63] text-[#E9F5EF]"
                      : "border border-[#CFE3D8] text-[#123C35] hover:bg-[#E9F5EF] dark:border-[#E9F5EF]/15 dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => updateParam("category", cat)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      selectedCategory.toLowerCase() === cat.toLowerCase()
                        ? "bg-[#187A63] text-[#E9F5EF]"
                        : "border border-[#CFE3D8] text-[#123C35] hover:bg-[#E9F5EF] dark:border-[#E9F5EF]/15 dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#187A63] dark:text-[#D6A85C]">
                Price Range (EGP)
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => updateParam("minPrice", e.target.value)}
                  className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] px-3 py-2 text-xs text-[#123C35] focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:text-[#E9F5EF] dark:focus:border-[#D6A85C]"
                />
                <span className="text-xs text-[#4C695E] dark:text-[#A4BDB2]">to</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => updateParam("maxPrice", e.target.value)}
                  className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] px-3 py-2 text-xs text-[#123C35] focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:text-[#E9F5EF] dark:focus:border-[#D6A85C]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="shop-sort"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#187A63] dark:text-[#D6A85C]"
              >
                Sort By
              </label>
              <select
                id="shop-sort"
                value={sortBy}
                onChange={(e) => updateParam("sort", e.target.value)}
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] px-3 py-2 text-sm text-[#123C35] focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:text-[#E9F5EF] dark:focus:border-[#D6A85C]"
              >
                <option value="default">Default</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex min-h-[35vh] items-center justify-center">
          <Loader2 size={28} className="animate-spin text-[#187A63] dark:text-[#D6A85C]" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 text-sm text-rose-600 dark:text-rose-300">
          {error}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-[#CFE3D8] bg-white p-12 text-center dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
          <p className="text-base font-semibold text-[#123C35] dark:text-[#E9F5EF]">
            No matching products found.
          </p>
          <p className="mt-1 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
            Try adjusting your search or filter criteria.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-4 rounded-xl bg-[#187A63] px-4 py-2 text-xs font-semibold text-[#E9F5EF] transition hover:bg-[#123C35]"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
