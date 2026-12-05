import { Link } from "react-router-dom";
import { ArrowLeft, ShoppingBag } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D6A85C]/40 bg-[#123C35] text-[#D6A85C]">
        <ShoppingBag size={28} />
      </div>

      <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-[#187A63] dark:text-[#D6A85C]">
        404 Error
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#123C35] sm:text-4xl dark:text-[#E9F5EF]">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
        The page you are looking for does not exist or may have been moved.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#187A63] px-5 py-2.5 text-sm font-semibold text-[#E9F5EF] transition hover:bg-[#123C35]"
        >
          <ArrowLeft size={16} />
          <span>Go Home</span>
        </Link>
        <Link
          to="/shop"
          className="inline-flex items-center rounded-xl border border-[#CFE3D8] px-5 py-2.5 text-sm font-semibold text-[#123C35] transition hover:border-[#187A63] dark:border-[#E9F5EF]/20 dark:text-[#E9F5EF]"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
