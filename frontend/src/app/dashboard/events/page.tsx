"use client";

import { useEffect, useMemo, useState } from "react";
import { eventService } from "@/services/event.service";
import { departmentService } from "@/services/department.service";
import { Event as EventItem, Department } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { FField, FormikModal } from "@/components/forms";
import { eventSchema, eventInitialValues } from "@/schemas/event.schema";
import { useFormik } from "formik";
import {
  Button as AntButton,
  Input as AntInput,
  Select as AntSelect,
  DatePicker,
  Modal,
  Tag,
  Pagination,
  Card as AntCard,
  Form,
} from "antd";
import dayjs from "dayjs";
import {
  Plus, Search, CalendarDays, MapPin, Users, Trash2,
  Trophy, BookOpen, Wrench, Mic, Music, GraduationCap, Sparkles,
  Clock, IndianRupee, UserPlus, UserMinus, Edit,
} from "lucide-react";
import { toast } from "sonner";

const TYPE_CONFIG: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  cultural: { icon: Music, color: "bg-pink-100 text-pink-700", label: "Cultural" },
  sports: { icon: Trophy, color: "bg-emerald-100 text-emerald-700", label: "Sports" },
  academic: { icon: BookOpen, color: "bg-blue-100 text-blue-700", label: "Academic" },
  technical: { icon: Wrench, color: "bg-indigo-100 text-indigo-700", label: "Technical" },
  workshop: { icon: Wrench, color: "bg-amber-100 text-amber-700", label: "Workshop" },
  seminar: { icon: Mic, color: "bg-purple-100 text-purple-700", label: "Seminar" },
  fest: { icon: Sparkles, color: "bg-fuchsia-100 text-fuchsia-700", label: "Fest" },
  other: { icon: CalendarDays, color: "bg-gray-100 text-gray-700", label: "Other" },
};

const STATUS_CONFIG: Record<string, { color: string; label: string; tagColor: string }> = {
  upcoming: { color: "bg-blue-50 text-blue-700", label: "Upcoming", tagColor: "blue" },
  ongoing: { color: "bg-emerald-50 text-emerald-700", label: "Ongoing", tagColor: "green" },
  completed: { color: "bg-gray-100 text-gray-600", label: "Completed", tagColor: "default" },
  cancelled: { color: "bg-red-50 text-red-700", label: "Cancelled", tagColor: "red" },
};

const TYPE_OPTIONS = Object.entries(TYPE_CONFIG).map(([k, v]) => ({ value: k, label: v.label }));
const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([k, v]) => ({ value: k, label: v.label }));

