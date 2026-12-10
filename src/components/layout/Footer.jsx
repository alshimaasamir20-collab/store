
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ShoppingBag,
  Truck,
  CreditCard,
  ExternalLink,
  ArrowUpRight,
} from "lucide-react";
import { ADMIN_DASHBOARD_URL } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function Footer() {
  const { isAuthenticated, isAdmin } = useAuth();

  const linkStyle =
    "group inline-flex items-center gap-1.5 text-sm text-[#E9F5EF]/75 transition-all duration-200 hover:translate-x-1 hover:text-[#D6A85C]";

  return (
    <footer className="border-t border-[#CFE3D8] bg-[#123C35] text-[#E9F5EF] dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Main Footer */}
        <div className="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">

          {/* Brand */}
          <div className="space-y-4 lg:col-span-2">
            <Link to="/" className="group inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D6A85C]/45 bg-[#111816] text-[#D6A85C] transition-transform duration-300 group-hover:rotate-[-6deg]">
                <ShoppingBag size={20} />
              </span>

              <span className="flex flex-col leading-none">
                <span className="text-lg font-extrabold tracking-wider text-[#E9F5EF]">
                  KODA STORE
                </span>
                <span className="mt-1 text-[10px] font-semibold tracking-[0.24em] text-[#D6A85C]">
                  CURATED COMMERCE
                </span>
              </span>
            </Link>

            <p className="max-w-md text-sm leading-7 text-[#E9F5EF]/70">
              Shop the future, delivered today. Premium electronics and
              everyday essentials with fast delivery across Egypt and
              reliable customer care.
            </p>

            {/* Store Benefits */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-2 rounded-lg border border-[#E9F5EF]/15 bg-[#111816]/30 px-3 py-2 text-xs text-[#E9F5EF]/85 transition hover:border-[#D6A85C]/50">
                <Truck size={15} className="text-[#D6A85C]" />
                Free shipping over EGP 1,000
              </span>

              <span className="inline-flex items-center gap-2 rounded-lg border border-[#E9F5EF]/15 bg-[#111816]/30 px-3 py-2 text-xs text-[#E9F5EF]/85 transition hover:border-[#D6A85C]/50">
                <CreditCard size={15} className="text-[#D6A85C]" />
                Cash &amp; online payments
              </span>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#D6A85C]">
              Explore
            </h3>

            <ul className="space-y-3.5">
              <li><Link to="/" className={linkStyle}>Home</Link></li>
              <li><Link to="/shop" className={linkStyle}>Products</Link></li>
              <li><Link to="/categories" className={linkStyle}>Categories</Link></li>
              <li><Link to="/cart" className={linkStyle}>Shopping Cart</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#D6A85C]">
              Account
            </h3>

            <ul className="space-y-3.5">
              <li><Link to="/orders" className={linkStyle}>My Orders</Link></li>
              <li><Link to="/wishlist" className={linkStyle}>Wishlist</Link></li>
              <li><Link to="/profile" className={linkStyle}>Profile Settings</Link></li>

              {!isAuthenticated && (
                <li>
                  <Link to="/login" className={linkStyle}>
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
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#D6A85C] transition hover:underline"
                  >
                    <ShieldCheck size={15} />
                    Admin Dashboard
                    <ExternalLink size={12} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E9F5EF]/15 py-5 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-[#E9F5EF]/60">
            &copy; {new Date().getFullYear()} Koda Store. All rights reserved.
          </p>

          <Link
            to="/"
            className="group inline-flex items-center gap-1.5 text-xs text-[#E9F5EF]/60 transition hover:text-[#D6A85C]"
          >
            Powered by Koda Commerce Platform
            <ArrowUpRight
              size={13}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </footer>
  );
}
