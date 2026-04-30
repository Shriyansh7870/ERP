import { Request, Response } from "express";
import Notice from "../models/Notice";
import { ApiResponse } from "../utils/apiResponse";
import { AuthRequest } from "../middleware/auth";
import { getPaginationParams } from "../utils/helpers";

export const createNotice = async (req: AuthRequest, res: Response) => {
  try {
    const notice = await Notice.create({
      ...req.body,
      author: req.user!._id,
    });
    return ApiResponse.created(res, notice, "Notice created successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllNotices = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip, search } = getPaginationParams(req);
    const { priority, department } = req.query;

    const filter: any = { isPublished: true };
    if (priority) filter.priority = priority;
    if (department) filter.department = department;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Notice.countDocuments(filter);
    const notices = await Notice.find(filter)
      .populate("author", "firstName lastName role")
      .populate("department", "name")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, notices, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getNoticeById = async (req: Request, res: Response) => {
  try {
    const notice = await Notice.findById(req.params.id)
      .populate("author", "firstName lastName role")
      .populate("department", "name");

    if (!notice) return ApiResponse.error(res, "Notice not found", 404);
    return ApiResponse.success(res, notice);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateNotice = async (req: Request, res: Response) => {
  try {
    const notice = await Notice.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!notice) return ApiResponse.error(res, "Notice not found", 404);
    return ApiResponse.success(res, notice, "Notice updated");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteNotice = async (req: Request, res: Response) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return ApiResponse.error(res, "Notice not found", 404);
    return ApiResponse.success(res, null, "Notice deleted");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
