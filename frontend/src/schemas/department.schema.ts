import * as Yup from "yup";

export const departmentSchema = Yup.object({
  name: Yup.string().trim().required("Name is required"),
  code: Yup.string().trim().uppercase().required("Code is required"),
  description: Yup.string().nullable(),
  establishedYear: Yup.number()
    .typeError("Year must be a number")
    .min(1900, "Year too old")
    .max(new Date().getFullYear(), "Year too far in future")
    .nullable(),
});

export const departmentInitialValues = {
  name: "",
  code: "",
  description: "",
  establishedYear: new Date().getFullYear(),
};
