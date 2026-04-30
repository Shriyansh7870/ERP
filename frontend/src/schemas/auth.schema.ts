import * as Yup from "yup";

export const loginSchema = Yup.object({
  email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
});

export type LoginValues = Yup.InferType<typeof loginSchema>;

export const loginInitialValues: LoginValues = {
  email: "",
  password: "",
};
