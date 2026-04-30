import { Request, Response } from "express";
import Inquiry from "../models/Inquiry";
import Admission from "../models/Admission";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

const generateInquiryNumber = async () => {
  const year = new Date().getFullYear();
  const count = await Inquiry.countDocuments();
  const padded = String(count + 1).padStart(5, "0");
  return `INQ${year}${padded}`;
};

const generateApplicationNumber = async (admissionType: string) => {
  const year = new Date().getFullYear();
  const prefix = admissionType === "third_party" ? "TP" : "DR";
  const count = await Admission.countDocuments({ admissionType });
  const padded = String(count + 1).padStart(5, "0");
  return `APP${prefix}${year}${padded}`;
};

const DIRECT_CATEGORIES = new Set([
  "direct",
  "walkin",
  "website",
  "student_referral",
  "alumni_referral",
]);

export const createInquiry = async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const userId = (req as any).user?._id;
    const inquiryNumber = body.inquiryNumber || (await generateInquiryNumber());

    const inquiry = await Inquiry.create({
      ...body,
      inquiryNumber,
      createdBy: userId,
    });

    const populated = await Inquiry.findById(inquiry._id)
      .populate("agency", "name code")
      .populate("referredBy", "firstName lastName email")
      .populate("programInterest", "name code")
      .populate("assignedTo", "firstName lastName email");

    return ApiResponse.created(res, populated, "Inquiry created");
  } catch (error: any) {
    if (error.code === 11000) {
      return ApiResponse.error(res, "Inquiry number already exists", 409);
    }
    return ApiResponse.error(res, error.message);
  }
};

export const getAllInquiries = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip, search } = getPaginationParams(req);
    const { status, source, agency, assignedTo } = req.query;

    const filter: any = {};
    if (status) filter.status = status;
    if (source) filter.source = source;
    if (agency) filter.agency = agency;
    if (assignedTo) filter.assignedTo = assignedTo;

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { inquiryNumber: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Inquiry.countDocuments(filter);
    const inquiries = await Inquiry.find(filter)
      .populate("agency", "name code")
      .populate("referredBy", "firstName lastName email")
      .populate("programInterest", "name code")
      .populate("assignedTo", "firstName lastName email")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, inquiries, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getInquiryById = async (req: Request, res: Response) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id)
      .populate("agency", "name code type")
      .populate("referredBy", "firstName lastName email role")
      .populate("programInterest", "name code")
      .populate("assignedTo", "firstName lastName email")
      .populate("convertedToAdmission", "applicationNumber status")
      .populate("followUps.by", "firstName lastName email");

    if (!inquiry) {
      return ApiResponse.error(res, "Inquiry not found", 404);
    }
    return ApiResponse.success(res, inquiry);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateInquiry = async (req: Request, res: Response) => {
  try {
    const updated = await Inquiry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("agency", "name code")
      .populate("referredBy", "firstName lastName email")
      .populate("programInterest", "name code")
      .populate("assignedTo", "firstName lastName email");

    if (!updated) {
      return ApiResponse.error(res, "Inquiry not found", 404);
    }
    return ApiResponse.success(res, updated, "Inquiry updated");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const addFollowUp = async (req: Request, res: Response) => {
  try {
    const { note, nextFollowUp } = req.body;
    const userId = (req as any).user?._id;

    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return ApiResponse.error(res, "Inquiry not found", 404);
    }

    inquiry.followUps.push({
      date: new Date(),
      note,
      by: userId,
      nextFollowUp: nextFollowUp ? new Date(nextFollowUp) : undefined,
    });

    if (inquiry.status === "new") {
      inquiry.status = "contacted";
    }

    await inquiry.save();

    const populated = await Inquiry.findById(inquiry._id)
      .populate("agency", "name code")
      .populate("referredBy", "firstName lastName email")
      .populate("programInterest", "name code")
      .populate("assignedTo", "firstName lastName email")
      .populate("followUps.by", "firstName lastName email");

    return ApiResponse.success(res, populated, "Follow-up added");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateInquiryStatus = async (req: Request, res: Response) => {
  try {
    const { status, closedReason } = req.body;
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status, closedReason },
      { new: true }
    )
      .populate("agency", "name code")
      .populate("programInterest", "name code");

    if (!inquiry) {
      return ApiResponse.error(res, "Inquiry not found", 404);
    }
    return ApiResponse.success(res, inquiry, "Status updated");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const convertToAdmission = async (req: Request, res: Response) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return ApiResponse.error(res, "Inquiry not found", 404);
    }
    if (inquiry.status === "converted") {
      return ApiResponse.error(res, "Inquiry already converted", 409);
    }

    const body = req.body;
    const sourceCategory = body.sourceCategory || "direct";
    const admissionType = DIRECT_CATEGORIES.has(sourceCategory) ? "direct" : "third_party";
    const applicationNumber =
      body.applicationNumber || (await generateApplicationNumber(admissionType));

    const admission = await Admission.create({
      ...body,
      applicationNumber,
      admissionType,
      sourceCategory,
      inquiryId: inquiry._id,
      firstName: body.firstName || inquiry.firstName,
      lastName: body.lastName || inquiry.lastName,
      email: body.email || inquiry.email,
      phone: body.phone || inquiry.phone,
      department: body.department || inquiry.programInterest,
      academicYear: body.academicYear || inquiry.academicYear,
      agency: body.agency || inquiry.agency,
      referredBy: body.referredBy || inquiry.referredBy,
      dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
      status: body.status || "applied",
    });

    inquiry.status = "converted";
    inquiry.convertedToAdmission = admission._id as any;
    await inquiry.save();

    const populated = await Admission.findById(admission._id)
      .populate("department", "name code")
      .populate("agency", "name code");

    return ApiResponse.created(
      res,
      { admission: populated, inquiry },
      "Inquiry converted to admission"
    );
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteInquiry = async (req: Request, res: Response) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) {
      return ApiResponse.error(res, "Inquiry not found", 404);
    }
    return ApiResponse.success(res, null, "Inquiry deleted");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getInquiryStats = async (_req: Request, res: Response) => {
  try {
    const total = await Inquiry.countDocuments();
    const byStatus = await Inquiry.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const bySource = await Inquiry.aggregate([
      { $group: { _id: "$source", count: { $sum: 1 } } },
    ]);
    const converted = await Inquiry.countDocuments({ status: "converted" });
    const conversionRate = total > 0 ? Math.round((converted / total) * 100) : 0;

    return ApiResponse.success(res, {
      total,
      byStatus,
      bySource,
      converted,
      conversionRate,
    });
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
