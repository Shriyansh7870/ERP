import * as Yup from "yup";

export const examSchema = Yup.object({
  name: Yup.string().trim().required("Name is required"),
  course: Yup.string().required("Course is required"),
  department: Yup.string().required("Department is required"),
  semester: Yup.number()
    .typeError("Semester must be a number")
    .min(1)
    .max(12)
    .required("Semester is required"),
  type: Yup.string()
    .oneOf(["internal", "midterm", "final", "practical", "assignment", "quiz"])
    .required("Type is required"),
  totalMarks: Yup.number()
    .typeError("Total marks must be a number")
    .min(1, "Min 1")
    .required("Total marks is required"),
  passingMarks: Yup.number()
    .typeError("Passing marks must be a number")
    .min(0, "Min 0")
    .required("Passing marks is required")
    .test("less-than-total", "Passing marks must be ≤ total marks", function (val) {
      return val == null || val <= (this.parent.totalMarks ?? 0);
    }),
  date: Yup.string().required("Date is required"),
  startTime: Yup.string().required("Start time is required"),
  endTime: Yup.string().required("End time is required"),
  room: Yup.string().nullable(),
});

export const examInitialValues = {
  name: "",
  course: "",
  department: "",
  semester: 1,
  type: "midterm",
  totalMarks: 100,
  passingMarks: 35,
  date: "",
  startTime: "",
  endTime: "",
  room: "",
};

export const examResultSchema = Yup.object({
  student: Yup.string().required("Student is required"),
  marksObtained: Yup.number()
    .typeError("Marks must be a number")
    .min(0, "Cannot be negative")
    .required("Marks are required"),
  grade: Yup.string().nullable(),
  remarks: Yup.string().nullable(),
});

export const examResultInitialValues = {
  student: "",
  marksObtained: 0,
  grade: "",
  remarks: "",
};
