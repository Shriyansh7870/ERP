import api from "./api";

export const timetableService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    department?: string;
    semester?: number;
    academicYear?: string;
  }) {
    const { data } = await api.get("/timetables", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/timetables/${id}`);
    return data;
  },

  async create(timetableData: any) {
    const { data } = await api.post("/timetables", timetableData);
    return data;
  },

  async update(id: string, timetableData: any) {
    const { data } = await api.put(`/timetables/${id}`, timetableData);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/timetables/${id}`);
    return data;
  },
};
