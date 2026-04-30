"use client";

import { useEffect, useMemo, useState } from "react";
import { timetableService } from "@/services/timetable.service";
import { departmentService } from "@/services/department.service";
import { courseService } from "@/services/course.service";
import { facultyService } from "@/services/faculty.service";
import { Timetable, Department, Course, Faculty } from "@/types";
import { FField, FormikModal } from "@/components/forms";
import { timetableSchema, timetableInitialValues } from "@/schemas/timetable.schema";
import { useFormik, FormikProvider, FieldArray } from "formik";
import {
  Button as AntButton,
  Select as AntSelect,
  Card as AntCard,
  Tag,
  Modal,
  TimePicker,
  Input as AntInput,
  Form,
} from "antd";
import dayjs from "dayjs";
import { Plus, Trash2, Calendar, Clock, MapPin, User } from "lucide-react";
import { toast } from "sonner";

const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;
const dayShort: Record<string, string> = {
  monday: "Mon", tuesday: "Tue", wednesday: "Wed",
  thursday: "Thu", friday: "Fri", saturday: "Sat",
};

const DAY_OPTIONS = days.map((d) => ({ value: d, label: dayShort[d] }));
const TYPE_OPTIONS = [
  { value: "lecture", label: "Lecture" },
  { value: "lab", label: "Lab" },
  { value: "tutorial", label: "Tutorial" },
];
const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({ value: s, label: `Semester ${s}` }));

