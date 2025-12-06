import axios from "axios";
export const api = axios.create({
  baseURL: "http://10.0.2.2:8000/api", // emulator; we'll change for device later
  timeout: 12000,
});
export const setToken = (t?: string) => {
  if (t) api.defaults.headers.common.Authorization = `Bearer ${t}`;
  else delete api.defaults.headers.common.Authorization;
};
