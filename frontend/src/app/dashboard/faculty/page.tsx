"use client";

import { useEffect, useState, useMemo } from "react";
import { useFormik } from "formik";
import { Modal, Table, Input as AntInput, Select as AntSelect, Button as AntButton, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { facultyService } from "@/services/faculty.service";
import { departmentService } from "@/services/department.service";
import { Faculty, Department } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FField, FormikModal } from "@/components/forms";
import { facultySchema, facultyInitialValues } from "@/schemas";
import {
  Plus, Search, Eye, Trash2, Users, User, MapPin, Mail,
  Phone, Calendar, Building2, Briefcase, IndianRupee, BookOpen, Award,
} from "lucide-react";
import { toast } from "sonner";

const designationLabels: Record<string, string> = {
  professor: "Professor",
  associate_professor: "Associate Prof.",
  assistant_professor: "Assistant Prof.",
  lecturer: "Lecturer",
  lab_assistant: "Lab Assistant",
};

const designationColors: Record<string, string> = {
  professor: "bg-purple-50 text-purple-700 border-purple-200",
  associate_professor: "bg-blue-50 text-blue-700 border-blue-200",
  assistant_professor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  lecturer: "bg-amber-50 text-amber-700 border-amber-200",
  lab_assistant: "bg-gray-50 text-gray-700 border-gray-200",
};

