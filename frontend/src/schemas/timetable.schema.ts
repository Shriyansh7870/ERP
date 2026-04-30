import * as Yup from "yup";

export const timetableSlotSchema = Yup.object({
  day: Yup.string()
    .oneOf(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"])
    .required("Day is required"),
  startTime: Yup.string().required("Start time is required"),
  endTime: Yup.string().required("End time is required"),
  course: Yup.string().required("Course is required"),
  faculty: Yup.string().required("Faculty is required"),
  room: Yup.string().required("Room is required"),
  type: Yup.string().oneOf(["lecture", "lab", "tutorial"]).required("Type is required"),
});

export const timetableSchema = Yup.object({
  department: Yup.string().required("Department is required"),
  semester: Yup.number()
    .typeError("Semester must be a number")
    .min(1)
    .max(12)
    .required("Semester is required"),
  academicYear: Yup.string().required("Academic year is required"),
  slots: Yup.array().of(timetableSlotSchema).min(1, "Add at least one slot"),
});

export const timetableInitialValues = {
  department: "",
  semester: 1,
  academicYear: "2025-2026",
  slots: [
    {
      day: "monday",
      startTime: "09:00",
      endTime: "10:00",
      course: "",
      faculty: "",
      room: "",
      type: "lecture",
    },
  ] as any[],
};
