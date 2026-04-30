import { Request, Response } from "express";
import Agency from "../models/Agency";
import Admission from "../models/Admission";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

const generateAgencyCode = async () => {
  const count = await Agency.countDocuments();
  const padded = String(count + 1).padStart(3, "0");
  return `AGY${padded}`;
};

export const createAgency = async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const userId = (req as any).user?._id;
    const code = body.code || (await generateAgencyCode());

    const agency = await Agency.create({
      ...body,
      code,
      createdBy: userId,
    });
    return ApiResponse.created(res, agency, "Agency created");
  } catch (error: any) {
    if (error.code === 11000) {
      return ApiResponse.error(res, "Agency code already exists", 409);
    }
    return ApiResponse.error(res, error.message);
  }
};

export const getAllAgencies = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip, search } = getPaginationParams(req);
    const { type, status } = req.query;

    const filter: any = {};
    if (type) filter.type = type;
    if (status) filter.status = status;

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
        { contactPerson: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Agency.countDocuments(filter);
    const agencies = await Agency.find(filter)
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    // Attach quick stats per agency
    const agencyIds = agencies.map((a) => a._id);
    const stats = await Admission.aggregate([
      { $match: { agency: { $in: agencyIds } } },
      { $group: { _id: "$agency", count: { $sum: 1 } } },
    ]);
    const statsMap = new Map(stats.map((s) => [String(s._id), s.count]));

    const enriched = agencies.map((a) => ({
      ...a.toObject(),
      admissionCount: statsMap.get(String(a._id)) || 0,
    }));

    return ApiResponse.paginated(res, enriched, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAgencyById = async (req: Request, res: Response) => {
  try {
    const agency = await Agency.findById(req.params.id).populate(
      "createdBy",
      "firstName lastName email"
    );
    if (!agency) {
      return ApiResponse.error(res, "Agency not found", 404);
    }

    const total = await Admission.countDocuments({ agency: agency._id });
    const accepted = await Admission.countDocuments({
      agency: agency._id,
      status: { $in: ["accepted", "enrolled"] },
    });
    const enrolled = await Admission.countDocuments({
      agency: agency._id,
      status: "enrolled",
    });
    const conversionRate = total > 0 ? Math.round((enrolled / total) * 100) : 0;

    return ApiResponse.success(res, {
      ...agency.toObject(),
      stats: { total, accepted, enrolled, conversionRate },
    });
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAgencyAdmissions = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { status } = req.query;

    const filter: any = { agency: req.params.id };
    if (status) filter.status = status;

    const total = await Admission.countDocuments(filter);
    const admissions = await Admission.find(filter)
      .populate("department", "name code")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, admissions, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateAgency = async (req: Request, res: Response) => {
  try {
    const updated = await Agency.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return ApiResponse.error(res, "Agency not found", 404);
    }
    return ApiResponse.success(res, updated, "Agency updated");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteAgency = async (req: Request, res: Response) => {
  try {
    const linked = await Admission.countDocuments({ agency: req.params.id });
    if (linked > 0) {
      return ApiResponse.error(
        res,
        `Cannot delete: ${linked} admissions linked to this agency. Set status to 'terminated' instead.`,
        400
      );
    }
    const agency = await Agency.findByIdAndDelete(req.params.id);
    if (!agency) {
      return ApiResponse.error(res, "Agency not found", 404);
    }
    return ApiResponse.success(res, null, "Agency deleted");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAgencyStats = async (_req: Request, res: Response) => {
  try {
    const total = await Agency.countDocuments();
    const byStatus = await Agency.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const byType = await Agency.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
    ]);

    const topAgencies = await Admission.aggregate([
      { $match: { agency: { $ne: null } } },
      { $group: { _id: "$agency", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "agencies",
          localField: "_id",
          foreignField: "_id",
          as: "agency",
        },
      },
      { $unwind: "$agency" },
      {
        $project: {
          _id: "$agency._id",
          name: "$agency.name",
          code: "$agency.code",
          count: 1,
        },
      },
    ]);

    return ApiResponse.success(res, { total, byStatus, byType, topAgencies });
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
