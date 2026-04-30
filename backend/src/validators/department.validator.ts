import { z } from "zod";

export const createDepartmentSchema = z.object({
  name: z.string().min(1, "Department name is required"),
  code: z.string().min(1, "Department code is required").max(10),
  description: z.string().optional(),
  hod: z.string().optional(),
  establishedYear: z.number().optional(),
});

export const updateDepartmentSchema = createDepartmentSchema.partial();
