import axios from "axios";
export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const config = { baseURL: API_URL, timeout: 15000 };
const api = axios.create(config);
export const adminApi = axios.create(config);
adminApi.interceptors.request.use((c) => {
  const token = sessionStorage.getItem("tgc_admin_token");
  if (token && c.url !== "/auth/login")
    c.headers.Authorization = "Bearer " + token;
  return c;
});
for (const key of ["tgc_admin_token", "tgc_customer_token", "tgc_customer"])
  localStorage.removeItem(key);
export default api;
