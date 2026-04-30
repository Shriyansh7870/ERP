"use client";

import { useEffect, useState, useMemo } from "react";
import { useFormik } from "formik";
import { Modal, Table, Input as AntInput, Select as AntSelect, Button as AntButton, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { courseService } from "@/services/course.service";
import { departmentService } from "@/services/department.service";
import { Course, Department } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { FField, FormikModal } from "@/components/forms";
import { courseSchema, courseInitialValues } from "@/schemas";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

const TYPE_OPTIONS = [
  { value: "theory", label: "Theory" },
  { value: "practical", label: "Practical" },
  { value: "both", label: "Both" },
];

const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({
  value: s,
  label: `Semester ${s}`,
}));

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const departmentOptions = useMemo(
    () => departments.map((d) => ({ value: d._id, label: d.name })),
    [departments]
  );

  const formik = useFormik({
    initialValues: courseInitialValues,
    validationSchema: courseSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload: any = {
          ...values,
          code: values.code.toUpperCase(),
          semester: Number(values.semester),
          credits: Number(values.credits),
          maxStudents: Number(values.maxStudents),
        };
        if (editingCourse) {
          await courseService.update(editingCourse._id, payload);
          toast.success("Course updated");
        } else {
          await courseService.create(payload);
          toast.success("Course created");
        }
        setDialogOpen(false);
        setEditingCourse(null);
        resetForm();
        fetchCourses();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Operation failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await courseService.getAll({
        search,
        page,
        limit: 10,
        department: filterDept || undefined,
      });
      setCourses(res.data);
      setTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    departmentService
      .getActive()
      .then((r) => setDepartments(r.data))
      .catch(() => {});
  }, []);
  useEffect(() => {
    fetchCourses();
  }, [search, page, filterDept]);

  const openCreate = () => {
    setEditingCourse(null);
    formik.resetForm({ values: courseInitialValues });
    setDialogOpen(true);
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    formik.resetForm({
      values: {
        name: course.name,
        code: course.code,
        department: course.department?._id || "",
        semester: course.semester,
        credits: course.credits,
        type: course.type,
        description: course.description || "",
        maxStudents: course.maxStudents,
        isElective: course.isElective,
      },
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: "Deactivate this course?",
      okText: "Deactivate",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await courseService.delete(id);
          toast.success("Course deactivated");
          fetchCourses();
        } catch {
          toast.error("Failed to delete course");
        }
      },
    });
  };

  const columns: ColumnsType<Course> = [
    {
      title: "Code",
      dataIndex: "code",
      key: "code",
      render: (v) => <span className="font-mono text-sm">{v}</span>,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (v) => <span className="font-medium">{v}</span>,
    },
    {
      title: "Department",
      key: "department",
      render: (_, c) => <Tag>{c.department?.code}</Tag>,
    },
    {
      title: "Semester",
      dataIndex: "semester",
      key: "semester",
    },
    {
      title: "Credits",
      dataIndex: "credits",
      key: "credits",
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (v) => <span className="capitalize">{v}</span>,
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (v) => <Tag color={v ? "green" : "default"}>{v ? "Active" : "Inactive"}</Tag>,
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, c) => (
        <div className="flex justify-end gap-1">
          <AntButton
            type="text"
            size="small"
            icon={<Pencil className="h-4 w-4" />}
            onClick={() => handleEdit(c)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDelete(c._id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Courses</h1>
          <p className="text-gray-500">Manage courses and curriculum</p>
        </div>
        <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Add Course
        </AntButton>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-10" />
              <AntInput
                placeholder="Search courses..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
                allowClear
              />
            </div>
            <AntSelect
              value={filterDept}
              onChange={(v) => {
                setFilterDept(v);
                setPage(1);
              }}
              placeholder="All Departments"
              allowClear
              showSearch
              optionFilterProp="label"
              style={{ width: 220 }}
              options={departmentOptions}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <Table<Course>
            rowKey="_id"
            columns={columns}
            dataSource={courses}
            loading={loading}
            pagination={{
              current: page,
              total,
              pageSize: 10,
              showSizeChanger: false,
              onChange: (p) => setPage(p),
            }}
            locale={{ emptyText: "No courses found" }}
          />
        </CardContent>
      </Card>

      <FormikModal
        open={dialogOpen}
        onCancel={() => {
          setDialogOpen(false);
          setEditingCourse(null);
          formik.resetForm();
        }}
        title={editingCourse ? "Edit Course" : "Add New Course"}
        width={720}
        formik={formik}
        okText={editingCourse ? "Update" : "Create"}
      >
        <div className="grid grid-cols-2 gap-x-4">
          <FField name="name" label="Course Name" required />
          <FField name="code" label="Course Code" required />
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
          <FField name="credits" label="Credits" required as="number" min={1} max={10} />
          <FField name="type" label="Type" required as="select" options={TYPE_OPTIONS} />
          <FField name="maxStudents" label="Max Students" required as="number" min={1} />
          <FField name="isElective" label="Elective" as="switch" />
        </div>
        <FField name="description" label="Description" as="textarea" rows={3} />
      </FormikModal>
    </div>
  );
}
