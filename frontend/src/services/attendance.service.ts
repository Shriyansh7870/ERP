import api from "./api";

export const attendanceService = {
  async markAttendance(attendanceData: {
    courseId: string;
    date: string;
    facultyId: string;
    records: { studentId: string; status: string; remarks?: string }[];
  }) {
    const { data } = await api.post("/attendance/mark", attendanceData);
    return data;
  },

  async getByCourse(courseId: string, params?: { startDate?: string; endDate?: string }) {
    const { data } = await api.get(`/attendance/course/${courseId}`, { params });
    return data;
  },

  async getByStudent(studentId: string, params?: { startDate?: string; endDate?: string }) {
    const { data } = await api.get(`/attendance/student/${studentId}`, { params });
    return data;
  },
};
