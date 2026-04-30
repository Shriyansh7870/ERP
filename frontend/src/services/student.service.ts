import api from "./api";

export const studentService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    semester?: number;
    batch?: string;
  }) {
    const { data } = await api.get("/students", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/students/${id}`);
    return data;
  },

  async getByDepartment(departmentId: string) {
    const { data } = await api.get(`/students/department/${departmentId}`);
    return data;
  },

  async create(studentData: any) {
    const { data } = await api.post("/students", studentData);
    return data;
  },

  async update(id: string, studentData: any) {
    const { data } = await api.put(`/students/${id}`, studentData);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/students/${id}`);
    return data;
  },
};
