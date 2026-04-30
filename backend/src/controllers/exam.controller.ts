import { Request, Response } from "express";
import { Exam, ExamResult } from "../models/Exam";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

export const createExam = async (req: Request, res: Response) => {
  try {
    const exam = await Exam.create(req.body);
    return ApiResponse.created(res, exam, "Exam created successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllExams = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { department, semester, type } = req.query;

    const filter: any = {};
    if (department) filter.department = department;
    if (semester) filter.semester = parseInt(semester as string);
    if (type) filter.type = type;

    const total = await Exam.countDocuments(filter);
    const exams = await Exam.find(filter)
      .populate("course", "name code")
      .populate("department", "name code")
      .skip(skip)
      .limit(limit)
      .sort("-date");

    return ApiResponse.paginated(res, exams, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getExamById = async (req: Request, res: Response) => {
  try {
    const exam = await Exam.findById(req.params.id)
      .populate("course", "name code")
      .populate("department", "name code");

    if (!exam) return ApiResponse.error(res, "Exam not found", 404);
    return ApiResponse.success(res, exam);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateExam = async (req: Request, res: Response) => {
  try {
    const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!exam) return ApiResponse.error(res, "Exam not found", 404);
    return ApiResponse.success(res, exam, "Exam updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteExam = async (req: Request, res: Response) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);
    if (!exam) return ApiResponse.error(res, "Exam not found", 404);
    await ExamResult.deleteMany({ exam: req.params.id });
    return ApiResponse.success(res, null, "Exam deleted successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

// Results
export const addResults = async (req: Request, res: Response) => {
  try {
    const { examId, results } = req.body;
    // results: [{ studentId, marksObtained, grade, remarks }]

    const resultOps = results.map((r: any) => ({
      updateOne: {
        filter: { exam: examId, student: r.studentId },
        update: {
          $set: {
            exam: examId,
            student: r.studentId,
            marksObtained: r.marksObtained,
            grade: r.grade,
            remarks: r.remarks,
          },
        },
        upsert: true,
      },
    }));

    await ExamResult.bulkWrite(resultOps);
    return ApiResponse.success(res, null, "Results added successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getResultsByExam = async (req: Request, res: Response) => {
  try {
    const results = await ExamResult.find({ exam: req.params.examId })
      .populate({
        path: "student",
        populate: { path: "user", select: "firstName lastName" },
        select: "enrollmentNumber",
      })
      .populate("exam", "name totalMarks passingMarks");

    return ApiResponse.success(res, results);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getStudentResults = async (req: Request, res: Response) => {
  try {
    const results = await ExamResult.find({ student: req.params.studentId })
      .populate({
        path: "exam",
        populate: { path: "course", select: "name code credits" },
        select: "name type totalMarks passingMarks date",
      })
      .sort("-createdAt");

    return ApiResponse.success(res, results);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const publishResults = async (req: Request, res: Response) => {
  try {
    await ExamResult.updateMany(
      { exam: req.params.examId },
      { isPublished: true }
    );
    await Exam.findByIdAndUpdate(req.params.examId, { isPublished: true });
    return ApiResponse.success(res, null, "Results published successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
