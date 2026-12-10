import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CreditCard,
  Headphones,
  Layers,
  Loader2,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { getProductImageUrl, getProducts } from "../api/products.api";
import ProductCard from "../components/common/ProductCard";

export default function Home() {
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
          { limit: 50 },
          { signal: controller.signal },
        );
        const list = data?.products ?? data?.data ?? [];
        setProducts(Array.isArray(list) ? list : []);
      } catch (err) {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          setError("Unable to load products right now.");
        }
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, []);

  const categories = useMemo(() => {
    const map = new Map();
    for (const product of products) {
      const cat = product?.category?.trim();
      if (!cat) continue;
      if (!map.has(cat)) {
        map.set(cat, {
          name: cat,
          count: 0,
          image: getProductImageUrl(product),
        });
      }
      const entry = map.get(cat);
      entry.count += 1;
      if (!entry.image) {
        entry.image = getProductImageUrl(product);
      }
    }
    return Array.from(map.values());
  }, [products]);

  const featuredProducts = useMemo(() => {
    const featured = products.filter((p) => p.featured);
    return (featured.length > 0 ? featured : products).slice(0, 4);
  }, [products]);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#CFE3D8] bg-[#123C35] text-[#E9F5EF] dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D6A85C]/40 bg-[#111816]/45 px-3.5 py-1.5 text-xs font-semibold text-[#D6A85C]">
              <Sparkles size={14} />
              <span>Premium Shopping Experience</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#E9F5EF] sm:text-5xl lg:leading-[1.12]">
              Shop the future,{" "}
              <span className="text-[#D6A85C]">delivered today</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#E9F5EF]/80 sm:text-lg">
              Discover curated products at unbeatable prices with fast delivery
              across Egypt, transparent order tracking, and seamless checkout.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-xl bg-[#187A63] px-6 py-3 text-sm font-semibold text-[#E9F5EF] shadow-md transition hover:bg-[#1E9277]"
              >
                <span>Shop Now</span>
                <ArrowRight size={16} />
              </Link>

              <button
                onClick={() =>
                  document.getElementById("categories")?.scrollIntoView({
                    behavior: "smooth",
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-[#E9F5EF]/25 bg-[#111816]/35 px-6 py-3 text-sm font-semibold text-[#E9F5EF] transition hover:border-[#D6A85C] hover:text-[#D6A85C]"
              >
                <Layers size={16} />
                <span>View Categories</span>
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            <div className="rounded-2xl border border-[#E9F5EF]/15 bg-[#111816]/55 p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#D6A85C]">
                Catalog
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#E9F5EF]">
                {products.length || "—"} Products
              </p>
              <p className="mt-1 text-xs text-[#E9F5EF]/70">
                Verified inventory updated directly from Koda Commerce.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9F5EF]/15 bg-[#111816]/55 p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#D6A85C]">
                Categories
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#E9F5EF]">
                {categories.length || "—"} Collections
              </p>
              <p className="mt-1 text-xs text-[#E9F5EF]/70">
                Organized for quick discovery and filtering.
              </p>
            </div>

            <div className="rounded-2xl border border-[#D6A85C]/30 bg-[#111816]/65 p-5 sm:col-span-2">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#D6A85C]">
                    Free Shipping
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#E9F5EF]">
                    Complimentary delivery on orders over EGP 1,000
                  </p>
                </div>
                <Truck size={26} className="shrink-0 text-[#D6A85C]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section
        id="categories"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#187A63] dark:text-[#D6A85C]">
              Collections
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
              Shop by Category
            </h2>
          </div>

          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#187A63] transition hover:text-[#123C35] dark:text-[#D6A85C] dark:hover:text-[#E9F5EF]"
          >
            <span>All Categories</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2
              size={26}
              className="animate-spin text-[#187A63] dark:text-[#D6A85C]"
            />
          </div>
        ) : categories.length === 0 ? (
          <p className="rounded-2xl border border-[#CFE3D8] bg-white p-6 text-sm text-[#4C695E] dark:border-[#E9F5EF]/10 dark:bg-[#1A2924] dark:text-[#A4BDB2]">
            {error || "No categories available yet."}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group flex items-center gap-4 rounded-2xl border border-[#CFE3D8] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#187A63] dark:border-[#E9F5EF]/10 dark:bg-[#1A2924] dark:hover:border-[#D6A85C]/50"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E9F5EF] dark:bg-[#123C35]">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <Layers
                      size={22}
                      className="text-[#187A63] dark:text-[#D6A85C]"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-bold capitalize text-[#123C35] group-hover:text-[#187A63] dark:text-[#E9F5EF] dark:group-hover:text-[#D6A85C]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#4C695E] dark:text-[#A4BDB2]">
                    {cat.count} {cat.count === 1 ? "product" : "products"}
                  </p>
                </div>

                <ArrowRight
                  size={18}
                  className="shrink-0 text-[#4C695E] transition-transform group-hover:translate-x-1 group-hover:text-[#187A63] dark:text-[#A4BDB2] dark:group-hover:text-[#D6A85C]"
                />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#187A63] dark:text-[#D6A85C]">
              Handpicked
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
              Featured Products
            </h2>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#187A63] transition hover:text-[#123C35] dark:text-[#D6A85C] dark:hover:text-[#E9F5EF]"
          >
            <span>View All Products</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2
              size={26}
              className="animate-spin text-[#187A63] dark:text-[#D6A85C]"
            />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 text-sm text-rose-600 dark:text-rose-300">
            {error}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

              {/* Why Choose Koda Store */}
      <section className="border-y border-[#CFE3D8] bg-[#123C35] py-16 dark:border-[#E9F5EF]/10 dark:bg-[#111A17]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A85C]">
              Why Koda Store
            </p>

            <h2 className="mt-2 text-3xl font-extrabold text-[#E9F5EF] md:text-4xl">
              Shopping Made Better
            </h2>

            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#E9F5EF]/70 md:text-base">
              We make online shopping simple, secure, and convenient from
              browsing your favorite products to receiving them at your door.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Truck,
                title: "Fast & Reliable Delivery",
                desc: "Get your orders delivered quickly and safely across Egypt.",
              },
              {
                icon: ShieldCheck,
                title: "Secure Shopping",
                desc: "Your account and shopping experience are protected with reliable security.",
              },
              {
                icon: CreditCard,
                title: "Flexible Payments",
                desc: "Choose the payment method that works best for you.",
              },
              {
                icon: Headphones,
                title: "Customer Support",
                desc: "Our team is here to help whenever you need assistance.",
              },
            ].map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-[#E9F5EF]/10 bg-[#111816]/60 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#D6A85C]/40 hover:bg-[#111816]/90"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#187A63]/20 text-[#D6A85C] transition duration-300 group-hover:bg-[#D6A85C] group-hover:text-[#123C35]">
                    <Icon size={22} />
                  </div>

                  <h3 className="text-lg font-bold text-[#E9F5EF]">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#E9F5EF]/65">
                    {feature.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-[#CFE3D8] bg-[#E9F5EF]/60 py-14 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#187A63] dark:text-[#D6A85C]">
              Simple Process
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
              How It Works
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: "Browse Products",
                desc: "Explore our catalog by category, price range, or ratings.",
              },
              {
                icon: ShoppingBag,
                title: "Add to Cart",
                desc: "Sign in to sync your cart and wishlist across sessions.",
              },
              {
                icon: PackageCheck,
                title: "Order & Receive",
                desc: "Complete checkout in seconds and track delivery status.",
              },
            ].map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="rounded-2xl border border-[#CFE3D8] bg-white p-6 shadow-sm dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#123C35] text-[#D6A85C]">
                      <Icon size={20} />
                    </span>
                    <span className="text-xs font-bold text-[#187A63] dark:text-[#D6A85C]">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#123C35] dark:text-[#E9F5EF]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4C695E] dark:text-[#A4BDB2]">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Newsletter */}
<section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
  <div
    className="
      rounded-[32px]

      bg-gradient-to-r
      from-[#123C35]
      via-[#187A63]
      to-[#123C35]

      dark:from-[#0A0F0D]
      dark:via-[#111A17]
      dark:to-[#0A0F0D]

      px-6 py-16
      text-center
      text-[#E9F5EF]
      shadow-xl
    "
  >
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex justify-center">
        <div
          className="
            flex h-16 w-16 items-center justify-center
            rounded-full

            bg-white/10
            dark:bg-[#D6A85C]/10

            border border-white/10
            dark:border-[#D6A85C]/20
          "
        >
          <Sparkles
            size={28}
            className="text-[#D6A85C]"
          />
        </div>
      </div>

      <h2 className="text-3xl font-extrabold md:text-5xl">
        Stay Updated
      </h2>

      <p className="mx-auto mt-4 max-w-xl text-base text-[#E9F5EF]/80 md:text-lg">
        Subscribe to our newsletter and get exclusive deals,
        product updates, and new arrivals before everyone else.
      </p>

      <form className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
        <input
          type="email"
          placeholder="Enter your email"
          className="
            flex-1
            rounded-xl

            border border-white/20
            dark:border-[#D6A85C]/20

            bg-white/10
            dark:bg-[#0D1A16]

            px-5 py-4

            text-white

            placeholder:text-white/60
            dark:placeholder:text-[#A4BDB2]

            outline-none

            transition

            focus:border-[#D6A85C]
            focus:ring-2
            focus:ring-[#D6A85C]/20
          "
        />

        <button
          type="submit"
          className="
            rounded-xl

            bg-[#D6A85C]

            px-8 py-4

            font-bold

            text-[#123C35]
            dark:text-[#0B1613]

            transition

            hover:brightness-95
            active:scale-[0.98]
          "
        >
          Subscribe
        </button>
      </form>

      <p className="mt-4 text-xs text-[#E9F5EF]/60">
        No spam. Unsubscribe at any time.
      </p>
    </div>
  </div>
</section>
      
    </div>
  );
}
