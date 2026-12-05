import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getMe, login as loginApi, logout as logoutApi } from "../api/auth.api";
import {
  getApiErrorMessage,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from "../api/axios";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}

function clearAuthStorage() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY) ? readStoredUser() : null,
  );
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const { data } = await getMe();
      const userData = data?.user || data;

      if (!userData || typeof userData !== "object") {
        throw new Error("Invalid user response from /auth/me");
      }

      setUser(userData);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
      return userData;
    } catch {
      clearAuthStorage();
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        clearAuthStorage();
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      await fetchUser();
      if (active) {
        setLoading(false);
      }
    };

    initializeAuth();

    const handleUnauthorized = () => {
      clearAuthStorage();
      setUser(null);
    };

    const handleStorageSync = (event) => {
      if (event.key === TOKEN_STORAGE_KEY || event.key === USER_STORAGE_KEY) {
        const nextToken = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (!nextToken) {
          setUser(null);
        } else {
          setUser(readStoredUser());
        }
      }
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    window.addEventListener("storage", handleStorageSync);

    return () => {
      active = false;
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
      window.removeEventListener("storage", handleStorageSync);
    };
  }, [fetchUser]);

  const login = useCallback(
    async (email, password) => {
      try {
        const response = await loginApi({ email, password });
        const token = response.data?.token || response.data?.accessToken;

        if (!token) {
          return {
            success: false,
            message: "Authentication token was not returned by the server.",
          };
        }

        localStorage.setItem(TOKEN_STORAGE_KEY, token);

        const me = await fetchUser();
        if (!me) {
          return {
            success: false,
            message: "Failed to load your account profile after sign in.",
          };
        }

        return {
          success: true,
          user: me,
        };
      } catch (error) {
        return {
          success: false,
          message: getApiErrorMessage(error, "Invalid email or password"),
        };
      }
    },
    [fetchUser],
  );

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    if (updatedUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // Always clear local session even if network logout fails or token is already expired.
    } finally {
      clearAuthStorage();
      setUser(null);
    }
  }, []);

  const isAuthenticated = Boolean(user && localStorage.getItem(TOKEN_STORAGE_KEY));
  const isAdmin = Boolean(
    isAuthenticated && String(user?.role || "").toLowerCase() === "admin",
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated,
      isAdmin,
      login,
      logout,
      fetchUser,
      updateUser,
    }),
    [user, loading, isAuthenticated, isAdmin, login, logout, fetchUser, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
