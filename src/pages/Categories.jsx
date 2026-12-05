import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Layers, Loader2 } from "lucide-react";
import { formatCurrency, getProductEffectivePrice, getProductImageUrl, getProducts } from "../api/products.api";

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
        const data = await getProducts({ limit: 100 }, { signal: controller.signal });
        setProducts(Array.isArray(data?.products) ? data.products : []);
      } catch (err) {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          setError("Failed to load categories.");
        }
      } finally {
        setLoading(false);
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

    return Array.from(grouped.values());
  }, [products]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-3xl border border-[#CFE3D8] bg-white p-6 shadow-sm sm:p-8 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#187A63] dark:text-[#D6A85C]">
          Browse Catalog
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
          Product Categories
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4C695E] dark:text-[#A4BDB2]">
          Explore all live categories currently stocked in Koda Store and jump straight into
          filtered products.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Loader2 size={28} className="animate-spin text-[#187A63] dark:text-[#D6A85C]" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 text-sm text-rose-600 dark:text-rose-300">
          {error}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-[#CFE3D8] bg-white p-8 text-center dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
          <p className="text-sm text-[#4C695E] dark:text-[#A4BDB2]">No categories available.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group overflow-hidden rounded-2xl border border-[#CFE3D8] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#187A63] dark:border-[#E9F5EF]/10 dark:bg-[#1A2924] dark:hover:border-[#D6A85C]/50"
            >
              <div className="aspect-[16/9] overflow-hidden bg-[#E9F5EF] dark:bg-[#123C35]">
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Layers size={32} className="text-[#187A63] dark:text-[#D6A85C]" />
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="truncate text-lg font-bold capitalize text-[#123C35] group-hover:text-[#187A63] dark:text-[#E9F5EF] dark:group-hover:text-[#D6A85C]">
                    {cat.name}
                  </h2>
                  <span className="rounded-lg bg-[#E9F5EF] px-2.5 py-1 text-xs font-semibold text-[#123C35] dark:bg-[#123C35] dark:text-[#D6A85C]">
                    {cat.count} {cat.count === 1 ? "item" : "items"}
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#4C695E] dark:text-[#A4BDB2]">
                  From {formatCurrency(cat.minPrice)} to {formatCurrency(cat.maxPrice)}
                </p>

                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#187A63] dark:text-[#D6A85C]">
                  <span>Browse {cat.name}</span>
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
