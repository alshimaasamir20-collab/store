import api from "./axios";

export async function createOrder(payload) {
  const { data } = await api.post("/orders", payload);
  return data;
}

export async function getMyOrders(params = {}) {
  const { data } = await api.get("/orders/my", { params });
  return data;
}

export async function getMyOrderById(id) {
  const { data } = await api.get(`/orders/my/${encodeURIComponent(id)}`);
  return data;
}

export async function cancelMyOrder(id) {
  const { data } = await api.patch(`/orders/my/${encodeURIComponent(id)}/cancel`);
  return data;
}
