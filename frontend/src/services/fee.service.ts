import api from "./api";

export const feeService = {
  async getStructures(params?: {
    page?: number;
    limit?: number;
    department?: string;
    semester?: number;
  }) {
    const { data } = await api.get("/fees/structures", { params });
    return data;
  },

  async createStructure(structureData: any) {
    const { data } = await api.post("/fees/structures", structureData);
    return data;
  },

  async updateStructure(id: string, structureData: any) {
    const { data } = await api.put(`/fees/structures/${id}`, structureData);
    return data;
  },

  async getPayments(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) {
    const { data } = await api.get("/fees/payments", { params });
    return data;
  },

  async createPayment(paymentData: any) {
    const { data } = await api.post("/fees/payments", paymentData);
    return data;
  },

  async getStudentPayments(studentId: string) {
    const { data } = await api.get(`/fees/payments/student/${studentId}`);
    return data;
  },

  async getSummary() {
    const { data } = await api.get("/fees/summary");
    return data;
  },
};
