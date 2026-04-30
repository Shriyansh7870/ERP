import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { ApiResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";
import { AuthRequest } from "../middleware/auth";

const generateTokens = (userId: string, role: string) => {
  const accessToken = jwt.sign(
    { userId, role },
    process.env.JWT_ACCESS_SECRET as string,
    { expiresIn: (process.env.JWT_ACCESS_EXPIRY || "15m") as any }
  );

  const refreshToken = jwt.sign(
    { userId, role },
    process.env.JWT_REFRESH_SECRET as string,
    { expiresIn: (process.env.JWT_REFRESH_EXPIRY || "7d") as any }
  );

  return { accessToken, refreshToken };
};

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, phone, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return ApiResponse.error(res, "Email already registered", 409);
    }

    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      role,
    });

    const { accessToken, refreshToken } = generateTokens(
      String(user._id),
      user.role
    );

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie("accessToken", accessToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return ApiResponse.created(res, {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      accessToken,
    }, "User registered successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return ApiResponse.error(res, "Invalid email or password", 401);
    }

    if (!user.isActive) {
      return ApiResponse.error(res, "Account is deactivated", 403);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return ApiResponse.error(res, "Invalid email or password", 401);
    }

    const { accessToken, refreshToken } = generateTokens(
      String(user._id),
      user.role
    );

    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    res.cookie("accessToken", accessToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return ApiResponse.success(res, {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      accessToken,
    }, "Login successful");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const token = req.cookies?.refreshToken || req.body.refreshToken;
    if (!token) {
      return ApiResponse.error(res, "Refresh token required", 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET as string) as {
      userId: string;
      role: string;
    };

    const user = await User.findById(decoded.userId).select("+refreshToken");
    if (!user || user.refreshToken !== token) {
      return ApiResponse.error(res, "Invalid refresh token", 401);
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(
      String(user._id),
      user.role
    );

    user.refreshToken = newRefreshToken;
    await user.save();

    res.cookie("accessToken", accessToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return ApiResponse.success(res, { accessToken }, "Token refreshed");
  } catch (error: any) {
    return ApiResponse.error(res, "Invalid refresh token", 401);
  }
};

export const logout = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    }

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return ApiResponse.success(res, null, "Logged out successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    return ApiResponse.success(res, {
      user: {
        id: req.user!._id,
        email: req.user!.email,
        firstName: req.user!.firstName,
        lastName: req.user!.lastName,
        role: req.user!.role,
        phone: req.user!.phone,
        avatar: req.user!.avatar,
      },
    });
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user!._id).select("+password");
    if (!user) {
      return ApiResponse.error(res, "User not found", 404);
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return ApiResponse.error(res, "Current password is incorrect", 400);
    }

    user.password = newPassword;
    await user.save();

    return ApiResponse.success(res, null, "Password changed successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const { role, isActive, search } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const filter: any = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === "true";
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select("-refreshToken")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, users, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

// Admin: create a user without logging them in
export const createUser = async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, phone, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return ApiResponse.error(res, "Email already registered", 409);
    }

    const user = await User.create({
      email,
      password: password || "Password@123",
      firstName,
      lastName,
      phone,
      role: role || "student",
    });

    return ApiResponse.created(
      res,
      {
        _id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        phone: user.phone,
        isActive: user.isActive,
      },
      "User created successfully"
    );
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

// Admin: update user details
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, phone, role, email } = req.body;
    const updateData: any = {};

    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (phone !== undefined) updateData.phone = phone;
    if (role) updateData.role = role;
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (existingUser) {
        return ApiResponse.error(res, "Email already in use by another user", 409);
      }
      updateData.email = email;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).select("-refreshToken");

    if (!user) return ApiResponse.error(res, "User not found", 404);
    return ApiResponse.success(res, user, "User updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

// Admin: delete user
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return ApiResponse.error(res, "User not found", 404);
    return ApiResponse.success(res, null, "User deleted successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

// Admin: reset user password
export const resetUserPassword = async (req: Request, res: Response) => {
  try {
    const { newPassword } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return ApiResponse.error(res, "User not found", 404);

    user.password = newPassword || "Password@123";
    await user.save();

    return ApiResponse.success(res, null, "Password reset successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const toggleUserStatus = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return ApiResponse.error(res, "User not found", 404);
    }

    user.isActive = !user.isActive;
    await user.save();

    return ApiResponse.success(res, { isActive: user.isActive }, `User ${user.isActive ? "activated" : "deactivated"}`);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
