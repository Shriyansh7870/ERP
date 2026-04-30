import { z } from "zod";

export const createCourseSchema = z.object({
  name: z.string().min(1, "Course name is required"),
  code: z.string().min(1, "Course code is required"),
  department: z.string().min(1, "Department is required"),
  semester: z.number().min(1).max(8),
  credits: z.number().min(1),
  type: z.enum(["theory", "practical", "both"]),
  description: z.string().optional(),
  syllabus: z.string().optional(),
  faculty: z.string().optional(),
  maxStudents: z.number().default(60),
  isElective: z.boolean().default(false),
});

export const updateCourseSchema = createCourseSchema.partial();
