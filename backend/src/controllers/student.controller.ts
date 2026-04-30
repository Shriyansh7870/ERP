import { Request, Response } from "express";
import User from "../models/User";
import Student from "../models/Student";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams, generateEnrollmentNumber } from "../utils/helpers";

export const createStudent = async (req: Request, res: Response) => {
  try {
    const {
      email, password, firstName, lastName, phone,
      department, currentSemester, batch, admissionDate,
      dateOfBirth, gender, bloodGroup, address, guardian,
      previousEducation,
    } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return ApiResponse.error(res, "Email already registered", 409);
    }

    const studentCount = await Student.countDocuments();
    const enrollmentNumber = generateEnrollmentNumber("STU", studentCount);

    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      role: "student",
    });

    const student = await Student.create({
      user: user._id,
      enrollmentNumber,
      department,
      currentSemester,
      batch,
      admissionDate: new Date(admissionDate),
      dateOfBirth: new Date(dateOfBirth),
      gender,
      bloodGroup,
      address,
      guardian,
      previousEducation,
    });

    const populated = await Student.findById(student._id)
      .populate("user", "email firstName lastName phone role")
      .populate("department", "name code");

    return ApiResponse.created(res, populated, "Student created successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllStudents = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip, search } = getPaginationParams(req);
    const { department, semester, batch } = req.query;

    const filter: any = { isActive: true };
    if (department) filter.department = department;
    if (semester) filter.currentSemester = parseInt(semester as string);
    if (batch) filter.batch = batch;

    if (search) {
      const users = await User.find({
        role: "student",
        $or: [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      }).select("_id");

      filter.$or = [
        { user: { $in: users.map((u) => u._id) } },
        { enrollmentNumber: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Student.countDocuments(filter);
    const students = await Student.find(filter)
      .populate("user", "email firstName lastName phone avatar isActive")
      .populate("department", "name code")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, students, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getStudentById = async (req: Request, res: Response) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate("user", "email firstName lastName phone avatar isActive lastLogin")
      .populate("department", "name code")
      .populate("parentUser", "email firstName lastName phone");

    if (!student) {
      return ApiResponse.error(res, "Student not found", 404);
    }
    return ApiResponse.success(res, student);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateStudent = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, phone, ...studentData } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      return ApiResponse.error(res, "Student not found", 404);
    }

    if (firstName || lastName || phone) {
      await User.findByIdAndUpdate(student.user, {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(phone && { phone }),
      });
    }

    const updated = await Student.findByIdAndUpdate(req.params.id, studentData, {
      new: true,
      runValidators: true,
    })
      .populate("user", "email firstName lastName phone avatar")
      .populate("department", "name code");

    return ApiResponse.success(res, updated, "Student updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteStudent = async (req: Request, res: Response) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return ApiResponse.error(res, "Student not found", 404);
    }

    student.isActive = false;
    await student.save();
    await User.findByIdAndUpdate(student.user, { isActive: false });

    return ApiResponse.success(res, null, "Student deactivated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getStudentsByDepartment = async (req: Request, res: Response) => {
  try {
    const students = await Student.find({
      department: req.params.departmentId,
      isActive: true,
    })
      .populate("user", "firstName lastName email")
      .select("enrollmentNumber currentSemester batch");

    return ApiResponse.success(res, students);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
