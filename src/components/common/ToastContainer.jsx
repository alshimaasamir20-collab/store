import { CheckCircle2, AlertTriangle, Info, XCircle, X } from "lucide-react";
import { useStore } from "../../context/StoreContext";

const ICON_MAP = {
  success: { icon: CheckCircle2, accent: "text-[#187A63] dark:text-emerald-400" },
  warning: { icon: AlertTriangle, accent: "text-[#D6A85C]" },
  error: { icon: XCircle, accent: "text-rose-500 dark:text-rose-400" },
  info: { icon: Info, accent: "text-[#187A63] dark:text-[#D6A85C]" },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const config = ICON_MAP[toast.type] || ICON_MAP.info;
        const Icon = config.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-[#CFE3D8] bg-white px-4 py-3 text-sm font-medium text-[#123C35] shadow-lg dark:border-[#D6A85C]/30 dark:bg-[#1A2924] dark:text-[#E9F5EF]"
          >
            <div className="flex items-center gap-2.5">
              <Icon size={18} className={`shrink-0 ${config.accent}`} />
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-[#4C695E] transition hover:bg-[#E9F5EF] dark:text-[#A4BDB2] dark:hover:bg-[#123C35]"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
