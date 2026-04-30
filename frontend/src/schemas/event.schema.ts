import * as Yup from "yup";

export const eventSchema = Yup.object({
  title: Yup.string().trim().required("Title is required"),
  description: Yup.string().nullable(),
  type: Yup.string()
    .oneOf([
      "cultural",
      "sports",
      "academic",
      "technical",
      "workshop",
      "seminar",
      "fest",
      "other",
    ])
    .required("Type is required"),
  organizer: Yup.string().required("Organizer is required"),
  department: Yup.string().nullable(),
  startDate: Yup.string().required("Start date is required"),
  endDate: Yup.string()
    .required("End date is required")
    .test("after-start", "End date must be on/after start date", function (val) {
      const start = this.parent.startDate;
      if (!val || !start) return true;
      return new Date(val).getTime() >= new Date(start).getTime();
    }),
  venue: Yup.string().required("Venue is required"),
  registrationRequired: Yup.boolean(),
  registrationDeadline: Yup.string().nullable(),
  maxParticipants: Yup.number().nullable().typeError("Must be a number").min(1, "Min 1"),
  fee: Yup.number().nullable().typeError("Fee must be a number").min(0, "Cannot be negative"),
  status: Yup.string().oneOf(["upcoming", "ongoing", "completed", "cancelled"]),
});

export const eventInitialValues = {
  title: "",
  description: "",
  type: "academic",
  organizer: "",
  department: "",
  startDate: "",
  endDate: "",
  venue: "",
  registrationRequired: false,
  registrationDeadline: "",
  maxParticipants: "" as any,
  fee: "" as any,
  status: "upcoming",
};
