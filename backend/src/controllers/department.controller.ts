import { Request, Response } from "express";
import Department from "../models/Department";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

export const createDepartment = async (req: Request, res: Response) => {
  try {
    const department = await Department.create(req.body);
    return ApiResponse.created(res, department, "Department created successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllDepartments = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip, search } = getPaginationParams(req);

    const filter: any = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Department.countDocuments(filter);
    const departments = await Department.find(filter)
      .populate("hod", "employeeId")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, departments, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getDepartmentById = async (req: Request, res: Response) => {
  try {
    const department = await Department.findById(req.params.id).populate("hod");
    if (!department) {
      return ApiResponse.error(res, "Department not found", 404);
    }
    return ApiResponse.success(res, department);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateDepartment = async (req: Request, res: Response) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!department) {
      return ApiResponse.error(res, "Department not found", 404);
    }
    return ApiResponse.success(res, department, "Department updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteDepartment = async (req: Request, res: Response) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!department) {
      return ApiResponse.error(res, "Department not found", 404);
    }
    return ApiResponse.success(res, null, "Department deactivated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getActiveDepartments = async (req: Request, res: Response) => {
  try {
    const departments = await Department.find({ isActive: true })
      .select("name code")
      .sort("name");
    return ApiResponse.success(res, departments);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
