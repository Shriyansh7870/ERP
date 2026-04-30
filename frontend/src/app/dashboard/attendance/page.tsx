"use client";

import { useEffect, useState, useMemo } from "react";
import dayjs, { Dayjs } from "dayjs";
import {
  Table,
  Input as AntInput,
  Select as AntSelect,
  Button as AntButton,
  DatePicker,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { attendanceService } from "@/services/attendance.service";
import { courseService } from "@/services/course.service";
import { studentService } from "@/services/student.service";
import { Course, Student, AttendanceRecord, AttendanceSummary } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClipboardCheck, Users, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

const STATUS_OPTIONS = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "excused", label: "Excused" },
];

const statusColors: Record<string, string> = {
  present: "green",
  absent: "red",
  late: "gold",
  excused: "default",
};

interface MarkRecord {
  studentId: string;
  status: string;
  remarks: string;
}

export default function AttendancePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  // Mark attendance state
  const [selectedCourse, setSelectedCourse] = useState<string | undefined>(undefined);
  const [attendanceDate, setAttendanceDate] = useState<Dayjs>(dayjs());
  const [records, setRecords] = useState<MarkRecord[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // View state
  const [viewMode, setViewMode] = useState<"course" | "student">("course");
  const [viewCourse, setViewCourse] = useState<string | undefined>(undefined);
  const [viewStudent, setViewStudent] = useState("");
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<AttendanceSummary | null>(null);
  const [viewLoading, setViewLoading] = useState(false);

  const courseOptions = useMemo(
    () => courses.map((c) => ({ value: c._id, label: `${c.code} - ${c.name}` })),
    [courses]
  );

  useEffect(() => {
    courseService.getAll({ limit: 100 }).then((r) => setCourses(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedCourse) {
      setStudents([]);
      setRecords([]);
      return;
    }
    const course = courses.find((c) => c._id === selectedCourse);
    if (course?.department?._id) {
      studentService
        .getAll({ department: course.department._id, limit: 100 })
        .then((r) => {
          const studentList = r.data || [];
          setStudents(studentList);
          setRecords(
            studentList.map((s: Student) => ({
              studentId: s._id,
              status: "present",
              remarks: "",
            }))
          );
        })
        .catch(() => {});
    }
  }, [selectedCourse]);

  const handleMarkAttendance = async () => {
    if (!selectedCourse || records.length === 0) return;
    try {
      setSubmitting(true);
      await attendanceService.markAttendance({
        courseId: selectedCourse,
        date: attendanceDate.format("YYYY-MM-DD"),
        facultyId: "",
        records,
      });
      toast.success("Attendance marked successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to mark attendance");
    } finally {
      setSubmitting(false);
    }
  };

  const updateRecord = (idx: number, field: "status" | "remarks", value: string) => {
    const updated = [...records];
    updated[idx] = { ...updated[idx], [field]: value };
    setRecords(updated);
  };

  const markAll = (status: string) => {
    setRecords(records.map((r) => ({ ...r, status })));
  };

  const fetchCourseAttendance = async () => {
    if (!viewCourse) return;
    try {
      setViewLoading(true);
      const res = await attendanceService.getByCourse(viewCourse);
      setAttendanceRecords(res.data || []);
      setAttendanceSummary(null);
    } catch {
      toast.error("Failed to fetch attendance");
    } finally {
      setViewLoading(false);
    }
  };

  const fetchStudentAttendance = async () => {
    if (!viewStudent) return;
    try {
      setViewLoading(true);
      const res = await attendanceService.getByStudent(viewStudent);
      setAttendanceRecords(res.data?.records || res.data || []);
      setAttendanceSummary(res.data?.summary || null);
    } catch {
      toast.error("Failed to fetch attendance");
    } finally {
      setViewLoading(false);
    }
  };

  useEffect(() => {
    if (viewCourse && viewMode === "course") fetchCourseAttendance();
  }, [viewCourse]);

  const markColumns: ColumnsType<Student> = [
    {
      title: "#",
      key: "index",
      width: 50,
      render: (_, __, idx) => idx + 1,
    },
    {
      title: "Enrollment",
      dataIndex: "enrollmentNumber",
      key: "enrollmentNumber",
      render: (v: string) => <span className="font-mono text-sm">{v}</span>,
    },
    {
      title: "Student Name",
      key: "name",
      render: (_, s) => (
        <span className="font-medium">{s.user?.firstName} {s.user?.lastName}</span>
      ),
    },
    {
      title: "Status",
      key: "status",
      width: 160,
      render: (_, __, idx) => (
        <AntSelect
          value={records[idx]?.status || "present"}
          onChange={(v) => updateRecord(idx, "status", v)}
          style={{ width: "100%" }}
          options={STATUS_OPTIONS}
        />
      ),
    },
    {
      title: "Remarks",
      key: "remarks",
      width: 200,
      render: (_, __, idx) => (
        <AntInput
          placeholder="Optional"
          value={records[idx]?.remarks || ""}
          onChange={(e) => updateRecord(idx, "remarks", e.target.value)}
        />
      ),
    },
  ];

  const viewColumns: ColumnsType<AttendanceRecord> = [
    {
      title: "Student",
      key: "student",
      render: (_, r) => (
        <div>
          <span className="font-medium">{r.student?.user?.firstName} {r.student?.user?.lastName}</span>
          {r.student?.enrollmentNumber && (
            <span className="text-gray-400 ml-1 text-xs">({r.student.enrollmentNumber})</span>
          )}
        </div>
      ),
    },
    {
      title: "Course",
      key: "course",
      render: (_, r) => <span className="font-mono text-sm">{r.course?.code || "-"}</span>,
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (date: string) => new Date(date).toLocaleDateString("en-IN"),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (s: string) => (
        <Tag color={statusColors[s] || "default"} className="capitalize">{s}</Tag>
      ),
    },
    {
      title: "Remarks",
      dataIndex: "remarks",
      key: "remarks",
      render: (r?: string) => <span className="text-gray-500 text-sm">{r || "-"}</span>,
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Attendance Management</h1>
        <p className="text-gray-500">Mark and track student attendance</p>
      </div>

      <Tabs defaultValue="mark" className="space-y-4">
        <TabsList>
          <TabsTrigger value="mark">Mark Attendance</TabsTrigger>
          <TabsTrigger value="view">View Records</TabsTrigger>
        </TabsList>

        <TabsContent value="mark" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Course</label>
                  <AntSelect
                    value={selectedCourse}
                    onChange={setSelectedCourse}
                    placeholder="Select Course"
                    showSearch
                    optionFilterProp="label"
                    style={{ width: 320 }}
                    options={courseOptions}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
                  <DatePicker
                    value={attendanceDate}
                    onChange={(d) => d && setAttendanceDate(d)}
                    style={{ width: 180 }}
                    allowClear={false}
                  />
                </div>
              </div>

              {students.length > 0 && (
                <>
                  <div className="flex gap-2 mb-4">
                    <AntButton
                      icon={<CheckCircle className="h-3 w-3" />}
                      onClick={() => markAll("present")}
                      className="text-green-700"
                    >
                      All Present
                    </AntButton>
                    <AntButton
                      icon={<XCircle className="h-3 w-3" />}
                      onClick={() => markAll("absent")}
                      className="text-red-700"
                    >
                      All Absent
                    </AntButton>
                  </div>

                  <Table<Student>
                    rowKey="_id"
                    columns={markColumns}
                    dataSource={students}
                    pagination={false}
                  />

                  <div className="flex justify-end mt-4 pt-4 border-t">
                    <AntButton
                      type="primary"
                      onClick={handleMarkAttendance}
                      loading={submitting}
                    >
                      Submit Attendance
                    </AntButton>
                  </div>
                </>
              )}

              {selectedCourse && students.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Users className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  No students found for this course&apos;s department
                </div>
              )}

              {!selectedCourse && (
                <div className="text-center py-12 text-gray-500">
                  <ClipboardCheck className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  Select a course to mark attendance
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="view" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">View By</label>
                  <AntSelect
                    value={viewMode}
                    onChange={(v: any) => setViewMode(v)}
                    style={{ width: 150 }}
                    options={[
                      { value: "course", label: "By Course" },
                      { value: "student", label: "By Student" },
                    ]}
                  />
                </div>
                {viewMode === "course" ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Course</label>
                    <AntSelect
                      value={viewCourse}
                      onChange={setViewCourse}
                      placeholder="Select Course"
                      showSearch
                      optionFilterProp="label"
                      style={{ width: 320 }}
                      options={courseOptions}
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Student ID</label>
                    <div className="flex gap-2">
                      <AntInput
                        value={viewStudent}
                        onChange={(e) => setViewStudent(e.target.value)}
                        placeholder="Enter Student ID"
                        style={{ width: 280 }}
                      />
                      <AntButton onClick={fetchStudentAttendance}>Search</AntButton>
                    </div>
                  </div>
                )}
              </div>

              {/* Summary cards for student view */}
              {attendanceSummary && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                  <Card>
                    <CardContent className="pt-4 pb-4 text-center">
                      <p className="text-xs text-gray-500">Total</p>
                      <p className="text-xl font-bold">{attendanceSummary.total}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4 pb-4 text-center">
                      <p className="text-xs text-gray-500">Present</p>
                      <p className="text-xl font-bold text-green-700">{attendanceSummary.present}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4 pb-4 text-center">
                      <p className="text-xs text-gray-500">Absent</p>
                      <p className="text-xl font-bold text-red-700">{attendanceSummary.absent}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4 pb-4 text-center">
                      <p className="text-xs text-gray-500">Late</p>
                      <p className="text-xl font-bold text-yellow-700">{attendanceSummary.late}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4 pb-4 text-center">
                      <p className="text-xs text-gray-500">Percentage</p>
                      <p className="text-xl font-bold text-blue-700">{attendanceSummary.percentage?.toFixed(1)}%</p>
                    </CardContent>
                  </Card>
                </div>
              )}

              <Table<AttendanceRecord>
                rowKey={(r) => r._id || `${r.student?._id}-${r.date}`}
                columns={viewColumns}
                dataSource={attendanceRecords}
                loading={viewLoading}
                pagination={{ pageSize: 10 }}
                locale={{
                  emptyText: (viewCourse || viewStudent)
                    ? "No attendance records found"
                    : "Select a course or student to view records",
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