export default function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string | undefined>(undefined);
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [view, setView] = useState<EventItem | null>(null);
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const canCreate = user && ["super_admin", "admin", "principal", "hod", "faculty"].includes(user.role);
  const canDelete = user && ["super_admin", "admin", "principal"].includes(user.role);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await eventService.getAll({
        search, page, limit: 12,
        type: filterType || undefined,
        status: filterStatus || undefined,
      });
      setEvents(res.data);
      setTotalPages(res.pagination?.totalPages || 1);
      setTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch events");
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

  useEffect(() => { fetchDepartments(); }, []);
  useEffect(() => { fetchEvents(); }, [search, page, filterType, filterStatus]);

  const departmentOptions = useMemo(
    () => departments.map((d) => ({ value: d._id, label: d.name })),
    [departments]
  );

  const eventFormik = useFormik({
    initialValues: eventInitialValues,
    validationSchema: eventSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const payload: any = {
          ...values,
          department: values.department || undefined,
          registrationDeadline: values.registrationDeadline || undefined,
          maxParticipants: values.maxParticipants ? Number(values.maxParticipants) : undefined,
          fee: values.fee ? Number(values.fee) : 0,
        };
        if (editing) {
          await eventService.update(editing._id, payload);
          toast.success("Event updated");
        } else {
          await eventService.create(payload);
          toast.success("Event created");
        }
        setDialogOpen(false);
        setEditing(null);
        eventFormik.resetForm({ values: eventInitialValues });
        fetchEvents();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to save event");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const openCreate = () => {
    setEditing(null);
    eventFormik.resetForm({ values: eventInitialValues });
    setDialogOpen(true);
  };

  const openEdit = (e: EventItem) => {
    setEditing(e);
    eventFormik.resetForm({
      values: {
        title: e.title,
        description: e.description || "",
        type: e.type,
        organizer: e.organizer,
        department: e.department?._id || "",
        startDate: e.startDate || "",
        endDate: e.endDate || "",
        venue: e.venue,
        registrationRequired: e.registrationRequired,
        registrationDeadline: e.registrationDeadline || "",
        maxParticipants: (e.maxParticipants?.toString() || "") as any,
        fee: (e.fee?.toString() || "") as any,
        status: e.status,
      },
    });
    setDialogOpen(true);
    setView(null);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: "Delete this event?",
      content: "This action cannot be undone.",
      okText: "Delete",
      okButtonProps: { danger: true },
      async onOk() {
        try {
          await eventService.delete(id);
          toast.success("Event deleted");
          fetchEvents();
        } catch {
          toast.error("Failed to delete event");
        }
      },
    });
  };

  const handleRegister = async (id: string) => {
    try {
      await eventService.register(id);
      toast.success("Registered successfully");
      fetchEvents();
      if (view?._id === id) {
        const res = await eventService.getById(id);
        setView(res.data);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to register");
    }
  };

  const handleUnregister = async (id: string) => {
    try {
      await eventService.unregister(id);
      toast.success("Unregistered");
      fetchEvents();
      if (view?._id === id) {
        const res = await eventService.getById(id);
        setView(res.data);
      }
    } catch {
      toast.error("Failed to unregister");
    }
  };

  const isUserRegistered = (e: EventItem) =>
    e.registrations?.some((r) => {
      const u = r.user as any;
      return u?._id === user?.id || u === user?.id;
    });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-100">
            <CalendarDays className="h-5 w-5 text-fuchsia-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Events</h1>
            <p className="text-sm text-gray-500">{total} events</p>
          </div>
        </div>
        {canCreate && (
          <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            New Event
          </AntButton>
        )}
      </div>

      {/* Filters */}
      <AntCard className="mb-5" styles={{ body: { padding: 16 } }}>
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <AntInput
              placeholder="Search events..."
              prefix={<Search className="h-4 w-4 text-gray-400" />}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              allowClear
            />
          </div>
          <AntSelect
            placeholder="All Types"
            allowClear
            value={filterType}
            onChange={(v) => { setFilterType(v); setPage(1); }}
            style={{ width: 180 }}
            options={TYPE_OPTIONS}
          />
          <AntSelect
            placeholder="All Statuses"
            allowClear
            value={filterStatus}
            onChange={(v) => { setFilterStatus(v); setPage(1); }}
            style={{ width: 180 }}
            options={STATUS_OPTIONS}
          />
        </div>
      </AntCard>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="rounded-xl border-0 shadow-sm h-56 animate-pulse bg-gray-100" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <AntCard>
          <div className="text-center py-16">
            <CalendarDays className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm font-medium text-gray-500">No events found</p>
            <p className="text-xs text-gray-400 mt-1">Create your first event to get started</p>
          </div>
        </AntCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((e) => {
            const typeCfg = TYPE_CONFIG[e.type] || TYPE_CONFIG.other;
            const statusCfg = STATUS_CONFIG[e.status];
            const TypeIcon = typeCfg.icon;
            const registered = isUserRegistered(e);
            return (
              <AntCard
                key={e._id}
                hoverable
                onClick={() => setView(e)}
                styles={{ body: { padding: 20 } }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${typeCfg.color}`}>
                    <TypeIcon className="h-5 w-5" />
                  </div>
                  <Tag color={statusCfg.tagColor}>{statusCfg.label}</Tag>
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1.5 line-clamp-2">{e.title}</h3>
                <p className="text-xs text-gray-500 line-clamp-2 mb-3">{e.description || "—"}</p>
                <div className="space-y-1.5 text-xs text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-gray-400" />
                    {new Date(e.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                    <span className="truncate">{e.venue}</span>
                  </div>
                  {e.registrationRequired && (
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-gray-400" />
                      {e.registrations?.length || 0}
                      {e.maxParticipants ? ` / ${e.maxParticipants}` : ""} registered
                    </div>
                  )}
                </div>
                {e.registrationRequired && e.status === "upcoming" && (
                  <div className="mt-3 pt-3 border-t" onClick={(ev) => ev.stopPropagation()}>
                    {registered ? (
                      <AntButton block icon={<UserMinus className="h-3.5 w-3.5" />} onClick={() => handleUnregister(e._id)}>
                        Unregister
                      </AntButton>
                    ) : (
                      <AntButton block type="primary" icon={<UserPlus className="h-3.5 w-3.5" />} onClick={() => handleRegister(e._id)}>
                        Register
                      </AntButton>
                    )}
                  </div>
                )}
              </AntCard>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-end mt-5">
          <Pagination
            current={page}
            total={total}
            pageSize={12}
            onChange={(p) => setPage(p)}
            showSizeChanger={false}
          />
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={!!view}
        onCancel={() => setView(null)}
        title="Event Details"
        footer={null}
        width={640}
      >
        {view && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gradient-to-r from-fuchsia-50 to-purple-50 border border-fuchsia-100">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-bold text-gray-900">{view.title}</h3>
                <Tag>{TYPE_CONFIG[view.type]?.label}</Tag>
              </div>
              <p className="text-sm text-gray-600">{view.description || "No description"}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Detail icon={Clock} label="Start" value={new Date(view.startDate).toLocaleString("en-IN")} />
              <Detail icon={Clock} label="End" value={new Date(view.endDate).toLocaleString("en-IN")} />
              <Detail icon={MapPin} label="Venue" value={view.venue} />
              <Detail icon={Users} label="Organizer" value={view.organizer} />
              {view.department && <Detail icon={GraduationCap} label="Department" value={view.department.name} />}
              {view.fee !== undefined && view.fee > 0 && <Detail icon={IndianRupee} label="Fee" value={`Rs ${view.fee}`} />}
              {view.registrationRequired && (
                <Detail
                  icon={Users}
                  label="Registered"
                  value={`${view.registrations?.length || 0}${view.maxParticipants ? ` / ${view.maxParticipants}` : ""}`}
                />
              )}
              {view.registrationDeadline && (
                <Detail icon={Clock} label="Reg. Deadline" value={new Date(view.registrationDeadline).toLocaleDateString("en-IN")} />
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t">
              {view.registrationRequired && view.status === "upcoming" && (
                isUserRegistered(view) ? (
                  <AntButton icon={<UserMinus className="h-4 w-4" />} onClick={() => handleUnregister(view._id)}>
                    Unregister
                  </AntButton>
                ) : (
                  <AntButton type="primary" icon={<UserPlus className="h-4 w-4" />} onClick={() => handleRegister(view._id)}>
                    Register
                  </AntButton>
                )
              )}
              {canCreate && (
                <AntButton icon={<Edit className="h-4 w-4" />} onClick={() => openEdit(view)}>
                  Edit
                </AntButton>
              )}
              {canDelete && (
                <AntButton danger icon={<Trash2 className="h-4 w-4" />} onClick={() => { handleDelete(view._id); setView(null); }}>
                  Delete
                </AntButton>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Edit Modal */}
      <FormikModal
        open={dialogOpen}
        onCancel={() => { setDialogOpen(false); setEditing(null); }}
        title={editing ? "Edit Event" : "Create New Event"}
        width={760}
        formik={eventFormik}
        okText={editing ? "Update Event" : "Create Event"}
      >
        <div className="grid grid-cols-2 gap-x-4">
          <div className="col-span-2">
            <FField name="title" label="Title" required placeholder="Event title" />
          </div>
          <div className="col-span-2">
            <FField name="description" label="Description" as="textarea" rows={3} placeholder="Event description" />
          </div>
          <FField name="type" label="Type" as="select" required options={TYPE_OPTIONS} />
          <FField name="status" label="Status" as="select" options={STATUS_OPTIONS} />
          <FField name="organizer" label="Organizer" required placeholder="Club / Department / Person" />
          <FField name="department" label="Department" as="select" placeholder="Optional" options={departmentOptions} />

          <Form.Item
            label="Start Date & Time"
            required
            validateStatus={eventFormik.touched.startDate && eventFormik.errors.startDate ? "error" : undefined}
            help={eventFormik.touched.startDate && eventFormik.errors.startDate ? String(eventFormik.errors.startDate) : undefined}
          >
            <DatePicker
              showTime
              size="large"
              style={{ width: "100%" }}
              format="DD-MM-YYYY HH:mm"
              value={eventFormik.values.startDate ? dayjs(eventFormik.values.startDate) : null}
              onChange={(d) => eventFormik.setFieldValue("startDate", d ? d.toISOString() : "")}
              onBlur={() => eventFormik.setFieldTouched("startDate", true)}
            />
          </Form.Item>

          <Form.Item
            label="End Date & Time"
            required
            validateStatus={eventFormik.touched.endDate && eventFormik.errors.endDate ? "error" : undefined}
            help={eventFormik.touched.endDate && eventFormik.errors.endDate ? String(eventFormik.errors.endDate) : undefined}
          >
            <DatePicker
              showTime
              size="large"
              style={{ width: "100%" }}
              format="DD-MM-YYYY HH:mm"
              value={eventFormik.values.endDate ? dayjs(eventFormik.values.endDate) : null}
              onChange={(d) => eventFormik.setFieldValue("endDate", d ? d.toISOString() : "")}
              onBlur={() => eventFormik.setFieldTouched("endDate", true)}
            />
          </Form.Item>

          <div className="col-span-2">
            <FField name="venue" label="Venue" required placeholder="Event venue" />
          </div>
          <div className="col-span-2">
            <FField name="registrationRequired" label="Registration Required" as="switch" />
          </div>

          {eventFormik.values.registrationRequired && (
            <>
              <div className="col-span-2">
                <Form.Item label="Registration Deadline">
                  <DatePicker
                    showTime
                    size="large"
                    style={{ width: "100%" }}
                    format="DD-MM-YYYY HH:mm"
                    value={eventFormik.values.registrationDeadline ? dayjs(eventFormik.values.registrationDeadline) : null}
                    onChange={(d) => eventFormik.setFieldValue("registrationDeadline", d ? d.toISOString() : "")}
                  />
                </Form.Item>
              </div>
              <FField name="maxParticipants" label="Max Participants" as="number" min={1} placeholder="Optional" />
              <FField name="fee" label="Fee (Rs)" as="number" min={0} placeholder="0" />
            </>
          )}
        </div>
      </FormikModal>
    </div>
  );
}

function Detail({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value?: string }) {
  return (
    <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-gray-50">
      <Icon className="h-3.5 w-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
      <div className="min-w-0">
        <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">{label}</p>
        <p className="text-sm text-gray-900 truncate">{value || "N/A"}</p>
      </div>
    </div>
  );
}
