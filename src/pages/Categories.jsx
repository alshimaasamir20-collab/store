
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Loader2,
  Package,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import {
  formatCurrency,
  getProductEffectivePrice,
  getProductImageUrl,
  getProducts,
} from "../api/products.api";

export default function Categories() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts(
          { limit: 100 },
          { signal: controller.signal }
        );

        setProducts(Array.isArray(data?.products) ? data.products : []);
      } catch (err) {
        if (
          err.name !== "CanceledError" &&
          err.name !== "AbortError"
        ) {
          setError("Failed to load categories.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => controller.abort();
  }, []);

  const categories = useMemo(() => {
    const grouped = new Map();

    for (const product of products) {
      const cat = product?.category?.trim();
      if (!cat) continue;

      const price = getProductEffectivePrice(product);

      if (!grouped.has(cat)) {
        grouped.set(cat, {
          name: cat,
          count: 0,
          minPrice: price,
          maxPrice: price,
          image: getProductImageUrl(product),
        });
      }

      const entry = grouped.get(cat);

      entry.count += 1;
      entry.minPrice = Math.min(entry.minPrice, price);
      entry.maxPrice = Math.max(entry.maxPrice, price);

      if (!entry.image) {
        entry.image = getProductImageUrl(product);
      }
    }

    return Array.from(grouped.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [products]);

  const totalProducts = categories.reduce(
    (total, cat) => total + cat.count,
    0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

      {/* Page Header */}
      <div className="relative mb-10 overflow-hidden rounded-3xl border border-[#CFE3D8] bg-white p-6 shadow-sm sm:p-9 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">

        <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[25px] border-[#E9F5EF] opacity-60 dark:border-[#123C35]" />

        <div className="relative z-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#CFE3D8] bg-[#E9F5EF] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#187A63] dark:border-[#D6A85C]/20 dark:bg-[#123C35] dark:text-[#D6A85C]">
            <Sparkles size={14} />
            Browse Our Collection
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#123C35] sm:text-4xl dark:text-[#E9F5EF]">
            Product Categories
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-[#4C695E] sm:text-base dark:text-[#A4BDB2]">
            Discover our carefully organized collections and find
            exactly what you're looking for at Koda Store.
          </p>

          {/* Statistics */}
          {!loading && !error && (
            <div className="mt-8 flex flex-wrap gap-3">

              <div className="flex min-w-[145px] items-center gap-3 rounded-xl border border-[#CFE3D8] bg-[#E9F5EF]/70 px-4 py-3 dark:border-[#E9F5EF]/10 dark:bg-[#123C35]/50">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#123C35] text-[#D6A85C]">
                  <Layers size={19} />
                </div>

                <div>
                  <p className="text-xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
                    {categories.length}
                  </p>
                  <p className="text-xs text-[#4C695E] dark:text-[#A4BDB2]">
                    Categories
                  </p>
                </div>
              </div>

              <div className="flex min-w-[145px] items-center gap-3 rounded-xl border border-[#CFE3D8] bg-[#E9F5EF]/70 px-4 py-3 dark:border-[#E9F5EF]/10 dark:bg-[#123C35]/50">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#123C35] text-[#D6A85C]">
                  <Package size={19} />
                </div>

                <div>
                  <p className="text-xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
                    {totalProducts}
                  </p>
                  <p className="text-xs text-[#4C695E] dark:text-[#A4BDB2]">
                    Products
                  </p>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>

      {/* Section Heading */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#187A63] dark:text-[#D6A85C]">
            Find Your Favorites
          </p>

          <h2 className="mt-1 text-2xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
            Explore Collections
          </h2>
        </div>

        {!loading && !error && categories.length > 0 && (
          <p className="text-xs font-medium text-[#4C695E] dark:text-[#A4BDB2]">
            Showing {categories.length} collections
          </p>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-[#CFE3D8] bg-white dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]"
            >
              <div className="aspect-[16/9] animate-pulse bg-[#E9F5EF] dark:bg-[#123C35]" />

              <div className="space-y-4 p-5">
                <div className="h-5 w-2/3 animate-pulse rounded bg-[#E9F5EF] dark:bg-[#123C35]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[#E9F5EF] dark:bg-[#123C35]" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-[#E9F5EF] dark:bg-[#123C35]" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 text-sm text-rose-600 dark:text-rose-300">
          {error}
        </div>
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#CFE3D8] bg-white px-5 py-16 text-center dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E9F5EF] text-[#187A63] dark:bg-[#123C35] dark:text-[#D6A85C]">
            <ShoppingBag size={30} />
          </div>

          <h3 className="text-lg font-bold text-[#123C35] dark:text-[#E9F5EF]">
            No Categories Available
          </h3>

          <p className="mt-2 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
            There are no product categories to display right now.
          </p>
        </div>
      ) : (

        /* Categories Grid */
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group relative overflow-hidden rounded-2xl border border-[#CFE3D8] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#187A63] hover:shadow-lg hover:shadow-[#123C35]/10 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924] dark:hover:border-[#D6A85C]/50 dark:hover:shadow-black/20"
            >

              {/* Category Image */}
              <div className="relative aspect-[16/9] overflow-hidden bg-[#E9F5EF] dark:bg-[#123C35]">

                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Layers
                      size={42}
                      className="text-[#187A63] dark:text-[#D6A85C]"
                    />
                  </div>
                )}

                {/* Image Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#123C35]/70 via-transparent to-transparent opacity-80" />

                {/* Product Count */}
                <div className="absolute right-4 top-4">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 bg-[#123C35]/85 px-3 py-1.5 text-xs font-semibold text-[#E9F5EF] shadow-sm backdrop-blur-sm">
                    <Package size={13} />
                    {cat.count} {cat.count === 1 ? "Item" : "Items"}
                  </span>
                </div>

                {/* Image Title */}
                <div className="absolute bottom-4 left-5 right-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D6A85C]">
                    Koda Collection
                  </p>

                  <h3 className="mt-1 truncate text-xl font-extrabold capitalize text-white">
                    {cat.name}
                  </h3>
                </div>
              </div>

              {/* Category Information */}
              <div className="p-5">

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#4C695E] dark:text-[#A4BDB2]">
                      Price Range
                    </p>

                    <p className="mt-1 text-sm font-bold text-[#123C35] dark:text-[#E9F5EF]">
                      {formatCurrency(cat.minPrice)}
                      {cat.minPrice !== cat.maxPrice && (
                        <>
                          <span className="mx-1.5 text-[#187A63] dark:text-[#D6A85C]">
                            –
                          </span>
                          {formatCurrency(cat.maxPrice)}
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E9F5EF] text-[#187A63] transition-all duration-300 group-hover:bg-[#123C35] group-hover:text-[#D6A85C] dark:bg-[#123C35] dark:text-[#D6A85C]">
                    <ArrowUpRight
                      size={18}
                      className="transition-transform duration-300 group-hover:rotate-45"
                    />
                  </div>
                </div>

                <div className="my-4 h-px bg-[#CFE3D8] dark:bg-[#E9F5EF]/10" />

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#4C695E] dark:text-[#A4BDB2]">
                    Discover this collection
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#187A63] transition-all duration-200 group-hover:gap-2 dark:text-[#D6A85C]">
                    Browse Now
                    <ArrowRight size={14} />
                  </span>
                </div>

              </div>
            </Link>
          ))}

        </div>
      )}

      {/* Bottom CTA */}
      {!loading && !error && categories.length > 0 && (
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#CFE3D8] bg-[#E9F5EF]/60 px-6 py-6 sm:flex-row sm:px-8 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">

          <div>
            <h3 className="text-base font-bold text-[#123C35] dark:text-[#E9F5EF]">
              Found something interesting?
            </h3>

            <p className="mt-1 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
              Explore our complete product collection.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#123C35] px-5 py-3 text-sm font-bold text-[#E9F5EF] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#187A63] dark:bg-[#D6A85C] dark:text-[#123C35] dark:hover:bg-[#E9F5EF]"
          >
            View All Products
            <ArrowRight size={16} />
          </Link>

        </div>
      )}

    </div>
  );
}
