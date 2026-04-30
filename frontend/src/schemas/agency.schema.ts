import * as Yup from "yup";

const phoneRule = /^[6-9]\d{9}$/;
const pincodeRule = /^\d{6}$/;
const urlRule = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/;

export const agencySchema = Yup.object({
  name: Yup.string().trim().required("Name is required"),
  code: Yup.string().trim().nullable(),
  type: Yup.string().oneOf(["agency", "consultant", "partner", "portal", "government"]).required("Type is required"),
  status: Yup.string().oneOf(["active", "inactive", "terminated"]).required("Status is required"),
  contactPerson: Yup.string().nullable(),
  email: Yup.string().email("Invalid email").nullable(),
  phone: Yup.string().matches(phoneRule, { message: "Enter a valid 10-digit phone", excludeEmptyString: true }).nullable(),
  website: Yup.string().matches(urlRule, { message: "Enter a valid URL", excludeEmptyString: true }).nullable(),
  commissionRate: Yup.number()
    .typeError("Commission must be a number")
    .min(0, "Min 0")
    .max(100, "Max 100")
    .required("Commission rate is required"),
  agreementDate: Yup.string().nullable(),
  agreementExpiry: Yup.string().nullable(),
  description: Yup.string().nullable(),
  address: Yup.object({
    street: Yup.string().nullable(),
    city: Yup.string().nullable(),
    state: Yup.string().nullable(),
    pincode: Yup.string().matches(pincodeRule, { message: "Enter a valid 6-digit pincode", excludeEmptyString: true }).nullable(),
    country: Yup.string().nullable(),
  }),
});

export const agencyInitialValues = {
  name: "",
  code: "",
  type: "agency",
  status: "active",
  contactPerson: "",
  email: "",
  phone: "",
  website: "",
  commissionRate: 0,
  agreementDate: "",
  agreementExpiry: "",
  description: "",
  address: {
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  },
};
