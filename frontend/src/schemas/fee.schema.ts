import * as Yup from "yup";

export const feeStructureSchema = Yup.object({
  name: Yup.string().trim().required("Name is required"),
  department: Yup.string().required("Department is required"),
  semester: Yup.number()
    .typeError("Semester must be a number")
    .min(1)
    .max(12)
    .required("Semester is required"),
  academicYear: Yup.string().required("Academic year is required"),
  dueDate: Yup.string().required("Due date is required"),
  components: Yup.array()
    .of(
      Yup.object({
        name: Yup.string().trim().required("Component name required"),
        amount: Yup.number()
          .typeError("Amount must be a number")
          .min(0, "Cannot be negative")
          .required("Amount required"),
      })
    )
    .min(1, "At least one component required")
    .required(),
});

export const feeStructureInitialValues = {
  name: "",
  department: "",
  semester: 1,
  academicYear: "2025-2026",
  dueDate: "",
  components: [{ name: "Tuition Fee", amount: 0 }],
};

export const feePaymentSchema = Yup.object({
  student: Yup.string().required("Student is required"),
  feeStructure: Yup.string().required("Fee structure is required"),
  amountPaid: Yup.number()
    .typeError("Amount must be a number")
    .min(0, "Cannot be negative")
    .required("Amount is required"),
  paymentMethod: Yup.string()
    .oneOf(["cash", "online", "cheque", "bank_transfer"])
    .required("Payment method is required"),
  transactionId: Yup.string().nullable(),
});

export const feePaymentInitialValues = {
  student: "",
  feeStructure: "",
  amountPaid: 0,
  paymentMethod: "online",
  transactionId: "",
};
