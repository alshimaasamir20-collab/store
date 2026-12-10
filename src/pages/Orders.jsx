import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, Package, X, XCircle } from "lucide-react";
import { getApiErrorMessage } from "../api/axios";
import { cancelMyOrder, getMyOrders } from "../api/orders.api";
import { formatCurrency } from "../api/products.api";
import { useStore } from "../context/StoreContext";

const STATUS_BADGE = {
  pending: "bg-[#D6A85C]/20 text-[#8C6320] dark:text-[#D6A85C]",
  processing: "bg-sky-500/15 text-sky-600 dark:text-sky-300",
  confirmed: "bg-[#187A63]/15 text-[#187A63] dark:text-emerald-300",
  shipped: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300",
  delivered: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  cancelled: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
};

const PAYMENT_BADGE = {
  paid: STATUS_BADGE.delivered,
  pending: STATUS_BADGE.pending,
  unpaid: STATUS_BADGE.pending,
  failed: STATUS_BADGE.cancelled,
  refunded: "bg-slate-500/15 text-slate-600 dark:text-slate-300",
};

const textOf = (v) => {
  if (!v) return "";
  if (typeof v === "string") return v;
  return v.status ?? v.name ?? v.type ?? v.method ?? "";
};

const itemImage = (item) => {
  const img =
    item.image ??
    item.product?.image ??
    item.product?.images?.[0] ??
    item.images?.[0];
  return typeof img === "string" ? img : img?.url;
};

const addressLines = (a) => {
  if (!a) return [];
  if (typeof a === "string") return [a];
  return Object.entries(a)
    .filter(
      ([k, v]) =>
        !["_id", "id"].includes(k) && ["string", "number"].includes(typeof v) && String(v).trim()
    )
    .map(([, v]) => String(v));
};

function DetailsSection({ title, children }) {
  return (
    <section className="rounded-2xl border border-[#CFE3D8] bg-[#E9F5EF]/60 p-4 dark:border-[#E9F5EF]/10 dark:bg-[#123C35]/50">
      <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#187A63] dark:text-[#D6A85C]">
        {title}
      </h3>
      {children}
    </section>
  );
}

