import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ToastContainer from "../common/ToastContainer";

export default function StoreLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F3F8F5] text-[#123C35] transition-colors dark:bg-[#111816] dark:text-[#E9F5EF]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#187A63] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#E9F5EF]"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <Footer />
      <ToastContainer />
    </div>
  );
}
