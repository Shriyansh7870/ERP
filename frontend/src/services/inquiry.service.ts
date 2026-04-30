import api from "./api";

export const inquiryService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    source?: string;
    agency?: string;
    assignedTo?: string;
  }) {
    const { data } = await api.get("/inquiries", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/inquiries/${id}`);
    return data;
  },

  async getStats() {
    const { data } = await api.get("/inquiries/stats");
    return data;
  },

  async create(payload: any) {
    const { data } = await api.post("/inquiries", payload);
    return data;
  },

  async update(id: string, payload: any) {
    const { data } = await api.put(`/inquiries/${id}`, payload);
    return data;
  },

  async addFollowUp(id: string, payload: { note: string; nextFollowUp?: string }) {
    const { data } = await api.post(`/inquiries/${id}/follow-up`, payload);
    return data;
  },

  async updateStatus(id: string, status: string, closedReason?: string) {
    const { data } = await api.patch(`/inquiries/${id}/status`, { status, closedReason });
    return data;
  },

  async convert(id: string, payload: any) {
    const { data } = await api.post(`/inquiries/${id}/convert`, payload);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/inquiries/${id}`);
    return data;
  },
};
