import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ImageOff,
  Loader2,
  Minus,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
} from "lucide-react";
import { formatCurrency } from "../api/products.api";
import { useStore } from "../context/StoreContext";

export default function Cart() {
  const {
    cart,
    cartLoading,
    updateQuantity,
    removeFromCart,
    applyCouponCode,
    removeCouponCode,
    clearUserCart,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [busyId, setBusyId] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);

  const getItemProductId = (item) =>
    typeof item.product === "string" ? item.product : item.product?._id;

  const handleQtyChange = async (productId, nextQty) => {
    if (nextQty < 1) return;
    setBusyId(productId);
    await updateQuantity(productId, nextQty);
    setBusyId("");
  };

  const handleRemove = async (productId) => {
    setBusyId(productId);
    await removeFromCart(productId);
    setBusyId("");
  };

  const handleApplyCoupon = async (event) => {
    event.preventDefault();
    if (!couponInput.trim()) return;
    setCouponBusy(true);
    const res = await applyCouponCode(couponInput.trim());
    if (res?.success) {
      setCouponInput("");
    }
    setCouponBusy(false);
  };

  if (cartLoading) {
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
            Your Bag
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
            Shopping Cart ({cart.itemCount})
          </h1>
        </div>

        {cart.items.length > 0 && (
          <button
            type="button"
            onClick={clearUserCart}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-400/35 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300"
          >
            <Trash2 size={14} />
            <span>Clear Cart</span>
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="rounded-3xl border border-[#CFE3D8] bg-white p-12 text-center shadow-sm dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E9F5EF] text-[#187A63] dark:bg-[#123C35] dark:text-[#D6A85C]">
            <ShoppingCart size={26} />
          </div>
          <h2 className="text-xl font-bold text-[#123C35] dark:text-[#E9F5EF]">
            Your cart is empty
          </h2>
          <p className="mt-2 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
            Explore our catalog and add items to get started.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#187A63] px-6 py-3 text-sm font-semibold text-[#E9F5EF] transition hover:bg-[#123C35]"
          >
            <span>Browse Products</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.items.map((item) => {
              const productId = getItemProductId(item);
              const isBusy = busyId === productId;

              return (
                <div
                  key={item._id || productId}
                  className="flex flex-col gap-4 rounded-2xl border border-[#CFE3D8] bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]"
                >
                  <Link
                    to={`/products/${productId}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#E9F5EF] dark:bg-[#111816]"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#4C695E] dark:text-[#A4BDB2]">
                        <ImageOff size={22} />
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${productId}`}
                      className="text-base font-bold text-[#123C35] hover:text-[#187A63] dark:text-[#E9F5EF] dark:hover:text-[#D6A85C]"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm font-semibold text-[#187A63] dark:text-[#D6A85C]">
                      {formatCurrency(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex items-center rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] dark:border-[#E9F5EF]/15 dark:bg-[#111816]">
                      <button
                        type="button"
                        disabled={isBusy || item.quantity <= 1}
                        onClick={() => handleQtyChange(productId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="p-2.5 disabled:opacity-40"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="min-w-[2rem] text-center text-xs font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQtyChange(productId, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="p-2.5 disabled:opacity-40"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <p className="min-w-[5.5rem] text-right text-sm font-extrabold">
                      {formatCurrency(Number(item.price || 0) * Number(item.quantity || 0))}
                    </p>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemove(productId)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-xl p-2 text-rose-500 transition hover:bg-rose-500/10 disabled:opacity-40"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-[#CFE3D8] bg-white p-6 shadow-sm dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
              <h2 className="text-lg font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
                Order Summary
              </h2>

              <form onSubmit={handleApplyCoupon} className="mt-4 flex gap-2">
                <div className="relative flex-1">
                  <Tag
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
                  />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code"
                    className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-2 pl-8 pr-3 text-xs focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={couponBusy}
                  className="rounded-xl bg-[#123C35] px-3.5 py-2 text-xs font-semibold text-[#E9F5EF] transition hover:bg-[#187A63] disabled:opacity-50"
                >
                  Apply
                </button>
              </form>

              {cart.coupon && (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#E9F5EF] px-3 py-2 text-xs dark:bg-[#123C35]">
                  <span className="font-semibold text-[#187A63] dark:text-[#D6A85C]">
                    Coupon: {cart.coupon}
                  </span>
                  <button
                    type="button"
                    onClick={removeCouponCode}
                    className="font-semibold text-rose-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="mt-5 space-y-2.5 border-t border-[#CFE3D8] pt-4 text-sm dark:border-[#E9F5EF]/10">
                <div className="flex justify-between">
                  <span className="text-[#4C695E] dark:text-[#A4BDB2]">Subtotal</span>
                  <span className="font-semibold">{formatCurrency(cart.subtotal)}</span>
                </div>
                {cart.discountAmount > 0 && (
                  <div className="flex justify-between text-[#187A63] dark:text-[#D6A85C]">
                    <span>Discount</span>
                    <span>-{formatCurrency(cart.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#CFE3D8] pt-3 text-base font-extrabold dark:border-[#E9F5EF]/10">
                  <span>Estimated Total</span>
                  <span>{formatCurrency(cart.total)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#187A63] py-3 text-sm font-semibold text-[#E9F5EF] transition hover:bg-[#123C35]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
