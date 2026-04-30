import { Request, Response } from "express";
import { FeeStructure, FeePayment } from "../models/Fee";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

// Fee Structure
export const createFeeStructure = async (req: Request, res: Response) => {
  try {
    const totalAmount = req.body.components.reduce(
      (sum: number, c: any) => sum + c.amount, 0
    );
    const feeStructure = await FeeStructure.create({
      ...req.body,
      totalAmount,
    });
    return ApiResponse.created(res, feeStructure, "Fee structure created");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllFeeStructures = async (req: Request, res: Response) => {
  try {
    const { department, semester, academicYear } = req.query;
    const filter: any = {};
    if (department) filter.department = department;
    if (semester) filter.semester = parseInt(semester as string);
    if (academicYear) filter.academicYear = academicYear;

    const feeStructures = await FeeStructure.find(filter)
      .populate("department", "name code")
      .sort("-createdAt");

    return ApiResponse.success(res, feeStructures);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateFeeStructure = async (req: Request, res: Response) => {
  try {
    if (req.body.components) {
      req.body.totalAmount = req.body.components.reduce(
        (sum: number, c: any) => sum + c.amount, 0
      );
    }
    const feeStructure = await FeeStructure.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!feeStructure) return ApiResponse.error(res, "Fee structure not found", 404);
    return ApiResponse.success(res, feeStructure, "Fee structure updated");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

// Payments
export const createPayment = async (req: Request, res: Response) => {
  try {
    const feeStructure = await FeeStructure.findById(req.body.feeStructure);
    if (!feeStructure) return ApiResponse.error(res, "Fee structure not found", 404);

    const existingPayment = await FeePayment.findOne({
      student: req.body.student,
      feeStructure: req.body.feeStructure,
    });

    if (existingPayment) {
      existingPayment.amountPaid += req.body.amountPaid;
      existingPayment.balanceAmount = existingPayment.totalAmount - existingPayment.amountPaid;
      existingPayment.status = existingPayment.balanceAmount <= 0 ? "paid" : "partial";
      existingPayment.paymentMethod = req.body.paymentMethod;
      existingPayment.transactionId = req.body.transactionId;
      existingPayment.paymentDate = new Date();
      existingPayment.receiptNumber = `RCP${Date.now()}`;
      await existingPayment.save();
      return ApiResponse.success(res, existingPayment, "Payment recorded");
    }

    const payment = await FeePayment.create({
      ...req.body,
      totalAmount: feeStructure.totalAmount,
      balanceAmount: feeStructure.totalAmount - req.body.amountPaid,
      status: req.body.amountPaid >= feeStructure.totalAmount ? "paid" : "partial",
      paymentDate: new Date(),
      receiptNumber: `RCP${Date.now()}`,
    });

    return ApiResponse.created(res, payment, "Payment recorded");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getStudentPayments = async (req: Request, res: Response) => {
  try {
    const payments = await FeePayment.find({ student: req.params.studentId })
      .populate({
        path: "feeStructure",
        populate: { path: "department", select: "name code" },
      })
      .sort("-createdAt");

    return ApiResponse.success(res, payments);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllPayments = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { status } = req.query;

    const filter: any = {};
    if (status) filter.status = status;

    const total = await FeePayment.countDocuments(filter);
    const payments = await FeePayment.find(filter)
      .populate({
        path: "student",
        populate: { path: "user", select: "firstName lastName" },
        select: "enrollmentNumber",
      })
      .populate("feeStructure", "name academicYear")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, payments, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getFeeSummary = async (req: Request, res: Response) => {
  try {
    const summary = await FeePayment.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$totalAmount" },
          totalPaid: { $sum: "$amountPaid" },
          totalBalance: { $sum: "$balanceAmount" },
        },
      },
    ]);

    return ApiResponse.success(res, summary);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
