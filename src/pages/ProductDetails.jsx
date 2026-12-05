import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  ImageOff,
  Loader2,
  Minus,
  Plus,
  ShoppingCart,
  Star,
} from "lucide-react";
import { getApiErrorMessage } from "../api/axios";
import {
  addProductReview,
  formatCurrency,
  getProductById,
  getProductDiscountPercent,
  getProductEffectivePrice,
} from "../api/products.api";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, toggleWishlist, wishlistIds, notify } = useStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError("");
        const data = await getProductById(id, { signal: controller.signal });
        setProduct(data);
        setSelectedImage(0);
        setQuantity(1);
      } catch (err) {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          setError(getApiErrorMessage(err, "Product could not be loaded."));
        }
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-[#187A63] dark:text-[#D6A85C]" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#123C35] dark:text-[#E9F5EF]">
          Product Not Found
        </h1>
        <p className="mt-2 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
          {error || "This product does not exist or has been removed."}
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#187A63] px-5 py-2.5 text-sm font-semibold text-[#E9F5EF]"
        >
          <ArrowLeft size={16} />
          <span>Back to Products</span>
        </Link>
      </div>
    );
  }

  const images = Array.isArray(product.images)
    ? product.images.map((img) => (typeof img === "string" ? img : img?.url || img?.secure_url)).filter(Boolean)
    : [];
  const currentImage = images[selectedImage] || images[0] || "";
  const effectivePrice = getProductEffectivePrice(product);
  const discountPercent = getProductDiscountPercent(product);
  const stock = Number(product.stock || 0);
  const inStock = stock > 0;
  const inWishlist = wishlistIds.has(product._id);
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];

  const handleAddToCart = async () => {
    const res = await addToCart(product._id, quantity);
    if (res?.requiresAuth) {
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
    }
  };

  const handleWishlist = async () => {
    const res = await toggleWishlist(product._id);
    if (res?.requiresAuth) {
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }

    try {
      setSubmittingReview(true);
      await addProductReview(product._id, {
        rating: Number(reviewRating),
        comment: reviewComment.trim(),
      });
      notify("Review submitted.", "success");
      setReviewComment("");
      const updated = await getProductById(product._id);
      setProduct(updated);
    } catch (err) {
      notify(getApiErrorMessage(err, "Unable to submit review."), "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/shop"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#187A63] transition hover:text-[#123C35] dark:text-[#D6A85C] dark:hover:text-[#E9F5EF]"
      >
        <ArrowLeft size={16} />
        <span>Back to Products</span>
      </Link>

      <div className="grid gap-8 rounded-3xl border border-[#CFE3D8] bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-8 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
        {/* Images */}
        <div className="space-y-4 lg:col-span-6">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#CFE3D8] bg-[#E9F5EF] dark:border-[#E9F5EF]/10 dark:bg-[#111816]">
            {currentImage ? (
              <img
                src={currentImage}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[#4C695E] dark:text-[#A4BDB2]">
                <ImageOff size={40} />
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {images.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`h-16 w-20 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === idx
                      ? "border-[#187A63] dark:border-[#D6A85C]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            {product.brand && (
              <span className="rounded-lg bg-[#E9F5EF] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#123C35] dark:bg-[#123C35] dark:text-[#D6A85C]">
                {product.brand}
              </span>
            )}
            {product.category && (
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="rounded-lg border border-[#CFE3D8] px-2.5 py-1 text-xs font-semibold text-[#4C695E] transition hover:border-[#187A63] dark:border-[#E9F5EF]/15 dark:text-[#A4BDB2]"
              >
                {product.category}
              </Link>
            )}
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                inStock
                  ? "bg-emerald-500/15 text-[#187A63] dark:text-emerald-300"
                  : "bg-rose-500/15 text-rose-600 dark:text-rose-300"
              }`}
            >
              {inStock ? `In Stock (${stock})` : "Out of Stock"}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="mt-3 flex items-center gap-2 text-sm">
            <div className="flex items-center gap-0.5 text-[#D6A85C]">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  size={16}
                  fill={idx < Math.round(Number(product.averageRating || 0)) ? "currentColor" : "none"}
                />
              ))}
            </div>
            <span className="text-[#4C695E] dark:text-[#A4BDB2]">
              ({Number(product.numReviews || reviews.length)} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
              {formatCurrency(effectivePrice)}
            </span>
            {discountPercent > 0 && (
              <>
                <span className="text-base text-[#4C695E] line-through dark:text-[#A4BDB2]">
                  {formatCurrency(product.price)}
                </span>
                <span className="rounded-lg bg-[#D6A85C] px-2 py-0.5 text-xs font-bold text-[#111816]">
                  -{discountPercent}%
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#4C695E] dark:text-[#A4BDB2]">
            {product.shortDescription || product.description}
          </p>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] dark:border-[#E9F5EF]/15 dark:bg-[#111816]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={!inStock || quantity <= 1}
                aria-label="Decrease quantity"
                className="p-3 text-[#123C35] disabled:opacity-40 dark:text-[#E9F5EF]"
              >
                <Minus size={15} />
              </button>
              <span className="min-w-[2.5rem] text-center text-sm font-bold text-[#123C35] dark:text-[#E9F5EF]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(stock || 1, q + 1))}
                disabled={!inStock || quantity >= stock}
                aria-label="Increase quantity"
                className="p-3 text-[#123C35] disabled:opacity-40 dark:text-[#E9F5EF]"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleAddToCart}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#187A63] px-6 py-3 text-sm font-semibold text-[#E9F5EF] shadow-sm transition hover:bg-[#123C35] disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-[#1E9277]"
            >
              <ShoppingCart size={17} />
              <span>{inStock ? "Add to Cart" : "Out of Stock"}</span>
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition ${
                inWishlist
                  ? "border-[#D6A85C] bg-[#123C35] text-[#D6A85C]"
                  : "border-[#CFE3D8] text-[#123C35] hover:border-[#187A63] dark:border-[#E9F5EF]/15 dark:text-[#E9F5EF]"
              }`}
            >
              <Heart size={18} fill={inWishlist ? "currentColor" : "none"} />
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-8 border-t border-[#CFE3D8] pt-6 dark:border-[#E9F5EF]/10">
            <div className="flex gap-2 border-b border-[#CFE3D8] pb-3 dark:border-[#E9F5EF]/10">
              <button
                type="button"
                onClick={() => setActiveTab("description")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  activeTab === "description"
                    ? "bg-[#123C35] text-[#E9F5EF]"
                    : "text-[#4C695E] hover:bg-[#E9F5EF] dark:text-[#A4BDB2] dark:hover:bg-[#123C35]/50"
                }`}
              >
                Description
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("reviews")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  activeTab === "reviews"
                    ? "bg-[#123C35] text-[#E9F5EF]"
                    : "text-[#4C695E] hover:bg-[#E9F5EF] dark:text-[#A4BDB2] dark:hover:bg-[#123C35]/50"
                }`}
              >
                Reviews ({reviews.length})
              </button>
            </div>

            {activeTab === "description" ? (
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#4C695E] dark:text-[#A4BDB2]">
                {product.description || product.shortDescription || "No additional description."}
              </p>
            ) : (
              <div className="mt-4 space-y-5">
                {reviews.length === 0 ? (
                  <p className="text-sm text-[#4C695E] dark:text-[#A4BDB2]">
                    No reviews yet. Be the first to review this product.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => (
                      <div
                        key={rev._id}
                        className="rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] p-4 dark:border-[#E9F5EF]/10 dark:bg-[#111816]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#123C35] dark:text-[#E9F5EF]">
                            {rev.username || "Customer"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D6A85C]">
                            <Star size={12} fill="currentColor" />
                            {rev.rating}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#4C695E] dark:text-[#A4BDB2]">
                          {rev.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {isAuthenticated && (
                  <form
                    onSubmit={handleReviewSubmit}
                    className="space-y-3 rounded-2xl border border-[#CFE3D8] bg-[#F3F8F5] p-4 dark:border-[#E9F5EF]/10 dark:bg-[#111816]"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-[#187A63] dark:text-[#D6A85C]">
                      Write a Review
                    </p>
                    <div className="flex items-center gap-3">
                      <label htmlFor="review-rating" className="text-xs font-medium">
                        Rating:
                      </label>
                      <select
                        id="review-rating"
                        value={reviewRating}
                        onChange={(e) => setReviewRating(e.target.value)}
                        className="rounded-lg border border-[#CFE3D8] bg-white px-2.5 py-1 text-xs dark:border-[#E9F5EF]/15 dark:bg-[#1A2924]"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} Stars
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      required
                      rows={2}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your experience..."
                      className="w-full rounded-xl border border-[#CFE3D8] bg-white p-3 text-xs text-[#123C35] focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#1A2924] dark:text-[#E9F5EF]"
                    />
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="rounded-xl bg-[#187A63] px-4 py-2 text-xs font-semibold text-[#E9F5EF] disabled:opacity-50"
                    >
                      {submittingReview ? "Submitting..." : "Submit Review"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
