import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

export async function api(path, { method = "GET", body, token } = {}) {
  try {
    const res = await apiClient.request({
      url: path,
      method,
      data: body,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined
    });
    return res.data;
  } catch (err) {
    const message = err?.response?.data?.message || err.message || "Request failed";
    throw new Error(message);
  }
}