function OrderDetailsModal({ order, onClose, canCancel, cancelling, onCancel }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const statusKey = String(order.status || "pending").toLowerCase();
  const paymentKey = String(
    textOf(order.paymentStatus) || textOf(order.payment) || "pending"
  ).toLowerCase();
  const method = String(textOf(order.paymentMethod) || textOf(order.method) || "").toLowerCase();

  const items = order.items || [];
  const subtotal = items.reduce(
    (sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 0),
    0
  );
  const extra = Number(order.totalPrice || 0) - subtotal;
  const address = addressLines(order.shippingAddress ?? order.address ?? order.shipping);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />

      <div className="relative max-h-[92vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-t-3xl border border-[#CFE3D8] bg-white p-5 shadow-2xl sm:rounded-3xl dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#187A63] dark:text-[#D6A85C]">
              Order Details
            </p>
            <h2
              className="mt-1 truncate text-xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]"
              title={order._id}
            >
              Order #{String(order._id).slice(-6)}
            </h2>
            <p className="mt-0.5 text-xs text-[#4C695E] dark:text-[#A4BDB2]">
              {order.createdAt ? new Date(order.createdAt).toLocaleString() : "—"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-xl border border-[#CFE3D8] p-2 text-[#123C35] transition hover:bg-[#E9F5EF] dark:border-[#E9F5EF]/10 dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-bold capitalize ${
              STATUS_BADGE[statusKey] || STATUS_BADGE.pending
            }`}
          >
            {order.status || "pending"}
          </span>
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-bold capitalize ${
              PAYMENT_BADGE[paymentKey] || PAYMENT_BADGE.pending
            }`}
          >
            Payment: {paymentKey}
          </span>
          {method && (
            <span className="text-xs capitalize text-[#4C695E] dark:text-[#A4BDB2]">
              via {method}
            </span>
          )}
        </div>

        {/* Items */}
        <DetailsSection title={`Items (${items.length})`}>
          {items.length === 0 ? (
            <p className="text-sm text-[#4C695E] dark:text-[#A4BDB2]">No items found</p>
          ) : (
            <ul className="space-y-3">
              {items.map((item, idx) => {
                const img = itemImage(item);
                const lineTotal = Number(item.price || 0) * Number(item.quantity || 0);
                return (
                  <li key={`${item.product}-${idx}`} className="flex items-center gap-3">
                    {img ? (
                      <img src={img} alt="" className="h-14 w-14 rounded-xl object-cover" />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#E9F5EF] text-[#187A63] dark:bg-[#123C35] dark:text-[#D6A85C]">
                        <Package size={20} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#123C35] dark:text-[#E9F5EF]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#4C695E] dark:text-[#A4BDB2]">
                        Qty: {item.quantity} &times; {formatCurrency(item.price)}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-[#123C35] dark:text-[#E9F5EF]">
                      {formatCurrency(lineTotal)}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </DetailsSection>

        {/* Address */}
        {address.length > 0 && (
          <DetailsSection title="Shipping address">
            {address.map((line, i) => (
              <p key={i} className="text-sm text-[#123C35] dark:text-[#E9F5EF]">
                {line}
              </p>
            ))}
          </DetailsSection>
        )}

        {/* Totals */}
        <div className="space-y-2 border-t border-[#CFE3D8] pt-4 dark:border-[#E9F5EF]/10">
          {items.length > 0 && extra > 0.009 && (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-[#4C695E] dark:text-[#A4BDB2]">Subtotal</span>
                <span className="text-[#123C35] dark:text-[#E9F5EF]">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#4C695E] dark:text-[#A4BDB2]">Shipping and fees</span>
                <span className="text-[#123C35] dark:text-[#E9F5EF]">
                  {formatCurrency(extra)}
                </span>
              </div>
            </>
          )}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#4C695E] dark:text-[#A4BDB2]">
              Total
            </span>
            <span className="text-2xl font-extrabold text-[#123C35] dark:text-[#D6A85C]">
              {formatCurrency(order.totalPrice)}
            </span>
          </div>
        </div>

        {canCancel && (
          <button
            type="button"
            disabled={cancelling}
            onClick={onCancel}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/35 px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-300"
          >
            <XCircle size={16} />
            <span>{cancelling ? "Cancelling..." : "Cancel Order"}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function Orders() {
  const { notify } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");
  const [selectedId, setSelectedId] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setError("");
      const data = await getMyOrders({ limit: 50 });
      const list = data?.orders ?? data?.data ?? [];
      setOrders(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load your orders."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitialOrders() {
      try {
        const data = await getMyOrders({ limit: 50 });
        if (!active) return;
        const list = data?.orders ?? data?.data ?? [];
        setOrders(Array.isArray(list) ? list : []);
      } catch (err) {
        if (!active) return;
        setError(getApiErrorMessage(err, "Unable to load your orders."));
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchInitialOrders();
    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (orderId) => {
    try {
      setCancellingId(orderId);
      await cancelMyOrder(orderId);
      notify("Order cancelled.", "info");
      await loadOrders();
    } catch (err) {
      notify(getApiErrorMessage(err, "Unable to cancel this order."), "error");
    } finally {
      setCancellingId("");
    }
  };

  const selected = orders.find((o) => o._id === selectedId);
  const selectedStatus = String(selected?.status || "pending").toLowerCase();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-[#187A63] dark:text-[#D6A85C]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#187A63] dark:text-[#D6A85C]">
          Order History
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
          My Orders
        </h1>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 text-sm text-rose-600 dark:text-rose-300">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-[#CFE3D8] bg-white p-12 text-center shadow-sm dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E9F5EF] text-[#187A63] dark:bg-[#123C35] dark:text-[#D6A85C]">
            <Package size={26} />
          </div>
          <h2 className="text-xl font-bold">No orders yet</h2>
          <p className="mt-2 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
            When you place an order, it will appear here for tracking.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#187A63] px-6 py-3 text-sm font-semibold text-[#E9F5EF]"
          >
            <span>Start Shopping</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusKey = String(order.status || "pending").toLowerCase();
            const canCancel = statusKey === "pending" || statusKey === "processing";

            return (
              <div
                key={order._id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedId(order._id)}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(order._id);
                  }
                }}
                className="cursor-pointer rounded-2xl border border-[#CFE3D8] bg-white p-5 shadow-sm transition hover:border-[#187A63]/50 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#187A63]/50 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924] dark:hover:border-[#D6A85C]/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CFE3D8] pb-4 dark:border-[#E9F5EF]/10">
                  <div>
                    <p className="text-xs text-[#4C695E] dark:text-[#A4BDB2]">
                      Order ID: <span className="font-mono font-semibold">{order._id}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#4C695E] dark:text-[#A4BDB2]">
                      Placed on{" "}
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold capitalize ${
                        STATUS_BADGE[statusKey] || STATUS_BADGE.pending
                      }`}
                    >
                      {order.status || "pending"}
                    </span>
                    <span className="text-base font-extrabold text-[#123C35] dark:text-[#D6A85C]">
                      {formatCurrency(order.totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={`${item.product}-${idx}`}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-[#123C35] dark:text-[#E9F5EF]">
                        {item.name} &times; {item.quantity}
                      </span>
                      <span className="font-semibold text-[#4C695E] dark:text-[#A4BDB2]">
                        {formatCurrency(Number(item.price || 0) * Number(item.quantity || 0))}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#CFE3D8] pt-3 dark:border-[#E9F5EF]/10">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#187A63] dark:text-[#D6A85C]">
                    View details
                    <ArrowRight size={14} />
                  </span>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === order._id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCancel(order._id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-300"
                    >
                      <XCircle size={14} />
                      <span>
                        {cancellingId === order._id ? "Cancelling..." : "Cancel Order"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <OrderDetailsModal
          order={selected}
          onClose={() => setSelectedId("")}
          canCancel={selectedStatus === "pending" || selectedStatus === "processing"}
          cancelling={cancellingId === selected._id}
          onCancel={() => handleCancel(selected._id)}
        />
      )}
    </div>
  );
}