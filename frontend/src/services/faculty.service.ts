import api from "./api";

export const facultyService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    designation?: string;
  }) {
    const { data } = await api.get("/faculty", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/faculty/${id}`);
    return data;
  },

  async getByDepartment(departmentId: string) {
    const { data } = await api.get(`/faculty/department/${departmentId}`);
    return data;
  },

  async create(facultyData: any) {
    const { data } = await api.post("/faculty", facultyData);
    return data;
  },

  async update(id: string, facultyData: any) {
    const { data } = await api.put(`/faculty/${id}`, facultyData);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/faculty/${id}`);
    return data;
  },
};
