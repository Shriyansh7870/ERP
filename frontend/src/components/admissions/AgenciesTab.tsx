"use client";

import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { Modal, Input as AntInput, Select as AntSelect, Button as AntButton } from "antd";
import { agencyService } from "@/services/agency.service";
import { Agency, Admission, AgencyType, AgencyStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FField, FormikModal, Section as FSection, FieldRow } from "@/components/forms";
import { agencySchema, agencyInitialValues } from "@/schemas";
import {
  Plus, Search, Building2, Phone, Mail, Globe, Pencil, Trash2,
  TrendingUp, FileCheck, Award, Percent, MapPin, User, Calendar, Hash,
  CheckCircle2, GraduationCap,
} from "lucide-react";
import { toast } from "sonner";

const TYPE_LABELS: Record<AgencyType, string> = {
  agency: "Agency",
  consultant: "Consultant",
  partner: "Partner",
  portal: "Portal",
  government: "Government",
};

const TYPE_COLORS: Record<AgencyType, string> = {
  agency: "bg-purple-50 text-purple-700 border-purple-200",
  consultant: "bg-blue-50 text-blue-700 border-blue-200",
  partner: "bg-indigo-50 text-indigo-700 border-indigo-200",
  portal: "bg-cyan-50 text-cyan-700 border-cyan-200",
  government: "bg-amber-50 text-amber-700 border-amber-200",
};

const STATUS_STYLES: Record<AgencyStatus, { color: string; label: string }> = {
  active: { color: "bg-emerald-50 text-emerald-700 ring-emerald-200", label: "Active" },
  inactive: { color: "bg-gray-100 text-gray-600 ring-gray-200", label: "Inactive" },
  terminated: { color: "bg-red-50 text-red-700 ring-red-200", label: "Terminated" },
};

const ADM_STATUS: Record<string, { color: string; label: string }> = {
  applied: { color: "bg-blue-50 text-blue-700", label: "Applied" },
  under_review: { color: "bg-amber-50 text-amber-700", label: "Under Review" },
  accepted: { color: "bg-emerald-50 text-emerald-700", label: "Accepted" },
  rejected: { color: "bg-red-50 text-red-700", label: "Rejected" },
  enrolled: { color: "bg-purple-50 text-purple-700", label: "Enrolled" },
  cancelled: { color: "bg-gray-100 text-gray-600", label: "Cancelled" },
};

const TYPE_OPTIONS = Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label }));
const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "terminated", label: "Terminated" },
];

