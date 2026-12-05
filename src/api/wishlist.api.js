import api from "./axios";

export async function getWishlist() {
  const { data } = await api.get("/wishlists/my");
  return data;
}

export async function addToWishlist(productId) {
  const { data } = await api.post(`/wishlists/add/${encodeURIComponent(productId)}`);
  return data;
}

export async function removeFromWishlist(productId) {
  const { data } = await api.delete(`/wishlists/remove/${encodeURIComponent(productId)}`);
  return data;
}

export async function clearWishlist() {
  const { data } = await api.delete("/wishlists/clear");
  return data;
}
