import api from "./api";

export const hostelService = {
  async getHostels(params?: any) {
    const { data } = await api.get("/hostels", { params });
    return data;
  },
  async getHostelById(id: string) {
    const { data } = await api.get(`/hostels/${id}`);
    return data;
  },
  async createHostel(hostelData: any) {
    const { data } = await api.post("/hostels", hostelData);
    return data;
  },
  async updateHostel(id: string, hostelData: any) {
    const { data } = await api.put(`/hostels/${id}`, hostelData);
    return data;
  },
  async deleteHostel(id: string) {
    const { data } = await api.delete(`/hostels/${id}`);
    return data;
  },
  async getRooms(hostelId: string, params?: any) {
    const { data } = await api.get(`/hostels/${hostelId}/rooms`, { params });
    return data;
  },
  async createRoom(roomData: any) {
    const { data } = await api.post("/hostels/rooms", roomData);
    return data;
  },
  async updateRoom(id: string, roomData: any) {
    const { data } = await api.put(`/hostels/rooms/${id}`, roomData);
    return data;
  },
  async deleteRoom(id: string) {
    const { data } = await api.delete(`/hostels/rooms/${id}`);
    return data;
  },
};
