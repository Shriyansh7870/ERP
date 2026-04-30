import { Request, Response } from "express";
import { Hostel, HostelRoom } from "../models/Hostel";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

// Hostels
export const createHostel = async (req: Request, res: Response) => {
  try {
    const hostel = await Hostel.create(req.body);
    return ApiResponse.created(res, hostel, "Hostel created successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllHostels = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { type, search } = req.query;

    const filter: any = {};
    if (type) filter.type = type;
    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const total = await Hostel.countDocuments(filter);
    const hostels = await Hostel.find(filter)
      .populate("warden", "firstName lastName email")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, hostels, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getHostelById = async (req: Request, res: Response) => {
  try {
    const hostel = await Hostel.findById(req.params.id)
      .populate("warden", "firstName lastName email phone");
    if (!hostel) return ApiResponse.error(res, "Hostel not found", 404);
    return ApiResponse.success(res, hostel);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateHostel = async (req: Request, res: Response) => {
  try {
    const hostel = await Hostel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!hostel) return ApiResponse.error(res, "Hostel not found", 404);
    return ApiResponse.success(res, hostel, "Hostel updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteHostel = async (req: Request, res: Response) => {
  try {
    const hostel = await Hostel.findByIdAndDelete(req.params.id);
    if (!hostel) return ApiResponse.error(res, "Hostel not found", 404);
    await HostelRoom.deleteMany({ hostel: req.params.id });
    return ApiResponse.success(res, null, "Hostel deleted successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

// Rooms
export const createRoom = async (req: Request, res: Response) => {
  try {
    const room = await HostelRoom.create(req.body);
    return ApiResponse.created(res, room, "Room created successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getRoomsByHostel = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { type, isAvailable } = req.query;

    const filter: any = { hostel: req.params.hostelId };
    if (type) filter.type = type;
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === "true";

    const total = await HostelRoom.countDocuments(filter);
    const rooms = await HostelRoom.find(filter)
      .populate("occupants", "enrollmentNumber user")
      .skip(skip)
      .limit(limit)
      .sort("floor roomNumber");

    return ApiResponse.paginated(res, rooms, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateRoom = async (req: Request, res: Response) => {
  try {
    const room = await HostelRoom.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!room) return ApiResponse.error(res, "Room not found", 404);
    return ApiResponse.success(res, room, "Room updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteRoom = async (req: Request, res: Response) => {
  try {
    const room = await HostelRoom.findByIdAndDelete(req.params.id);
    if (!room) return ApiResponse.error(res, "Room not found", 404);
    return ApiResponse.success(res, null, "Room deleted successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
