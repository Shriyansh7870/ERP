import api from "./api";

export const courseService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    semester?: number;
    type?: string;
  }) {
    const { data } = await api.get("/courses", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/courses/${id}`);
    return data;
  },

  async getByDepartment(departmentId: string, semester?: number) {
    const { data } = await api.get(`/courses/department/${departmentId}`, {
      params: { semester },
    });
    return data;
  },

  async create(courseData: any) {
    const { data } = await api.post("/courses", courseData);
    return data;
  },

  async update(id: string, courseData: any) {
    const { data } = await api.put(`/courses/${id}`, courseData);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/courses/${id}`);
    return data;
  },
};
