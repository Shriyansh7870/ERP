"use client";

import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { inquiryService } from "@/services/inquiry.service";
import { agencyService } from "@/services/agency.service";
import { departmentService } from "@/services/department.service";
import { Inquiry, Agency, Department, InquiryStatus, InquirySource } from "@/types";
import {
  Button as AntButton,
  Modal,
  Table as AntTable,
  Input as AntInput,
  Select as AntSelect,
  Card as AntCard,
  Tag,
  DatePicker,
} from "antd";
import dayjs from "dayjs";
import type { ColumnsType } from "antd/es/table";
import { Separator } from "@/components/ui/separator";
import { FField, FormikModal, Section as FormSection } from "@/components/forms";
import { inquirySchema, inquiryInitialValues } from "@/schemas/inquiry.schema";
import {
  Plus, Search, Eye, Trash2, MessageSquare, Phone, Mail, User, Calendar,
  ArrowRightCircle, Clock, Sparkles, Send, Building2, BookOpen,
} from "lucide-react";
import { toast } from "sonner";

const STATUS_STYLES: Record<InquiryStatus, { tag: string; label: string }> = {
  new: { tag: "blue", label: "New" },
  contacted: { tag: "cyan", label: "Contacted" },
  interested: { tag: "green", label: "Interested" },
  not_interested: { tag: "red", label: "Not Interested" },
  follow_up: { tag: "gold", label: "Follow Up" },
  converted: { tag: "purple", label: "Converted" },
  closed: { tag: "default", label: "Closed" },
};

const SOURCE_LABEL: Record<InquirySource, string> = {
  walkin: "Walk-in",
  phone: "Phone",
  email: "Email",
  website: "Website",
  referral: "Referral",
  agency: "Agency",
  social: "Social",
  event: "Event",
  advertisement: "Ad",
  other: "Other",
};

interface InquiriesTabProps {
  onConvertSuccess?: () => void;
}

