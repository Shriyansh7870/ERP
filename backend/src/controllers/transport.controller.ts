import { Request, Response } from "express";
import { TransportRoute, TransportAllocation } from "../models/Transport";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

// Routes
export const createRoute = async (req: Request, res: Response) => {
  try {
    const route = await TransportRoute.create(req.body);
    return ApiResponse.created(res, route, "Route created successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllRoutes = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { search, isActive } = req.query;

    const filter: any = {};
    if (isActive !== undefined) filter.isActive = isActive === "true";
    if (search) {
      filter.$or = [
        { routeName: { $regex: search, $options: "i" } },
        { routeNumber: { $regex: search, $options: "i" } },
      ];
    }

    const total = await TransportRoute.countDocuments(filter);
    const routes = await TransportRoute.find(filter)
      .skip(skip)
      .limit(limit)
      .sort("routeNumber");

    return ApiResponse.paginated(res, routes, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getRouteById = async (req: Request, res: Response) => {
  try {
    const route = await TransportRoute.findById(req.params.id);
    if (!route) return ApiResponse.error(res, "Route not found", 404);
    return ApiResponse.success(res, route);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateRoute = async (req: Request, res: Response) => {
  try {
    const route = await TransportRoute.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!route) return ApiResponse.error(res, "Route not found", 404);
    return ApiResponse.success(res, route, "Route updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteRoute = async (req: Request, res: Response) => {
  try {
    const route = await TransportRoute.findByIdAndDelete(req.params.id);
    if (!route) return ApiResponse.error(res, "Route not found", 404);
    await TransportAllocation.deleteMany({ route: req.params.id });
    return ApiResponse.success(res, null, "Route deleted successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

// Allocations
export const allocateStudent = async (req: Request, res: Response) => {
  try {
    const allocation = await TransportAllocation.create(req.body);
    return ApiResponse.created(res, allocation, "Student allocated to route");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllocations = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { route, academicYear } = req.query;

    const filter: any = {};
    if (route) filter.route = route;
    if (academicYear) filter.academicYear = academicYear;

    const total = await TransportAllocation.countDocuments(filter);
    const allocations = await TransportAllocation.find(filter)
      .populate({
        path: "student",
        populate: { path: "user", select: "firstName lastName" },
        select: "enrollmentNumber",
      })
      .populate("route", "routeName routeNumber")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, allocations, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteAllocation = async (req: Request, res: Response) => {
  try {
    const alloc = await TransportAllocation.findByIdAndDelete(req.params.id);
    if (!alloc) return ApiResponse.error(res, "Allocation not found", 404);
    return ApiResponse.success(res, null, "Allocation removed");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