export default function AgenciesTab() {
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string | undefined>(undefined);
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Agency | null>(null);

  const [view, setView] = useState<Agency | null>(null);
  const [agencyAdmissions, setAgencyAdmissions] = useState<Admission[]>([]);
  const [admLoading, setAdmLoading] = useState(false);

  const formik = useFormik({
    initialValues: agencyInitialValues,
    validationSchema: agencySchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const payload: any = {
          ...values,
          commissionRate: Number(values.commissionRate) || 0,
        };
        if (!payload.agreementDate) delete payload.agreementDate;
        if (!payload.agreementExpiry) delete payload.agreementExpiry;
        if (!payload.code) delete payload.code;
        if (editing) {
          await agencyService.update(editing._id, payload);
          toast.success("Agency updated");
        } else {
          await agencyService.create(payload);
          toast.success("Agency created");
        }
        setCreateOpen(false);
        setEditing(null);
        formik.resetForm();
        fetchAgencies();
      } catch (err: any) {
        toast.error(err.response?.data?.message || "Save failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchAgencies = async () => {
    try {
      setLoading(true);
      const res = await agencyService.getAll({
        search,
        type: filterType || undefined,
        status: filterStatus || undefined,
        limit: 100,
      });
      setAgencies(res.data);
    } catch {
      toast.error("Failed to load agencies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgencies();
  }, [search, filterType, filterStatus]);

  const openCreate = () => {
    setEditing(null);
    formik.resetForm({ values: agencyInitialValues });
    setCreateOpen(true);
  };

  const openEdit = (agency: Agency) => {
    setEditing(agency);
    formik.resetForm({
      values: {
        name: agency.name,
        code: agency.code || "",
        type: agency.type,
        status: agency.status,
        contactPerson: agency.contactPerson || "",
        email: agency.email || "",
        phone: agency.phone || "",
        website: agency.website || "",
        commissionRate: Number(agency.commissionRate) || 0,
        agreementDate: agency.agreementDate || "",
        agreementExpiry: agency.agreementExpiry || "",
        description: agency.description || "",
        address: {
          street: agency.address?.street || "",
          city: agency.address?.city || "",
          state: agency.address?.state || "",
          pincode: agency.address?.pincode || "",
          country: agency.address?.country || "India",
        },
      },
    });
    setCreateOpen(true);
    setView(null);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: "Delete agency?",
      content: "This cannot be undone.",
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await agencyService.delete(id);
          toast.success("Agency deleted");
          setView(null);
          fetchAgencies();
        } catch (err: any) {
          toast.error(
            err.response?.data?.message || "Delete failed — agency may have linked admissions"
          );
        }
      },
    });
  };

  const openDetail = async (agency: Agency) => {
    try {
      setAdmLoading(true);
      const res = await agencyService.getById(agency._id);
      setView(res.data);
      const admRes = await agencyService.getAdmissions(agency._id, { limit: 50 });
      setAgencyAdmissions(admRes.data || []);
    } catch {
      toast.error("Failed to load agency details");
    } finally {
      setAdmLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <Card className="border-0 shadow-sm">
        <CardContent className="py-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-10" />
              <AntInput
                placeholder="Search agencies..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                style={{ height: 36 }}
                allowClear
              />
            </div>
            <AntSelect
              value={filterType}
              onChange={(v) => setFilterType(v)}
              placeholder="All Types"
              allowClear
              style={{ width: 160, height: 36 }}
              options={TYPE_OPTIONS}
            />
            <AntSelect
              value={filterStatus}
              onChange={(v) => setFilterStatus(v)}
              placeholder="All Statuses"
              allowClear
              style={{ width: 160, height: 36 }}
              options={STATUS_OPTIONS}
            />
            <div className="flex-1" />
            <AntButton
              type="primary"
              icon={<Plus className="h-4 w-4" />}
              onClick={openCreate}
              style={{ height: 36 }}
            >
              New Agency
            </AntButton>
          </div>
        </CardContent>
      </Card>

      {/* Agency Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : agencies.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-16 text-center">
            <Building2 className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm font-medium text-gray-500">No agencies yet</p>
            <p className="text-xs text-gray-400 mt-1">
              Add agencies, consultants, and admission portals you partner with.
            </p>
            <AntButton type="primary" onClick={openCreate} className="mt-4" icon={<Plus className="h-4 w-4" />}>
              Add First Agency
            </AntButton>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agencies.map((agency) => (
            <button
              key={agency._id}
              type="button"
              onClick={() => openDetail(agency)}
              className="text-left rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group overflow-hidden"
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-sm">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ring-1 ${STATUS_STYLES[agency.status].color}`}
                  >
                    {STATUS_STYLES[agency.status].label}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-gray-900 truncate">{agency.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <code className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded font-mono text-gray-600">
                    {agency.code}
                  </code>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded border ${TYPE_COLORS[agency.type]}`}
                  >
                    {TYPE_LABELS[agency.type]}
                  </span>
                </div>
                {agency.contactPerson && (
                  <p className="text-xs text-gray-500 mt-2 truncate">
                    <User className="inline h-3 w-3 mr-1" /> {agency.contactPerson}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-3 border-t bg-gray-50/50 divide-x">
                <Stat label="Total" value={agency.admissionCount ?? 0} />
                <Stat label="Commission" value={`${agency.commissionRate}%`} />
                <Stat
                  label="Conv. Rate"
                  value={
                    agency.stats?.conversionRate !== undefined
                      ? `${agency.stats.conversionRate}%`
                      : "—"
                  }
                />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <FormikModal
        open={createOpen}
        onCancel={() => {
          setCreateOpen(false);
          setEditing(null);
          formik.resetForm();
        }}
        title={
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-200">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-semibold">{editing ? "Edit Agency" : "New Agency"}</div>
              <div className="text-xs text-gray-500 font-normal">
                Manage admission partners, consultants, and portals.
              </div>
            </div>
          </div>
        }
        width={820}
        formik={formik}
        okText={editing ? "Update Agency" : "Create Agency"}
      >
        <FSection title="Basic Info" icon={Building2}>
          <FieldRow cols={2}>
            <FField
              name="name"
              label="Name"
              required
              placeholder="Bright Future Educational Consultants"
            />
            <FField name="type" label="Type" required as="select" options={TYPE_OPTIONS} />
            <FField name="contactPerson" label="Contact Person" />
            <FField name="status" label="Status" required as="select" options={STATUS_OPTIONS} />
          </FieldRow>
        </FSection>

        <FSection title="Contact" icon={Phone}>
          <FieldRow cols={2}>
            <FField name="email" label="Email" as="email" />
            <FField name="phone" label="Phone" placeholder="10-digit number" />
          </FieldRow>
          <FField name="website" label="Website" placeholder="https://" />
        </FSection>

        <FSection title="Agreement" icon={Award}>
          <FieldRow cols={3}>
            <FField
              name="commissionRate"
              label="Commission Rate (%)"
              as="number"
              min={0}
              max={100}
              placeholder="5"
            />
            <FField name="agreementDate" label="Start Date" as="date" />
            <FField name="agreementExpiry" label="Expiry" as="date" />
          </FieldRow>
        </FSection>

        <FSection title="Address" icon={MapPin}>
          <FField name="address.street" label="Street" />
          <FieldRow cols={4}>
            <FField name="address.city" label="City" />
            <FField name="address.state" label="State" />
            <FField name="address.pincode" label="Pincode" />
            <FField name="address.country" label="Country" />
          </FieldRow>
        </FSection>

        <FSection title="Notes" icon={Hash}>
          <FField
            name="description"
            label="Description"
            as="textarea"
            rows={3}
            placeholder="Internal notes about this agency..."
          />
        </FSection>
      </FormikModal>

      {/* Agency Detail Modal */}
      <Modal
        open={!!view}
        onCancel={() => setView(null)}
        title="Agency Details"
        width={820}
        footer={null}
        destroyOnHidden
      >
        {view && (
          <div className="space-y-5">
            {/* Header */}
            <div className="flex items-start gap-4 p-5 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
                <Building2 className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-gray-900">{view.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <code className="text-[10px] bg-white px-1.5 py-0.5 rounded font-mono text-gray-600">
                    {view.code}
                  </code>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded border ${TYPE_COLORS[view.type]}`}
                  >
                    {TYPE_LABELS[view.type]}
                  </span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ring-1 ${STATUS_STYLES[view.status].color}`}
                  >
                    {STATUS_STYLES[view.status].label}
                  </span>
                </div>
                {view.contactPerson && (
                  <p className="text-xs text-gray-600 mt-1.5">
                    <User className="inline h-3 w-3 mr-1" /> {view.contactPerson}
                  </p>
                )}
              </div>
              <div className="flex gap-1">
                <AntButton
                  type="text"
                  icon={<Pencil className="h-4 w-4" />}
                  onClick={() => openEdit(view)}
                />
                <AntButton
                  type="text"
                  danger
                  icon={<Trash2 className="h-4 w-4" />}
                  onClick={() => handleDelete(view._id)}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-3">
              <DetailStat
                icon={FileCheck}
                label="Total"
                value={view.stats?.total ?? 0}
                color="indigo"
              />
              <DetailStat
                icon={CheckCircle2}
                label="Accepted"
                value={view.stats?.accepted ?? 0}
                color="emerald"
              />
              <DetailStat
                icon={GraduationCap}
                label="Enrolled"
                value={view.stats?.enrolled ?? 0}
                color="purple"
              />
              <DetailStat
                icon={TrendingUp}
                label="Conv %"
                value={`${view.stats?.conversionRate ?? 0}%`}
                color="amber"
              />
            </div>

            {/* Contact + Agreement */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              {view.email && <InfoRow icon={Mail} label="Email" value={view.email} />}
              {view.phone && <InfoRow icon={Phone} label="Phone" value={view.phone} />}
              {view.website && <InfoRow icon={Globe} label="Website" value={view.website} />}
              <InfoRow icon={Percent} label="Commission" value={`${view.commissionRate}%`} />
              {view.agreementDate && (
                <InfoRow
                  icon={Calendar}
                  label="Agreement Start"
                  value={new Date(view.agreementDate).toLocaleDateString("en-IN")}
                />
              )}
              {view.agreementExpiry && (
                <InfoRow
                  icon={Calendar}
                  label="Expiry"
                  value={new Date(view.agreementExpiry).toLocaleDateString("en-IN")}
                />
              )}
            </div>

            {view.address && (view.address.city || view.address.state) && (
              <div className="rounded-lg bg-gray-50 p-3 flex items-start gap-2">
                <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                <p className="text-sm text-gray-700">
                  {[
                    view.address.street,
                    view.address.city,
                    view.address.state,
                    view.address.pincode,
                    view.address.country,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            )}

            {view.description && (
              <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                {view.description}
              </div>
            )}

            <Separator />

            {/* Linked Admissions */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Admissions via this agency ({agencyAdmissions.length})
                </p>
              </div>
              {admLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-12 rounded-lg bg-gray-100 animate-pulse" />
                  ))}
                </div>
              ) : agencyAdmissions.length === 0 ? (
                <p className="text-xs text-gray-400 italic py-4 text-center">
                  No admissions linked to this agency yet.
                </p>
              ) : (
                <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                  {agencyAdmissions.map((adm) => {
                    const cfg = ADM_STATUS[adm.status] || ADM_STATUS.applied;
                    return (
                      <div
                        key={adm._id}
                        className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-[10px] font-semibold">
                          {adm.firstName[0]}
                          {adm.lastName[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {adm.firstName} {adm.lastName}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-gray-500">
                            <code className="font-mono">{adm.applicationNumber}</code>
                            {adm.department?.code && (
                              <>
                                <span className="text-gray-300">•</span>
                                <span>{adm.department.code}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${cfg.color}`}
                        >
                          {cfg.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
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

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="px-3 py-2.5 text-center">
      <p className="text-base font-bold text-gray-900">{value}</p>
      <p className="text-[10px] uppercase tracking-wider text-gray-500 font-medium">{label}</p>
    </div>
  );
}

function DetailStat({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: "indigo" | "emerald" | "purple" | "amber";
}) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    purple: "bg-purple-50 text-purple-600",
    amber: "bg-amber-50 text-amber-600",
  };
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-3">
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg mb-2 ${colors[color]}`}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-lg font-bold text-gray-900">{value}</p>
      <p className="text-[10px] uppercase tracking-wider text-gray-500 font-medium">{label}</p>
    </div>
  );
}
