import { Link } from "react-router-dom";
import { ArrowRight, Heart, Loader2, Trash2 } from "lucide-react";
import ProductCard from "../components/common/ProductCard";
import { useStore } from "../context/StoreContext";

export default function Wishlist() {
  const { wishlist, wishlistLoading, clearUserWishlist } = useStore();

  if (wishlistLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-[#187A63] dark:text-[#D6A85C]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#187A63] dark:text-[#D6A85C]">
            Saved Items
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
            My Wishlist ({wishlist.length})
          </h1>
        </div>

        {wishlist.length > 0 && (
          <button
            type="button"
            onClick={clearUserWishlist}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-400/35 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300"
          >
            <Trash2 size={14} />
            <span>Clear Wishlist</span>
          </button>
        )}
      </div>

      {wishlist.length === 0 ? (
        <div className="rounded-3xl border border-[#CFE3D8] bg-white p-12 text-center shadow-sm dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E9F5EF] text-[#187A63] dark:bg-[#123C35] dark:text-[#D6A85C]">
            <Heart size={26} />
          </div>
          <h2 className="text-xl font-bold text-[#123C35] dark:text-[#E9F5EF]">
            No saved products yet
          </h2>
          <p className="mt-2 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
            Tap the heart icon on any product to save it for later.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#187A63] px-6 py-3 text-sm font-semibold text-[#E9F5EF] transition hover:bg-[#123C35]"
          >
            <span>Explore Store</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

// ////////////
