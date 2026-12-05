import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, Lock, Mail } from "lucide-react";
import { sendForgotPasswordOtp, verifyForgotPasswordOtp } from "../api/auth.api";
import { getApiErrorMessage } from "../api/axios";
import { useStore } from "../context/StoreContext";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { notify } = useStore();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await sendForgotPasswordOtp(email.trim());
      notify("Password reset OTP sent to your email.", "success");
      setStep(2);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to send reset code."));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await verifyForgotPasswordOtp({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      notify("Password updated. Please sign in.", "success");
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
          Account Recovery
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
          Forgot Password?
        </h1>
        <p className="mt-1 text-sm text-[#4C695E] dark:text-[#A4BDB2]">
          {step === 1
            ? "Enter your email and we will send you a reset code."
            : `Enter the OTP sent to ${email} and choose a new password.`}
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
              <label className="mb-1.5 block text-xs font-semibold">Email Address</label>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-3 pl-10 pr-4 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816] dark:focus:border-[#D6A85C]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#187A63] py-3 text-sm font-semibold text-[#E9F5EF] transition hover:bg-[#123C35] disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send Reset Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Reset OTP</label>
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

            <div>
              <label className="mb-1.5 block text-xs font-semibold">New Password</label>
              <div className="relative">
                <Lock
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#4C695E] dark:text-[#A4BDB2]">
          Remember your password?{" "}
          <Link to="/login" className="font-bold text-[#187A63] hover:underline dark:text-[#D6A85C]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
