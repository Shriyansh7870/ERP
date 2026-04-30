"use client";

import { useEffect, useState, useMemo } from "react";
import { useFormik } from "formik";
import {
  Modal,
  Table,
  Input as AntInput,
  Select as AntSelect,
  Button as AntButton,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { noticeService } from "@/services/notice.service";
import { departmentService } from "@/services/department.service";
import { Notice, Department } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FField, FormikModal } from "@/components/forms";
import { noticeSchema, noticeInitialValues } from "@/schemas";
import {
  Plus, Search, Pencil, Trash2, Bell, Eye,
  Megaphone, Calendar, Users, AlertTriangle, FileText,
} from "lucide-react";
import { toast } from "sonner";

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const AUDIENCE_OPTIONS = [
  { value: "all", label: "All" },
  { value: "students", label: "Students" },
  { value: "faculty", label: "Faculty" },
  { value: "staff", label: "Staff" },
  { value: "parents", label: "Parents" },
];

const priorityColors: Record<string, string> = {
  low: "default",
  medium: "blue",
  high: "gold",
  urgent: "red",
};

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewNotice, setViewNotice] = useState<Notice | null>(null);
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const departmentOptions = useMemo(
    () => [
      { value: "", label: "All Departments" },
      ...departments.map((d) => ({ value: d._id, label: d.name })),
    ],
    [departments]
  );

  const formik = useFormik({
    initialValues: noticeInitialValues,
    validationSchema: noticeSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload: any = { ...values, department: values.department || undefined };
        if (editingNotice) {
          await noticeService.update(editingNotice._id, payload);
          toast.success("Notice updated");
        } else {
          await noticeService.create(payload);
          toast.success("Notice posted");
        }
        setDialogOpen(false);
        setEditingNotice(null);
        resetForm({ values: noticeInitialValues });
        fetchNotices();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Operation failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await noticeService.getAll({
        page,
        limit: 10,
        priority: filterPriority || undefined,
      });
      let data = res.data || [];
      if (search) {
        data = data.filter((n: Notice) =>
          n.title.toLowerCase().includes(search.toLowerCase())
        );
      }
      setNotices(data);
      setTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch notices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    departmentService.getActive().then((r) => setDepartments(r.data)).catch(() => {});
  }, []);
  useEffect(() => {
    fetchNotices();
  }, [page, filterPriority, search]);

  const openCreate = () => {
    setEditingNotice(null);
    formik.resetForm({ values: noticeInitialValues });
    setDialogOpen(true);
  };

  const handleEdit = (notice: Notice) => {
    setEditingNotice(notice);
    formik.resetForm({
      values: {
        title: notice.title,
        content: notice.content,
        department: notice.department?._id || "",
        priority: notice.priority,
        targetAudience: notice.targetAudience,
        expiryDate: notice.expiryDate ? notice.expiryDate.split("T")[0] : "",
        isPublished: notice.isPublished,
      },
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: "Delete this notice?",
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await noticeService.delete(id);
          toast.success("Notice deleted");
          fetchNotices();
        } catch {
          toast.error("Failed to delete notice");
        }
      },
    });
  };

  const columns: ColumnsType<Notice> = [
    {
      title: "Notice",
      key: "notice",
      render: (_, n) => (
        <div className="flex items-start gap-3">
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg mt-0.5 ${n.priority === "urgent" ? "bg-red-100" : n.priority === "high" ? "bg-amber-100" : "bg-violet-100"}`}>
            {n.priority === "urgent" ? (
              <AlertTriangle className="h-4 w-4 text-red-600" />
            ) : (
              <FileText className="h-4 w-4 text-violet-600" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate max-w-[280px]">{n.title}</p>
            <p className="text-xs text-gray-500 truncate max-w-[280px] mt-0.5">{n.content}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">by {n.author?.firstName} {n.author?.lastName}</p>
          </div>
        </div>
      ),
    },
    {
      title: "Priority",
      dataIndex: "priority",
      key: "priority",
      render: (p: string) => (
        <Tag color={priorityColors[p] || "default"} className="capitalize">{p}</Tag>
      ),
    },
    {
      title: "Audience",
      dataIndex: "targetAudience",
      key: "targetAudience",
      render: (audience: string[]) => (
        <div className="flex flex-wrap gap-1">
          {audience?.map((a) => (
            <Tag key={a} className="capitalize text-[10px]">{a}</Tag>
          ))}
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "isPublished",
      key: "isPublished",
      render: (v: boolean) => (
        <Tag color={v ? "green" : "default"}>{v ? "Published" : "Draft"}</Tag>
      ),
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (v: string) =>
        new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, n) => (
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <AntButton
            type="text"
            size="small"
            icon={<Eye className="h-4 w-4" />}
            onClick={() => setViewNotice(n)}
          />
          <AntButton
            type="text"
            size="small"
            icon={<Pencil className="h-4 w-4" />}
            onClick={() => handleEdit(n)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDelete(n._id)}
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100">
            <Bell className="h-5 w-5 text-violet-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Notice Board</h1>
            <p className="text-sm text-gray-500">{total} notices posted</p>
          </div>
        </div>
        <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Post Notice
        </AntButton>
      </div>

      {/* Filters */}
      <Card className="mb-5 border-0 shadow-sm">
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-10" />
              <AntInput
                placeholder="Search notices..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-9"
                allowClear
              />
            </div>
            <AntSelect
              value={filterPriority}
              onChange={(v) => { setFilterPriority(v); setPage(1); }}
              placeholder="All Priorities"
              allowClear
              style={{ width: 200 }}
              options={PRIORITY_OPTIONS}
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-6">
          <Table<Notice>
            rowKey="_id"
            columns={columns}
            dataSource={notices}
            loading={loading}
            onRow={(record) => ({
              onClick: () => setViewNotice(record),
              style: { cursor: "pointer" },
            })}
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
                  <Megaphone className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm font-medium text-gray-500">No notices found</p>
                </div>
              ),
            }}
          />
        </CardContent>
      </Card>

      {/* View Notice Modal */}
      <Modal
        open={!!viewNotice}
        onCancel={() => setViewNotice(null)}
        footer={null}
        title="Notice Details"
        width={560}
      >
        {viewNotice && (
          <div className="space-y-4">
            {/* Header */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-100">
              <div className="flex items-start justify-between mb-2">
                <Tag color={priorityColors[viewNotice.priority] || "default"} className="capitalize">
                  {viewNotice.priority}
                </Tag>
                <Tag color={viewNotice.isPublished ? "green" : "default"}>
                  {viewNotice.isPublished ? "Published" : "Draft"}
                </Tag>
              </div>
              <h3 className="text-lg font-bold text-gray-900">{viewNotice.title}</h3>
              <p className="text-xs text-gray-500 mt-1">
                by {viewNotice.author?.firstName} {viewNotice.author?.lastName} &middot;{" "}
                {new Date(viewNotice.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            {/* Content */}
            <div className="p-4 rounded-lg bg-gray-50 border">
              <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{viewNotice.content}</p>
            </div>

            {/* Meta */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-gray-50">
                <Users className="h-3.5 w-3.5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Audience</p>
                  <p className="text-sm text-gray-900 capitalize">{viewNotice.targetAudience?.join(", ")}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-gray-50">
                <Calendar className="h-3.5 w-3.5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Expires</p>
                  <p className="text-sm text-gray-900">
                    {viewNotice.expiryDate ? new Date(viewNotice.expiryDate).toLocaleDateString("en-IN") : "No expiry"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Create/Edit Modal */}
      <FormikModal
        open={dialogOpen}
        onCancel={() => {
          setDialogOpen(false);
          setEditingNotice(null);
          formik.resetForm({ values: noticeInitialValues });
        }}
        title={editingNotice ? "Edit Notice" : "Post New Notice"}
        width={640}
        formik={formik}
        okText={editingNotice ? "Update Notice" : "Post Notice"}
      >
        <FField name="title" label="Title" required placeholder="Notice title..." />
        <FField
          name="content"
          label="Content"
          required
          as="textarea"
          rows={5}
          placeholder="Write your announcement here..."
        />

        <Separator className="my-4" />

        <div className="grid grid-cols-2 gap-x-4">
          <FField
            name="priority"
            label="Priority"
            required
            as="select"
            options={PRIORITY_OPTIONS}
          />
          <FField
            name="department"
            label="Department"
            as="select"
            options={departmentOptions}
            placeholder="All"
          />
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1.5">Target Audience</label>
            <AntSelect
              value={formik.values.targetAudience[0]}
              onChange={(v) => formik.setFieldValue("targetAudience", [v])}
              options={AUDIENCE_OPTIONS}
              style={{ width: "100%" }}
            />
          </div>
          <FField name="expiryDate" label="Expiry Date" as="date" />
        </div>

        <FField name="isPublished" label="Publish immediately" as="switch" />
      </FormikModal>
    </div>
  );
}
