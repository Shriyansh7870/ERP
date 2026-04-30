"use client";

import { useEffect, useState } from "react";
import { useFormik, FormikProvider } from "formik";
import { admissionService } from "@/services/admission.service";
import { departmentService } from "@/services/department.service";
import { agencyService } from "@/services/agency.service";
import { Admission, Department, Agency, AdmissionSourceCategory } from "@/types";
import {
  Button as AntButton,
  Modal,
  Table as AntTable,
  Input as AntInput,
  Select as AntSelect,
  Card as AntCard,
  Form as AntForm,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import OverviewTab from "@/components/admissions/OverviewTab";
import InquiriesTab from "@/components/admissions/InquiriesTab";
import AgenciesTab from "@/components/admissions/AgenciesTab";
import { FField, FormikModal } from "@/components/forms";
import {
  admissionSchema,
  admissionInitialValues,
  enrollSchema,
  enrollInitialValues,
} from "@/schemas/admission.schema";
import {
  Plus,
  Search,
  Eye,
  Trash2,
  FileCheck,
  User,
  MapPin,
  Shield,
  Phone,
  Mail,
  Calendar,
  Building2,
  BookOpen,
  Hash,
  Globe,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  ArrowRightCircle,
  ChevronLeft,
  ChevronRight,
  Check,
  IdCard,
  Wallet,
  LayoutDashboard,
  MessageSquare,
  Users,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

const STATUS_CONFIG: Record<string, { color: string; tag: string; icon: React.ElementType; label: string }> = {
  applied: { color: "bg-blue-50 text-blue-700", tag: "blue", icon: Clock, label: "Applied" },
  under_review: { color: "bg-amber-50 text-amber-700", tag: "gold", icon: Eye, label: "Under Review" },
  accepted: { color: "bg-emerald-50 text-emerald-700", tag: "green", icon: CheckCircle2, label: "Accepted" },
  rejected: { color: "bg-red-50 text-red-700", tag: "red", icon: XCircle, label: "Rejected" },
  enrolled: { color: "bg-purple-50 text-purple-700", tag: "purple", icon: GraduationCap, label: "Enrolled" },
  cancelled: { color: "bg-gray-100 text-gray-600", tag: "default", icon: XCircle, label: "Cancelled" },
};

const SOURCE_CHIPS: { value: string; label: string; icon: React.ElementType }[] = [
  { value: "", label: "All", icon: FileCheck },
  { value: "direct,walkin", label: "Direct & Walk-in", icon: User },
  { value: "student_referral,alumni_referral", label: "Referral", icon: Users },
  { value: "agency", label: "Agency", icon: Building2 },
  { value: "cet", label: "CET / Govt", icon: Globe },
  { value: "website,online", label: "Online", icon: Globe },
];

const SOURCE_OPTIONS: { value: AdmissionSourceCategory; label: string; description: string; icon: React.ElementType; color: string }[] = [
  { value: "direct", label: "Direct", description: "Self-applied directly to the institution", icon: User, color: "bg-blue-100 text-blue-600" },
  { value: "walkin", label: "Walk-in", description: "Walked into the office", icon: MapPin, color: "bg-cyan-100 text-cyan-600" },
  { value: "student_referral", label: "Student Referral", description: "Referred by an existing student", icon: Users, color: "bg-emerald-100 text-emerald-600" },
  { value: "alumni_referral", label: "Alumni Referral", description: "Referred by an alumnus", icon: GraduationCap, color: "bg-teal-100 text-teal-600" },
  { value: "agency", label: "Agency", description: "Submitted via partner agency", icon: Building2, color: "bg-purple-100 text-purple-600" },
  { value: "cet", label: "CET / Government", description: "Allotted via CET / govt portal", icon: Shield, color: "bg-amber-100 text-amber-600" },
  { value: "website", label: "Website", description: "Applied through college website", icon: Globe, color: "bg-indigo-100 text-indigo-600" },
  { value: "online", label: "Online Portal", description: "Applied via 3rd-party portal", icon: ExternalLink, color: "bg-pink-100 text-pink-600" },
  { value: "social", label: "Social Media", description: "Came via social channel campaign", icon: Sparkles, color: "bg-rose-100 text-rose-600" },
  { value: "event", label: "Event", description: "Met at college event / fair", icon: Calendar, color: "bg-orange-100 text-orange-600" },
];

const SOURCE_LABELS: Record<string, string> = {
  direct: "Direct",
  walkin: "Walk-in",
  website: "Website",
  student_referral: "Student Ref",
  alumni_referral: "Alumni Ref",
  agency: "Agency",
  cet: "CET",
  online: "Online",
  social: "Social",
  event: "Event",
  other: "Other",
};

const STEPS = [
  { id: "type", title: "Application Type", short: "Type", icon: IdCard, description: "How is the applicant being admitted?" },
  { id: "personal", title: "Personal Details", short: "Personal", icon: User, description: "Applicant's basic information" },
  { id: "academic", title: "Academic Information", short: "Academic", icon: GraduationCap, description: "Course, category & previous education" },
  { id: "contact", title: "Contact & Guardian", short: "Contact", icon: MapPin, description: "Address and guardian details" },
] as const;

const STEP_FIELDS: Record<number, string[]> = {
  0: ["sourceCategory", "agency", "referralCode"],
  1: ["firstName", "lastName", "email", "phone", "dateOfBirth", "gender"],
  2: [
    "department",
    "academicYear",
    "category",
    "previousEducation.institution",
    "previousEducation.board",
    "previousEducation.percentage",
    "previousEducation.yearOfPassing",
    "entranceExam.name",
    "entranceExam.score",
  ],
  3: [
    "address.street",
    "address.city",
    "address.state",
    "address.pincode",
    "address.country",
    "guardian.name",
    "guardian.relation",
    "guardian.phone",
    "guardian.email",
  ],
};

const DIRECT_SET = new Set(["direct", "walkin", "website", "student_referral", "alumni_referral"]);

export default function AdmissionsPage() {
  const [tab, setTab] = useState("overview");
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterSourceChip, setFilterSourceChip] = useState("");
  const [filterAgency, setFilterAgency] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [view, setView] = useState<Admission | null>(null);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [step, setStep] = useState(0);

  const fetchAdmissions = async () => {
    try {
      setLoading(true);
      const params: any = {
        search,
        page,
        limit: 10,
        status: filterStatus || undefined,
      };
      if (filterSourceChip) params.sourceCategory = filterSourceChip;
      if (filterAgency) params.agency = filterAgency;
      const res = await admissionService.getAll(params);
      setAdmissions(res.data);
      setTotalPages(res.pagination?.totalPages || 1);
      setTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch admissions");
    } finally {
      setLoading(false);
    }
  };

  const fetchMeta = async () => {
    try {
      const [deptRes, agencyRes] = await Promise.all([
        departmentService.getActive(),
        agencyService.getAll({ status: "active", limit: 100 }),
      ]);
      setDepartments(deptRes.data);
      setAgencies(agencyRes.data || []);
    } catch {}
  };

  useEffect(() => {
    fetchMeta();
  }, []);

  useEffect(() => {
    if (tab === "admissions") fetchAdmissions();
  }, [tab, search, page, filterStatus, filterSourceChip, filterAgency]);

  const formik = useFormik({
    initialValues: admissionInitialValues,
    validationSchema: admissionSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const isDirectish = DIRECT_SET.has(values.sourceCategory);
        const payload: any = {
          ...values,
          admissionType: isDirectish ? "direct" : "third_party",
          previousEducation: {
            ...values.previousEducation,
            percentage: parseFloat(String(values.previousEducation.percentage)) || 0,
            yearOfPassing: parseInt(String(values.previousEducation.yearOfPassing)) || 0,
          },
          feeQuoted: values.feeQuoted ? parseFloat(String(values.feeQuoted)) : undefined,
        };
        if (!payload.agency) delete payload.agency;
        if (!payload.referralCode) delete payload.referralCode;
        if (!payload.source) delete payload.source;
        if (!payload.referenceId) delete payload.referenceId;
        if (!payload.inquiryId) delete payload.inquiryId;
        if (values.entranceExam?.name) {
          payload.entranceExam = {
            name: values.entranceExam.name,
            score: parseFloat(String(values.entranceExam.score)) || 0,
            rank: values.entranceExam.rank ? parseInt(String(values.entranceExam.rank)) : undefined,
          };
        } else {
          delete payload.entranceExam;
        }
        await admissionService.create(payload);
        toast.success("Admission created successfully");
        setDialogOpen(false);
        resetForm();
        setStep(0);
        fetchAdmissions();
      } catch (error: any) {
        toast.error(error?.response?.data?.message || "Failed to create admission");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const enrollFormik = useFormik({
    initialValues: enrollInitialValues,
    validationSchema: enrollSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      if (!view) return;
      try {
        await admissionService.enroll(view._id, {
          password: values.password,
          currentSemester: values.currentSemester,
          batch: values.batch || view.batch || view.academicYear,
        });
        toast.success("Student enrolled successfully");
        setEnrollOpen(false);
        setView(null);
        resetForm();
        fetchAdmissions();
      } catch (error: any) {
        toast.error(error?.response?.data?.message || "Enrollment failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const validateStep = async (idx: number): Promise<boolean> => {
    const fields = STEP_FIELDS[idx] || [];
    const errors = await formik.validateForm();
    // Mark step fields as touched so errors render
    const touchedPatch: any = {};
    fields.forEach((f) => {
      const segs = f.split(".");
      let cursor = touchedPatch;
      for (let i = 0; i < segs.length - 1; i++) {
        cursor[segs[i]] = cursor[segs[i]] || {};
        cursor = cursor[segs[i]];
      }
      cursor[segs[segs.length - 1]] = true;
    });
    formik.setTouched({ ...formik.touched, ...touchedPatch }, false);

    // Check if any of the step fields have errors
    const hasError = fields.some((f) => {
      const segs = f.split(".");
      let cursor: any = errors;
      for (const s of segs) {
        if (cursor == null) return false;
        cursor = cursor[s];
      }
      return !!cursor;
    });

    return !hasError;
  };

  const nextStep = async () => {
    const ok = await validateStep(step);
    if (!ok) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await admissionService.updateStatus(id, status);
      toast.success(`Marked as ${status.replace("_", " ")}`);
      fetchAdmissions();
      if (view?._id === id) setView(null);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    Modal.confirm({
      title: "Delete this admission application?",
      content: "This action cannot be undone.",
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await admissionService.delete(id);
          toast.success("Admission deleted");
          fetchAdmissions();
        } catch {
          toast.error("Failed to delete admission");
        }
      },
    });
  };

  const columns: ColumnsType<Admission> = [
    {
      title: "Applicant",
      key: "applicant",
      render: (_, a) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xs font-semibold">
            {a.firstName?.[0]}{a.lastName?.[0]}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{a.firstName} {a.lastName}</p>
            <p className="text-xs text-gray-500">{a.email}</p>
          </div>
        </div>
      ),
    },
    {
      title: "App No.",
      dataIndex: "applicationNumber",
      key: "applicationNumber",
      render: (val: string) => (
        <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">{val}</code>
      ),
    },
    {
      title: "Source",
      key: "source",
      render: (_, a) => {
        const sourceLbl = a.sourceCategory ? SOURCE_LABELS[a.sourceCategory] : (a.admissionType === "third_party" ? "Third Party" : "Direct");
        const agencyName = typeof a.agency === "object" && a.agency ? a.agency.name : null;
        return (
          <div className="flex flex-col gap-0.5">
            <Tag color="geekblue" className="!w-fit !m-0">{sourceLbl}</Tag>
            {agencyName && (
              <span className="text-[10px] text-gray-500 truncate max-w-[140px]">{agencyName}</span>
            )}
          </div>
        );
      },
    },
    {
      title: "Department",
      key: "department",
      render: (_, a) => <Tag>{a.department?.code}</Tag>,
    },
    {
      title: "Status",
      key: "status",
      render: (_, a) => {
        const cfg = STATUS_CONFIG[a.status] || STATUS_CONFIG.applied;
        return <Tag color={cfg.tag}>{cfg.label}</Tag>;
      },
    },
    {
      title: "Actions",
      key: "actions",
      align: "right",
      render: (_, a) => (
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <AntButton size="small" type="text" icon={<Eye className="h-4 w-4" />} onClick={() => setView(a)} />
          <AntButton size="small" type="text" danger icon={<Trash2 className="h-4 w-4" />} onClick={() => handleDelete(a._id)} />
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
            <FileCheck className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Admissions</h1>
            <p className="text-sm text-gray-500">Manage applications, inquiries and partner agencies</p>
          </div>
        </div>
        {tab === "admissions" && (
          <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setDialogOpen(true)}>
            New Admission
          </AntButton>
        )}
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab} className="space-y-5">
        <TabsList variant="line" className="border-b border-gray-200 w-full justify-start h-10 rounded-none">
          <TabsTrigger value="overview" className="data-active:text-indigo-600">
            <LayoutDashboard className="h-4 w-4" /> Overview
          </TabsTrigger>
          <TabsTrigger value="admissions" className="data-active:text-indigo-600">
            <FileCheck className="h-4 w-4" /> Admissions
          </TabsTrigger>
          <TabsTrigger value="inquiries" className="data-active:text-indigo-600">
            <MessageSquare className="h-4 w-4" /> Inquiries
          </TabsTrigger>
          <TabsTrigger value="agencies" className="data-active:text-indigo-600">
            <Building2 className="h-4 w-4" /> Agencies
          </TabsTrigger>
        </TabsList>

        {/* OVERVIEW TAB */}
        <TabsContent value="overview" className="space-y-5">
          <OverviewTab />
        </TabsContent>

        {/* ADMISSIONS TAB */}
        <TabsContent value="admissions" className="space-y-5">
          {/* Filters */}
          <AntCard styles={{ body: { padding: 16 } }}>
            <div className="flex flex-wrap gap-3">
              <AntInput
                placeholder="Search by name, email, application no..."
                prefix={<Search className="h-4 w-4 text-gray-400" />}
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                allowClear
                style={{ width: 280 }}
              />
              <AntSelect
                placeholder="All Statuses"
                value={filterStatus || undefined}
                onChange={(v) => { setFilterStatus(v || ""); setPage(1); }}
                allowClear
                style={{ width: 180 }}
                options={Object.entries(STATUS_CONFIG).map(([k, v]) => ({ value: k, label: v.label }))}
              />
              {filterSourceChip === "agency" && (
                <AntSelect
                  placeholder="All Agencies"
                  value={filterAgency || undefined}
                  onChange={(v) => { setFilterAgency(v || ""); setPage(1); }}
                  allowClear
                  style={{ width: 200 }}
                  options={agencies.map((a) => ({ value: a._id, label: a.name }))}
                />
              )}
              <p className="text-xs text-gray-500 self-center ml-auto">{total} applications</p>
            </div>

            <div className="flex flex-wrap gap-2 pt-3">
              {SOURCE_CHIPS.map((chip) => {
                const Icon = chip.icon;
                const active = filterSourceChip === chip.value;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => {
                      setFilterSourceChip(chip.value);
                      if (chip.value !== "agency") setFilterAgency("");
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      active
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-200"
                        : "bg-white text-gray-600 border-gray-200 hover:border-indigo-200 hover:text-indigo-600"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </AntCard>

          {/* Antd Table */}
          <AntCard styles={{ body: { padding: 0 } }}>
            <AntTable<Admission>
              rowKey="_id"
              loading={loading}
              dataSource={admissions}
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
        </TabsContent>

        {/* INQUIRIES TAB */}
        <TabsContent value="inquiries" className="space-y-5">
          <InquiriesTab onConvertSuccess={() => { if (tab === "admissions") fetchAdmissions(); }} />
        </TabsContent>

        {/* AGENCIES TAB */}
        <TabsContent value="agencies" className="space-y-5">
          <AgenciesTab />
        </TabsContent>
      </Tabs>

      {/* View Detail Modal */}
      <Modal
        open={!!view}
        onCancel={() => setView(null)}
        footer={null}
        title="Admission Details"
        width={760}
      >
        {view && (
          <div className="space-y-5">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-lg font-bold">
                {view.firstName?.[0]}{view.lastName?.[0]}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900">{view.firstName} {view.lastName}</h3>
                <p className="text-sm text-gray-500">{view.applicationNumber}</p>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <Badge variant="outline" className="border-indigo-200 text-indigo-700">
                    {view.sourceCategory ? SOURCE_LABELS[view.sourceCategory] : (view.admissionType === "third_party" ? "Third Party" : "Direct")}
                  </Badge>
                  {(() => {
                    const cfg = STATUS_CONFIG[view.status];
                    const Icon = cfg.icon;
                    return (
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${cfg.color}`}>
                        <Icon className="h-3 w-3" />
                        {cfg.label}
                      </span>
                    );
                  })()}
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {(["under_review", "accepted", "rejected", "cancelled"] as const).map((s) => (
                  <AntButton
                    key={s}
                    size="small"
                    disabled={view.status === s || view.status === "enrolled"}
                    onClick={() => handleStatusChange(view._id, s)}
                  >
                    Mark {STATUS_CONFIG[s].label}
                  </AntButton>
                ))}
                {view.status === "accepted" && !view.enrolledStudent && (
                  <AntButton type="primary" size="small" icon={<ArrowRightCircle className="h-4 w-4" />} onClick={() => setEnrollOpen(true)}>
                    Enroll as Student
                  </AntButton>
                )}
              </div>
            </div>

            <Separator />

            {(view.agency || view.referredBy || view.referralCode || view.source || view.referenceId) && (
              <>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">Source Details</p>
                  <div className="grid grid-cols-2 gap-3">
                    {typeof view.agency === "object" && view.agency && (
                      <DetailItem icon={Building2} label="Agency" value={view.agency.name} />
                    )}
                    {typeof view.referredBy === "object" && view.referredBy && (
                      <DetailItem icon={Users} label="Referred By" value={`${view.referredBy.firstName} ${view.referredBy.lastName}`} />
                    )}
                    {view.referralCode && <DetailItem icon={Hash} label="Referral Code" value={view.referralCode} />}
                    {view.source && <DetailItem icon={Globe} label="Source" value={view.source} />}
                    {view.referenceId && <DetailItem icon={ExternalLink} label="Reference ID" value={view.referenceId} />}
                    {view.entranceExam?.name && (
                      <>
                        <DetailItem icon={FileCheck} label="Exam" value={view.entranceExam.name} />
                        <DetailItem icon={Hash} label="Score" value={String(view.entranceExam.score)} />
                        {view.entranceExam.rank && <DetailItem icon={Hash} label="Rank" value={String(view.entranceExam.rank)} />}
                      </>
                    )}
                  </div>
                </div>
                <Separator />
              </>
            )}

            <div className="grid grid-cols-2 gap-3">
              <DetailItem icon={Mail} label="Email" value={view.email} />
              <DetailItem icon={Phone} label="Phone" value={view.phone} />
              <DetailItem icon={Building2} label="Department" value={view.department?.name} />
              <DetailItem icon={Calendar} label="Academic Year" value={view.academicYear} />
              <DetailItem icon={User} label="Gender" value={view.gender} />
              <DetailItem icon={Calendar} label="DOB" value={new Date(view.dateOfBirth).toLocaleDateString("en-IN")} />
              <DetailItem icon={Hash} label="Category" value={view.category} />
              {view.feeQuoted && <DetailItem icon={Hash} label="Fee Quoted" value={`₹${view.feeQuoted}`} />}
            </div>

            <Separator />

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">Previous Education</p>
              <div className="grid grid-cols-2 gap-3">
                <DetailItem icon={BookOpen} label="Institution" value={view.previousEducation?.institution} />
                <DetailItem icon={BookOpen} label="Board" value={view.previousEducation?.board} />
                <DetailItem icon={Hash} label="Percentage" value={`${view.previousEducation?.percentage}%`} />
                <DetailItem icon={Calendar} label="Year" value={String(view.previousEducation?.yearOfPassing)} />
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">Address</p>
              <div className="flex items-start gap-2 p-3 rounded-lg bg-gray-50">
                <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-700">
                  {view.address?.street}, {view.address?.city}, {view.address?.state} - {view.address?.pincode}
                </p>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">Guardian</p>
              <div className="grid grid-cols-2 gap-3">
                <DetailItem icon={Shield} label="Name" value={view.guardian?.name} />
                <DetailItem icon={User} label="Relation" value={view.guardian?.relation} />
                <DetailItem icon={Phone} label="Phone" value={view.guardian?.phone} />
                {view.guardian?.email && <DetailItem icon={Mail} label="Email" value={view.guardian?.email} />}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Enroll Modal (Formik) */}
      <FormikModal
        open={enrollOpen}
        onCancel={() => { setEnrollOpen(false); enrollFormik.resetForm(); }}
        title="Enroll as Student"
        width={500}
        formik={enrollFormik}
        okText="Enroll Student"
      >
        <FField name="password" label="Initial Password" as="input" required placeholder="Student@123" />
        <div className="grid grid-cols-2 gap-3">
          <FField name="currentSemester" label="Semester" as="number" min={1} max={12} required />
          <FField name="batch" label="Batch" placeholder={view?.batch || view?.academicYear} required />
        </div>
      </FormikModal>

      {/* Create Admission Modal — Stepper Wizard */}
      <Modal
        open={dialogOpen}
        onCancel={() => {
          setDialogOpen(false);
          formik.resetForm();
          setStep(0);
        }}
        footer={null}
        width={1100}
        styles={{ body: { padding: 0 } }}
        destroyOnHidden
      >
        <FormikProvider value={formik}>
          <AntForm layout="vertical" component="div">
            {/* HEADER */}
            <div className="relative px-8 pt-6 pb-5 border-b bg-gradient-to-br from-indigo-50 via-white to-purple-50/40">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg shadow-indigo-200/60 shrink-0">
                  <FileCheck className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-base font-semibold text-gray-900">New Admission Application</h2>
                  <p className="text-xs text-gray-500 mt-0.5">{STEPS[step].description}</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-gray-200 shadow-sm">
                  <span className="text-[10px] font-bold text-indigo-600">{String(step + 1).padStart(2, "0")}</span>
                  <span className="text-[10px] text-gray-400">/</span>
                  <span className="text-[10px] font-medium text-gray-500">{String(STEPS.length).padStart(2, "0")}</span>
                </div>
              </div>

              {/* STEPPER */}
              <div className="mt-5 flex items-center">
                {STEPS.map((s, idx) => {
                  const StepIcon = s.icon;
                  const isActive = idx === step;
                  const isComplete = idx < step;
                  return (
                    <div key={s.id} className="flex items-center flex-1 last:flex-none">
                      <button
                        type="button"
                        onClick={() => idx <= step && setStep(idx)}
                        disabled={idx > step}
                        className={`group flex items-center gap-2.5 transition-all ${idx > step ? "cursor-not-allowed" : "cursor-pointer"}`}
                      >
                        <div
                          className={`relative flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold transition-all ${
                            isActive
                              ? "bg-indigo-600 text-white shadow-md shadow-indigo-300 ring-4 ring-indigo-100"
                              : isComplete
                              ? "bg-emerald-500 text-white shadow-sm"
                              : "bg-white border-2 border-gray-200 text-gray-400"
                          }`}
                        >
                          {isComplete ? <Check className="h-4 w-4" /> : <StepIcon className="h-4 w-4" />}
                        </div>
                        <div className="text-left hidden md:block">
                          <p className={`text-[10px] font-semibold uppercase tracking-wider ${isActive ? "text-indigo-600" : isComplete ? "text-emerald-600" : "text-gray-400"}`}>
                            Step {idx + 1}
                          </p>
                          <p className={`text-xs font-medium ${isActive ? "text-gray-900" : isComplete ? "text-gray-700" : "text-gray-400"}`}>
                            {s.short}
                          </p>
                        </div>
                      </button>
                      {idx < STEPS.length - 1 && (
                        <div className="flex-1 mx-3">
                          <div className={`h-[2px] rounded-full transition-all ${isComplete ? "bg-emerald-400" : "bg-gray-200"}`} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SCROLLABLE CONTENT */}
            <div className="max-h-[60vh] overflow-y-auto px-8 py-7 bg-gray-50/30">
              {/* STEP 1 — TYPE / SOURCE */}
              {step === 0 && (
                <div className="space-y-6 max-w-4xl mx-auto">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Where is this admission coming from?</h3>
                    <p className="text-xs text-gray-500">Tag the source so we can track conversions and partner performance.</p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    {SOURCE_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const active = formik.values.sourceCategory === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => formik.setFieldValue("sourceCategory", opt.value)}
                          className={`relative p-3.5 rounded-xl border-2 text-left transition-all ${
                            active
                              ? "border-indigo-500 bg-indigo-50/60 shadow-md shadow-indigo-100"
                              : "border-gray-200 bg-white hover:border-indigo-200 hover:bg-indigo-50/30"
                          }`}
                        >
                          {active && (
                            <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-indigo-600 flex items-center justify-center">
                              <Check className="h-3 w-3 text-white" />
                            </div>
                          )}
                          <div className={`flex h-9 w-9 items-center justify-center rounded-lg mb-2 ${opt.color}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <h4 className="text-xs font-semibold text-gray-900">{opt.label}</h4>
                          <p className="text-[10px] text-gray-500 leading-snug mt-0.5">{opt.description}</p>
                        </button>
                      );
                    })}
                  </div>

                  {formik.values.sourceCategory === "agency" && (
                    <div className="rounded-2xl border border-purple-100 bg-white p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100">
                          <Building2 className="h-3.5 w-3.5 text-purple-600" />
                        </div>
                        <h4 className="text-sm font-semibold text-gray-900">Agency Details</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
                        <FField
                          name="agency"
                          label="Agency"
                          as="select"
                          required
                          placeholder="Select partner agency"
                          options={agencies.map((a) => ({ value: a._id, label: a.name }))}
                        />
                        <FField name="referenceId" label="Reference ID" placeholder="Agency lead / reference" />
                      </div>
                    </div>
                  )}

                  {(formik.values.sourceCategory === "student_referral" ||
                    formik.values.sourceCategory === "alumni_referral") && (
                    <div className="rounded-2xl border border-emerald-100 bg-white p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100">
                          <Users className="h-3.5 w-3.5 text-emerald-600" />
                        </div>
                        <h4 className="text-sm font-semibold text-gray-900">Referral Details</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
                        <FField name="referralCode" label="Referrer Name / ID" required placeholder="Student name or enrollment number" />
                        <FField name="source" label="Notes" placeholder="Optional context" />
                      </div>
                    </div>
                  )}

                  {(formik.values.sourceCategory === "cet" ||
                    formik.values.sourceCategory === "online" ||
                    formik.values.sourceCategory === "website" ||
                    formik.values.sourceCategory === "social" ||
                    formik.values.sourceCategory === "event") && (
                    <div className="rounded-2xl border border-indigo-100 bg-white p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100">
                          <ExternalLink className="h-3.5 w-3.5 text-indigo-600" />
                        </div>
                        <h4 className="text-sm font-semibold text-gray-900">Source Information</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
                        <FField name="source" label="Source / Portal" placeholder="e.g. KCET, COMEDK, College Fest" />
                        <FField name="referenceId" label="Reference / Allotment ID" placeholder="External reference" />
                        {formik.values.sourceCategory === "cet" && (
                          <>
                            <FField name="entranceExam.name" label="Entrance Exam" required placeholder="JEE / NEET / CET" />
                            <div className="grid grid-cols-2 gap-3">
                              <FField name="entranceExam.score" label="Score" as="number" required />
                              <FField name="entranceExam.rank" label="Rank" as="number" />
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2 — PERSONAL */}
              {step === 1 && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <StepHeader icon={User} title="Personal Information" subtitle="Tell us about the applicant" color="blue" />
                  <div className="rounded-2xl bg-white border border-gray-100 p-6 shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5">
                      <FField name="firstName" label="First Name" required placeholder="John" />
                      <FField name="lastName" label="Last Name" required placeholder="Doe" />
                      <FField name="email" label="Email Address" as="email" required placeholder="john.doe@example.com" />
                      <FField name="phone" label="Phone Number" required placeholder="9876543210" />
                      <FField name="dateOfBirth" label="Date of Birth" as="date" required />
                      <FField
                        name="gender"
                        label="Gender"
                        as="select"
                        required
                        options={[
                          { value: "male", label: "Male" },
                          { value: "female", label: "Female" },
                          { value: "other", label: "Other" },
                        ]}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3 — ACADEMIC */}
              {step === 2 && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <StepHeader icon={GraduationCap} title="Academic Information" subtitle="Course selection and previous education" color="emerald" />

                  <div className="rounded-2xl bg-white border border-gray-100 p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100">
                        <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900">Course & Category</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-5">
                      <FField
                        name="department"
                        label="Department"
                        as="select"
                        required
                        placeholder="Select department"
                        options={departments.map((d) => ({ value: d._id, label: d.name }))}
                      />
                      <FField name="academicYear" label="Academic Year" required placeholder="2025-2029" />
                      <FField name="batch" label="Batch" placeholder="Optional" />
                      <FField
                        name="category"
                        label="Category"
                        as="select"
                        options={[
                          { value: "general", label: "General" },
                          { value: "obc", label: "OBC" },
                          { value: "sc", label: "SC" },
                          { value: "st", label: "ST" },
                          { value: "ews", label: "EWS" },
                          { value: "other", label: "Other" },
                        ]}
                      />
                      <div className="md:col-span-2">
                        <FField name="feeQuoted" label="Fee Quoted (₹)" as="number" min={0} placeholder="0.00" />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-gray-100 p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100">
                        <GraduationCap className="h-3.5 w-3.5 text-emerald-600" />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900">Previous Education</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-x-5">
                      <div className="md:col-span-2">
                        <FField name="previousEducation.institution" label="Institution" required placeholder="School / college name" />
                      </div>
                      <FField name="previousEducation.board" label="Board / University" required placeholder="CBSE / State / etc." />
                      <FField name="previousEducation.yearOfPassing" label="Year of Passing" as="number" required min={1990} max={new Date().getFullYear() + 1} />
                      <FField name="previousEducation.percentage" label="Percentage / CGPA" as="number" required min={0} max={100} step={0.01} />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4 — CONTACT */}
              {step === 3 && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <StepHeader icon={MapPin} title="Contact & Guardian" subtitle="Address and emergency contact details" color="amber" />

                  <div className="rounded-2xl bg-white border border-gray-100 p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100">
                        <MapPin className="h-3.5 w-3.5 text-amber-600" />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900">Residential Address</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-x-5">
                      <div className="md:col-span-4">
                        <FField name="address.street" label="Street Address" required placeholder="House no, street, locality" />
                      </div>
                      <FField name="address.city" label="City" required />
                      <FField name="address.state" label="State" required />
                      <FField name="address.pincode" label="Pincode" required placeholder="560001" />
                      <FField name="address.country" label="Country" required />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-gray-100 p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100">
                        <Shield className="h-3.5 w-3.5 text-rose-600" />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900">Guardian Details</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-5">
                      <FField name="guardian.name" label="Guardian Name" required />
                      <FField name="guardian.relation" label="Relation" required placeholder="Father / Mother" />
                      <FField name="guardian.phone" label="Phone" required />
                      <FField name="guardian.email" label="Email" as="email" />
                      <div className="md:col-span-2">
                        <FField name="guardian.occupation" label="Occupation" />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                      <h4 className="text-sm font-semibold text-gray-900">Ready to Submit</h4>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                      <SummaryItem label="Source" value={SOURCE_LABELS[formik.values.sourceCategory] || formik.values.sourceCategory} />
                      <SummaryItem label="Applicant" value={`${formik.values.firstName} ${formik.values.lastName}`.trim() || "—"} />
                      <SummaryItem label="Department" value={departments.find((d) => d._id === formik.values.department)?.code || "—"} />
                      <SummaryItem label="Year" value={formik.values.academicYear} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* FOOTER */}
            <div className="px-8 py-4 border-t bg-white flex items-center justify-between gap-3">
              <AntButton
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(s - 1, 0))}
                icon={<ChevronLeft className="h-4 w-4" />}
              >
                Back
              </AntButton>

              <div className="hidden md:flex items-center gap-1.5">
                {STEPS.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === step ? "w-6 bg-indigo-600" : idx < step ? "w-1.5 bg-emerald-400" : "w-1.5 bg-gray-200"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <AntButton type="text" onClick={() => { setDialogOpen(false); formik.resetForm(); setStep(0); }}>
                  Cancel
                </AntButton>
                {step < STEPS.length - 1 ? (
                  <AntButton type="primary" onClick={nextStep}>
                    Continue <ChevronRight className="h-4 w-4" />
                  </AntButton>
                ) : (
                  <AntButton
                    type="primary"
                    loading={formik.isSubmitting}
                    onClick={() => formik.submitForm()}
                    icon={<CheckCircle2 className="h-4 w-4" />}
                  >
                    Submit Application
                  </AntButton>
                )}
              </div>
            </div>
          </AntForm>
        </FormikProvider>
      </Modal>
    </div>
  );
}

function StepHeader({ icon: Icon, title, subtitle, color }: { icon: React.ElementType; title: string; subtitle: string; color: "blue" | "emerald" | "amber" | "indigo" }) {
  const colors = {
    blue: "from-blue-500 to-indigo-600 shadow-blue-200",
    emerald: "from-emerald-500 to-teal-600 shadow-emerald-200",
    amber: "from-amber-500 to-orange-600 shadow-amber-200",
    indigo: "from-indigo-500 to-purple-600 shadow-indigo-200",
  };
  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${colors[color]} text-white shadow-md`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/70 px-3 py-2 border border-white">
      <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">{label}</p>
      <p className="text-sm font-semibold text-gray-900 truncate capitalize">{value || "—"}</p>
    </div>
  );
}

function DetailItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value?: string }) {
  return (
    <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-gray-50">
      <Icon className="h-3.5 w-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
      <div className="min-w-0">
        <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">{label}</p>
        <p className="text-sm text-gray-900 capitalize truncate">{value || "N/A"}</p>
      </div>
    </div>
  );
}
