import * as Yup from "yup";

export const leaveSchema = Yup.object({
  applicantModel: Yup.string()
    .oneOf(["Student", "Faculty"])
    .required("Applicant type is required"),
  leaveType: Yup.string()
    .oneOf(["casual", "sick", "earned", "maternity", "study", "other"])
    .required("Leave type is required"),
  startDate: Yup.string().required("Start date is required"),
  endDate: Yup.string()
    .required("End date is required")
    .test("after-start", "End date must be on/after start date", function (val) {
      const start = this.parent.startDate;
      if (!val || !start) return true;
      return new Date(val).getTime() >= new Date(start).getTime();
    }),
  reason: Yup.string().trim().min(10, "Please provide at least 10 characters").required("Reason is required"),
});

export const leaveInitialValues = {
  applicantModel: "Student",
  leaveType: "casual",
  startDate: "",
  endDate: "",
  reason: "",
};

export const leaveActionSchema = Yup.object({
  status: Yup.string().oneOf(["approved", "rejected"]).required("Decision is required"),
  approvalRemarks: Yup.string().nullable(),
});

export const leaveActionInitialValues = {
  status: "approved",
  approvalRemarks: "",
};
