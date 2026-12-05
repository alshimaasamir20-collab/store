import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock, Mail, ShieldCheck, ShoppingBag } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { getSafeRedirectPath } from "../utils/navigation";

export default function Login() {
  const { login } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const result = await login(email.trim(), password);
      if (result?.success) {
        const params = new URLSearchParams(location.search);
        const target = getSafeRedirectPath(params.get("redirect"));
        notify(`Welcome back, ${result.user?.username || "friend"}!`, "success");
        navigate(target, { replace: true });
      } else {
        setError(result?.message || "Invalid email or password.");
      }
    } catch {
      setError("Login failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="grid w-full overflow-hidden rounded-3xl border border-[#CFE3D8] bg-white shadow-xl md:grid-cols-2 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
        {/* Brand Panel */}
        <div className="flex flex-col justify-between bg-[#123C35] p-8 text-[#E9F5EF] sm:p-10">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6A85C]/40 bg-[#111816] text-[#D6A85C]">
                <ShoppingBag size={19} />
              </span>
              <span className="text-lg font-extrabold tracking-wide">Koda Store</span>
            </div>

            <h1 className="mt-8 text-3xl font-extrabold leading-tight">
              Sign in to your{" "}
              <span className="text-[#D6A85C]">Koda</span> account
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#E9F5EF]/80">
              Access your saved cart, wishlist, order history, and profile using your Koda
              Commerce credentials.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-[#D6A85C]/30 bg-[#111816]/50 p-4 text-xs text-[#E9F5EF]/85">
            <div className="flex items-center gap-2 font-semibold text-[#D6A85C]">
              <ShieldCheck size={16} />
              <span>Unified Backend Authentication</span>
            </div>
            <p className="mt-1.5 leading-relaxed text-[#E9F5EF]/75">
              Uses the same Koda Commerce authentication API as the Admin Dashboard. Admins
              signing in here also unlock direct access to the Admin Dashboard from the navbar.
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-8 sm:p-10">
          <h2 className="text-2xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
            Welcome Back
          </h2>
          <p className="mt-1 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
            Enter your email and password to continue
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-[#123C35] dark:text-[#E9F5EF]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-3 pl-10 pr-4 text-sm text-[#123C35] placeholder-[#4C695E] focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:text-[#E9F5EF] dark:placeholder-[#A4BDB2] dark:focus:border-[#D6A85C]"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-xs font-semibold text-[#123C35] dark:text-[#E9F5EF]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#187A63] hover:underline dark:text-[#D6A85C]"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
                />
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-3 pl-10 pr-4 text-sm text-[#123C35] placeholder-[#4C695E] focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:text-[#E9F5EF] dark:placeholder-[#A4BDB2] dark:focus:border-[#D6A85C]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#187A63] py-3 text-sm font-semibold text-[#E9F5EF] shadow-sm transition hover:bg-[#123C35] disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-[#1E9277]"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#4C695E] dark:text-[#A4BDB2]">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-bold text-[#187A63] hover:underline dark:text-[#D6A85C]"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
