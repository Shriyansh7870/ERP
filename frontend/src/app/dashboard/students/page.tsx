"use client";

import { useEffect, useState, useMemo } from "react";
import { useFormik } from "formik";
import { Modal, Table, Input as AntInput, Select as AntSelect, Button as AntButton, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { studentService } from "@/services/student.service";
import { departmentService } from "@/services/department.service";
import { Student, Department } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FField, FormikModal } from "@/components/forms";
import { studentSchema, studentInitialValues } from "@/schemas";
import {
  Plus, Search, Eye, Trash2, GraduationCap, User, MapPin, Shield,
  Phone, Mail, Calendar, Building2, BookOpen, Hash,
} from "lucide-react";
import { toast } from "sonner";

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const BLOOD_GROUP_OPTIONS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => ({
  value: bg,
  label: bg,
}));

const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({
  value: s,
  label: `Semester ${s}`,
}));

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const departmentOptions = useMemo(
    () => departments.map((d) => ({ value: d._id, label: d.name })),
    [departments]
  );

  const formik = useFormik({
    initialValues: studentInitialValues,
    validationSchema: studentSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        await studentService.create({
          ...values,
          currentSemester: Number(values.currentSemester),
        } as any);
        toast.success("Student created successfully");
        setDialogOpen(false);
        resetForm();
        fetchStudents();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to create student");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await studentService.getAll({
        search,
        page,
        limit: 10,
        department: filterDept || undefined,
      });
      setStudents(res.data);
      setTotalPages(res.pagination?.totalPages || 1);
      setTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await departmentService.getActive();
      setDepartments(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchDepartments();
  }, []);
  useEffect(() => {
    fetchStudents();
  }, [search, page, filterDept]);

  const openCreate = () => {
    formik.resetForm({ values: studentInitialValues });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: "Deactivate this student?",
      content: "The student account will be deactivated.",
      okText: "Deactivate",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await studentService.delete(id);
          toast.success("Student deactivated");
          fetchStudents();
        } catch {
          toast.error("Failed to delete student");
        }
      },
    });
  };

  const columns: ColumnsType<Student> = [
    {
      title: "Student",
      key: "student",
      render: (_, student) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs font-semibold">
            {student.user?.firstName?.[0]}
            {student.user?.lastName?.[0]}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              {student.user?.firstName} {student.user?.lastName}
            </p>
            <p className="text-xs text-gray-500">{student.user?.email}</p>
          </div>
        </div>
      ),
    },
    {
      title: "Enrollment",
      dataIndex: "enrollmentNumber",
      key: "enrollmentNumber",
      render: (v) => (
        <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">{v}</code>
      ),
    },
    {
      title: "Department",
      key: "department",
      render: (_, s) => <Tag>{s.department?.code}</Tag>,
    },
    {
      title: "Semester",
      key: "currentSemester",
      render: (_, s) => <span className="text-sm">Sem {s.currentSemester}</span>,
    },
    {
      title: "Batch",
      dataIndex: "batch",
      key: "batch",
      render: (v) => <span className="text-sm text-gray-600">{v}</span>,
    },
    {
      title: "Status",
      key: "isActive",
      render: (_, s) => (
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${
            s.isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              s.isActive ? "bg-emerald-500" : "bg-gray-400"
            }`}
          />
          {s.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, s) => (
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <AntButton
            type="text"
            size="small"
            icon={<Eye className="h-4 w-4" />}
            onClick={() => setViewStudent(s)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDelete(s._id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
            <GraduationCap className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Students</h1>
            <p className="text-sm text-gray-500">{total} total students</p>
          </div>
        </div>
        <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Add Student
        </AntButton>
      </div>

      {/* Filters */}
      <Card className="mb-5 border-0 shadow-sm">
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-10" />
              <AntInput
                placeholder="Search by name, email, enrollment..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
                style={{ height: 36 }}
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
              style={{ width: 220, height: 36 }}
              options={departmentOptions}
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <Table<Student>
            rowKey="_id"
            columns={columns}
            dataSource={students}
            loading={loading}
            onRow={(record) => ({
              onClick: () => setViewStudent(record),
              style: { cursor: "pointer" },
            })}
            pagination={{
              current: page,
              total,
              pageSize: 10,
              showSizeChanger: false,
              onChange: (p) => setPage(p),
              showTotal: (t, range) => `${range[0]}-${range[1]} of ${t}`,
            }}
            locale={{
              emptyText: (
                <div className="py-12">
                  <GraduationCap className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm font-medium text-gray-500">No students found</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Try adjusting your search or filters
                  </p>
                </div>
              ),
            }}
          />
        </CardContent>
      </Card>

      {/* View Student Detail Modal */}
      <Modal
        open={!!viewStudent}
        onCancel={() => setViewStudent(null)}
        title="Student Details"
        footer={null}
        width={560}
        destroyOnHidden
      >
        {viewStudent && (
          <div className="space-y-5">
            {/* Profile header */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-lg font-bold">
                {viewStudent.user?.firstName?.[0]}
                {viewStudent.user?.lastName?.[0]}
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {viewStudent.user?.firstName} {viewStudent.user?.lastName}
                </h3>
                <p className="text-sm text-gray-500">{viewStudent.enrollmentNumber}</p>
                <span
                  className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                    viewStudent.isActive
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      viewStudent.isActive ? "bg-emerald-500" : "bg-gray-400"
                    }`}
                  />
                  {viewStudent.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            {/* Contact */}
            <div className="grid grid-cols-2 gap-3">
              <DetailItem icon={Mail} label="Email" value={viewStudent.user?.email} />
              <DetailItem icon={Phone} label="Phone" value={viewStudent.user?.phone || "N/A"} />
            </div>

            <Separator />

            {/* Academic */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                Academic Info
              </p>
              <div className="grid grid-cols-2 gap-3">
                <DetailItem
                  icon={Building2}
                  label="Department"
                  value={viewStudent.department?.name}
                />
                <DetailItem
                  icon={BookOpen}
                  label="Semester"
                  value={`Semester ${viewStudent.currentSemester}`}
                />
                <DetailItem icon={Calendar} label="Batch" value={viewStudent.batch} />
                <DetailItem
                  icon={Calendar}
                  label="Admitted"
                  value={new Date(viewStudent.admissionDate).toLocaleDateString("en-IN")}
                />
              </div>
            </div>

            <Separator />

            {/* Personal */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                Personal Info
              </p>
              <div className="grid grid-cols-2 gap-3">
                <DetailItem icon={User} label="Gender" value={viewStudent.gender} />
                <DetailItem
                  icon={Calendar}
                  label="Date of Birth"
                  value={new Date(viewStudent.dateOfBirth).toLocaleDateString("en-IN")}
                />
                <DetailItem
                  icon={Hash}
                  label="Blood Group"
                  value={viewStudent.bloodGroup || "N/A"}
                />
              </div>
            </div>

            {viewStudent.address && (
              <>
                <Separator />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                    Address
                  </p>
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-gray-50">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-700">
                      {viewStudent.address.street}, {viewStudent.address.city},{" "}
                      {viewStudent.address.state} - {viewStudent.address.pincode}
                    </p>
                  </div>
                </div>
              </>
            )}

            {viewStudent.guardian && (
              <>
                <Separator />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                    Guardian
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <DetailItem icon={Shield} label="Name" value={viewStudent.guardian.name} />
                    <DetailItem
                      icon={User}
                      label="Relation"
                      value={viewStudent.guardian.relation}
                    />
                    <DetailItem icon={Phone} label="Phone" value={viewStudent.guardian.phone} />
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* Create Student Modal */}
      <FormikModal
        open={dialogOpen}
        onCancel={() => {
          setDialogOpen(false);
          formik.resetForm();
        }}
        title={
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
              <GraduationCap className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <div className="text-base font-semibold">Add New Student</div>
              <div className="text-xs text-gray-500 font-normal">
                Fill in all required fields to create a new student record.
              </div>
            </div>
          </div>
        }
        width={820}
        formik={formik}
        okText="Create Student"
      >
        {/* Account */}
        <FormSection icon={Mail} title="Account Information">
          <div className="grid grid-cols-2 gap-x-4">
            <FField name="email" label="Email" required as="email" placeholder="student@college.com" />
            <FField name="password" label="Password" required as="password" placeholder="Min. 6 characters" />
          </div>
        </FormSection>

        {/* Personal */}
        <FormSection icon={User} title="Personal Information">
          <div className="grid grid-cols-2 gap-x-4">
            <FField name="firstName" label="First Name" required />
            <FField name="lastName" label="Last Name" required />
            <FField name="phone" label="Phone" required placeholder="10-digit number" />
            <FField name="dateOfBirth" label="Date of Birth" required as="date" />
            <FField name="gender" label="Gender" required as="select" options={GENDER_OPTIONS} />
            <FField name="bloodGroup" label="Blood Group" as="select" options={BLOOD_GROUP_OPTIONS} placeholder="Select" />
          </div>
        </FormSection>

        {/* Academic */}
        <FormSection icon={BookOpen} title="Academic Information">
          <div className="grid grid-cols-2 gap-x-4">
            <FField
              name="department"
              label="Department"
              required
              as="select"
              options={departmentOptions}
              placeholder="Select Department"
            />
            <FField
              name="currentSemester"
              label="Semester"
              required
              as="select"
              options={SEMESTER_OPTIONS}
            />
            <FField name="batch" label="Batch" required placeholder="2024-2028" />
            <FField name="admissionDate" label="Admission Date" required as="date" />
          </div>
        </FormSection>

        {/* Address */}
        <FormSection icon={MapPin} title="Address">
          <FField name="address.street" label="Street" required />
          <div className="grid grid-cols-2 gap-x-4">
            <FField name="address.city" label="City" required />
            <FField name="address.state" label="State" required />
            <FField name="address.pincode" label="Pincode" required />
            <FField name="address.country" label="Country" />
          </div>
        </FormSection>

        {/* Guardian */}
        <FormSection icon={Shield} title="Guardian Information">
          <div className="grid grid-cols-2 gap-x-4">
            <FField name="guardian.name" label="Name" required />
            <FField name="guardian.relation" label="Relation" required />
            <FField name="guardian.phone" label="Phone" required />
            <FField name="guardian.email" label="Email" as="email" />
          </div>
        </FormSection>
      </FormikModal>
    </div>
  );
}

function FormSection({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="h-4 w-4 text-gray-500" />
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string;
}) {
  return (
    <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-gray-50">
      <Icon className="h-3.5 w-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">{label}</p>
        <p className="text-sm text-gray-900 capitalize">{value || "N/A"}</p>
      </div>
    </div>
  );
}
