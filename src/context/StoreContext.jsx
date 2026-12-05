import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  addCartItem,
  applyCoupon,
  clearCart,
  getCart,
  removeCartItem,
  removeCoupon,
  updateCartItem,
} from "../api/cart.api";
import {
  addToWishlist,
  clearWishlist,
  getWishlist,
  removeFromWishlist,
} from "../api/wishlist.api";
import { getApiErrorMessage } from "../api/axios";
import { useAuth } from "./AuthContext";

const StoreContext = createContext(null);

const EMPTY_WISHLIST = [];
const EMPTY_CART = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  discountAmount: 0,
  total: 0,
  coupon: "",
};

function normalizeCart(data) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const computedCount = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  return {
    items,
    itemCount: Number.isFinite(Number(data?.itemCount))
      ? Number(data.itemCount)
      : computedCount,
    subtotal: Number(data?.subtotal || 0),
    discountAmount: Number(data?.discountAmount || 0),
    total: Number(data?.total ?? data?.subtotal ?? 0),
    coupon: data?.coupon || "",
  };
}

function normalizeWishlist(data) {
  const list = data?.wishlist?.products ?? data?.products ?? [];
  return Array.isArray(list) ? list : [];
}

export function StoreProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [cart, setCart] = useState(EMPTY_CART);
  const [wishlist, setWishlist] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast],
  );

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    }

    try {
      setCartLoading(true);
      const data = await getCart();
      const normalized = normalizeCart(data);
      setCart(normalized);
      return normalized;
    } catch {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return [];
    }

    try {
      setWishlistLoading(true);
      const data = await getWishlist();
      const normalized = normalizeWishlist(data);
      setWishlist(normalized);
      return normalized;
    } catch {
      setWishlist([]);
      return [];
    } finally {
      setWishlistLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;

    let active = true;

    async function syncAuthenticatedData() {
      try {
        const [cartData, wishlistData] = await Promise.all([
          getCart().catch(() => null),
          getWishlist().catch(() => null),
        ]);
        if (!active) return;
        setCart(cartData ? normalizeCart(cartData) : EMPTY_CART);
        setWishlist(wishlistData ? normalizeWishlist(wishlistData) : []);
      } catch {
        if (!active) return;
        setCart(EMPTY_CART);
        setWishlist([]);
      }
    }

    syncAuthenticatedData();

    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated]);

  const effectiveCart = isAuthenticated ? cart : EMPTY_CART;
  const effectiveWishlist = isAuthenticated ? wishlist : EMPTY_WISHLIST;

  const addToCart = useCallback(
    async (productId, quantity = 1) => {
      if (!isAuthenticated) {
        notify("Please sign in to add items to your cart.", "warning");
        return { success: false, requiresAuth: true };
      }

      try {
        const data = await addCartItem(productId, quantity);
        setCart(normalizeCart(data));
        notify("Added to your cart.", "success");
        return { success: true };
      } catch (error) {
        const message = getApiErrorMessage(error, "Unable to add item to cart.");
        notify(message, "error");
        return { success: false, message };
      }
    },
    [isAuthenticated, notify],
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      try {
        const data = await updateCartItem(productId, quantity);
        setCart(normalizeCart(data));
        return { success: true };
      } catch (error) {
        const message = getApiErrorMessage(error, "Failed to update quantity.");
        notify(message, "error");
        return { success: false, message };
      }
    },
    [notify],
  );

  const removeFromCart = useCallback(
    async (productId) => {
      try {
        const data = await removeCartItem(productId);
        setCart(normalizeCart(data));
        notify("Item removed from cart.", "info");
        return { success: true };
      } catch (error) {
        const message = getApiErrorMessage(error, "Failed to remove item.");
        notify(message, "error");
        return { success: false, message };
      }
    },
    [notify],
  );

  const applyCouponCode = useCallback(
    async (code) => {
      try {
        const data = await applyCoupon(code);
        setCart(normalizeCart(data));
        notify("Coupon applied.", "success");
        return { success: true };
      } catch (error) {
        const message = getApiErrorMessage(error, "Invalid or expired coupon.");
        notify(message, "error");
        return { success: false, message };
      }
    },
    [notify],
  );

  const removeCouponCode = useCallback(async () => {
    try {
      const data = await removeCoupon();
      setCart(normalizeCart(data));
      notify("Coupon removed.", "info");
      return { success: true };
    } catch (error) {
      const message = getApiErrorMessage(error, "Failed to remove coupon.");
      notify(message, "error");
      return { success: false, message };
    }
  }, [notify]);

  const clearUserCart = useCallback(async () => {
    try {
      await clearCart();
      setCart(EMPTY_CART);
      notify("Cart cleared.", "info");
      return { success: true };
    } catch (error) {
      const message = getApiErrorMessage(error, "Failed to clear cart.");
      notify(message, "error");
      return { success: false, message };
    }
  }, [notify]);

  const wishlistIds = useMemo(
    () =>
      new Set(
        effectiveWishlist
          .map((item) => (typeof item === "string" ? item : item?._id))
          .filter(Boolean),
      ),
    [effectiveWishlist],
  );

  const toggleWishlist = useCallback(
    async (productId) => {
      if (!isAuthenticated) {
        notify("Please sign in to save items to your wishlist.", "warning");
        return { success: false, requiresAuth: true };
      }

      const exists = wishlistIds.has(productId);
      try {
        if (exists) {
          await removeFromWishlist(productId);
          notify("Removed from wishlist.", "info");
        } else {
          await addToWishlist(productId);
          notify("Saved to wishlist.", "success");
        }
        await refreshWishlist();
        return { success: true };
      } catch (error) {
        const message = getApiErrorMessage(error, "Failed to update wishlist.");
        notify(message, "error");
        return { success: false, message };
      }
    },
    [isAuthenticated, wishlistIds, notify, refreshWishlist],
  );

  const clearUserWishlist = useCallback(async () => {
    try {
      await clearWishlist();
      setWishlist([]);
      notify("Wishlist cleared.", "info");
      return { success: true };
    } catch (error) {
      const message = getApiErrorMessage(error, "Failed to clear wishlist.");
      notify(message, "error");
      return { success: false, message };
    }
  }, [notify]);

  const value = useMemo(
    () => ({
      cart: effectiveCart,
      wishlist: effectiveWishlist,
      wishlistIds,
      cartLoading,
      wishlistLoading,
      toasts,
      notify,
      dismissToast,
      refreshCart,
      refreshWishlist,
      addToCart,
      updateQuantity,
      removeFromCart,
      applyCouponCode,
      removeCouponCode,
      clearUserCart,
      toggleWishlist,
      clearUserWishlist,
    }),
    [
      effectiveCart,
      effectiveWishlist,
      wishlistIds,
      cartLoading,
      wishlistLoading,
      toasts,
      notify,
      dismissToast,
      refreshCart,
      refreshWishlist,
      addToCart,
      updateQuantity,
      removeFromCart,
      applyCouponCode,
      removeCouponCode,
      clearUserCart,
      toggleWishlist,
      clearUserWishlist,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}
