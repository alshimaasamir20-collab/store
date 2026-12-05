import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ExternalLink,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { ADMIN_DASHBOARD_URL, getApiErrorMessage } from "../api/axios";
import { updateUserProfile } from "../api/users.api";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";

export default function Profile() {
  const { user, isAdmin, fetchUser, updateUser, logout } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();

  const [username, setUsername] = useState(user?.username || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!user?._id) return;

    try {
      setSaving(true);
      const data = await updateUserProfile(user._id, {
        username: username.trim(),
        phone: phone.trim(),
      });
      const nextUser = data?.user || { ...user, username: username.trim(), phone: phone.trim() };
      updateUser(nextUser);
      notify("Profile updated.", "success");
    } catch (err) {
      notify(getApiErrorMessage(err, "Unable to update profile."), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    const fresh = await fetchUser();
    if (fresh) {
      setUsername(fresh.username || "");
      setPhone(fresh.phone || "");
      notify("Profile synced with server.", "info");
    }
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await logout();
    notify("Signed out.", "info");
    navigate("/", { replace: true });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#187A63] dark:text-[#D6A85C]">
            Account
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#123C35] dark:text-[#E9F5EF]">
            My Profile
          </h1>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-[#CFE3D8] bg-white px-4 py-2 text-xs font-semibold text-[#123C35] transition hover:border-[#187A63] dark:border-[#E9F5EF]/15 dark:bg-[#1A2924] dark:text-[#E9F5EF]"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          <span>Sync Account</span>
        </button>
      </div>

      <div className="space-y-6 rounded-3xl border border-[#CFE3D8] bg-white p-6 shadow-sm sm:p-8 dark:border-[#E9F5EF]/10 dark:bg-[#1A2924]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CFE3D8] pb-6 dark:border-[#E9F5EF]/10">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#123C35] text-xl font-extrabold text-[#D6A85C]">
              {(user?.username || user?.email || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#123C35] dark:text-[#E9F5EF]">
                {user?.username || "Customer"}
              </h2>
              <p className="text-xs text-[#4C695E] dark:text-[#A4BDB2]">{user?.email}</p>
            </div>
          </div>

          <span
            className={`rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-wider ${
              isAdmin
                ? "bg-[#D6A85C]/20 text-[#8C6320] dark:text-[#D6A85C]"
                : "bg-[#E9F5EF] text-[#187A63] dark:bg-[#123C35] dark:text-[#E9F5EF]"
            }`}
          >
            {user?.role || "customer"}
          </span>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D6A85C]/40 bg-[#123C35] p-4 text-[#E9F5EF]">
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="shrink-0 text-[#D6A85C]" />
              <div>
                <p className="text-sm font-bold text-[#D6A85C]">Administrator Access</p>
                <p className="text-xs text-[#E9F5EF]/80">
                  Open the Koda Admin Dashboard to manage products, orders, and users.
                </p>
              </div>
            </div>
            <a
              href={ADMIN_DASHBOARD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#187A63] px-4 py-2 text-xs font-semibold text-[#E9F5EF] transition hover:bg-[#1E9277]"
            >
              <span>Open Dashboard</span>
              <ExternalLink size={13} />
            </a>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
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
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-3 pl-10 pr-4 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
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
                disabled
                value={user?.email || ""}
                className="w-full cursor-not-allowed rounded-xl border border-[#CFE3D8] bg-[#F3F8F5]/60 py-3 pl-10 pr-4 text-sm opacity-75 dark:border-[#E9F5EF]/10 dark:bg-[#111816]/60"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Phone</label>
            <div className="relative">
              <Phone
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C695E] dark:text-[#A4BDB2]"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+20 100 000 0000"
                className="w-full rounded-xl border border-[#CFE3D8] bg-[#F3F8F5] py-3 pl-10 pr-4 text-sm focus:border-[#187A63] focus:outline-none dark:border-[#E9F5EF]/15 dark:bg-[#111816]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#187A63] px-5 py-2.5 text-sm font-semibold text-[#E9F5EF] transition hover:bg-[#123C35] disabled:opacity-50"
            >
              <Save size={16} />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-400/35 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
