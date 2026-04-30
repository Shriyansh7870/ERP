import * as Yup from "yup";

export const hostelSchema = Yup.object({
  name: Yup.string().trim().required("Name is required"),
  type: Yup.string().oneOf(["boys", "girls"]).required("Type is required"),
  address: Yup.string().nullable(),
  facilities: Yup.array().of(Yup.string()),
  warden: Yup.object({
    firstName: Yup.string().nullable(),
    lastName: Yup.string().nullable(),
    email: Yup.string().email("Invalid email").nullable(),
    phone: Yup.string().nullable(),
  }).nullable(),
});

export const hostelInitialValues = {
  name: "",
  type: "boys",
  address: "",
  facilities: [] as string[],
  warden: {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  },
};

export const hostelRoomSchema = Yup.object({
  hostel: Yup.string().required("Hostel is required"),
  roomNumber: Yup.string().required("Room number is required"),
  floor: Yup.number()
    .typeError("Floor must be a number")
    .min(0, "Cannot be negative")
    .required("Floor is required"),
  type: Yup.string().oneOf(["single", "double", "triple", "dormitory"]).required("Type is required"),
  capacity: Yup.number()
    .typeError("Capacity must be a number")
    .min(1, "Min 1")
    .required("Capacity is required"),
  rentPerMonth: Yup.number()
    .typeError("Rent must be a number")
    .min(0, "Cannot be negative")
    .required("Rent is required"),
  isAvailable: Yup.boolean(),
});

export const hostelRoomInitialValues = {
  hostel: "",
  roomNumber: "",
  floor: 0,
  type: "double",
  capacity: 2,
  rentPerMonth: 0,
  isAvailable: true,
};

export const hostelAllocationSchema = Yup.object({
  student: Yup.string().required("Student is required"),
  room: Yup.string().required("Room is required"),
});

export const hostelAllocationInitialValues = {
  student: "",
  room: "",
};
