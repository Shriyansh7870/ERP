import * as Yup from "yup";

const phoneRule = /^[6-9]\d{9}$/;

export const inquirySchema = Yup.object({
  firstName: Yup.string().trim().required("First name is required"),
  lastName: Yup.string().trim().required("Last name is required"),
  email: Yup.string().trim().email("Invalid email").nullable(),
  phone: Yup.string()
    .matches(phoneRule, "Enter a valid 10-digit phone number")
    .required("Phone is required"),
  source: Yup.string().required("Source is required"),
  agency: Yup.string().when("source", {
    is: "agency",
    then: (s) => s.required("Agency is required when source is agency"),
    otherwise: (s) => s.nullable(),
  }),
  referrerName: Yup.string().nullable(),
  programInterest: Yup.string().nullable(),
  academicYear: Yup.string().nullable(),
  notes: Yup.string().nullable(),
  status: Yup.string().required("Status is required"),
});

export const inquiryInitialValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  source: "walkin",
  agency: "",
  referrerName: "",
  programInterest: "",
  academicYear: "2025-2026",
  notes: "",
  status: "new",
};

export const followUpSchema = Yup.object({
  note: Yup.string().required("Note is required"),
  nextFollowUp: Yup.string().nullable(),
});

export const followUpInitialValues = {
  note: "",
  nextFollowUp: "",
};
