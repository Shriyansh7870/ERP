import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import Student from "../models/Student";
import Faculty from "../models/Faculty";
import Department from "../models/Department";
import Course from "../models/Course";
import { FeePayment, FeeStructure } from "../models/Fee";
import Attendance from "../models/Attendance";
import { Exam, ExamResult } from "../models/Exam";
import Notice from "../models/Notice";
import Leave from "../models/Leave";

export const getDashboardAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    // Basic counts
    const [
      totalStudents,
      totalFaculty,
      totalDepartments,
      totalCourses,
      activeStudents,
      activeFaculty,
    ] = await Promise.all([
      Student.countDocuments(),
      Faculty.countDocuments(),
      Department.countDocuments({ isActive: true }),
      Course.countDocuments({ isActive: true }),
      Student.countDocuments({ isActive: true }),
      Faculty.countDocuments({ isActive: true }),
    ]);

    // Students by department
    const studentsByDepartment = await Student.aggregate([
      {
        $lookup: {
          from: "departments",
          localField: "department",
          foreignField: "_id",
          as: "dept",
        },
      },
      { $unwind: "$dept" },
      {
        $group: {
          _id: "$department",
          name: { $first: "$dept.code" },
          fullName: { $first: "$dept.name" },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Students by gender
    const studentsByGender = await Student.aggregate([
      {
        $group: {
          _id: "$gender",
          count: { $sum: 1 },
        },
      },
    ]);

    // Fee collection stats
    const feeStats = await FeePayment.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$totalAmount" },
          amountPaid: { $sum: "$amountPaid" },
          balance: { $sum: "$balanceAmount" },
        },
      },
    ]);

    let totalCollected = 0;
    let totalPending = 0;
    let totalFeeStudents = 0;
    const feeByStatus: Record<string, number> = {};

    feeStats.forEach((s: any) => {
      totalCollected += s.amountPaid;
      totalPending += s.balance;
      totalFeeStudents += s.count;
      feeByStatus[s._id] = s.count;
    });

    // Fee collection by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const feeByMonth = await FeePayment.aggregate([
      {
        $match: {
          paymentDate: { $gte: sixMonthsAgo },
          status: { $in: ["paid", "partial"] },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$paymentDate" },
            month: { $month: "$paymentDate" },
          },
          collected: { $sum: "$amountPaid" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Attendance stats (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const attendanceStats = await Attendance.aggregate([
      { $match: { date: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    let attendanceTotal = 0;
    let attendancePresent = 0;
    let attendanceLate = 0;
    let attendanceAbsent = 0;

    attendanceStats.forEach((s: any) => {
      attendanceTotal += s.count;
      if (s._id === "present") attendancePresent = s.count;
      if (s._id === "late") attendanceLate = s.count;
      if (s._id === "absent") attendanceAbsent = s.count;
    });

    // Attendance by day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const attendanceByDay = await Attendance.aggregate([
      { $match: { date: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            status: "$status",
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]);

    // Exam performance
    const examPerformance = await ExamResult.aggregate([
      {
        $lookup: {
          from: "exams",
          localField: "exam",
          foreignField: "_id",
          as: "examData",
        },
      },
      { $unwind: "$examData" },
      {
        $group: {
          _id: "$exam",
          examName: { $first: "$examData.name" },
          examType: { $first: "$examData.type" },
          totalMarks: { $first: "$examData.totalMarks" },
          passingMarks: { $first: "$examData.passingMarks" },
          avgMarks: { $avg: "$marksObtained" },
          maxMarks: { $max: "$marksObtained" },
          minMarks: { $min: "$marksObtained" },
          totalStudents: { $sum: 1 },
          passedStudents: {
            $sum: {
              $cond: [{ $gte: ["$marksObtained", "$examData.passingMarks"] }, 1, 0],
            },
          },
        },
      },
    ]);

    // Recent notices
    const recentNotices = await Notice.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("author", "firstName lastName role");

    // Leave stats
    const leaveStats = await Leave.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    // Faculty by department
    const facultyByDepartment = await Faculty.aggregate([
      {
        $lookup: {
          from: "departments",
          localField: "department",
          foreignField: "_id",
          as: "dept",
        },
      },
      { $unwind: "$dept" },
      {
        $group: {
          _id: "$department",
          name: { $first: "$dept.code" },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Students by semester
    const studentsBySemester = await Student.aggregate([
      {
        $group: {
          _id: "$currentSemester",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalStudents,
          totalFaculty,
          totalDepartments,
          totalCourses,
          activeStudents,
          activeFaculty,
          totalCollected,
          totalPending,
          attendanceRate: attendanceTotal > 0
            ? Math.round(((attendancePresent + attendanceLate) / attendanceTotal) * 100)
            : 0,
        },
        studentsByDepartment,
        studentsByGender,
        studentsBySemester,
        facultyByDepartment,
        feeCollection: {
          totalCollected,
          totalPending,
          totalFeeStudents,
          feeByStatus,
          feeByMonth,
        },
        attendance: {
          total: attendanceTotal,
          present: attendancePresent,
          absent: attendanceAbsent,
          late: attendanceLate,
          byDay: attendanceByDay,
        },
        examPerformance,
        recentNotices,
        leaveStats,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
