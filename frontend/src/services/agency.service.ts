import api from "./api";

export const agencyService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
    status?: string;
  }) {
    const { data } = await api.get("/agencies", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/agencies/${id}`);
    return data;
  },

  async getStats() {
    const { data } = await api.get("/agencies/stats");
    return data;
  },

  async getAdmissions(id: string, params?: { page?: number; limit?: number; status?: string }) {
    const { data } = await api.get(`/agencies/${id}/admissions`, { params });
    return data;
  },

  async create(payload: any) {
    const { data } = await api.post("/agencies", payload);
    return data;
  },

  async update(id: string, payload: any) {
    const { data } = await api.put(`/agencies/${id}`, payload);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/agencies/${id}`);
    return data;
  },
};
