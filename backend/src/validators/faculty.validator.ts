import { z } from "zod";

export const createFacultySchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
  department: z.string().min(1, "Department is required"),
  designation: z.enum(["professor", "associate_professor", "assistant_professor", "lecturer", "lab_assistant"]),
  qualification: z.string().min(1, "Qualification is required"),
  specialization: z.string().optional(),
  experience: z.number().min(0),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"]),
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).optional(),
  joiningDate: z.string().min(1, "Joining date is required"),
  address: z.object({
    street: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(1),
    pincode: z.string().min(1),
    country: z.string().default("India"),
  }),
  salary: z.number().min(0),
  bankDetails: z
    .object({
      accountNumber: z.string(),
      bankName: z.string(),
      ifscCode: z.string(),
    })
    .optional(),
});

export const updateFacultySchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().optional(),
  designation: z.enum(["professor", "associate_professor", "assistant_professor", "lecturer", "lab_assistant"]).optional(),
  qualification: z.string().optional(),
  specialization: z.string().optional(),
  experience: z.number().min(0).optional(),
  salary: z.number().min(0).optional(),
  address: z
    .object({
      street: z.string(),
      city: z.string(),
      state: z.string(),
      pincode: z.string(),
      country: z.string(),
    })
    .optional(),
  bankDetails: z
    .object({
      accountNumber: z.string(),
      bankName: z.string(),
      ifscCode: z.string(),
    })
    .optional(),
});
