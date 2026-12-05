import { Link, useNavigate } from "react-router-dom";
import { Heart, ImageOff, ShoppingCart, Star } from "lucide-react";
import {
  formatCurrency,
  getProductDiscountPercent,
  getProductEffectivePrice,
  getProductImageUrl,
} from "../../api/products.api";
import { useStore } from "../../context/StoreContext";

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlistIds } = useStore();
  const navigate = useNavigate();

  const productId = product?._id;
  const imageUrl = getProductImageUrl(product);
  const effectivePrice = getProductEffectivePrice(product);
  const originalPrice = Number(product?.price || 0);
  const discountPercent = getProductDiscountPercent(product);
  const inStock = Number(product?.stock || 0) > 0;
  const inWishlist = wishlistIds.has(productId);

  const handleAddToCart = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const res = await addToCart(productId, 1);
    if (res?.requiresAuth) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    }
  };

  const handleWishlistToggle = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const res = await toggleWishlist(productId);
    if (res?.requiresAuth) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#CFE3D8] bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#187A63]/50 hover:shadow-lg dark:border-[#E9F5EF]/10 dark:bg-[#1A2924] dark:hover:border-[#D6A85C]/45">
      <Link to={`/products/${productId}`} className="relative block aspect-[4/3] overflow-hidden bg-[#E9F5EF] dark:bg-[#123C35]/50">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#4C695E] dark:text-[#A4BDB2]">
            <ImageOff size={32} />
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {product.category && (
            <span className="rounded-lg bg-[#123C35]/90 px-2.5 py-1 text-[11px] font-semibold text-[#E9F5EF] backdrop-blur-sm">
              {product.category}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="rounded-lg bg-[#D6A85C] px-2 py-1 text-[11px] font-bold text-[#111816]">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-sm transition ${
            inWishlist
              ? "border-[#D6A85C] bg-[#123C35] text-[#D6A85C]"
              : "border-white/40 bg-[#111816]/65 text-[#E9F5EF] hover:border-[#D6A85C] hover:text-[#D6A85C]"
          }`}
        >
          <Heart size={16} fill={inWishlist ? "currentColor" : "none"} />
        </button>

        {!inStock && (
          <span className="absolute bottom-3 left-3 rounded-lg bg-[#111816]/85 px-2.5 py-1 text-[11px] font-semibold text-rose-300">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link to={`/products/${productId}`} className="block">
          <h3 className="line-clamp-1 text-base font-bold text-[#123C35] transition group-hover:text-[#187A63] dark:text-[#E9F5EF] dark:group-hover:text-[#D6A85C]">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-[#4C695E] dark:text-[#A4BDB2]">
          {product.shortDescription || product.description || "Premium quality product."}
        </p>

        {/* Rating */}
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <div className="flex items-center gap-0.5 text-[#D6A85C]">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                size={13}
                fill={idx < Math.round(Number(product.averageRating || 0)) ? "currentColor" : "none"}
              />
            ))}
          </div>
          <span className="text-[#4C695E] dark:text-[#A4BDB2]">
            ({Number(product.numReviews || 0)})
          </span>
        </div>

        {/* Price + Action */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="text-base font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
              {formatCurrency(effectivePrice)}
            </p>
            {discountPercent > 0 && (
              <p className="text-xs text-[#4C695E] line-through dark:text-[#A4BDB2]">
                {formatCurrency(originalPrice)}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleAddToCart}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              inStock
                ? "bg-[#187A63] text-[#E9F5EF] shadow-sm hover:bg-[#123C35] dark:hover:bg-[#1E9277]"
                : "cursor-not-allowed border border-[#CFE3D8] bg-[#F3F8F5] text-[#4C695E] dark:border-[#E9F5EF]/10 dark:bg-[#111816] dark:text-[#A4BDB2]"
            }`}
          >
            <ShoppingCart size={14} />
            <span>{inStock ? "Add to Cart" : "Out of Stock"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
