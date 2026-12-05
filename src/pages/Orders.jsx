import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, Package, XCircle } from "lucide-react";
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

export default function Orders() {
  const { notify } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");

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
                className="rounded-2xl border border-[#CFE3D8] bg-white p-5 shadow-sm dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]"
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

                {canCancel && (
                  <div className="mt-4 flex justify-end border-t border-[#CFE3D8] pt-3 dark:border-[#E9F5EF]/10">
                    <button
                      type="button"
                      disabled={cancellingId === order._id}
                      onClick={() => handleCancel(order._id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-300"
                    >
                      <XCircle size={14} />
                      <span>
                        {cancellingId === order._id ? "Cancelling..." : "Cancel Order"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
