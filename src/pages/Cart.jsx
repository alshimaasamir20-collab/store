import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ImageOff,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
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
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 size={35} className="animate-spin text-[#187A63]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAF8] py-10 dark:bg-[#111816]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}

        <div className="mb-10">
          <Link
            to="/shop"
            className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#64796F] transition hover:text-[#187A63] dark:text-[#A4BDB2] dark:hover:text-[#D6A85C]"
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <ShoppingBag
                  size={19}
                  className="text-[#187A63] dark:text-[#D6A85C]"
                />

                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#187A63] dark:text-[#D6A85C]">
                  Your Shopping Bag
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-[#123C35] sm:text-4xl dark:text-[#E9F5EF]">
                Shopping Cart
              </h1>

              <p className="mt-2 text-sm text-[#64796F] dark:text-[#A4BDB2]">
                Review your items and get ready to checkout.
              </p>
            </div>

            {cart.items.length > 0 && (
              <button
                type="button"
                onClick={clearUserCart}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:border-red-400 hover:bg-red-50 dark:border-red-900/40 dark:bg-[#1A2924] dark:hover:bg-red-950/30"
              >
                <Trash2 size={16} />
                Clear Cart
              </button>
            )}
          </div>

          <div className="mt-7 h-px bg-[#DCE9E1] dark:bg-[#31564C]" />
        </div>

        {/* Empty Cart */}

        {cart.items.length === 0 ? (
          <div className="rounded-3xl border border-[#DCE9E1] bg-white px-6 py-20 text-center shadow-sm dark:border-[#31564C] dark:bg-[#1A2924]">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#E9F5EF] dark:bg-[#123C35]">
              <ShoppingBag
                size={42}
                className="text-[#187A63] dark:text-[#D6A85C]"
              />
            </div>

            <h2 className="text-2xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
              Your cart is empty
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#64796F] dark:text-[#A4BDB2]">
              Looks like you haven't added anything to your cart yet. Discover
              our collection and find something you love.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#187A63] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#187A63]/20 transition hover:-translate-y-1 hover:bg-[#123C35]"
            >
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Cart Items */}

            <div className="space-y-5 lg:col-span-8">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#123C35] dark:text-[#E9F5EF]">
                  Cart Items
                </h2>

                <span className="rounded-full bg-[#E9F5EF] px-3 py-1 text-xs font-bold text-[#187A63] dark:bg-[#123C35] dark:text-[#D6A85C]">
                  {cart.itemCount} Items
                </span>
              </div>

              {cart.items.map((item) => {
                const productId = getItemProductId(item);
                const isBusy = busyId === productId;

                return (
                  <div
                    key={item._id || productId}
                    className="group relative flex flex-col gap-5 rounded-2xl border border-[#DCE9E1] bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:flex-row sm:items-center sm:p-5 dark:border-[#31564C] dark:bg-[#1A2924]"
                  >
                    {/* Product Image */}

                    <Link
                      to={`/products/${productId}`}
                      className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-[#F0F6F2] sm:h-32 sm:w-32 dark:bg-[#111816]"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#64796F] dark:text-[#A4BDB2]">
                          <ImageOff size={30} />
                        </div>
                      )}
                    </Link>

                    {/* Product Info */}

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${productId}`}
                        className="text-lg font-bold text-[#123C35] transition hover:text-[#187A63] dark:text-[#E9F5EF] dark:hover:text-[#D6A85C]"
                      >
                        {item.name}
                      </Link>

                      <p className="mt-2 text-sm text-[#64796F] dark:text-[#A4BDB2]">
                        Price per item
                      </p>

                      <p className="mt-1 text-lg font-extrabold text-[#187A63] dark:text-[#D6A85C]">
                        {formatCurrency(item.price)}
                      </p>
                    </div>

                    {/* Quantity & Actions */}

                    <div className="flex items-center justify-between gap-4 border-t border-[#EDF2EE] pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0 dark:border-[#31564C]">
                      <div className="flex items-center rounded-xl border border-[#DCE9E1] bg-[#F7FAF8] dark:border-[#31564C] dark:bg-[#111816]">
                        <button
                          type="button"
                          disabled={isBusy || item.quantity <= 1}
                          onClick={() =>
                            handleQtyChange(productId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="p-3 text-[#123C35] transition hover:text-[#187A63] disabled:opacity-30 dark:text-[#E9F5EF] dark:hover:text-[#D6A85C]"
                        >
                          <Minus size={15} />
                        </button>

                        <span className="min-w-[2rem] text-center text-sm font-bold text-[#123C35] dark:text-[#E9F5EF]">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleQtyChange(productId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="p-3 text-[#123C35] transition hover:text-[#187A63] disabled:opacity-30 dark:text-[#E9F5EF] dark:hover:text-[#D6A85C]"
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <p className="text-base font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
                          {formatCurrency(
                            Number(item.price || 0) *
                              Number(item.quantity || 0),
                          )}
                        </p>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRemove(productId)}
                          aria-label={`Remove ${item.name}`}
                          className="rounded-xl bg-red-50 p-2.5 text-red-500 transition hover:bg-red-100 disabled:opacity-40 dark:bg-red-950/20 dark:hover:bg-red-950/40"
                        >
                          {isBusy ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Shopping Note */}

              <div className="flex items-center gap-3 rounded-2xl border border-[#DCE9E1] bg-[#E9F5EF]/60 p-4 dark:border-[#31564C] dark:bg-[#123C35]/40">
                <Truck
                  size={23}
                  className="shrink-0 text-[#187A63] dark:text-[#D6A85C]"
                />

                <div>
                  <p className="text-sm font-bold text-[#123C35] dark:text-[#E9F5EF]">
                    Ready for delivery?
                  </p>

                  <p className="mt-1 text-xs text-[#64796F] dark:text-[#A4BDB2]">
                    Complete your order and enjoy your shopping experience.
                  </p>
                </div>
              </div>
            </div>

            {/* Order Summary */}

            <aside className="lg:sticky lg:top-6 lg:col-span-4">
              <div className="overflow-hidden rounded-3xl border border-[#DCE9E1] bg-white shadow-sm dark:border-[#31564C] dark:bg-[#1A2924]">
                {/* Summary Header */}

                <div className="bg-[#123C35] p-6">
                  <h2 className="text-xl font-extrabold text-white">
                    Order Summary
                  </h2>

                  <p className="mt-1 text-sm text-[#CFE3D8]">
                    Review your order details
                  </p>
                </div>

                <div className="p-6">
                  {/* Coupon */}

                  <h3 className="mb-3 text-sm font-bold text-[#123C35] dark:text-[#E9F5EF]">
                    Have a promo code?
                  </h3>

                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <div className="relative min-w-0 flex-1">
                      <Tag
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#64796F] dark:text-[#A4BDB2]"
                      />

                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter code"
                        className="w-full rounded-xl border border-[#DCE9E1] bg-[#F7FAF8] py-3 pl-9 pr-3 text-sm text-[#123C35] outline-none transition focus:border-[#187A63] focus:ring-2 focus:ring-[#187A63]/10 dark:border-[#31564C] dark:bg-[#111816] dark:text-[#E9F5EF]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={couponBusy}
                      className="rounded-xl bg-[#123C35] px-4 text-sm font-bold text-white transition hover:bg-[#187A63] disabled:opacity-50 dark:bg-[#187A63]"
                    >
                      {couponBusy ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        "Apply"
                      )}
                    </button>
                  </form>

                  {/* Applied Coupon */}

                  {cart.coupon && (
                    <div className="mt-3 flex items-center justify-between rounded-xl bg-[#E9F5EF] px-4 py-3 dark:bg-[#123C35]">
                      <span className="text-xs font-bold text-[#187A63] dark:text-[#D6A85C]">
                        Coupon: {cart.coupon}
                      </span>

                      <button
                        type="button"
                        onClick={removeCouponCode}
                        className="text-xs font-bold text-red-500 transition hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  {/* Price Details */}

                  <div className="mt-7 space-y-4 border-t border-[#DCE9E1] pt-6 dark:border-[#31564C]">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#64796F] dark:text-[#A4BDB2]">
                        Subtotal
                      </span>

                      <span className="font-semibold text-[#123C35] dark:text-[#E9F5EF]">
                        {formatCurrency(cart.subtotal)}
                      </span>
                    </div>

                    {cart.discountAmount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-[#187A63] dark:text-[#D6A85C]">
                          Discount
                        </span>

                        <span className="font-bold text-[#187A63] dark:text-[#D6A85C]">
                          -{formatCurrency(cart.discountAmount)}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-dashed border-[#DCE9E1] pt-5 dark:border-[#31564C]">
                      <span className="font-bold text-[#123C35] dark:text-[#E9F5EF]">
                        Total
                      </span>

                      <span className="text-2xl font-extrabold text-[#187A63] dark:text-[#D6A85C]">
                        {formatCurrency(cart.total)}
                      </span>
                    </div>
                  </div>

                  {/* Checkout */}

                  <Link
                    to="/checkout"
                    className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-[#187A63] py-4 text-sm font-bold text-white shadow-lg shadow-[#187A63]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#123C35] hover:shadow-xl dark:hover:bg-[#236C58]"
                  >
                    Proceed to Checkout
                    <ArrowRight size={18} />
                  </Link>

                  {/* Secure Checkout */}

                  <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-[#64796F] dark:text-[#A4BDB2]">
                    <ShieldCheck
                      size={17}
                      className="text-[#187A63] dark:text-[#D6A85C]"
                    />
                    Secure Checkout
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
