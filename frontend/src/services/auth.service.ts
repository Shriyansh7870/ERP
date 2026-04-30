import api from "./api";
import Cookies from "js-cookie";

export const authService = {
  async login(email: string, password: string) {
    const { data } = await api.post("/auth/login", { email, password });
    if (data.data?.accessToken) {
      Cookies.set("accessToken", data.data.accessToken, { expires: 1 });
    }
    return data;
  },

  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    role: string;
  }) {
    const { data } = await api.post("/auth/register", userData);
    return data;
  },

  async getMe() {
    const { data } = await api.get("/auth/me");
    return data;
  },

  async logout() {
    await api.post("/auth/logout");
    Cookies.remove("accessToken");
  },

  async changePassword(currentPassword: string, newPassword: string) {
    const { data } = await api.put("/auth/change-password", {
      currentPassword,
      newPassword,
    });
    return data;
  },

  async getAllUsers(params?: { page?: number; limit?: number; role?: string; search?: string }) {
    const { data } = await api.get("/auth/users", { params });
    return data;
  },

  async toggleUserStatus(id: string) {
    const { data } = await api.patch(`/auth/users/${id}/toggle-status`);
    return data;
  },
};
