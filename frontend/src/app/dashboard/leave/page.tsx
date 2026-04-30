"use client";

import { useEffect, useState } from "react";
import { useFormik } from "formik";
import {
  Table,
  Select as AntSelect,
  Button as AntButton,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { leaveService } from "@/services/leave.service";
import { Leave } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FField, FormikModal } from "@/components/forms";
import {
  leaveSchema,
  leaveInitialValues,
  leaveActionSchema,
  leaveActionInitialValues,
} from "@/schemas";
import {
  Plus, CalendarOff, CheckCircle, XCircle, Calendar, Clock, ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

const LEAVE_TYPE_OPTIONS = [
  { value: "casual", label: "Casual" },
  { value: "sick", label: "Sick" },
  { value: "earned", label: "Earned" },
  { value: "maternity", label: "Maternity" },
  { value: "study", label: "Study" },
  { value: "other", label: "Other" },
];

const APPLICANT_OPTIONS = [
  { value: "Student", label: "Student" },
  { value: "Faculty", label: "Faculty" },
];

const statusColors: Record<string, string> = {
  pending: "gold",
  approved: "green",
  rejected: "red",
  cancelled: "default",
};

const leaveTypeColors: Record<string, string> = {
  casual: "blue",
  sick: "red",
  earned: "green",
  maternity: "magenta",
  study: "purple",
  other: "default",
};

export default function LeavePage() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionDialog, setActionDialog] = useState<{ open: boolean; leave: Leave | null; mode: "approved" | "rejected" }>({
    open: false,
    leave: null,
    mode: "approved",
  });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const formik = useFormik({
    initialValues: leaveInitialValues,
    validationSchema: leaveSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        await leaveService.apply(values as any);
        toast.success("Leave application submitted");
        setDialogOpen(false);
        resetForm({ values: leaveInitialValues });
        fetchLeaves();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to apply for leave");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const actionFormik = useFormik({
    initialValues: leaveActionInitialValues,
    validationSchema: leaveActionSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      if (!actionDialog.leave) return;
      try {
        await leaveService.updateStatus(actionDialog.leave._id, values as any);
        toast.success(`Leave ${values.status}`);
        setActionDialog({ open: false, leave: null, mode: "approved" });
        resetForm({ values: leaveActionInitialValues });
        fetchLeaves();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to update status");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const res = await leaveService.getAll({
        page,
        limit: 10,
        status: filterStatus || undefined,
      });
      setLeaves(res.data || []);
      setTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch leave requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [page, filterStatus]);

  const getApplicantName = (leave: Leave) => {
    if (leave.applicant?.user) {
      return `${leave.applicant.user.firstName} ${leave.applicant.user.lastName}`;
    }
    return "Unknown";
  };

  const getInitials = (leave: Leave) => {
    if (leave.applicant?.user) {
      return `${leave.applicant.user.firstName?.[0] || ""}${leave.applicant.user.lastName?.[0] || ""}`;
    }
    return "?";
  };

  const openCreate = () => {
    formik.resetForm({ values: leaveInitialValues });
    setDialogOpen(true);
  };

  const openAction = (leave: Leave, mode: "approved" | "rejected") => {
    setActionDialog({ open: true, leave, mode });
    actionFormik.resetForm({ values: { status: mode, approvalRemarks: "" } });
  };

  const columns: ColumnsType<Leave> = [
    {
      title: "Applicant",
      key: "applicant",
      render: (_, l) => (
        <div className="flex items-center gap-3">
          <div className={`flex h-9 w-9 items-center justify-center rounded-full text-white text-xs font-semibold ${l.applicantModel === "Faculty" ? "bg-gradient-to-br from-emerald-500 to-teal-600" : "bg-gradient-to-br from-blue-500 to-indigo-600"}`}>
            {getInitials(l)}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{getApplicantName(l)}</p>
            <span className="text-[11px] text-gray-500">{l.applicantModel}</span>
          </div>
        </div>
      ),
    },
    {
      title: "Leave Type",
      dataIndex: "leaveType",
      key: "leaveType",
      render: (type: string) => (
        <Tag color={leaveTypeColors[type] || "default"} className="capitalize">{type}</Tag>
      ),
    },
    {
      title: "Duration",
      key: "duration",
      render: (_, l) => (
        <div className="flex items-center gap-1.5 text-sm text-gray-600">
          <span>{new Date(l.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
          <ArrowRight className="h-3 w-3 text-gray-400" />
          <span>{new Date(l.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
        </div>
      ),
    },
    {
      title: "Days",
      dataIndex: "totalDays",
      key: "totalDays",
      render: (v: number) => (
        <span className="inline-flex items-center justify-center h-7 w-7 rounded-lg bg-gray-100 text-sm font-bold text-gray-700">{v}</span>
      ),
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
      title: "",
      key: "actions",
      align: "right",
      render: (_, l) =>
        l.status === "pending" ? (
          <div className="flex justify-end gap-1">
            <AntButton
              type="text"
              size="small"
              icon={<CheckCircle className="h-4 w-4 text-emerald-600" />}
              onClick={() => openAction(l, "approved")}
            />
            <AntButton
              type="text"
              size="small"
              icon={<XCircle className="h-4 w-4 text-red-500" />}
              onClick={() => openAction(l, "rejected")}
            />
          </div>
        ) : null,
    },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100">
            <CalendarOff className="h-5 w-5 text-orange-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Leave Management</h1>
            <p className="text-sm text-gray-500">{total} leave applications</p>
          </div>
        </div>
        <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Apply for Leave
        </AntButton>
      </div>

      {/* Filters */}
      <Card className="mb-5 border-0 shadow-sm">
        <CardContent className="py-4">
          <AntSelect
            value={filterStatus}
            onChange={(v) => { setFilterStatus(v); setPage(1); }}
            placeholder="All Status"
            allowClear
            style={{ width: 200 }}
            options={STATUS_OPTIONS}
          />
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-6">
          <Table<Leave>
            rowKey="_id"
            columns={columns}
            dataSource={leaves}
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
                <div className="py-12">
                  <CalendarOff className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm font-medium text-gray-500">No leave requests found</p>
                </div>
              ),
            }}
          />
        </CardContent>
      </Card>

      {/* Apply Modal */}
      <FormikModal
        open={dialogOpen}
        onCancel={() => {
          setDialogOpen(false);
          formik.resetForm({ values: leaveInitialValues });
        }}
        title="Apply for Leave"
        width={600}
        formik={formik}
        okText="Submit Application"
      >
        <div className="grid grid-cols-2 gap-x-4">
          <FField
            name="applicantModel"
            label="Applicant Type"
            required
            as="select"
            options={APPLICANT_OPTIONS}
          />
          <FField
            name="leaveType"
            label="Leave Type"
            required
            as="select"
            options={LEAVE_TYPE_OPTIONS}
          />
        </div>
        <Separator className="my-4" />
        <div className="grid grid-cols-2 gap-x-4">
          <FField name="startDate" label="Start Date" required as="date" />
          <FField name="endDate" label="End Date" required as="date" />
        </div>
        <FField
          name="reason"
          label="Reason"
          required
          as="textarea"
          rows={3}
          placeholder="Describe the reason for your leave..."
        />
      </FormikModal>

      {/* Action Modal */}
      <FormikModal
        open={actionDialog.open}
        onCancel={() => {
          setActionDialog({ open: false, leave: null, mode: "approved" });
          actionFormik.resetForm({ values: leaveActionInitialValues });
        }}
        title={actionDialog.mode === "approved" ? "Approve Leave" : "Reject Leave"}
        width={480}
        formik={actionFormik}
        okText={actionDialog.mode === "approved" ? "Approve" : "Reject"}
      >
        {actionDialog.leave && (
          <div className="p-3.5 rounded-xl bg-gray-50 border space-y-2 mb-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-900">{getApplicantName(actionDialog.leave)}</p>
              <Tag color={leaveTypeColors[actionDialog.leave.leaveType] || "default"} className="capitalize">
                {actionDialog.leave.leaveType}
              </Tag>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" /> {new Date(actionDialog.leave.startDate).toLocaleDateString("en-IN")} - {new Date(actionDialog.leave.endDate).toLocaleDateString("en-IN")}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {actionDialog.leave.totalDays} days
              </span>
            </div>
            <p className="text-xs text-gray-600 italic">&ldquo;{actionDialog.leave.reason}&rdquo;</p>
          </div>
        )}
        <FField
          name="approvalRemarks"
          label="Remarks (optional)"
          as="textarea"
          rows={3}
          placeholder="Add remarks for the applicant..."
        />
      </FormikModal>
    </div>
  );
}
