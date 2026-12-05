import api from "./axios";

export async function updateUserProfile(id, payload) {
  const { data } = await api.patch(`/users/${encodeURIComponent(id)}`, payload);
  return data;
}
