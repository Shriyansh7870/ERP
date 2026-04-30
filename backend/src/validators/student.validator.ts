import { z } from "zod";

export const createStudentSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
  department: z.string().min(1, "Department is required"),
  currentSemester: z.number().min(1).max(8),
  batch: z.string().min(1, "Batch is required"),
  admissionDate: z.string().min(1, "Admission date is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"]),
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).optional(),
  address: z.object({
    street: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(1),
    pincode: z.string().min(1),
    country: z.string().default("India"),
  }),
  guardian: z.object({
    name: z.string().min(1),
    relation: z.string().min(1),
    phone: z.string().min(1),
    email: z.string().email().optional(),
    occupation: z.string().optional(),
  }),
  previousEducation: z
    .object({
      institution: z.string(),
      board: z.string(),
      percentage: z.number(),
      yearOfPassing: z.number(),
    })
    .optional(),
});

export const updateStudentSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().optional(),
  currentSemester: z.number().min(1).max(8).optional(),
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).optional(),
  address: z
    .object({
      street: z.string(),
      city: z.string(),
      state: z.string(),
      pincode: z.string(),
      country: z.string(),
    })
    .optional(),
  guardian: z
    .object({
      name: z.string(),
      relation: z.string(),
      phone: z.string(),
      email: z.string().email().optional(),
      occupation: z.string().optional(),
    })
    .optional(),
});
