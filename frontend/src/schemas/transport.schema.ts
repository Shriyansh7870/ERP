import * as Yup from "yup";

const phoneRule = /^[6-9]\d{9}$/;

export const transportRouteSchema = Yup.object({
  routeName: Yup.string().trim().required("Route name is required"),
  routeNumber: Yup.string().trim().required("Route number is required"),
  stops: Yup.array()
    .of(
      Yup.object({
        name: Yup.string().required("Stop name is required"),
        time: Yup.string().required("Stop time is required"),
        order: Yup.number().min(1).required("Order is required"),
      })
    )
    .min(1, "Add at least one stop"),
  vehicle: Yup.object({
    number: Yup.string().required("Vehicle number is required"),
    type: Yup.string().oneOf(["bus", "van", "mini_bus"]).required("Type is required"),
    capacity: Yup.number()
      .typeError("Capacity must be a number")
      .min(1, "Min 1")
      .required("Capacity is required"),
    driverName: Yup.string().required("Driver name is required"),
    driverPhone: Yup.string().matches(phoneRule, "Enter valid phone").required("Driver phone is required"),
  }),
  fare: Yup.number()
    .typeError("Fare must be a number")
    .min(0, "Cannot be negative")
    .required("Fare is required"),
  isActive: Yup.boolean(),
});

export const transportRouteInitialValues = {
  routeName: "",
  routeNumber: "",
  stops: [{ name: "", time: "", order: 1 }],
  vehicle: {
    number: "",
    type: "bus",
    capacity: 40,
    driverName: "",
    driverPhone: "",
  },
  fare: 0,
  isActive: true,
};

export const transportAllocationSchema = Yup.object({
  student: Yup.string().required("Student is required"),
  route: Yup.string().required("Route is required"),
  pickupStop: Yup.string().required("Pickup stop is required"),
  dropStop: Yup.string().required("Drop stop is required"),
  academicYear: Yup.string().required("Academic year is required"),
});

export const transportAllocationInitialValues = {
  student: "",
  route: "",
  pickupStop: "",
  dropStop: "",
  academicYear: "2025-2026",
};