const DESIGNATION_OPTIONS = [
  { value: "professor", label: "Professor" },
  { value: "associate_professor", label: "Associate Professor" },
  { value: "assistant_professor", label: "Assistant Professor" },
  { value: "lecturer", label: "Lecturer" },
  { value: "lab_assistant", label: "Lab Assistant" },
];

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function FacultyPage() {
  const [facultyList, setFacultyList] = useState<Faculty[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewFaculty, setViewFaculty] = useState<Faculty | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const departmentOptions = useMemo(
    () => departments.map((d) => ({ value: d._id, label: d.name })),
    [departments]
  );

  const formik = useFormik({
    initialValues: facultyInitialValues,
    validationSchema: facultySchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        await facultyService.create({
          ...values,
          experience: Number(values.experience),
          salary: Number(values.salary),
        } as any);
        toast.success("Faculty created successfully");
        setDialogOpen(false);
        resetForm();
        fetchFaculty();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to create faculty");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchFaculty = async () => {
    try {
      setLoading(true);
      const res = await facultyService.getAll({
        search,
        page,
        limit: 10,
        department: filterDept || undefined,
      });
      setFacultyList(res.data);
      setTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch faculty");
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
    fetchFaculty();
  }, [search, page, filterDept]);

  const openCreate = () => {
    formik.resetForm({ values: facultyInitialValues });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: "Deactivate this faculty member?",
      okText: "Deactivate",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await facultyService.delete(id);
          toast.success("Faculty deactivated");
          fetchFaculty();
        } catch {
          toast.error("Failed to delete faculty");
        }
      },
    });
  };

  const columns: ColumnsType<Faculty> = [
    {
      title: "Faculty",
      key: "faculty",
      render: (_, f) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-xs font-semibold">
            {f.user?.firstName?.[0]}
            {f.user?.lastName?.[0]}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              {f.user?.firstName} {f.user?.lastName}
            </p>
            <p className="text-xs text-gray-500">{f.user?.email}</p>
          </div>
        </div>
      ),
    },
    {
      title: "Employee ID",
      dataIndex: "employeeId",
      key: "employeeId",
      render: (v) => (
        <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">{v}</code>
      ),
    },
    {
      title: "Department",
      key: "department",
      render: (_, f) => <Tag>{f.department?.code}</Tag>,
    },
    {
      title: "Designation",
      key: "designation",
      render: (_, f) => (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
            designationColors[f.designation] || "bg-gray-50 text-gray-700"
          }`}
        >
          {designationLabels[f.designation] || f.designation}
        </span>
      ),
    },
    {
      title: "Experience",
      dataIndex: "experience",
      key: "experience",
      render: (v) => <span className="text-sm text-gray-600">{v} yrs</span>,
    },
    {
      title: "Status",
      key: "isActive",
      render: (_, f) => (
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${
            f.isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              f.isActive ? "bg-emerald-500" : "bg-gray-400"
            }`}
          />
          {f.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, f) => (
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <AntButton
            type="text"
            size="small"
            icon={<Eye className="h-4 w-4" />}
            onClick={() => setViewFaculty(f)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDelete(f._id)}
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
            <Users className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Faculty</h1>
            <p className="text-sm text-gray-500">{total} total faculty members</p>
          </div>
        </div>
        <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Add Faculty
        </AntButton>
      </div>

      {/* Filters */}
      <Card className="mb-5 border-0 shadow-sm">
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-10" />
              <AntInput
                placeholder="Search faculty..."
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
          <Table<Faculty>
            rowKey="_id"
            columns={columns}
            dataSource={facultyList}
            loading={loading}
            onRow={(record) => ({
              onClick: () => setViewFaculty(record),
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
                  <Users className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm font-medium text-gray-500">No faculty found</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Try adjusting your search or filters
                  </p>
                </div>
              ),
            }}
          />
        </CardContent>
      </Card>

      {/* View Faculty Detail Modal */}
      <Modal
        open={!!viewFaculty}
        onCancel={() => setViewFaculty(null)}
        title="Faculty Details"
        footer={null}
        width={560}
        destroyOnHidden
      >
        {viewFaculty && (
          <div className="space-y-5">
            {/* Profile header */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-lg font-bold">
                {viewFaculty.user?.firstName?.[0]}
                {viewFaculty.user?.lastName?.[0]}
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {viewFaculty.user?.firstName} {viewFaculty.user?.lastName}
                </h3>
                <p className="text-sm text-gray-500">{viewFaculty.employeeId}</p>
                <span
                  className={`inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                    designationColors[viewFaculty.designation] || ""
                  }`}
                >
                  {designationLabels[viewFaculty.designation] || viewFaculty.designation}
                </span>
              </div>
            </div>

            {/* Contact */}
            <div className="grid grid-cols-2 gap-3">
              <DetailItem icon={Mail} label="Email" value={viewFaculty.user?.email} />
              <DetailItem icon={Phone} label="Phone" value={viewFaculty.user?.phone || "N/A"} />
            </div>

            <Separator />

            {/* Professional */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                Professional Info
              </p>
              <div className="grid grid-cols-2 gap-3">
                <DetailItem
                  icon={Building2}
                  label="Department"
                  value={viewFaculty.department?.name}
                />
                <DetailItem
                  icon={Briefcase}
                  label="Experience"
                  value={`${viewFaculty.experience} years`}
                />
                <DetailItem
                  icon={Award}
                  label="Qualification"
                  value={viewFaculty.qualification}
                />
                <DetailItem
                  icon={BookOpen}
                  label="Specialization"
                  value={viewFaculty.specialization || "N/A"}
                />
                <DetailItem
                  icon={IndianRupee}
                  label="Salary"
                  value={formatINR(viewFaculty.salary)}
                />
                <DetailItem
                  icon={Calendar}
                  label="Joined"
                  value={new Date(viewFaculty.joiningDate).toLocaleDateString("en-IN")}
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
                <DetailItem icon={User} label="Gender" value={viewFaculty.gender} />
                <DetailItem
                  icon={Calendar}
                  label="Date of Birth"
                  value={new Date(viewFaculty.dateOfBirth).toLocaleDateString("en-IN")}
                />
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Faculty Modal */}
      <FormikModal
        open={dialogOpen}
        onCancel={() => {
          setDialogOpen(false);
          formik.resetForm();
        }}
        title={
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
              <Users className="h-4 w-4 text-emerald-600" />
            </div>
            <div>
              <div className="text-base font-semibold">Add New Faculty</div>
              <div className="text-xs text-gray-500 font-normal">
                Fill in all required fields to create a new faculty record.
              </div>
            </div>
          </div>
        }
        width={820}
        formik={formik}
        okText="Create Faculty"
      >
        {/* Account */}
        <FormSection icon={Mail} title="Account Information">
          <div className="grid grid-cols-2 gap-x-4">
            <FField
              name="email"
              label="Email"
              required
              as="email"
              placeholder="faculty@college.com"
            />
            <FField
              name="password"
              label="Password"
              required
              as="password"
              placeholder="Min. 6 characters"
            />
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
            <FField name="joiningDate" label="Joining Date" required as="date" />
          </div>
        </FormSection>

        {/* Professional */}
        <FormSection icon={Briefcase} title="Professional Information">
          <div className="grid grid-cols-2 gap-x-4">
            <FField
              name="department"
              label="Department"
              required
              as="select"
              options={departmentOptions}
              placeholder="Select"
            />
            <FField
              name="designation"
              label="Designation"
              required
              as="select"
              options={DESIGNATION_OPTIONS}
            />
            <FField
              name="qualification"
              label="Qualification"
              required
              placeholder="Ph.D., M.Tech., etc."
            />
            <FField name="specialization" label="Specialization" />
            <FField
              name="experience"
              label="Experience (years)"
              required
              as="number"
              min={0}
            />
            <FField name="salary" label="Salary (INR)" required as="number" min={0} />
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
