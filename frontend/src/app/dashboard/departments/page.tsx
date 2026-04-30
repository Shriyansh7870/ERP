"use client";

import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { Modal, Table, Input as AntInput, Button as AntButton, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { departmentService } from "@/services/department.service";
import { Department } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FField, FormikModal } from "@/components/forms";
import { departmentSchema, departmentInitialValues } from "@/schemas";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);

  const formik = useFormik({
    initialValues: departmentInitialValues,
    validationSchema: departmentSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload: any = {
          name: values.name,
          code: values.code.toUpperCase(),
          description: values.description || undefined,
          establishedYear: values.establishedYear ? Number(values.establishedYear) : undefined,
        };
        if (editingDept) {
          await departmentService.update(editingDept._id, payload);
          toast.success("Department updated successfully");
        } else {
          await departmentService.create(payload);
          toast.success("Department created successfully");
        }
        setDialogOpen(false);
        setEditingDept(null);
        resetForm();
        fetchDepartments();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Operation failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await departmentService.getAll({ search, limit: 50 });
      setDepartments(res.data);
    } catch {
      toast.error("Failed to fetch departments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, [search]);

  const openCreate = () => {
    setEditingDept(null);
    formik.resetForm({ values: departmentInitialValues });
    setDialogOpen(true);
  };

  const handleEdit = (dept: Department) => {
    setEditingDept(dept);
    formik.resetForm({
      values: {
        name: dept.name,
        code: dept.code,
        description: dept.description || "",
        establishedYear: dept.establishedYear || new Date().getFullYear(),
      },
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: "Deactivate this department?",
      content: "The department will be marked inactive.",
      okText: "Deactivate",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await departmentService.delete(id);
          toast.success("Department deactivated");
          fetchDepartments();
        } catch {
          toast.error("Failed to delete department");
        }
      },
    });
  };

  const columns: ColumnsType<Department> = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (v) => <span className="font-medium">{v}</span>,
    },
    {
      title: "Code",
      dataIndex: "code",
      key: "code",
      render: (v) => <Tag>{v}</Tag>,
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      render: (v) => (
        <span className="max-w-xs truncate text-gray-500 block">{v || "-"}</span>
      ),
    },
    {
      title: "Established",
      dataIndex: "establishedYear",
      key: "establishedYear",
      render: (v) => v || "-",
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (v) => (
        <Tag color={v ? "green" : "default"}>{v ? "Active" : "Inactive"}</Tag>
      ),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, dept) => (
        <div className="flex justify-end gap-1">
          <AntButton
            type="text"
            size="small"
            icon={<Pencil className="h-4 w-4" />}
            onClick={() => handleEdit(dept)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDelete(dept._id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
          <p className="text-gray-500">Manage college departments</p>
        </div>
        <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Add Department
        </AntButton>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-10" />
              <AntInput
                placeholder="Search departments..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                allowClear
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table<Department>
            rowKey="_id"
            columns={columns}
            dataSource={departments}
            loading={loading}
            pagination={{ pageSize: 10, showSizeChanger: false }}
            locale={{ emptyText: "No departments found" }}
          />
        </CardContent>
      </Card>

      <FormikModal
        open={dialogOpen}
        onCancel={() => {
          setDialogOpen(false);
          setEditingDept(null);
          formik.resetForm();
        }}
        title={editingDept ? "Edit Department" : "Create Department"}
        width={560}
        formik={formik}
        okText={editingDept ? "Update" : "Create"}
      >
        <FField
          name="name"
          label="Department Name"
          required
          placeholder="Computer Science & Engineering"
        />
        <FField name="code" label="Department Code" required placeholder="CSE" />
        <FField
          name="description"
          label="Description"
          as="textarea"
          rows={3}
          placeholder="Department description..."
        />
        <FField
          name="establishedYear"
          label="Established Year"
          as="number"
          min={1900}
          max={new Date().getFullYear()}
          placeholder="2000"
        />
      </FormikModal>
    </div>
  );
}
