import api from "./api";

export const examService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    department?: string;
    semester?: number;
    type?: string;
  }) {
    const { data } = await api.get("/exams", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/exams/${id}`);
    return data;
  },

  async create(examData: any) {
    const { data } = await api.post("/exams", examData);
    return data;
  },

  async update(id: string, examData: any) {
    const { data } = await api.put(`/exams/${id}`, examData);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/exams/${id}`);
    return data;
  },

  async addResults(resultsData: { examId: string; results: any[] }) {
    const { data } = await api.post("/exams/results", resultsData);
    return data;
  },

  async getResultsByExam(examId: string) {
    const { data } = await api.get(`/exams/results/exam/${examId}`);
    return data;
  },

  async getStudentResults(studentId: string) {
    const { data } = await api.get(`/exams/results/student/${studentId}`);
    return data;
  },

  async publishResults(examId: string) {
    const { data } = await api.patch(`/exams/results/publish/${examId}`);
    return data;
  },
};
