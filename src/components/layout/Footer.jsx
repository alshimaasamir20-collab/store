import { Link } from "react-router-dom";
import { ShieldCheck, ShoppingBag, Truck, CreditCard, ExternalLink } from "lucide-react";
import { ADMIN_DASHBOARD_URL } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function Footer() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <footer className="border-t border-[#CFE3D8] bg-[#123C35] text-[#E9F5EF] dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4 lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6A85C]/45 bg-[#111816] text-[#D6A85C]">
                <ShoppingBag size={19} />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-base font-extrabold tracking-wider text-[#E9F5EF]">
                  KODA STORE
                </span>
                <span className="text-[10px] font-semibold tracking-[0.22em] text-[#D6A85C]">
                  CURATED COMMERCE
                </span>
              </span>
            </Link>

            <p className="max-w-md text-sm leading-relaxed text-[#E9F5EF]/75">
              Shop the future, delivered today. Premium electronics and everyday essentials with
              fast delivery across Egypt and reliable customer care.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9F5EF]/15 bg-[#111816]/40 px-3 py-1.5 text-xs text-[#E9F5EF]/90">
                <Truck size={14} className="text-[#D6A85C]" />
                Free shipping over EGP 1,000
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9F5EF]/15 bg-[#111816]/40 px-3 py-1.5 text-xs text-[#E9F5EF]/90">
                <CreditCard size={14} className="text-[#D6A85C]" />
                Cash &amp; online payments
              </span>
            </div>
          </div>

          {/* Store Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A85C]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-[#E9F5EF]/80 transition hover:text-[#D6A85C]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className="text-[#E9F5EF]/80 transition hover:text-[#D6A85C]"
                >
                  Products
                </Link>
              </li>
              <li>
                <Link
                  to="/categories"
                  className="text-[#E9F5EF]/80 transition hover:text-[#D6A85C]"
                >
                  Categories
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="text-[#E9F5EF]/80 transition hover:text-[#D6A85C]"
                >
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A85C]">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/orders"
                  className="text-[#E9F5EF]/80 transition hover:text-[#D6A85C]"
                >
                  My Orders
                </Link>
              </li>
              <li>
                <Link
                  to="/wishlist"
                  className="text-[#E9F5EF]/80 transition hover:text-[#D6A85C]"
                >
                  Wishlist
                </Link>
              </li>
              <li>
                <Link
                  to="/profile"
                  className="text-[#E9F5EF]/80 transition hover:text-[#D6A85C]"
                >
                  Profile Settings
                </Link>
              </li>
              {!isAuthenticated && (
                <li>
                  <Link
                    to="/login"
                    className="text-[#E9F5EF]/80 transition hover:text-[#D6A85C]"
                  >
                    Sign In
                  </Link>
                </li>
              )}
              {isAdmin && (
                <li>
                  <a
                    href={ADMIN_DASHBOARD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#D6A85C] transition hover:underline"
                  >
                    <ShieldCheck size={14} />
                    <span>Admin Dashboard</span>
                    <ExternalLink size={12} />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E9F5EF]/15 pt-6 text-xs text-[#E9F5EF]/65 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Koda Store. All rights reserved.</p>
          <p>Powered by Koda Commerce Platform</p>
        </div>
      </div>
    </footer>
  );
}
