import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getApiErrorMessage } from "../api/axios";
import { createOrder } from "../api/orders.api";
import { formatCurrency } from "../api/products.api";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";

export default function Checkout() {
  const { user } = useAuth();
  const { cart, refreshCart, notify } = useStore();
  const navigate = useNavigate();

  const savedAddr = user?.addresses?.[0] || {};
  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.username || "",
    phone: user?.phone || "",
    country: savedAddr.country || "Egypt",
    city: savedAddr.city || "",
    address: savedAddr.street || "",
    postalCode: savedAddr.postalCode || "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [customerNote, setCustomerNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
          Nothing to checkout
        </h1>
        <p className="mt-2 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
          Add products to your cart before placing an order.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#187A63] px-5 py-2.5 text-sm font-semibold text-[#E9F5EF]"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const shippingFee = cart.total >= 1000 ? 0 : 50;
  const tax = Number((cart.total * 0.14).toFixed(2));
  const grandTotal = cart.total + shippingFee + tax;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await createOrder({
        shippingAddress,
        paymentMethod,
        ...(customerNote.trim() ? { customerNote: customerNote.trim() } : {}),
      });
      await refreshCart();
      notify("Order placed successfully!", "success");
      navigate("/orders", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to place your order."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/cart"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#187A63] dark:text-[#D6A85C]"
      >
        <ArrowLeft size={16} />
        <span>Back to Cart</span>
      </Link>

      <h1 className="mb-8 text-3xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
        Checkout
      </h1>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-3xl border border-[#CFE3D8] bg-white p-6 shadow-sm lg:col-span-8 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
          <h2 className="text-lg font-bold text-[#123C35] dark:text-[#E9F5EF]">
            Shipping Details
          </h2>

          {error && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-xs font-medium text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name</label>
              <input
                type="text"
                required
                value={shippingAddress.fullName}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, fullName: e.target.value }))
                }
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] px-3.5 py-2.5 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Phone</label>
              <input
                type="tel"
                required
                value={shippingAddress.phone}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, phone: e.target.value }))
                }
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] px-3.5 py-2.5 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Country</label>
              <input
                type="text"
                required
                value={shippingAddress.country}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, country: e.target.value }))
                }
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] px-3.5 py-2.5 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">City</label>
              <input
                type="text"
                required
                value={shippingAddress.city}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, city: e.target.value }))
                }
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] px-3.5 py-2.5 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Street Address</label>
              <input
                type="text"
                required
                value={shippingAddress.address}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, address: e.target.value }))
                }
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] px-3.5 py-2.5 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Postal Code</label>
              <input
                type="text"
                value={shippingAddress.postalCode}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, postalCode: e.target.value }))
                }
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] px-3.5 py-2.5 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] px-3.5 py-2.5 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
              >
                <option value="cash">Cash on Delivery</option>
                <option value="stripe">Stripe</option>
                <option value="paypal">PayPal</option>
                <option value="paymob">Paymob</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Order Note (Optional)</label>
              <textarea
                rows={2}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Delivery instructions..."
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] p-3 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
              />
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="rounded-3xl border border-[#CFE3D8] bg-white p-6 shadow-sm dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
            <h2 className="text-lg font-bold text-[#123C35] dark:text-[#E9F5EF]">
              Summary ({cart.itemCount} items)
            </h2>

            <div className="mt-4 space-y-2 border-b border-[#CFE3D8] pb-4 text-xs dark:border-[#E9F5EF]/10">
              {cart.items.map((item) => (
                <div key={item._id || item.name} className="flex justify-between gap-2">
                  <span className="truncate text-[#4C695E] dark:text-[#A4BDB2]">
                    {item.name} &times; {item.quantity}
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#4C695E] dark:text-[#A4BDB2]">Subtotal</span>
                <span>{formatCurrency(cart.total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4C695E] dark:text-[#A4BDB2]">Shipping</span>
                <span>{shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4C695E] dark:text-[#A4BDB2]">Tax (14%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-[#CFE3D8] pt-3 text-base font-extrabold dark:border-[#E9F5EF]/10">
                <span>Total</span>
                <span className="text-[#187A63] dark:text-[#D6A85C]">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#187A63] py-3 text-sm font-semibold text-[#E9F5EF] transition hover:bg-[#123C35] disabled:opacity-50"
            >
              <CheckCircle2 size={17} />
              <span>{submitting ? "Placing Order..." : "Place Order"}</span>
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
