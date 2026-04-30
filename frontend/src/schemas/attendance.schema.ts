import * as Yup from "yup";

export const attendanceMarkSchema = Yup.object({
  course: Yup.string().required("Course is required"),
  date: Yup.string().required("Date is required"),
  records: Yup.array()
    .of(
      Yup.object({
        student: Yup.string().required(),
        status: Yup.string()
          .oneOf(["present", "absent", "late", "excused"])
          .required("Status is required"),
        remarks: Yup.string().nullable(),
      })
    )
    .min(1, "At least one student must be marked"),
});

export const attendanceMarkInitialValues = {
  course: "",
  date: new Date().toISOString(),
  records: [] as { student: string; status: string; remarks?: string }[],
};
