import { Request, Response } from "express";
import Admission from "../models/Admission";
import Inquiry from "../models/Inquiry";
import User from "../models/User";
import Student from "../models/Student";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams, generateEnrollmentNumber } from "../utils/helpers";

const DIRECT_CATEGORIES = new Set([
  "direct",
  "walkin",
  "website",
  "student_referral",
  "alumni_referral",
]);

const generateApplicationNumber = async (admissionType: string) => {
  const year = new Date().getFullYear();
  const prefix = admissionType === "third_party" ? "TP" : "DR";
  const count = await Admission.countDocuments({ admissionType });
  const padded = String(count + 1).padStart(5, "0");
  return `APP${prefix}${year}${padded}`;
};

export const createAdmission = async (req: Request, res: Response) => {
  try {
    const body = req.body;
    let admissionType = body.admissionType || "direct";
    if (body.sourceCategory) {
      admissionType = DIRECT_CATEGORIES.has(body.sourceCategory) ? "direct" : "third_party";
    }

    const applicationNumber =
      body.applicationNumber || (await generateApplicationNumber(admissionType));

    const admission = await Admission.create({
      ...body,
      admissionType,
      applicationNumber,
      dateOfBirth: new Date(body.dateOfBirth),
      status: body.status || "applied",
    });

    const populated = await Admission.findById(admission._id)
      .populate("department", "name code")
      .populate("agency", "name code")
      .populate("referredBy", "firstName lastName email");
    return ApiResponse.created(res, populated, "Admission application created");
  } catch (error: any) {
    if (error.code === 11000) {
      return ApiResponse.error(res, "Application number already exists", 409);
    }
    return ApiResponse.error(res, error.message);
  }
};

export const getAllAdmissions = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip, search } = getPaginationParams(req);
    const {
      status,
      admissionType,
      department,
      academicYear,
      sourceCategory,
      agency,
      referredBy,
    } = req.query;

    const filter: any = {};
    if (status) filter.status = status;
    if (admissionType) filter.admissionType = admissionType;
    if (department) filter.department = department;
    if (academicYear) filter.academicYear = academicYear;
    if (sourceCategory) filter.sourceCategory = sourceCategory;
    if (agency) filter.agency = agency;
    if (referredBy) filter.referredBy = referredBy;

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { applicationNumber: { $regex: search, $options: "i" } },
        { referenceId: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Admission.countDocuments(filter);
    const admissions = await Admission.find(filter)
      .populate("department", "name code")
      .populate("reviewedBy", "firstName lastName email")
      .populate("agency", "name code type")
      .populate("referredBy", "firstName lastName email role")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, admissions, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAdmissionById = async (req: Request, res: Response) => {
  try {
    const admission = await Admission.findById(req.params.id)
      .populate("department", "name code")
      .populate("reviewedBy", "firstName lastName email")
      .populate("enrolledStudent", "enrollmentNumber")
      .populate("agency", "name code type contactPerson")
      .populate("referredBy", "firstName lastName email role")
      .populate("counsellor", "firstName lastName email")
      .populate("inquiryId", "inquiryNumber status");

    if (!admission) {
      return ApiResponse.error(res, "Admission not found", 404);
    }
    return ApiResponse.success(res, admission);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateAdmission = async (req: Request, res: Response) => {
  try {
    const updated = await Admission.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("department", "name code");

    if (!updated) {
      return ApiResponse.error(res, "Admission not found", 404);
    }
    return ApiResponse.success(res, updated, "Admission updated");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateAdmissionStatus = async (req: Request, res: Response) => {
  try {
    const { status, remarks } = req.body;
    const userId = (req as any).user?._id;

    const admission = await Admission.findByIdAndUpdate(
      req.params.id,
      {
        status,
        remarks,
        reviewedBy: userId,
      },
      { new: true }
    ).populate("department", "name code");

    if (!admission) {
      return ApiResponse.error(res, "Admission not found", 404);
    }
    return ApiResponse.success(res, admission, "Status updated");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteAdmission = async (req: Request, res: Response) => {
  try {
    const admission = await Admission.findByIdAndDelete(req.params.id);
    if (!admission) {
      return ApiResponse.error(res, "Admission not found", 404);
    }
    return ApiResponse.success(res, null, "Admission deleted");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const convertToStudent = async (req: Request, res: Response) => {
  try {
    const { password, currentSemester, batch } = req.body;

    const admission = await Admission.findById(req.params.id);
    if (!admission) {
      return ApiResponse.error(res, "Admission not found", 404);
    }

    if (admission.status !== "accepted") {
      return ApiResponse.error(
        res,
        "Only accepted admissions can be enrolled",
        400
      );
    }

    if (admission.enrolledStudent) {
      return ApiResponse.error(res, "Already enrolled as student", 409);
    }

    const existingUser = await User.findOne({ email: admission.email });
    if (existingUser) {
      return ApiResponse.error(res, "Email already registered as user", 409);
    }

    const user = await User.create({
      email: admission.email,
      password: password || "Student@123",
      firstName: admission.firstName,
      lastName: admission.lastName,
      phone: admission.phone,
      role: "student",
    });

    const studentCount = await Student.countDocuments();
    const enrollmentNumber = generateEnrollmentNumber("STU", studentCount);

    const student = await Student.create({
      user: user._id,
      enrollmentNumber,
      department: admission.department,
      currentSemester: currentSemester || 1,
      batch: batch || admission.batch || admission.academicYear,
      admissionDate: new Date(),
      dateOfBirth: admission.dateOfBirth,
      gender: admission.gender,
      address: admission.address,
      guardian: admission.guardian,
      previousEducation: admission.previousEducation,
    });

    admission.status = "enrolled";
    admission.enrolledStudent = student._id as any;
    await admission.save();

    const populated = await Student.findById(student._id)
      .populate("user", "email firstName lastName phone role")
      .populate("department", "name code");

    return ApiResponse.created(
      res,
      { admission, student: populated },
      "Admission enrolled and student created"
    );
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAdmissionStats = async (_req: Request, res: Response) => {
  try {
    const total = await Admission.countDocuments();
    const byStatus = await Admission.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const byType = await Admission.aggregate([
      { $group: { _id: "$admissionType", count: { $sum: 1 } } },
    ]);
    const bySource = await Admission.aggregate([
      { $match: { sourceCategory: { $ne: null } } },
      { $group: { _id: "$sourceCategory", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const byAgency = await Admission.aggregate([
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

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const thisMonth = await Admission.countDocuments({ createdAt: { $gte: startOfMonth } });

    return ApiResponse.success(res, { total, byStatus, byType, bySource, byAgency, thisMonth });
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAdmissionFunnel = async (_req: Request, res: Response) => {
  try {
    const inquiries = await Inquiry.countDocuments();
    const applied = await Admission.countDocuments({ status: "applied" });
    const underReview = await Admission.countDocuments({ status: "under_review" });
    const accepted = await Admission.countDocuments({ status: "accepted" });
    const enrolled = await Admission.countDocuments({ status: "enrolled" });
    const totalAdmissions = await Admission.countDocuments();

    return ApiResponse.success(res, {
      stages: [
        { stage: "Inquiries", count: inquiries },
        { stage: "Applied", count: applied + underReview + accepted + enrolled },
        { stage: "Under Review", count: underReview + accepted + enrolled },
        { stage: "Accepted", count: accepted + enrolled },
        { stage: "Enrolled", count: enrolled },
      ],
      totals: { inquiries, applied, underReview, accepted, enrolled, totalAdmissions },
    });
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
