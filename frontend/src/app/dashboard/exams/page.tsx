"use client";

import { useEffect, useState, useMemo } from "react";
import { useFormik } from "formik";
import {
  Modal,
  Table,
  Select as AntSelect,
  Button as AntButton,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { examService } from "@/services/exam.service";
import { departmentService } from "@/services/department.service";
import { courseService } from "@/services/course.service";
import { Exam, ExamResult, Department, Course } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FField, FormikModal } from "@/components/forms";
import { examSchema, examInitialValues } from "@/schemas";
import { Plus, Pencil, Trash2, FileText, Eye, Send } from "lucide-react";
import { toast } from "sonner";

const TYPE_OPTIONS = [
  { value: "internal", label: "Internal" },
  { value: "midterm", label: "Midterm" },
  { value: "final", label: "Final" },
  { value: "practical", label: "Practical" },
  { value: "assignment", label: "Assignment" },
  { value: "quiz", label: "Quiz" },
];

const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({
  value: s,
  label: `Semester ${s}`,
}));

const typeColors: Record<string, string> = {
  internal: "blue",
  midterm: "purple",
  final: "geekblue",
  practical: "green",
  assignment: "orange",
  quiz: "gold",
};

export default function ExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDept, setFilterDept] = useState<string | undefined>(undefined);
  const [filterType, setFilterType] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // Results state
  const [selectedExam, setSelectedExam] = useState<string | undefined>(undefined);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [resultsLoading, setResultsLoading] = useState(false);

  const departmentOptions = useMemo(
    () => departments.map((d) => ({ value: d._id, label: d.name })),
    [departments]
  );
  const courseOptions = useMemo(
    () => courses.map((c) => ({ value: c._id, label: `${c.code} - ${c.name}` })),
    [courses]
  );

  const formik = useFormik({
    initialValues: examInitialValues,
    validationSchema: examSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload: any = {
          ...values,
          semester: Number(values.semester),
          totalMarks: Number(values.totalMarks),
          passingMarks: Number(values.passingMarks),
          room: values.room || undefined,
        };
        if (editingExam) {
          await examService.update(editingExam._id, payload);
          toast.success("Exam updated");
        } else {
          await examService.create(payload);
          toast.success("Exam scheduled");
        }
        setDialogOpen(false);
        setEditingExam(null);
        resetForm({ values: examInitialValues });
        fetchExams();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Operation failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchExams = async () => {
    try {
      setLoading(true);
      const res = await examService.getAll({
        page,
        limit: 10,
        department: filterDept || undefined,
        type: filterType || undefined,
      });
      setExams(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch exams");
    } finally {
      setLoading(false);
    }
  };

  const fetchResults = async (examId: string) => {
    try {
      setResultsLoading(true);
      const res = await examService.getResultsByExam(examId);
      setResults(res.data || []);
    } catch {
      toast.error("Failed to fetch results");
    } finally {
      setResultsLoading(false);
    }
  };

  useEffect(() => {
    departmentService.getActive().then((r) => setDepartments(r.data)).catch(() => {});
    courseService.getAll({ limit: 100 }).then((r) => setCourses(r.data)).catch(() => {});
  }, []);
  useEffect(() => {
    fetchExams();
  }, [page, filterDept, filterType]);
  useEffect(() => {
    if (selectedExam) fetchResults(selectedExam);
  }, [selectedExam]);

  const openCreate = () => {
    setEditingExam(null);
    formik.resetForm({ values: examInitialValues });
    setDialogOpen(true);
  };

  const handleEdit = (exam: Exam) => {
    setEditingExam(exam);
    formik.resetForm({
      values: {
        name: exam.name,
        course: exam.course?._id || "",
        department: exam.department?._id || "",
        semester: exam.semester,
        type: exam.type,
        totalMarks: exam.totalMarks,
        passingMarks: exam.passingMarks,
        date: exam.date?.split("T")[0] || "",
        startTime: exam.startTime,
        endTime: exam.endTime,
        room: exam.room || "",
      },
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: "Delete this exam and its results?",
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await examService.delete(id);
          toast.success("Exam deleted");
          fetchExams();
        } catch {
          toast.error("Failed to delete exam");
        }
      },
    });
  };

  const handlePublish = (examId: string) => {
    Modal.confirm({
      title: "Publish results for this exam?",
      okText: "Publish",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await examService.publishResults(examId);
          toast.success("Results published");
          fetchExams();
          if (selectedExam === examId) fetchResults(examId);
        } catch {
          toast.error("Failed to publish results");
        }
      },
    });
  };

  const examColumns: ColumnsType<Exam> = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (v) => <span className="font-medium">{v}</span>,
    },
    {
      title: "Course",
      key: "course",
      render: (_, e) => <span className="font-mono text-sm">{e.course?.code}</span>,
    },
    {
      title: "Department",
      key: "department",
      render: (_, e) => <Tag>{e.department?.code}</Tag>,
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (type: string) => (
        <Tag color={typeColors[type] || "default"} className="capitalize">{type}</Tag>
      ),
    },
    {
      title: "Marks",
      key: "marks",
      render: (_, e) => `${e.totalMarks} (${e.passingMarks} pass)`,
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (date: string) => new Date(date).toLocaleDateString("en-IN"),
    },
    {
      title: "Time",
      key: "time",
      render: (_, e) => `${e.startTime} - ${e.endTime}`,
    },
    {
      title: "Status",
      dataIndex: "isPublished",
      key: "isPublished",
      render: (isPublished: boolean) => (
        <Tag color={isPublished ? "green" : "default"}>{isPublished ? "Published" : "Draft"}</Tag>
      ),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, e) => (
        <div className="flex justify-end gap-1">
          {!e.isPublished && (
            <AntButton
              type="text"
              size="small"
              icon={<Send className="h-4 w-4 text-green-600" />}
              onClick={() => handlePublish(e._id)}
              title="Publish Results"
            />
          )}
          <AntButton
            type="text"
            size="small"
            icon={<Pencil className="h-4 w-4" />}
            onClick={() => handleEdit(e)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDelete(e._id)}
          />
        </div>
      ),
    },
  ];

  const resultColumns: ColumnsType<ExamResult> = [
    {
      title: "Enrollment",
      key: "enrollment",
      render: (_, r) => <span className="font-mono text-sm">{r.student?.enrollmentNumber}</span>,
    },
    {
      title: "Student Name",
      key: "name",
      render: (_, r) => (
        <span className="font-medium">{r.student?.user?.firstName} {r.student?.user?.lastName}</span>
      ),
    },
    {
      title: "Marks Obtained",
      dataIndex: "marksObtained",
      key: "marksObtained",
    },
    {
      title: "Grade",
      dataIndex: "grade",
      key: "grade",
      render: (g?: string) => g || "-",
    },
    {
      title: "Remarks",
      dataIndex: "remarks",
      key: "remarks",
      render: (r?: string) => <span className="text-gray-500">{r || "-"}</span>,
    },
    {
      title: "Published",
      dataIndex: "isPublished",
      key: "isPublished",
      render: (v: boolean) => <Tag color={v ? "green" : "default"}>{v ? "Yes" : "No"}</Tag>,
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Examinations & Results</h1>
          <p className="text-gray-500">Schedule exams and manage results</p>
        </div>
        <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Schedule Exam
        </AntButton>
      </div>

      <Tabs defaultValue="exams" className="space-y-4">
        <TabsList>
          <TabsTrigger value="exams">Exams</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
        </TabsList>

        <TabsContent value="exams" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-4 mb-6">
                <AntSelect
                  value={filterDept}
                  onChange={(v) => { setFilterDept(v); setPage(1); }}
                  placeholder="All Departments"
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  style={{ width: 220 }}
                  options={departmentOptions}
                />
                <AntSelect
                  value={filterType}
                  onChange={(v) => { setFilterType(v); setPage(1); }}
                  placeholder="All Types"
                  allowClear
                  style={{ width: 180 }}
                  options={TYPE_OPTIONS}
                />
              </div>

              <Table<Exam>
                rowKey="_id"
                columns={examColumns}
                dataSource={exams}
                loading={loading}
                pagination={{
                  current: page,
                  total,
                  pageSize: 10,
                  showSizeChanger: false,
                  onChange: (p) => setPage(p),
                }}
                locale={{
                  emptyText: (
                    <div className="py-8 text-gray-500">
                      <FileText className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                      No exams found
                    </div>
                  ),
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Exam</label>
                <AntSelect
                  value={selectedExam}
                  onChange={setSelectedExam}
                  placeholder="Choose an exam to view results"
                  showSearch
                  optionFilterProp="label"
                  style={{ width: 420 }}
                  options={exams.map((e) => ({
                    value: e._id,
                    label: `${e.name} - ${e.course?.code}`,
                  }))}
                />
              </div>

              {selectedExam ? (
                <Table<ExamResult>
                  rowKey="_id"
                  columns={resultColumns}
                  dataSource={results}
                  loading={resultsLoading}
                  pagination={false}
                  locale={{ emptyText: "No results found for this exam" }}
                />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Eye className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  Select an exam to view results
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create/Edit Modal */}
      <FormikModal
        open={dialogOpen}
        onCancel={() => {
          setDialogOpen(false);
          setEditingExam(null);
          formik.resetForm({ values: examInitialValues });
        }}
        title={editingExam ? "Edit Exam" : "Schedule New Exam"}
        width={720}
        formik={formik}
        okText={editingExam ? "Update" : "Schedule Exam"}
      >
        <FField name="name" label="Exam Name" required placeholder="e.g. Midterm Examination" />
        <div className="grid grid-cols-2 gap-x-4">
          <FField
            name="course"
            label="Course"
            required
            as="select"
            options={courseOptions}
            placeholder="Select Course"
          />
          <FField
            name="department"
            label="Department"
            required
            as="select"
            options={departmentOptions}
            placeholder="Select"
          />
          <FField
            name="semester"
            label="Semester"
            required
            as="select"
            options={SEMESTER_OPTIONS}
          />
          <FField
            name="type"
            label="Type"
            required
            as="select"
            options={TYPE_OPTIONS}
          />
          <FField name="totalMarks" label="Total Marks" required as="number" min={1} />
          <FField name="passingMarks" label="Passing Marks" required as="number" min={0} />
          <FField name="date" label="Date" required as="date" />
          <FField name="room" label="Room" placeholder="e.g. Hall A" />
          <FField name="startTime" label="Start Time" required placeholder="HH:MM" />
          <FField name="endTime" label="End Time" required placeholder="HH:MM" />
        </div>
      </FormikModal>
    </div>
  );
}
