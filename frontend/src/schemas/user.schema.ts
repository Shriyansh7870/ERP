import * as Yup from "yup";

const phoneRule = /^[6-9]\d{9}$/;

const roleOneOf = [
  "super_admin",
  "admin",
  "principal",
  "hod",
  "faculty",
  "student",
  "parent",
  "librarian",
  "accountant",
  "hostel_warden",
  "transport_manager",
];

export const userSchema = Yup.object({
  firstName: Yup.string().trim().required("First name is required"),
  lastName: Yup.string().trim().required("Last name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  phone: Yup.string()
    .matches(phoneRule, { message: "Enter a valid phone", excludeEmptyString: true })
    .nullable(),
  role: Yup.string().oneOf(roleOneOf).required("Role is required"),
  isActive: Yup.boolean(),
});

export const userUpdateSchema = Yup.object({
  firstName: Yup.string().trim().required("First name is required"),
  lastName: Yup.string().trim().required("Last name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().nullable(),
  phone: Yup.string()
    .matches(phoneRule, { message: "Enter a valid phone", excludeEmptyString: true })
    .nullable(),
  role: Yup.string().oneOf(roleOneOf).required("Role is required"),
  isActive: Yup.boolean(),
});

export const resetPasswordSchema = Yup.object({
  newPassword: Yup.string().min(6, "Min 6 characters").required("New password is required"),
});

export const resetPasswordInitialValues = { newPassword: "Password@123" };

export const userInitialValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  phone: "",
  role: "admin",
  isActive: true,
};
