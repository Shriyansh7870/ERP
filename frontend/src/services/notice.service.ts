import api from "./api";

export const noticeService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    priority?: string;
    department?: string;
  }) {
    const { data } = await api.get("/notices", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/notices/${id}`);
    return data;
  },

  async create(noticeData: any) {
    const { data } = await api.post("/notices", noticeData);
    return data;
  },

  async update(id: string, noticeData: any) {
    const { data } = await api.put(`/notices/${id}`, noticeData);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/notices/${id}`);
    return data;
  },
};
