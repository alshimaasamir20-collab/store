import api from "./axios";

export async function getCart() {
  const { data } = await api.get("/carts");
  return data;
}

export async function addCartItem(productId, quantity = 1) {
  const { data } = await api.post("/carts/items", { productId, quantity });
  return data;
}

export async function updateCartItem(productId, quantity) {
  const { data } = await api.patch("/carts/items", { productId, quantity });
  return data;
}

export async function removeCartItem(productId) {
  const { data } = await api.delete(`/carts/items/${encodeURIComponent(productId)}`);
  return data;
}

export async function applyCoupon(code) {
  const { data } = await api.post("/carts/coupon", { code });
  return data;
}

export async function removeCoupon() {
  const { data } = await api.delete("/carts/coupon");
  return data;
}

export async function clearCart() {
  const { data } = await api.delete("/carts/clear");
  return data;
}
