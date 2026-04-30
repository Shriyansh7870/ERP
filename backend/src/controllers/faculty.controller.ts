import { Request, Response } from "express";
import User from "../models/User";
import Faculty from "../models/Faculty";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams, generateEmployeeId } from "../utils/helpers";

export const createFaculty = async (req: Request, res: Response) => {
  try {
    const {
      email, password, firstName, lastName, phone,
      department, designation, qualification, specialization,
      experience, dateOfBirth, gender, bloodGroup,
      joiningDate, address, salary, bankDetails,
    } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return ApiResponse.error(res, "Email already registered", 409);
    }

    const facultyCount = await Faculty.countDocuments();
    const employeeId = generateEmployeeId("FAC", facultyCount);

    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      role: "faculty",
    });

    const faculty = await Faculty.create({
      user: user._id,
      employeeId,
      department,
      designation,
      qualification,
      specialization,
      experience,
      dateOfBirth: new Date(dateOfBirth),
      gender,
      bloodGroup,
      joiningDate: new Date(joiningDate),
      address,
      salary,
      bankDetails,
    });

    const populated = await Faculty.findById(faculty._id)
      .populate("user", "email firstName lastName phone role")
      .populate("department", "name code");

    return ApiResponse.created(res, populated, "Faculty created successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllFaculty = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip, search } = getPaginationParams(req);
    const { department, designation } = req.query;

    const filter: any = { isActive: true };
    if (department) filter.department = department;
    if (designation) filter.designation = designation;

    if (search) {
      const users = await User.find({
        role: "faculty",
        $or: [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      }).select("_id");

      filter.$or = [
        { user: { $in: users.map((u) => u._id) } },
        { employeeId: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Faculty.countDocuments(filter);
    const facultyList = await Faculty.find(filter)
      .populate("user", "email firstName lastName phone avatar isActive")
      .populate("department", "name code")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, facultyList, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getFacultyById = async (req: Request, res: Response) => {
  try {
    const faculty = await Faculty.findById(req.params.id)
      .populate("user", "email firstName lastName phone avatar isActive lastLogin")
      .populate("department", "name code");

    if (!faculty) {
      return ApiResponse.error(res, "Faculty not found", 404);
    }
    return ApiResponse.success(res, faculty);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateFaculty = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, phone, ...facultyData } = req.body;

    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return ApiResponse.error(res, "Faculty not found", 404);
    }

    if (firstName || lastName || phone) {
      await User.findByIdAndUpdate(faculty.user, {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(phone && { phone }),
      });
    }

    const updated = await Faculty.findByIdAndUpdate(req.params.id, facultyData, {
      new: true,
      runValidators: true,
    })
      .populate("user", "email firstName lastName phone avatar")
      .populate("department", "name code");

    return ApiResponse.success(res, updated, "Faculty updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteFaculty = async (req: Request, res: Response) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return ApiResponse.error(res, "Faculty not found", 404);
    }

    faculty.isActive = false;
    await faculty.save();
    await User.findByIdAndUpdate(faculty.user, { isActive: false });

    return ApiResponse.success(res, null, "Faculty deactivated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getFacultyByDepartment = async (req: Request, res: Response) => {
  try {
    const facultyList = await Faculty.find({
      department: req.params.departmentId,
      isActive: true,
    })
      .populate("user", "firstName lastName email")
      .select("employeeId designation qualification");

    return ApiResponse.success(res, facultyList);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
