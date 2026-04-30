import * as Yup from "yup";

export const courseSchema = Yup.object({
  name: Yup.string().trim().required("Name is required"),
  code: Yup.string().trim().required("Code is required"),
  department: Yup.string().required("Department is required"),
  semester: Yup.number()
    .typeError("Semester must be a number")
    .min(1, "Min 1")
    .max(12, "Max 12")
    .required("Semester is required"),
  credits: Yup.number()
    .typeError("Credits must be a number")
    .min(1, "Min 1")
    .max(10, "Max 10")
    .required("Credits is required"),
  type: Yup.string().oneOf(["theory", "practical", "both"]).required("Type is required"),
  description: Yup.string().nullable(),
  maxStudents: Yup.number()
    .typeError("Max students must be a number")
    .min(1, "Min 1")
    .required("Max students is required"),
  isElective: Yup.boolean(),
});

export const courseInitialValues = {
  name: "",
  code: "",
  department: "",
  semester: 1,
  credits: 3,
  type: "theory",
  description: "",
  maxStudents: 60,
  isElective: false,
};
