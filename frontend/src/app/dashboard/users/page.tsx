"use client";

import { useEffect, useState, useCallback } from "react";
import { useFormik } from "formik";
import api from "@/services/api";
import {
  Modal,
  Table,
  Input as AntInput,
  Select as AntSelect,
  Button as AntButton,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FField, FormikModal } from "@/components/forms";
import {
  userSchema,
  userUpdateSchema,
  userInitialValues,
  resetPasswordSchema,
  resetPasswordInitialValues,
} from "@/schemas";
import {
  Plus, Search, Eye, Trash2, ShieldCheck, User, Mail, Phone,
  Calendar, Shield, Pencil, Key, Power, Clock,
} from "lucide-react";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Types & Constants
// ---------------------------------------------------------------------------

interface UserRecord {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  phone?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

const ROLES = [
  "super_admin", "admin", "principal", "hod", "faculty",
  "student", "parent", "librarian", "accountant",
  "hostel_warden", "transport_manager",
] as const;

const roleColors: Record<string, string> = {
  super_admin: "bg-red-50 text-red-700 border-red-200",
  admin: "bg-purple-50 text-purple-700 border-purple-200",
  principal: "bg-amber-50 text-amber-700 border-amber-200",
  hod: "bg-blue-50 text-blue-700 border-blue-200",
  faculty: "bg-emerald-50 text-emerald-700 border-emerald-200",
  student: "bg-cyan-50 text-cyan-700 border-cyan-200",
  parent: "bg-lime-50 text-lime-700 border-lime-200",
  librarian: "bg-orange-50 text-orange-700 border-orange-200",
  accountant: "bg-pink-50 text-pink-700 border-pink-200",
  hostel_warden: "bg-teal-50 text-teal-700 border-teal-200",
  transport_manager: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

const roleDescriptions: Record<string, string> = {
  super_admin: "Full system access, can manage everything",
  admin: "Administrative access, manage users & data",
  principal: "Institutional head, oversight access",
  hod: "Department head, manages department",
  faculty: "Teaching staff, manages courses & attendance",
  student: "Student access, view grades & attendance",
  parent: "Parent access, view child's information",
  librarian: "Library management access",
  accountant: "Financial management access",
  hostel_warden: "Hostel management access",
  transport_manager: "Transport management access",
};

const ROLE_OPTIONS = ROLES.map((role) => ({
  value: role,
  label: formatRoleLabel(role),
  description: roleDescriptions[role],
}));

function formatRoleLabel(role: string): string {
  if (role === "hod") return "HOD";
  return role.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function formatDate(dateString?: string): string {
  if (!dateString) return "Never";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(dateString?: string): string {
  if (!dateString) return "Never";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// ---------------------------------------------------------------------------
// Page Component
// ---------------------------------------------------------------------------

export default function UsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState<string | undefined>(undefined);
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [viewUser, setViewUser] = useState<UserRecord | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);

  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [resetPasswordUser, setResetPasswordUser] = useState<UserRecord | null>(null);

  const limit = 10;

  const formik = useFormik({
    initialValues: userInitialValues,
    validationSchema: editingUser ? userUpdateSchema : userSchema,
    enableReinitialize: false,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        if (editingUser) {
          const payload: any = {
            firstName: values.firstName,
            lastName: values.lastName,
            email: values.email,
            phone: values.phone || undefined,
            role: values.role,
            isActive: values.isActive,
          };
          await api.put(`/auth/users/${editingUser._id}`, payload);
          toast.success("User updated successfully");
        } else {
          await api.post("/auth/users", {
            firstName: values.firstName,
            lastName: values.lastName,
            email: values.email,
            password: values.password,
            phone: values.phone || undefined,
            role: values.role,
          });
          toast.success("User created successfully");
        }
        setDialogOpen(false);
        setEditingUser(null);
        formik.resetForm({ values: userInitialValues });
        fetchUsers();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Operation failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const resetPwFormik = useFormik({
    initialValues: resetPasswordInitialValues,
    validationSchema: resetPasswordSchema,
    onSubmit: async (values, { setSubmitting }) => {
      if (!resetPasswordUser) return;
      try {
        await api.patch(`/auth/users/${resetPasswordUser._id}/reset-password`, {
          newPassword: values.newPassword,
        });
        toast.success("Password reset successfully");
        setResetPasswordOpen(false);
        setResetPasswordUser(null);
        resetPwFormik.resetForm({ values: resetPasswordInitialValues });
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to reset password");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params: Record<string, string | number | boolean | undefined> = {
        page,
        limit,
        search: search || undefined,
        role: filterRole || undefined,
        isActive: filterStatus === "active" ? true : filterStatus === "inactive" ? false : undefined,
      };
      const { data } = await api.get("/auth/users", { params });
      setUsers(data.data || []);
      const pagination = data.pagination || {};
      setTotal(pagination.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }, [page, search, filterRole, filterStatus]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleStatus = async (userId: string) => {
    try {
      setTogglingId(userId);
      await api.patch(`/auth/users/${userId}/toggle-status`);
      toast.success("User status updated");
      fetchUsers();
      if (viewUser && viewUser._id === userId) {
        setViewUser((prev) => prev ? { ...prev, isActive: !prev.isActive } : null);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update status");
    } finally {
      setTogglingId(null);
    }
  };

  const openAddDialog = () => {
    setEditingUser(null);
    formik.resetForm({ values: userInitialValues });
    setDialogOpen(true);
  };

  const openEditDialog = (user: UserRecord) => {
    setEditingUser(user);
    formik.resetForm({
      values: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        password: "",
        phone: user.phone || "",
        role: user.role,
        isActive: user.isActive,
      },
    });
    setDialogOpen(true);
  };

  const handleDelete = (userId: string) => {
    Modal.confirm({
      title: "Delete this user?",
      content: "This action cannot be undone.",
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await api.delete(`/auth/users/${userId}`);
          toast.success("User deleted successfully");
          fetchUsers();
          if (viewUser && viewUser._id === userId) setViewUser(null);
        } catch (error: any) {
          toast.error(error.response?.data?.message || "Failed to delete user");
        }
      },
    });
  };

  const openResetPassword = (user: UserRecord) => {
    setResetPasswordUser(user);
    resetPwFormik.resetForm({ values: resetPasswordInitialValues });
    setResetPasswordOpen(true);
  };

  const columns: ColumnsType<UserRecord> = [
    {
      title: "User",
      key: "user",
      render: (_, user) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 text-white text-xs font-semibold">
            {user.firstName?.[0]}{user.lastName?.[0]}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{user.firstName} {user.lastName}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (role: string) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${roleColors[role] || "bg-gray-50 text-gray-700 border-gray-200"}`}>
          {formatRoleLabel(role)}
        </span>
      ),
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
      render: (phone?: string) => <span className="text-sm text-gray-600">{phone || "---"}</span>,
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive: boolean) => (
        <Tag color={isActive ? "green" : "default"}>{isActive ? "Active" : "Inactive"}</Tag>
      ),
    },
    {
      title: "Last Login",
      dataIndex: "lastLogin",
      key: "lastLogin",
      render: (lastLogin?: string) => <span className="text-sm text-gray-500">{formatDate(lastLogin)}</span>,
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, user) => (
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <AntButton
            type="text"
            size="small"
            icon={<Eye className="h-4 w-4" />}
            onClick={() => setViewUser(user)}
          />
          <AntButton
            type="text"
            size="small"
            icon={<Pencil className="h-4 w-4" />}
            onClick={() => openEditDialog(user)}
          />
          <AntButton
            type="text"
            size="small"
            icon={<Power className="h-4 w-4" />}
            loading={togglingId === user._id}
            onClick={() => handleToggleStatus(user._id)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDelete(user._id)}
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100">
            <ShieldCheck className="h-5 w-5 text-teal-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">User Management</h1>
            <p className="text-sm text-gray-500">{total} total users</p>
          </div>
        </div>
        <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openAddDialog}>
          Add User
        </AntButton>
      </div>

      {/* Filters */}
      <Card className="mb-5 border-0 shadow-sm">
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-10" />
              <AntInput
                placeholder="Search by name, email..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-9"
                allowClear
              />
            </div>
            <AntSelect
              value={filterRole}
              onChange={(v) => { setFilterRole(v); setPage(1); }}
              placeholder="All Roles"
              allowClear
              showSearch
              optionFilterProp="label"
              style={{ width: 200 }}
              options={ROLE_OPTIONS.map((r) => ({ value: r.value, label: r.label }))}
            />
            <AntSelect
              value={filterStatus}
              onChange={(v) => { setFilterStatus(v); setPage(1); }}
              placeholder="All Status"
              allowClear
              style={{ width: 160 }}
              options={[
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-6">
          <Table<UserRecord>
            rowKey="_id"
            columns={columns}
            dataSource={users}
            loading={loading}
            onRow={(record) => ({
              onClick: () => setViewUser(record),
              style: { cursor: "pointer" },
            })}
            pagination={{
              current: page,
              total,
              pageSize: limit,
              showSizeChanger: false,
              onChange: (p) => setPage(p),
            }}
            locale={{ emptyText: "No users found" }}
          />
        </CardContent>
      </Card>

      {/* ================================================================ */}
      {/* View User Detail Modal                                           */}
      {/* ================================================================ */}
      <Modal
        open={!!viewUser}
        onCancel={() => setViewUser(null)}
        footer={null}
        width={560}
        title="User Details"
      >
        {viewUser && (
          <div className="space-y-5">
            {/* Profile header */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 text-white text-lg font-bold">
                {viewUser.firstName?.[0]}{viewUser.lastName?.[0]}
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">{viewUser.firstName} {viewUser.lastName}</h3>
                <p className="text-sm text-gray-500">{viewUser.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${roleColors[viewUser.role] || "bg-gray-50 text-gray-700 border-gray-200"}`}>
                    {formatRoleLabel(viewUser.role)}
                  </span>
                  <Tag color={viewUser.isActive ? "green" : "default"}>
                    {viewUser.isActive ? "Active" : "Inactive"}
                  </Tag>
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="grid grid-cols-2 gap-3">
              <DetailItem icon={Mail} label="Email" value={viewUser.email} />
              <DetailItem icon={Phone} label="Phone" value={viewUser.phone || "N/A"} />
            </div>

            <Separator />

            {/* Account Info */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">Account Information</p>
              <div className="grid grid-cols-2 gap-3">
                <DetailItem icon={Shield} label="Role" value={formatRoleLabel(viewUser.role)} />
                <DetailItem icon={Clock} label="Last Login" value={formatDateTime(viewUser.lastLogin)} />
                <DetailItem icon={Calendar} label="Member Since" value={formatDate(viewUser.createdAt)} />
              </div>
            </div>

            <Separator />

            {/* Role Description */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">Role Permissions</p>
              <div className="flex items-start gap-2 p-3 rounded-lg bg-gray-50">
                <Shield className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-700">{roleDescriptions[viewUser.role] || "Standard access"}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2">
              <AntButton danger onClick={() => handleDelete(viewUser._id)} icon={<Trash2 className="h-4 w-4" />}>
                Delete
              </AntButton>
              <AntButton onClick={() => openResetPassword(viewUser)} icon={<Key className="h-4 w-4" />}>
                Reset Password
              </AntButton>
              <AntButton
                onClick={() => { const u = viewUser; setViewUser(null); openEditDialog(u); }}
                icon={<Pencil className="h-4 w-4" />}
              >
                Edit
              </AntButton>
              <AntButton
                type="primary"
                danger={viewUser.isActive}
                loading={togglingId === viewUser._id}
                onClick={() => handleToggleStatus(viewUser._id)}
                icon={<Power className="h-4 w-4" />}
              >
                {viewUser.isActive ? "Deactivate" : "Activate"}
              </AntButton>
            </div>
          </div>
        )}
      </Modal>

      {/* ================================================================ */}
      {/* Add / Edit User Modal                                            */}
      {/* ================================================================ */}
      <FormikModal
        open={dialogOpen}
        onCancel={() => {
          setDialogOpen(false);
          setEditingUser(null);
          formik.resetForm({ values: userInitialValues });
        }}
        title={editingUser ? "Edit User" : "Add New User"}
        width={720}
        formik={formik}
        okText={editingUser ? "Update User" : "Create User"}
      >
        <div className="space-y-6">
          {/* Account */}
          <FormSection icon={Mail} title="Account Information">
            <div className="grid grid-cols-2 gap-x-4">
              <FField name="email" label="Email" required as="email" placeholder="user@college.com" />
              {!editingUser && (
                <FField name="password" label="Password" required as="password" placeholder="Min. 6 characters" />
              )}
            </div>
          </FormSection>

          <Separator />

          {/* Personal */}
          <FormSection icon={User} title="Personal Information">
            <div className="grid grid-cols-2 gap-x-4">
              <FField name="firstName" label="First Name" required placeholder="Rajesh" />
              <FField name="lastName" label="Last Name" required placeholder="Sharma" />
              <FField name="phone" label="Phone" placeholder="9876543210" />
            </div>
          </FormSection>

          <Separator />

          {/* Role */}
          <FormSection icon={Shield} title="Role Assignment">
            <div className="grid grid-cols-2 gap-x-4 items-end">
              <FField
                name="role"
                label="Role"
                required
                as="select"
                options={ROLE_OPTIONS.map((r) => ({ value: r.value, label: r.label }))}
                placeholder="Select Role"
              />
              {formik.values.role && (
                <p className="text-xs text-gray-500 pb-4">{roleDescriptions[formik.values.role]}</p>
              )}
            </div>
          </FormSection>
        </div>
      </FormikModal>

      {/* ================================================================ */}
      {/* Reset Password Modal                                             */}
      {/* ================================================================ */}
      <FormikModal
        open={resetPasswordOpen}
        onCancel={() => {
          setResetPasswordOpen(false);
          setResetPasswordUser(null);
          resetPwFormik.resetForm({ values: resetPasswordInitialValues });
        }}
        title="Reset Password"
        width={440}
        formik={resetPwFormik}
        okText="Reset Password"
      >
        <p className="text-sm text-gray-500 mb-4">
          Reset password for {resetPasswordUser?.firstName} {resetPasswordUser?.lastName}
        </p>
        <FField
          name="newPassword"
          label="New Password"
          required
          as="password"
          placeholder="Enter new password"
        />
        <p className="text-[10px] text-gray-400 mt-1">Default: Password@123</p>
      </FormikModal>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Reusable Components
// ---------------------------------------------------------------------------

function FormSection({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Icon className="h-4 w-4 text-gray-500" />
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function DetailItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value?: string }) {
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
