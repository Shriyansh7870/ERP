import { Request, Response } from "express";
import Leave from "../models/Leave";
import { ApiResponse } from "../utils/apiResponse";
import { AuthRequest } from "../middleware/auth";
import { getPaginationParams } from "../utils/helpers";

export const applyLeave = async (req: AuthRequest, res: Response) => {
  try {
    const startDate = new Date(req.body.startDate);
    const endDate = new Date(req.body.endDate);
    const totalDays = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    const leave = await Leave.create({
      ...req.body,
      startDate,
      endDate,
      totalDays,
    });

    return ApiResponse.created(res, leave, "Leave application submitted");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllLeaves = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { status, applicantModel } = req.query;

    const filter: any = {};
    if (status) filter.status = status;
    if (applicantModel) filter.applicantModel = applicantModel;

    const total = await Leave.countDocuments(filter);
    const leaves = await Leave.find(filter)
      .populate("applicant")
      .populate("approvedBy", "firstName lastName")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, leaves, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getLeaveById = async (req: Request, res: Response) => {
  try {
    const leave = await Leave.findById(req.params.id)
      .populate("applicant")
      .populate("approvedBy", "firstName lastName");

    if (!leave) return ApiResponse.error(res, "Leave not found", 404);
    return ApiResponse.success(res, leave);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateLeaveStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { status, approvalRemarks } = req.body;

    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      {
        status,
        approvalRemarks,
        approvedBy: req.user!._id,
      },
      { new: true, runValidators: true }
    );

    if (!leave) return ApiResponse.error(res, "Leave not found", 404);
    return ApiResponse.success(res, leave, `Leave ${status}`);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getMyLeaves = async (req: Request, res: Response) => {
  try {
    const { applicantId } = req.params;
    const leaves = await Leave.find({ applicant: applicantId })
      .populate("approvedBy", "firstName lastName")
      .sort("-createdAt");

    return ApiResponse.success(res, leaves);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
