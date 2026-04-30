import api from "./api";

export const transportService = {
  async getRoutes(params?: any) {
    const { data } = await api.get("/transport/routes", { params });
    return data;
  },
  async getRouteById(id: string) {
    const { data } = await api.get(`/transport/routes/${id}`);
    return data;
  },
  async createRoute(routeData: any) {
    const { data } = await api.post("/transport/routes", routeData);
    return data;
  },
  async updateRoute(id: string, routeData: any) {
    const { data } = await api.put(`/transport/routes/${id}`, routeData);
    return data;
  },
  async deleteRoute(id: string) {
    const { data } = await api.delete(`/transport/routes/${id}`);
    return data;
  },
  async getAllocations(params?: any) {
    const { data } = await api.get("/transport/allocations", { params });
    return data;
  },
  async allocateStudent(allocationData: any) {
    const { data } = await api.post("/transport/allocations", allocationData);
    return data;
  },
  async deleteAllocation(id: string) {
    const { data } = await api.delete(`/transport/allocations/${id}`);
    return data;
  },
};