const typeConfig: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  lecture: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", dot: "bg-blue-500" },
  lab: { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", dot: "bg-emerald-500" },
  tutorial: { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700", dot: "bg-purple-500" },
};

export default function TimetablePage() {
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [facultyList, setFacultyList] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDept, setFilterDept] = useState<string | undefined>(undefined);
  const [filterSemester, setFilterSemester] = useState<number | undefined>(undefined);
  const [createOpen, setCreateOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchTimetables = async () => {
    try {
      setLoading(true);
      const res = await timetableService.getAll({
        limit: 50,
        department: filterDept || undefined,
        semester: filterSemester || undefined,
      });
      setTimetables(res.data || []);
    } catch {
      toast.error("Failed to fetch timetables");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    departmentService.getActive().then((r) => setDepartments(r.data)).catch(() => {});
    courseService.getAll({ limit: 100 }).then((r) => setCourses(r.data)).catch(() => {});
    facultyService.getAll({ limit: 100 }).then((r) => setFacultyList(r.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchTimetables(); }, [filterDept, filterSemester]);

  const departmentOptions = useMemo(
    () => departments.map((d) => ({ value: d._id, label: d.name })),
    [departments]
  );
  const courseOptions = useMemo(
    () => courses.map((c) => ({ value: c._id, label: `${c.code} - ${c.name}` })),
    [courses]
  );
  const facultyOptions = useMemo(
    () => facultyList.map((f) => ({
      value: f._id,
      label: `${f.user?.firstName || ""} ${f.user?.lastName || ""}`.trim() || "Unnamed",
    })),
    [facultyList]
  );

  const timetableFormik = useFormik({
    initialValues: timetableInitialValues,
    validationSchema: timetableSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await timetableService.create({ ...values, semester: Number(values.semester) });
        toast.success("Timetable created");
        setCreateOpen(false);
        timetableFormik.resetForm({ values: timetableInitialValues });
        fetchTimetables();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to create timetable");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const openCreate = () => {
    timetableFormik.resetForm({ values: timetableInitialValues });
    setCreateOpen(true);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: "Delete this timetable?",
      content: "This action cannot be undone.",
      okText: "Delete",
      okButtonProps: { danger: true },
      async onOk() {
        try {
          await timetableService.delete(id);
          toast.success("Timetable deleted");
          fetchTimetables();
        } catch {
          toast.error("Failed to delete timetable");
        }
      },
    });
  };

  const getSlotsByDay = (timetable: Timetable) => {
    const grouped: Record<string, typeof timetable.slots> = {};
    for (const day of days) grouped[day] = [];
    for (const slot of timetable.slots || []) {
      if (grouped[slot.day]) grouped[slot.day].push(slot);
    }
    for (const day of days) {
      grouped[day].sort((a, b) => a.startTime.localeCompare(b.startTime));
    }
    return grouped;
  };

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
            <Calendar className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Timetable</h1>
            <p className="text-sm text-gray-500">{timetables.length} schedules</p>
          </div>
        </div>
        <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Create Timetable
        </AntButton>
      </div>

      {/* Filters */}
      <AntCard className="mb-5" styles={{ body: { padding: 16 } }}>
        <div className="flex flex-wrap gap-3">
          <AntSelect
            placeholder="All Departments"
            allowClear
            value={filterDept}
            onChange={(v) => setFilterDept(v)}
            style={{ width: 220 }}
            options={departmentOptions}
            showSearch
            optionFilterProp="label"
          />
          <AntSelect
            placeholder="All Semesters"
            allowClear
            value={filterSemester}
            onChange={(v) => setFilterSemester(v)}
            style={{ width: 200 }}
            options={SEMESTER_OPTIONS}
          />
          <div className="ml-auto flex gap-2">
            <Tag color="blue" className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500" /> Lecture
            </Tag>
            <Tag color="green" className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Lab
            </Tag>
            <Tag color="purple" className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-purple-500" /> Tutorial
            </Tag>
          </div>
        </div>
      </AntCard>

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <AntCard key={i}>
              <div className="animate-pulse space-y-4">
                <div className="h-5 w-48 bg-gray-200 rounded" />
                <div className="grid grid-cols-6 gap-3">
                  {[1, 2, 3, 4, 5, 6].map((j) => (
                    <div key={j} className="space-y-2">
                      <div className="h-4 w-full bg-gray-100 rounded" />
                      <div className="h-20 w-full bg-gray-50 rounded" />
                    </div>
                  ))}
                </div>
              </div>
            </AntCard>
          ))}
        </div>
      ) : timetables.length === 0 ? (
        <AntCard>
          <div className="flex flex-col items-center justify-center py-16">
            <Calendar className="h-8 w-8 text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">No timetables found</p>
          </div>
        </AntCard>
      ) : (
        <div className="space-y-6">
          {timetables.map((tt) => {
            const slotsByDay = getSlotsByDay(tt);
            const isExpanded = expandedId === tt._id || timetables.length <= 2;

            return (
              <AntCard key={tt._id} styles={{ body: { padding: 0 } }}>
                {/* Timetable Header */}
                <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-indigo-100">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100">
                      <Calendar className="h-4 w-4 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">{tt.department?.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-500">Semester {tt.semester}</span>
                        <span className="text-xs text-gray-300">|</span>
                        <span className="text-xs text-gray-500">{tt.academicYear}</span>
                        <span className="text-xs text-gray-300">|</span>
                        <span className="text-xs text-gray-500">{tt.slots?.length || 0} slots</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {timetables.length > 2 && (
                      <AntButton
                        type="text"
                        size="small"
                        onClick={() => setExpandedId(expandedId === tt._id ? null : tt._id)}
                      >
                        {isExpanded ? "Collapse" : "Expand"}
                      </AntButton>
                    )}
                    <AntButton
                      type="text"
                      danger
                      icon={<Trash2 className="h-4 w-4" />}
                      onClick={() => handleDelete(tt._id)}
                    />
                  </div>
                </div>

                {/* Weekly Grid */}
                {isExpanded && (
                  <div className="p-4">
                    <div className="grid grid-cols-6 gap-3">
                      {days.map((day) => (
                        <div key={day} className="space-y-2">
                          <div className="text-center">
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                              {dayShort[day]}
                            </span>
                          </div>

                          {slotsByDay[day].length === 0 ? (
                            <div className="flex items-center justify-center h-16 rounded-lg border border-dashed border-gray-200 bg-gray-50/50">
                              <span className="text-xs text-gray-300">Free</span>
                            </div>
                          ) : (
                            slotsByDay[day].map((slot, idx) => {
                              const config = typeConfig[slot.type] || typeConfig.lecture;
                              return (
                                <div
                                  key={idx}
                                  className={`rounded-lg border p-2.5 ${config.bg} ${config.border} transition-shadow hover:shadow-sm`}
                                >
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className={`text-xs font-bold ${config.text}`}>
                                      {slot.course?.code || "N/A"}
                                    </span>
                                    <span className={`inline-flex items-center gap-1 text-[10px] font-medium ${config.text} capitalize`}>
                                      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
                                      {slot.type}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-gray-600 font-medium truncate mb-1.5">
                                    {slot.course?.name || "—"}
                                  </p>
                                  <div className="flex items-center gap-1 mb-1">
                                    <Clock className="h-3 w-3 text-gray-400" />
                                    <span className="text-[11px] text-gray-500">
                                      {slot.startTime} - {slot.endTime}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 mb-1">
                                    <MapPin className="h-3 w-3 text-gray-400" />
                                    <span className="text-[11px] text-gray-500">{slot.room}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <User className="h-3 w-3 text-gray-400" />
                                    <span className="text-[11px] text-gray-500 truncate">
                                      {slot.faculty?.user?.firstName} {slot.faculty?.user?.lastName}
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </AntCard>
            );
          })}
        </div>
      )}

      {/* Create Timetable Modal */}
      <FormikModal
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        title="Create Timetable"
        width={1000}
        formik={timetableFormik}
        okText="Create Timetable"
      >
        {/* Schedule Info */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Schedule Info</span>
          </div>
          <div className="grid grid-cols-3 gap-x-4">
            <FField name="department" label="Department" required as="select" options={departmentOptions} placeholder="Select department" />
            <FField name="semester" label="Semester" required as="select" options={SEMESTER_OPTIONS} />
            <FField name="academicYear" label="Academic Year" required placeholder="2025-2026" />
          </div>
        </div>

        {/* Time Slots via FieldArray */}
        <FormikProvider value={timetableFormik}>
          <FieldArray name="slots">
            {(arrayHelpers) => (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Time Slots</span>
                    <span className="text-xs text-gray-400">({timetableFormik.values.slots.length})</span>
                  </div>
                  <AntButton
                    size="small"
                    icon={<Plus className="h-3 w-3" />}
                    onClick={() =>
                      arrayHelpers.push({
                        day: "monday",
                        startTime: "09:00",
                        endTime: "10:00",
                        course: "",
                        faculty: "",
                        room: "",
                        type: "lecture",
                      })
                    }
                  >
                    Add Slot
                  </AntButton>
                </div>

                <div className="space-y-2">
                  {timetableFormik.values.slots.map((slot: any, idx: number) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-end p-3 bg-gray-50 rounded-lg border border-gray-100"
                    >
                      <Form.Item label="Day" className="mb-0! col-span-2">
                        <AntSelect
                          size="small"
                          value={slot.day}
                          onChange={(v) => timetableFormik.setFieldValue(`slots.${idx}.day`, v)}
                          options={DAY_OPTIONS}
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                      <Form.Item label="Start" className="mb-0! col-span-1">
                        <TimePicker
                          size="small"
                          format="HH:mm"
                          value={slot.startTime ? dayjs(slot.startTime, "HH:mm") : null}
                          onChange={(t) =>
                            timetableFormik.setFieldValue(
                              `slots.${idx}.startTime`,
                              t ? t.format("HH:mm") : ""
                            )
                          }
                          allowClear={false}
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                      <Form.Item label="End" className="mb-0! col-span-1">
                        <TimePicker
                          size="small"
                          format="HH:mm"
                          value={slot.endTime ? dayjs(slot.endTime, "HH:mm") : null}
                          onChange={(t) =>
                            timetableFormik.setFieldValue(
                              `slots.${idx}.endTime`,
                              t ? t.format("HH:mm") : ""
                            )
                          }
                          allowClear={false}
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                      <Form.Item label="Course" className="mb-0! col-span-2">
                        <AntSelect
                          size="small"
                          showSearch
                          optionFilterProp="label"
                          value={slot.course || undefined}
                          onChange={(v) => timetableFormik.setFieldValue(`slots.${idx}.course`, v)}
                          options={courseOptions}
                          placeholder="Select"
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                      <Form.Item label="Faculty" className="mb-0! col-span-2">
                        <AntSelect
                          size="small"
                          showSearch
                          optionFilterProp="label"
                          value={slot.faculty || undefined}
                          onChange={(v) => timetableFormik.setFieldValue(`slots.${idx}.faculty`, v)}
                          options={facultyOptions}
                          placeholder="Select"
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                      <Form.Item label="Room" className="mb-0! col-span-1">
                        <AntInput
                          size="small"
                          value={slot.room}
                          onChange={(e) => timetableFormik.setFieldValue(`slots.${idx}.room`, e.target.value)}
                          placeholder="A-101"
                        />
                      </Form.Item>
                      <Form.Item label="Type" className="mb-0! col-span-2">
                        <AntSelect
                          size="small"
                          value={slot.type}
                          onChange={(v) => timetableFormik.setFieldValue(`slots.${idx}.type`, v)}
                          options={TYPE_OPTIONS}
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                      <div className="col-span-1 flex justify-center">
                        {timetableFormik.values.slots.length > 1 && (
                          <AntButton
                            type="text"
                            danger
                            size="small"
                            icon={<Trash2 className="h-3.5 w-3.5" />}
                            onClick={() => arrayHelpers.remove(idx)}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {typeof timetableFormik.errors.slots === "string" && (
                  <p className="text-xs text-red-500 mt-2">{timetableFormik.errors.slots}</p>
                )}
              </div>
            )}
          </FieldArray>
        </FormikProvider>
      </FormikModal>
    </div>
  );
}
