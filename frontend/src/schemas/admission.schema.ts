import * as Yup from "yup";

const phoneRule = /^[6-9]\d{9}$/;
const pincodeRule = /^\d{6}$/;

export const admissionSchema = Yup.object({
  // Source / category
  sourceCategory: Yup.string().required("Source category is required"),
  source: Yup.string().nullable(),
  referenceId: Yup.string().nullable(),
  referralCode: Yup.string().when("sourceCategory", {
    is: (v: string) => v === "student_referral" || v === "alumni_referral",
    then: (s) => s.required("Referral code is required for referral admissions"),
    otherwise: (s) => s.nullable(),
  }),
  agency: Yup.string().when("sourceCategory", {
    is: "agency",
    then: (s) => s.required("Agency is required when source is agency"),
    otherwise: (s) => s.nullable(),
  }),
  inquiryId: Yup.string().nullable(),

  // Personal
  firstName: Yup.string().trim().required("First name is required"),
  lastName: Yup.string().trim().required("Last name is required"),
  email: Yup.string().trim().email("Invalid email").required("Email is required"),
  phone: Yup.string()
    .matches(phoneRule, "Enter a valid 10-digit Indian phone number")
    .required("Phone is required"),
  dateOfBirth: Yup.string().required("Date of birth is required"),
  gender: Yup.string().oneOf(["male", "female", "other"]).required("Gender is required"),
  category: Yup.string().oneOf(["general", "obc", "sc", "st", "ews", "other"]).required("Category is required"),

  // Academic
  department: Yup.string().required("Department is required"),
  academicYear: Yup.string().required("Academic year is required"),
  batch: Yup.string().nullable(),

  // Previous Education
  previousEducation: Yup.object({
    institution: Yup.string().required("Institution is required"),
    board: Yup.string().required("Board is required"),
    percentage: Yup.number()
      .typeError("Percentage must be a number")
      .min(0, "Min 0")
      .max(100, "Max 100")
      .required("Percentage is required"),
    yearOfPassing: Yup.number()
      .typeError("Year must be a number")
      .min(1990, "Year too old")
      .max(new Date().getFullYear() + 1, "Year too far in future")
      .required("Year of passing is required"),
  }),

  // Entrance exam (required for cet)
  entranceExam: Yup.object({
    name: Yup.string().nullable(),
    score: Yup.number().nullable().typeError("Score must be a number"),
    rank: Yup.number().nullable().typeError("Rank must be a number"),
  }).when("sourceCategory", {
    is: "cet",
    then: () =>
      Yup.object({
        name: Yup.string().required("Exam name required for CET admissions"),
        score: Yup.number().typeError("Score must be a number").required("Score required"),
        rank: Yup.number().nullable().typeError("Rank must be a number"),
      }),
  }),

  feeQuoted: Yup.number().nullable().typeError("Fee must be a number").min(0, "Cannot be negative"),

  // Address
  address: Yup.object({
    street: Yup.string().required("Street is required"),
    city: Yup.string().required("City is required"),
    state: Yup.string().required("State is required"),
    pincode: Yup.string().matches(pincodeRule, "Enter a valid 6-digit pincode").required("Pincode is required"),
    country: Yup.string().required("Country is required"),
  }),

  // Guardian
  guardian: Yup.object({
    name: Yup.string().required("Guardian name is required"),
    relation: Yup.string().required("Relation is required"),
    phone: Yup.string()
      .matches(phoneRule, "Enter a valid 10-digit phone number")
      .required("Guardian phone is required"),
    email: Yup.string().email("Invalid email").nullable(),
    occupation: Yup.string().nullable(),
  }),

  remarks: Yup.string().nullable(),
});

export const admissionInitialValues = {
  sourceCategory: "direct",
  source: "",
  referenceId: "",
  referralCode: "",
  agency: "",
  inquiryId: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "male",
  category: "general",
  department: "",
  academicYear: "2025-2026",
  batch: "",
  previousEducation: {
    institution: "",
    board: "",
    percentage: "" as any,
    yearOfPassing: new Date().getFullYear(),
  },
  entranceExam: {
    name: "",
    score: "" as any,
    rank: "" as any,
  },
  feeQuoted: "" as any,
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
  remarks: "",
};

export const enrollSchema = Yup.object({
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  currentSemester: Yup.number()
    .typeError("Semester must be a number")
    .min(1)
    .max(12)
    .required("Semester is required"),
  batch: Yup.string().required("Batch is required"),
});

export const enrollInitialValues = {
  password: "",
  currentSemester: 1,
  batch: "",
};
