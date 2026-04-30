import { Request, Response } from "express";
import Attendance from "../models/Attendance";
import { ApiResponse } from "../utils/apiResponse";
import { AuthRequest } from "../middleware/auth";
import { getPaginationParams } from "../utils/helpers";

export const markAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const { courseId, date, records } = req.body;
    // records: [{ studentId, status, remarks }]

    const attendanceOps = records.map((record: any) => ({
      updateOne: {
        filter: { student: record.studentId, course: courseId, date: new Date(date) },
        update: {
          $set: {
            student: record.studentId,
            course: courseId,
            faculty: req.body.facultyId,
            date: new Date(date),
            status: record.status,
            remarks: record.remarks,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(attendanceOps);
    return ApiResponse.success(res, null, "Attendance marked successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAttendanceByCourse = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;
    const { date, startDate, endDate } = req.query;

    const filter: any = { course: courseId };
    if (date) {
      filter.date = new Date(date as string);
    } else if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string),
      };
    }

    const attendance = await Attendance.find(filter)
      .populate({
        path: "student",
        populate: { path: "user", select: "firstName lastName" },
        select: "enrollmentNumber",
      })
      .sort("date");

    return ApiResponse.success(res, attendance);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getStudentAttendance = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    const { courseId, startDate, endDate } = req.query;

    const filter: any = { student: studentId };
    if (courseId) filter.course = courseId;
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string),
      };
    }

    const attendance = await Attendance.find(filter)
      .populate("course", "name code")
      .sort("-date");

    // Calculate summary
    const total = attendance.length;
    const present = attendance.filter((a) => a.status === "present").length;
    const absent = attendance.filter((a) => a.status === "absent").length;
    const late = attendance.filter((a) => a.status === "late").length;

    return ApiResponse.success(res, {
      records: attendance,
      summary: {
        total,
        present,
        absent,
        late,
        percentage: total > 0 ? ((present + late) / total) * 100 : 0,
      },
    });
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
