import { Request } from "express";

export const getPaginationParams = (req: Request) => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
  const skip = (page - 1) * limit;
  const sort = (req.query.sort as string) || "-createdAt";
  const search = (req.query.search as string) || "";
  return { page, limit, skip, sort, search };
};

export const generateEnrollmentNumber = (prefix: string, count: number): string => {
  const year = new Date().getFullYear();
  const paddedCount = String(count + 1).padStart(4, "0");
  return `${prefix}${year}${paddedCount}`;
};

export const generateEmployeeId = (prefix: string, count: number): string => {
  const year = new Date().getFullYear();
  const paddedCount = String(count + 1).padStart(4, "0");
  return `${prefix}${year}${paddedCount}`;
};
