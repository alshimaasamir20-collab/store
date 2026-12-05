import api from "./axios";

export async function getProducts(params = {}, config = {}) {
  const { data } = await api.get("/products", { params, ...config });
  return data;
}

export async function searchProducts(params = {}, config = {}) {
  const { data } = await api.get("/products/search", { params, ...config });
  return data;
}

export async function getProductById(id, config = {}) {
  const { data } = await api.get(`/products/${encodeURIComponent(id)}`, config);
  return data?.product ?? data?.data ?? data;
}

export async function addProductReview(id, payload) {
  const { data } = await api.post(`/products/${encodeURIComponent(id)}/reviews`, payload);
  return data;
}

export function getProductImageUrl(product) {
  const first = Array.isArray(product?.images) ? product.images[0] : product?.image;
  if (!first) return "";
  return typeof first === "string" ? first : first.url || first.secure_url || "";
}

export function getProductEffectivePrice(product) {
  const price = Number(product?.price ?? 0);
  const discountPrice = Number(product?.discountPrice ?? 0);
  if (discountPrice > 0 && discountPrice < price) {
    return discountPrice;
  }
  return price;
}

export function getProductDiscountPercent(product) {
  const price = Number(product?.price ?? 0);
  const discountPrice = Number(product?.discountPrice ?? 0);
  if (price > 0 && discountPrice > 0 && discountPrice < price) {
    return Math.round(((price - discountPrice) / price) * 100);
  }
  return 0;
}

export function formatCurrency(amount) {
  return `EGP ${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(Number(amount || 0)) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
