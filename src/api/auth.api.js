import api from "./axios";

/**
 * Shared authentication API service matching the Admin Dashboard & backend contract.
 */
export const login = (payload) => api.post("/auth/login", payload);

export const logout = () => api.post("/auth/logout");

export const getMe = () => api.get("/auth/me");

export const sendRegisterOtp = (payload) =>
  api.post("/auth/register/send-otp", payload);

export const verifyRegisterOtp = (payload) =>
  api.post("/auth/register/verify-otp", payload);

export const sendForgotPasswordOtp = (email) =>
  api.post("/auth/forgot-password/send-otp", { email });

export const verifyForgotPasswordOtp = (payload) =>
  api.post("/auth/forgot-password/verify-otp", payload);