export default function InquiriesTab({ onConvertSuccess }: InquiriesTabProps) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterSource, setFilterSource] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [createOpen, setCreateOpen] = useState(false);
  const [view, setView] = useState<Inquiry | null>(null);
  const [followUpNote, setFollowUpNote] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      const res = await inquiryService.getAll({
        search,
        page,
        limit: 10,
        status: filterStatus || undefined,
        source: filterSource || undefined,
      });
      setInquiries(res.data);
      setTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch inquiries");
    } finally {
      setLoading(false);
    }
  };

  const fetchMeta = async () => {
    try {
      const [agencyRes, deptRes] = await Promise.all([
        agencyService.getAll({ status: "active", limit: 100 }),
        departmentService.getActive(),
      ]);
      setAgencies(agencyRes.data || []);
      setDepartments(deptRes.data || []);
    } catch {}
  };

  useEffect(() => {
    fetchMeta();
  }, []);

  useEffect(() => {
    fetchInquiries();
  }, [search, page, filterStatus, filterSource]);

  const formik = useFormik({
    initialValues: inquiryInitialValues,
    validationSchema: inquirySchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload: any = { ...values };
        if (!payload.agency) delete payload.agency;
        if (!payload.programInterest) delete payload.programInterest;
        if (!payload.email) delete payload.email;
        if (!payload.referrerName) delete payload.referrerName;
        await inquiryService.create(payload);
        toast.success("Inquiry created");
        setCreateOpen(false);
        resetForm();
        fetchInquiries();
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Failed to create inquiry");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleAddFollowUp = async () => {
    if (!view || !followUpNote.trim()) {
      toast.error("Please enter a follow-up note");
      return;
    }
    try {
      const res = await inquiryService.addFollowUp(view._id, {
        note: followUpNote.trim(),
        nextFollowUp: followUpDate || undefined,
      });
      toast.success("Follow-up added");
      setView(res.data);
      setFollowUpNote("");
      setFollowUpDate("");
      fetchInquiries();
    } catch {
      toast.error("Failed to add follow-up");
    }
  };

  const handleStatusChange = async (status: InquiryStatus) => {
    if (!view) return;
    try {
      const res = await inquiryService.updateStatus(view._id, status);
      toast.success(`Marked as ${STATUS_STYLES[status].label}`);
      setView(res.data);
      fetchInquiries();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    Modal.confirm({
      title: "Delete this inquiry?",
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await inquiryService.delete(id);
          toast.success("Inquiry deleted");
          fetchInquiries();
        } catch {
          toast.error("Failed to delete inquiry");
        }
      },
    });
  };

  const handleQuickConvert = async () => {
    if (!view) return;
    Modal.confirm({
      title: "Convert this inquiry into a draft admission application?",
      content: "You can edit details from the Admissions tab afterward.",
      okText: "Convert",
      onOk: async () => {
        try {
          const programInterest = typeof view.programInterest === "object" ? view.programInterest?._id : view.programInterest;
          if (!programInterest) {
            toast.error("This inquiry has no program selected. Please edit and add one before converting.");
            return;
          }
          const today = new Date().toISOString().split("T")[0];
          const payload: any = {
            firstName: view.firstName,
            lastName: view.lastName,
            email: view.email || `${view.firstName.toLowerCase()}.${view.lastName.toLowerCase()}@inquiry.local`,
            phone: view.phone,
            dateOfBirth: today,
            gender: "other",
            category: "general",
            department: programInterest,
            academicYear: view.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 4}`,
            previousEducation: {
              institution: "To be filled",
              board: "To be filled",
              percentage: 0,
              yearOfPassing: new Date().getFullYear(),
            },
            address: {
              street: "To be filled",
              city: "To be filled",
              state: "To be filled",
              pincode: "000000",
              country: "India",
            },
            guardian: {
              name: "To be filled",
              relation: "Parent",
              phone: view.phone,
            },
            sourceCategory:
              view.source === "agency"
                ? "agency"
                : view.source === "referral"
                ? "student_referral"
                : view.source === "walkin"
                ? "walkin"
                : "direct",
          };
          if (typeof view.agency === "object" && view.agency?._id) {
            payload.agency = view.agency._id;
          } else if (typeof view.agency === "string") {
            payload.agency = view.agency;
          }
          await inquiryService.convert(view._id, payload);
          toast.success("Inquiry converted to admission");
          setView(null);
          fetchInquiries();
          onConvertSuccess?.();
        } catch (err: any) {
          toast.error(err?.response?.data?.message || "Conversion failed");
        }
      },
    });
  };

  const lastFollowUp = (inq: Inquiry) =>
    inq.followUps && inq.followUps.length > 0
      ? new Date(inq.followUps[inq.followUps.length - 1].date).toLocaleDateString("en-IN")
      : "—";

  const columns: ColumnsType<Inquiry> = [
    {
      title: "Inquiry",
      key: "inquiry",
      render: (_, inq) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white text-xs font-semibold">
            {inq.firstName?.[0]}{inq.lastName?.[0]}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{inq.firstName} {inq.lastName}</p>
            <p className="text-xs text-gray-500 font-mono">{inq.inquiryNumber}</p>
          </div>
        </div>
      ),
    },
    { title: "Phone", dataIndex: "phone", key: "phone" },
    {
      title: "Source",
      key: "source",
      render: (_, inq) => <Tag color="geekblue">{SOURCE_LABEL[inq.source]}</Tag>,
    },
    {
      title: "Program",
      key: "program",
      render: (_, inq) =>
        typeof inq.programInterest === "object" && inq.programInterest
          ? (inq.programInterest as Department).code
          : "—",
    },
    {
      title: "Status",
      key: "status",
      render: (_, inq) => {
        const cfg = STATUS_STYLES[inq.status];
        return <Tag color={cfg.tag}>{cfg.label}</Tag>;
      },
    },
    { title: "Last Follow-up", key: "lastFu", render: (_, inq) => <span className="text-xs text-gray-500">{lastFollowUp(inq)}</span> },
    {
      title: "Actions",
      key: "actions",
      align: "right",
      render: (_, inq) => (
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <AntButton size="small" type="text" icon={<Eye className="h-4 w-4" />} onClick={() => setView(inq)} />
          <AntButton size="small" type="text" danger icon={<Trash2 className="h-4 w-4" />} onClick={() => handleDelete(inq._id)} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <AntCard styles={{ body: { padding: 16 } }}>
        <div className="flex flex-wrap items-center gap-3">
          <AntInput
            placeholder="Search inquiries..."
            prefix={<Search className="h-4 w-4 text-gray-400" />}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            allowClear
            style={{ width: 260 }}
          />
          <AntSelect
            placeholder="All Statuses"
            value={filterStatus || undefined}
            onChange={(v) => { setFilterStatus(v || ""); setPage(1); }}
            allowClear
            style={{ width: 170 }}
            options={Object.entries(STATUS_STYLES).map(([k, v]) => ({ value: k, label: v.label }))}
          />
          <AntSelect
            placeholder="All Sources"
            value={filterSource || undefined}
            onChange={(v) => { setFilterSource(v || ""); setPage(1); }}
            allowClear
            style={{ width: 160 }}
            options={Object.entries(SOURCE_LABEL).map(([k, v]) => ({ value: k, label: v }))}
          />
          <div className="flex-1" />
          <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            New Inquiry
          </AntButton>
        </div>
      </AntCard>

      {/* Table */}
      <AntCard styles={{ body: { padding: 0 } }}>
        <AntTable<Inquiry>
          rowKey="_id"
          loading={loading}
          dataSource={inquiries}
          columns={columns}
          onRow={(record) => ({
            onClick: () => setView(record),
            style: { cursor: "pointer" },
          })}
          pagination={{
            current: page,
            pageSize: 10,
            total,
            showSizeChanger: false,
            onChange: (p) => setPage(p),
          }}
        />
      </AntCard>

      {/* Create Inquiry Modal */}
      <FormikModal
        open={createOpen}
        onCancel={() => { setCreateOpen(false); formik.resetForm(); }}
        title={
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-200">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-semibold">New Inquiry</div>
              <div className="text-xs font-normal text-gray-500">Capture a prospective student&apos;s interest.</div>
            </div>
          </div>
        }
        width={720}
        formik={formik}
        okText="Create Inquiry"
      >
        <FormSection title="Personal Details">
          <div className="grid grid-cols-2 gap-x-4">
            <FField name="firstName" label="First Name" required />
            <FField name="lastName" label="Last Name" required />
            <FField name="email" label="Email" as="email" />
            <FField name="phone" label="Phone" required placeholder="9876543210" />
          </div>
        </FormSection>

        <FormSection title="Source & Referral">
          <div className="grid grid-cols-2 gap-x-4">
            <FField
              name="source"
              label="Source"
              as="select"
              required
              options={Object.entries(SOURCE_LABEL).map(([k, v]) => ({ value: k, label: v }))}
            />
            {formik.values.source === "agency" && (
              <FField
                name="agency"
                label="Agency"
                as="select"
                required
                placeholder="Select agency"
                options={agencies.map((a) => ({ value: a._id, label: a.name }))}
              />
            )}
            {formik.values.source === "referral" && (
              <FField name="referrerName" label="Referrer Name" placeholder="Who referred them?" />
            )}
          </div>
        </FormSection>

        <FormSection title="Program Interest">
          <div className="grid grid-cols-2 gap-x-4">
            <FField
              name="programInterest"
              label="Program / Department"
              as="select"
              placeholder="Select program"
              options={departments.map((d) => ({ value: d._id, label: d.name }))}
            />
            <FField name="academicYear" label="Academic Year" />
            <div className="col-span-2">
              <FField name="notes" label="Notes" as="textarea" rows={3} placeholder="Any additional context..." />
            </div>
          </div>
        </FormSection>
      </FormikModal>

      {/* View Detail Modal */}
      <Modal
        open={!!view}
        onCancel={() => setView(null)}
        footer={null}
        title="Inquiry Details"
        width={720}
      >
        {view && (
          <div className="space-y-5">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white text-lg font-bold">
                {view.firstName?.[0]}{view.lastName?.[0]}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900">{view.firstName} {view.lastName}</h3>
                <p className="text-xs text-gray-500 font-mono">{view.inquiryNumber}</p>
                <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-600">
                  <Phone className="h-3 w-3" /> {view.phone}
                  {view.email && (
                    <>
                      <span className="text-gray-300">•</span>
                      <Mail className="h-3 w-3" /> {view.email}
                    </>
                  )}
                </div>
              </div>
              <div>
                <Tag color={STATUS_STYLES[view.status].tag}>{STATUS_STYLES[view.status].label}</Tag>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <InfoRow icon={Sparkles} label="Source" value={SOURCE_LABEL[view.source]} />
              <InfoRow
                icon={Building2}
                label="Program"
                value={
                  typeof view.programInterest === "object" && view.programInterest
                    ? (view.programInterest as Department).name
                    : "—"
                }
              />
              {typeof view.agency === "object" && view.agency && (
                <InfoRow icon={Building2} label="Agency" value={view.agency.name} />
              )}
              {view.referrerName && <InfoRow icon={User} label="Referrer" value={view.referrerName} />}
              <InfoRow icon={Calendar} label="Year" value={view.academicYear || "—"} />
            </div>

            {view.notes && (
              <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">{view.notes}</div>
            )}

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {(["contacted", "interested", "follow_up", "not_interested", "closed"] as const).map((s) => (
                  <AntButton
                    key={s}
                    size="small"
                    disabled={view.status === s || view.status === "converted"}
                    onClick={() => handleStatusChange(s)}
                  >
                    Mark {STATUS_STYLES[s].label}
                  </AntButton>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
                Follow-up Timeline ({view.followUps?.length || 0})
              </p>
              <div className="space-y-3">
                {(!view.followUps || view.followUps.length === 0) && (
                  <p className="text-xs text-gray-400 italic">No follow-ups yet</p>
                )}
                {view.followUps?.map((fu, idx) => (
                  <div key={fu._id || idx} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                        <Clock className="h-3.5 w-3.5" />
                      </div>
                      {idx < view.followUps.length - 1 && <div className="w-px flex-1 bg-gray-200 my-1" />}
                    </div>
                    <div className="flex-1 pb-3">
                      <div className="flex items-center gap-2 text-[11px] text-gray-500">
                        <span>{new Date(fu.date).toLocaleString("en-IN")}</span>
                        {fu.by && <span className="text-gray-400">• by {fu.by.firstName} {fu.by.lastName}</span>}
                      </div>
                      <p className="text-sm text-gray-700 mt-0.5">{fu.note}</p>
                      {fu.nextFollowUp && (
                        <p className="text-[11px] text-amber-600 mt-1 inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> Next: {new Date(fu.nextFollowUp).toLocaleDateString("en-IN")}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add follow-up form */}
              <div className="mt-4 rounded-lg border border-dashed p-3 space-y-2.5 bg-gray-50/50">
                <p className="text-[11px] font-medium text-gray-600">Add Follow-up</p>
                <AntInput.TextArea
                  value={followUpNote}
                  onChange={(e) => setFollowUpNote(e.target.value)}
                  placeholder="What did you discuss?"
                  rows={2}
                />
                <div className="flex items-center gap-2">
                  <DatePicker
                    value={followUpDate ? dayjs(followUpDate) : null}
                    onChange={(d) => setFollowUpDate(d ? d.toISOString() : "")}
                    placeholder="Next follow-up"
                    style={{ maxWidth: 180 }}
                  />
                  <AntButton type="primary" size="small" onClick={handleAddFollowUp} className="ml-auto" icon={<Send className="h-3.5 w-3.5" />}>
                    Add
                  </AntButton>
                </div>
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {view.status === "converted" ? "Already Converted" : "Convert to Admission"}
                </p>
                <p className="text-xs text-gray-600 mt-0.5">
                  {view.status === "converted"
                    ? "This inquiry has already been converted into an admission."
                    : "Create a draft admission with this inquiry's data."}
                </p>
              </div>
              <AntButton
                type="primary"
                size="small"
                disabled={view.status === "converted"}
                onClick={handleQuickConvert}
                icon={<ArrowRightCircle className="h-4 w-4" />}
              >
                Convert
              </AntButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-gray-50">
      <Icon className="h-3.5 w-3.5 text-gray-400 mt-0.5" />
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider text-gray-500 font-medium">{label}</p>
        <p className="text-sm text-gray-900 truncate">{value}</p>
      </div>
    </div>
  );
}
