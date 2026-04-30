import api from "./api";

export const departmentService = {
  async getAll(params?: { page?: number; limit?: number; search?: string }) {
    const { data } = await api.get("/departments", { params });
    return data;
  },

  async getActive() {
    const { data } = await api.get("/departments/active");
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/departments/${id}`);
    return data;
  },

  async create(departmentData: { name: string; code: string; description?: string; establishedYear?: number }) {
    const { data } = await api.post("/departments", departmentData);
    return data;
  },

  async update(id: string, departmentData: any) {
    const { data } = await api.put(`/departments/${id}`, departmentData);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/departments/${id}`);
    return data;
  },
};
