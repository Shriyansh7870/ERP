import { Request, Response } from "express";
import Course from "../models/Course";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

export const createCourse = async (req: Request, res: Response) => {
  try {
    const course = await Course.create(req.body);
    const populated = await Course.findById(course._id)
      .populate("department", "name code")
      .populate("faculty", "employeeId");
    return ApiResponse.created(res, populated, "Course created successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllCourses = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip, search } = getPaginationParams(req);
    const { department, semester, type } = req.query;

    const filter: any = { isActive: true };
    if (department) filter.department = department;
    if (semester) filter.semester = parseInt(semester as string);
    if (type) filter.type = type;

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Course.countDocuments(filter);
    const courses = await Course.find(filter)
      .populate("department", "name code")
      .populate({
        path: "faculty",
        populate: { path: "user", select: "firstName lastName" },
      })
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, courses, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getCourseById = async (req: Request, res: Response) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("department", "name code")
      .populate({
        path: "faculty",
        populate: { path: "user", select: "firstName lastName email" },
      });

    if (!course) {
      return ApiResponse.error(res, "Course not found", 404);
    }
    return ApiResponse.success(res, course);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateCourse = async (req: Request, res: Response) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("department", "name code")
      .populate("faculty");

    if (!course) {
      return ApiResponse.error(res, "Course not found", 404);
    }
    return ApiResponse.success(res, course, "Course updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteCourse = async (req: Request, res: Response) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!course) {
      return ApiResponse.error(res, "Course not found", 404);
    }
    return ApiResponse.success(res, null, "Course deactivated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getCoursesByDepartment = async (req: Request, res: Response) => {
  try {
    const { semester } = req.query;
    const filter: any = {
      department: req.params.departmentId,
      isActive: true,
    };
    if (semester) filter.semester = parseInt(semester as string);

    const courses = await Course.find(filter)
      .populate({
        path: "faculty",
        populate: { path: "user", select: "firstName lastName" },
      })
      .sort("semester name");

    return ApiResponse.success(res, courses);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
