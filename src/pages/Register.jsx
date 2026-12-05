import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, Lock, Mail, Phone, User } from "lucide-react";
import { sendRegisterOtp, verifyRegisterOtp } from "../api/auth.api";
import { getApiErrorMessage } from "../api/axios";
import { useStore } from "../context/StoreContext";

export default function Register() {
  const navigate = useNavigate();
  const { notify } = useStore();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    password: "",
  });
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await sendRegisterOtp({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
      });
      notify("Verification code sent to your email.", "success");
      setStep(2);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to send verification code."));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await verifyRegisterOtp({
        email: form.email.trim(),
        otp: otp.trim(),
      });
      notify("Account verified! Please sign in.", "success");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid or expired OTP."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md items-center justify-center px-4 py-14">
      <div className="w-full rounded-3xl border border-[#CFE3D8] bg-white p-8 shadow-xl dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#187A63] dark:text-[#D6A85C]">
          Koda Store
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
          {step === 1 ? "Create an account" : "Verify your email"}
        </h1>
        <p className="mt-1 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
          {step === 1
            ? "Join Koda Store and start shopping."
            : `Enter the verification code sent to ${form.email}`}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Username</label>
              <div className="relative">
                <User
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
                />
                <input
                  type="text"
                  required
                  value={form.username}
                  onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                  placeholder="johndoe"
                  className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-3 pl-10 pr-4 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:focus:border-[#D6A85C]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold">Email</label>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
                />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-3 pl-10 pr-4 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:focus:border-[#D6A85C]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold">Phone (Optional)</label>
              <div className="relative">
                <Phone
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
                />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+20 100 000 0000"
                  className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-3 pl-10 pr-4 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:focus:border-[#D6A85C]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold">Password</label>
              <div className="relative">
                <Lock
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-3 pl-10 pr-4 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:focus:border-[#D6A85C]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#187A63] py-3 text-sm font-semibold text-[#E9F5EF] transition hover:bg-[#123C35] disabled:opacity-50"
            >
              {loading ? "Sending Code..." : "Create Account"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Verification OTP</label>
              <div className="relative">
                <KeyRound
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
                />
                <input
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP code"
                  className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-3 pl-10 pr-4 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:focus:border-[#D6A85C]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#187A63] py-3 text-sm font-semibold text-[#E9F5EF] transition hover:bg-[#123C35] disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Complete Sign Up"}
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full rounded-xl border border-[#CFE3D8] py-2.5 text-xs font-semibold text-[#4C695E] dark:border-[#E9F5EF]/15 dark:text-[#A4BDB2]"
            >
              Edit registration details
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#4C695E] dark:text-[#A4BDB2]">
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-[#187A63] hover:underline dark:text-[#D6A85C]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
