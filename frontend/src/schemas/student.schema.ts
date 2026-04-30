import * as Yup from "yup";

const phoneRule = /^[6-9]\d{9}$/;
const pincodeRule = /^\d{6}$/;

export const studentSchema = Yup.object({
  // Account
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  firstName: Yup.string().trim().required("First name is required"),
  lastName: Yup.string().trim().required("Last name is required"),
  phone: Yup.string().matches(phoneRule, "Enter a valid 10-digit phone").required("Phone is required"),

  // Personal
  dateOfBirth: Yup.string().required("Date of birth is required"),
  gender: Yup.string().oneOf(["male", "female", "other"]).required("Gender is required"),
  bloodGroup: Yup.string().nullable(),

  // Academic
  department: Yup.string().required("Department is required"),
  currentSemester: Yup.number()
    .typeError("Semester must be a number")
    .min(1)
    .max(12)
    .required("Semester is required"),
  batch: Yup.string().required("Batch is required"),
  admissionDate: Yup.string().required("Admission date is required"),

  // Address
  address: Yup.object({
    street: Yup.string().required("Street is required"),
    city: Yup.string().required("City is required"),
    state: Yup.string().required("State is required"),
    pincode: Yup.string().matches(pincodeRule, "Enter a valid pincode").required("Pincode is required"),
    country: Yup.string().required("Country is required"),
  }),

  // Guardian
  guardian: Yup.object({
    name: Yup.string().required("Guardian name is required"),
    relation: Yup.string().required("Relation is required"),
    phone: Yup.string().matches(phoneRule, "Enter a valid phone").required("Guardian phone is required"),
    email: Yup.string().email("Invalid email").nullable(),
    occupation: Yup.string().nullable(),
  }),
});

export const studentInitialValues = {
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  phone: "",
  dateOfBirth: "",
  gender: "male",
  bloodGroup: "",
  department: "",
  currentSemester: 1,
  batch: "",
  admissionDate: "",
  address: {
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  },
  guardian: {
    name: "",
    relation: "Father",
    phone: "",
    email: "",
    occupation: "",
  },
};
