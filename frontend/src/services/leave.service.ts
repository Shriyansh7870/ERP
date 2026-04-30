import api from "./api";

export const leaveService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) {
    const { data } = await api.get("/leaves", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/leaves/${id}`);
    return data;
  },

  async getMyLeaves(applicantId: string) {
    const { data } = await api.get(`/leaves/my/${applicantId}`);
    return data;
  },

  async apply(leaveData: any) {
    const { data } = await api.post("/leaves", leaveData);
    return data;
  },

  async updateStatus(id: string, statusData: { status: string; approvalRemarks?: string }) {
    const { data } = await api.patch(`/leaves/${id}/status`, statusData);
    return data;
  },
};
