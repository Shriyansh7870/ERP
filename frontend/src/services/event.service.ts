import api from "./api";

export const eventService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
    status?: string;
    department?: string;
  }) {
    const { data } = await api.get("/events", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/events/${id}`);
    return data;
  },

  async create(payload: any) {
    const { data } = await api.post("/events", payload);
    return data;
  },

  async update(id: string, payload: any) {
    const { data } = await api.put(`/events/${id}`, payload);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/events/${id}`);
    return data;
  },

  async register(id: string) {
    const { data } = await api.post(`/events/${id}/register`);
    return data;
  },

  async unregister(id: string) {
    const { data } = await api.delete(`/events/${id}/register`);
    return data;
  },
};
