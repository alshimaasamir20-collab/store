import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ExternalLink,
  Heart,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sun,
  User,
  X,
} from "lucide-react";
import { ADMIN_DASHBOARD_URL } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useStore } from "../../context/StoreContext";
import { useTheme } from "../../context/ThemeContext";

const PUBLIC_NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Products" },
  { to: "/categories", label: "Categories" },
];

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, wishlist, notify } = useStore();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const routeKey = `${location.pathname}${location.search}`;
  const [mobileMenuRoute, setMobileMenuRoute] = useState(null);
  const [userMenuRoute, setUserMenuRoute] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const mobileOpen = mobileMenuRoute === routeKey;
  const userMenuOpen = userMenuRoute === routeKey;

  const setMobileOpen = (updater) => {
    setMobileMenuRoute((prev) => {
      const current = prev === routeKey;
      const next = typeof updater === "function" ? updater(current) : updater;
      return next ? routeKey : null;
    });
  };

  const setUserMenuOpen = (updater) => {
    setUserMenuRoute((prev) => {
      const current = prev === routeKey;
      const next = typeof updater === "function" ? updater(current) : updater;
      return next ? routeKey : null;
    });
  };

  const userMenuRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenuRoute(null);
        setUserMenuRoute(null);
        setSearchOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuRoute(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      navigate("/shop");
    } else {
      navigate(`/shop?search=${encodeURIComponent(trimmed)}`);
    }
    setSearchOpen(false);
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    await logout();
    notify("You have been signed out.", "info");
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? "bg-[#187A63] text-[#E9F5EF] shadow-sm dark:bg-[#123C35] dark:text-[#E9F5EF] dark:ring-1 dark:ring-[#D6A85C]/45"
        : "text-[#123C35]/80 hover:bg-[#E9F5EF] hover:text-[#123C35] dark:text-[#E9F5EF]/80 dark:hover:bg-[#123C35]/60 dark:hover:text-[#E9F5EF]"
    }`;

  const displayName = user?.username || user?.email?.split("@")[0] || "Account";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-[#CFE3D8] bg-white/95 backdrop-blur-md transition-colors dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        {/* Left: Mobile toggle + Brand */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-store-nav"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#CFE3D8] text-[#123C35] transition hover:bg-[#E9F5EF] sm:h-10 sm:w-10 lg:hidden dark:border-[#E9F5EF]/15 dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>

          <Link
            to="/"
            className="group flex min-w-0 items-center gap-2 rounded-xl py-1 pr-1 transition sm:gap-2.5 sm:pr-2"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D6A85C]/40 bg-[#123C35] text-[#E9F5EF] shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10">
              <ShoppingBag size={18} className="text-[#D6A85C]" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm font-extrabold tracking-wider text-[#123C35] sm:text-base dark:text-[#E9F5EF]">
                KODA
              </span>
              <span className="text-[9px] font-bold tracking-[0.22em] text-[#187A63] sm:text-[10px] dark:text-[#D6A85C]">
                STORE
              </span>
            </span>
          </Link>
        </div>

        {/* Center: Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {PUBLIC_NAV_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
          {isAuthenticated && (
            <NavLink to="/orders" className={navLinkClass}>
              My Orders
            </NavLink>
          )}
        </nav>

        {/* Right: Utilities & Auth */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Desktop Inline Search */}
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="hidden items-center sm:flex">
              <div className="relative flex items-center">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 text-[#4C695E] dark:text-[#A4BDB2]"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="h-9 w-48 rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] pl-8 pr-8 text-xs text-[#123C35] placeholder-[#4C695E] transition focus:border-[#187A63] focus:outline-none md:w-56 dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:text-[#E9F5EF] dark:placeholder-[#A4BDB2] dark:focus:border-[#D6A85C]"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="absolute right-2 rounded-md p-0.5 text-[#4C695E] hover:text-[#123C35] dark:text-[#A4BDB2] dark:hover:text-[#E9F5EF]"
                >
                  <X size={14} />
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="hidden h-10 w-10 items-center justify-center rounded-xl text-[#123C35] transition hover:bg-[#E9F5EF] sm:inline-flex dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
            >
              <Search size={19} />
            </button>
          )}

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#123C35] transition hover:bg-[#E9F5EF] sm:h-10 sm:w-10 dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
          >
            {darkMode ? <Sun size={18} className="text-[#D6A85C]" /> : <Moon size={18} />}
          </button>

          {/* Wishlist (desktop/tablet top bar; also in mobile drawer) */}
          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlist.length} items)`}
            className="relative hidden h-10 w-10 items-center justify-center rounded-xl text-[#123C35] transition hover:bg-[#E9F5EF] sm:inline-flex dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
          >
            <Heart size={19} />
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D6A85C] px-1 text-[10px] font-bold text-[#111816]">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            aria-label={`Shopping cart (${cart.itemCount} items)`}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#123C35] transition hover:bg-[#E9F5EF] sm:h-10 sm:w-10 dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
          >
            <ShoppingCart size={18} />
            {cart.itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#187A63] px-1 text-[10px] font-bold text-[#E9F5EF] ring-2 ring-white dark:ring-[#1A2924]">
                {cart.itemCount}
              </span>
            )}
          </Link>

          {/* Admin Dashboard Link (Authorized Admins Only) */}
          {isAdmin && (
            <a
              href={ADMIN_DASHBOARD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-xl border border-[#D6A85C]/50 bg-[#123C35] px-3 py-2 text-xs font-semibold text-[#D6A85C] transition hover:border-[#D6A85C] hover:bg-[#187A63] hover:text-[#E9F5EF] md:inline-flex"
            >
              <ShieldCheck size={15} />
              <span>Admin Dashboard</span>
              <ExternalLink size={12} />
            </a>
          )}

          {/* Account / Login / Logout */}
          {isAuthenticated ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-1.5 pl-1.5 pr-2.5 text-sm font-medium text-[#123C35] transition hover:border-[#187A63] dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:text-[#E9F5EF] dark:hover:border-[#D6A85C]/60"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#187A63] text-xs font-bold text-[#E9F5EF]">
                  {initial}
                </span>
                <span className="hidden max-w-28 truncate text-xs font-semibold sm:inline">
                  {displayName}
                </span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account menu"
                  className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#CFE3D8] bg-white p-2 shadow-xl dark:border-[#E9F5EF]/15 dark:bg-[#1A2924]"
                >
                  <div className="mb-1.5 rounded-xl bg-[#E9F5EF] px-3 py-2.5 dark:bg-[#123C35]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#123C35] dark:text-[#E9F5EF]">
                        {displayName}
                      </p>
                      {isAdmin && (
                        <span className="rounded-md bg-[#D6A85C]/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8C6320] dark:text-[#D6A85C]">
                          Admin
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[#4C695E] dark:text-[#A4BDB2]">
                      {user?.email}
                    </p>
                  </div>

                  <Link
                    role="menuitem"
                    to="/profile"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#123C35] transition hover:bg-[#E9F5EF] dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
                  >
                    <User size={16} className="text-[#187A63] dark:text-[#D6A85C]" />
                    <span>My Profile</span>
                  </Link>

                  <Link
                    role="menuitem"
                    to="/orders"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#123C35] transition hover:bg-[#E9F5EF] dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
                  >
                    <Package size={16} className="text-[#187A63] dark:text-[#D6A85C]" />
                    <span>My Orders</span>
                  </Link>

                  <Link
                    role="menuitem"
                    to="/wishlist"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#123C35] transition hover:bg-[#E9F5EF] dark:text-[#E9F5EF] dark:hover:bg-[#123C35]"
                  >
                    <Heart size={16} className="text-[#187A63] dark:text-[#D6A85C]" />
                    <span>Wishlist</span>
                  </Link>

                  {isAdmin && (
                    <a
                      role="menuitem"
                      href={ADMIN_DASHBOARD_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#8C6320] transition hover:bg-[#D6A85C]/15 dark:text-[#D6A85C] dark:hover:bg-[#D6A85C]/15"
                    >
                      <span className="flex items-center gap-2.5">
                        <ShieldCheck size={16} />
                        <span>Admin Dashboard</span>
                      </span>
                      <ExternalLink size={13} />
                    </a>
                  )}

                  <div className="my-1.5 border-t border-[#CFE3D8] dark:border-[#E9F5EF]/10" />

                  <button
                    role="menuitem"
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#187A63] px-2.5 py-2 text-xs font-semibold text-[#E9F5EF] shadow-sm transition hover:bg-[#123C35] sm:px-3.5 dark:hover:bg-[#1E9277]"
            >
              <LogIn size={15} />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-store-nav"
          className="border-t border-[#CFE3D8] bg-white px-4 py-4 lg:hidden dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]"
        >
          <form onSubmit={handleSearchSubmit} className="mb-4">
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-2.5 pl-10 pr-4 text-sm text-[#123C35] placeholder-[#4C695E] focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:text-[#E9F5EF] dark:placeholder-[#A4BDB2] dark:focus:border-[#D6A85C]"
              />
            </div>
          </form>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {PUBLIC_NAV_LINKS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}

            {isAuthenticated && (
              <>
                <NavLink to="/orders" className={navLinkClass}>
                  My Orders
                </NavLink>
                <NavLink to="/wishlist" className={navLinkClass}>
                  Wishlist ({wishlist.length})
                </NavLink>
                <NavLink to="/cart" className={navLinkClass}>
                  Cart ({cart.itemCount})
                </NavLink>
                <NavLink to="/profile" className={navLinkClass}>
                  Profile
                </NavLink>
              </>
            )}

            {isAdmin && (
              <a
                href={ADMIN_DASHBOARD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center justify-between rounded-xl border border-[#D6A85C]/50 bg-[#123C35] px-3.5 py-2.5 text-sm font-semibold text-[#D6A85C]"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck size={16} />
                  <span>Admin Dashboard</span>
                </span>
                <ExternalLink size={14} />
              </a>
            )}

            <div className="mt-3 border-t border-[#CFE3D8] pt-3 dark:border-[#E9F5EF]/10">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-600 dark:text-rose-300"
                >
                  <LogOut size={16} />
                  <span>Logout ({displayName})</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#187A63] px-4 py-2.5 text-sm font-semibold text-[#E9F5EF]"
                  >
                    <LogIn size={16} />
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/register"
                    className="flex items-center justify-center rounded-xl border border-[#CFE3D8] px-4 py-2.5 text-sm font-semibold text-[#123C35] dark:border-[#E9F5EF]/20 dark:text-[#E9F5EF]"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
