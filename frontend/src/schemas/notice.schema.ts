import * as Yup from "yup";

export const noticeSchema = Yup.object({
  title: Yup.string().trim().min(3, "Min 3 characters").required("Title is required"),
  content: Yup.string().trim().min(10, "Min 10 characters").required("Content is required"),
  priority: Yup.string()
    .oneOf(["low", "medium", "high", "urgent"])
    .required("Priority is required"),
  targetAudience: Yup.array().of(Yup.string()).min(1, "Select at least one audience"),
  department: Yup.string().nullable(),
  expiryDate: Yup.string().nullable(),
  isPublished: Yup.boolean(),
});

export const noticeInitialValues = {
  title: "",
  content: "",
  priority: "medium",
  targetAudience: ["all"] as string[],
  department: "",
  expiryDate: "",
  isPublished: true,
};
