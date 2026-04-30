import * as Yup from "yup";

const phoneRule = /^[6-9]\d{9}$/;
const pincodeRule = /^\d{6}$/;

export const facultySchema = Yup.object({
  // Account
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  firstName: Yup.string().trim().required("First name is required"),
  lastName: Yup.string().trim().required("Last name is required"),
  phone: Yup.string().matches(phoneRule, "Enter a valid 10-digit phone").required("Phone is required"),

  // Personal
  dateOfBirth: Yup.string().required("Date of birth is required"),
  gender: Yup.string().oneOf(["male", "female", "other"]).required("Gender is required"),

  // Employment
  department: Yup.string().required("Department is required"),
  designation: Yup.string().required("Designation is required"),
  qualification: Yup.string().required("Qualification is required"),
  specialization: Yup.string().nullable(),
  experience: Yup.number()
    .typeError("Experience must be a number")
    .min(0, "Cannot be negative")
    .required("Experience is required"),
  joiningDate: Yup.string().required("Joining date is required"),
  salary: Yup.number()
    .typeError("Salary must be a number")
    .min(0, "Cannot be negative")
    .required("Salary is required"),

  // Address
  address: Yup.object({
    street: Yup.string().required("Street is required"),
    city: Yup.string().required("City is required"),
    state: Yup.string().required("State is required"),
    pincode: Yup.string().matches(pincodeRule, "Enter a valid pincode").required("Pincode is required"),
    country: Yup.string().required("Country is required"),
  }),
});

export const facultyInitialValues = {
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  phone: "",
  dateOfBirth: "",
  gender: "male",
  department: "",
  designation: "assistant_professor",
  qualification: "",
  specialization: "",
  experience: 0,
  joiningDate: "",
  salary: 0,
  address: {
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  },
};
