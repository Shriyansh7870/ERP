import api from "./api";

export const admissionService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    admissionType?: string;
    department?: string;
    academicYear?: string;
    sourceCategory?: string;
    agency?: string;
    referredBy?: string;
  }) {
    const { data } = await api.get("/admissions", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/admissions/${id}`);
    return data;
  },

  async getStats() {
    const { data } = await api.get("/admissions/stats");
    return data;
  },

  async getFunnel() {
    const { data } = await api.get("/admissions/funnel");
    return data;
  },

  async create(payload: any) {
    const { data } = await api.post("/admissions", payload);
    return data;
  },

  async update(id: string, payload: any) {
    const { data } = await api.put(`/admissions/${id}`, payload);
    return data;
  },

  async updateStatus(id: string, status: string, remarks?: string) {
    const { data } = await api.patch(`/admissions/${id}/status`, { status, remarks });
    return data;
  },

  async enroll(
    id: string,
    payload: { password?: string; currentSemester?: number; batch?: string }
  ) {
    const { data } = await api.post(`/admissions/${id}/enroll`, payload);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/admissions/${id}`);
    return data;
  },
};
