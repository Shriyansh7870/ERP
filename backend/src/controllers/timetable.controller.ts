import { Request, Response } from "express";
import Timetable from "../models/Timetable";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

export const createTimetable = async (req: Request, res: Response) => {
  try {
    const timetable = await Timetable.create(req.body);
    return ApiResponse.created(res, timetable, "Timetable created successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllTimetables = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { department, semester, academicYear } = req.query;

    const filter: any = {};
    if (department) filter.department = department;
    if (semester) filter.semester = parseInt(semester as string);
    if (academicYear) filter.academicYear = academicYear;

    const total = await Timetable.countDocuments(filter);
    const timetables = await Timetable.find(filter)
      .populate("department", "name code")
      .populate("slots.course", "name code")
      .populate({
        path: "slots.faculty",
        populate: { path: "user", select: "firstName lastName" },
      })
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, timetables, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getTimetableById = async (req: Request, res: Response) => {
  try {
    const timetable = await Timetable.findById(req.params.id)
      .populate("department", "name code")
      .populate("slots.course", "name code")
      .populate({
        path: "slots.faculty",
        populate: { path: "user", select: "firstName lastName" },
      });

    if (!timetable) return ApiResponse.error(res, "Timetable not found", 404);
    return ApiResponse.success(res, timetable);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateTimetable = async (req: Request, res: Response) => {
  try {
    const timetable = await Timetable.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!timetable) return ApiResponse.error(res, "Timetable not found", 404);
    return ApiResponse.success(res, timetable, "Timetable updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteTimetable = async (req: Request, res: Response) => {
  try {
    const timetable = await Timetable.findByIdAndDelete(req.params.id);
    if (!timetable) return ApiResponse.error(res, "Timetable not found", 404);
    return ApiResponse.success(res, null, "Timetable deleted successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
