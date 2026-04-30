import { Request, Response } from "express";
import Event from "../models/Event";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

export const createEvent = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id;
    const event = await Event.create({
      ...req.body,
      startDate: new Date(req.body.startDate),
      endDate: new Date(req.body.endDate),
      registrationDeadline: req.body.registrationDeadline
        ? new Date(req.body.registrationDeadline)
        : undefined,
      createdBy: userId,
    });
    const populated = await Event.findById(event._id).populate("department", "name code");
    return ApiResponse.created(res, populated, "Event created");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllEvents = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip, search } = getPaginationParams(req);
    const { type, status, department } = req.query;

    const filter: any = {};
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (department) filter.department = department;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { organizer: { $regex: search, $options: "i" } },
        { venue: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Event.countDocuments(filter);
    const events = await Event.find(filter)
      .populate("department", "name code")
      .populate("createdBy", "firstName lastName")
      .skip(skip)
      .limit(limit)
      .sort("-startDate");

    return ApiResponse.paginated(res, events, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getEventById = async (req: Request, res: Response) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("department", "name code")
      .populate("createdBy", "firstName lastName")
      .populate("registrations.user", "firstName lastName email role");

    if (!event) {
      return ApiResponse.error(res, "Event not found", 404);
    }
    return ApiResponse.success(res, event);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    const updates: any = { ...req.body };
    if (updates.startDate) updates.startDate = new Date(updates.startDate);
    if (updates.endDate) updates.endDate = new Date(updates.endDate);
    if (updates.registrationDeadline)
      updates.registrationDeadline = new Date(updates.registrationDeadline);

    const event = await Event.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate("department", "name code");

    if (!event) return ApiResponse.error(res, "Event not found", 404);
    return ApiResponse.success(res, event, "Event updated");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return ApiResponse.error(res, "Event not found", 404);
    return ApiResponse.success(res, null, "Event deleted");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const registerForEvent = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id;
    const event = await Event.findById(req.params.id);
    if (!event) return ApiResponse.error(res, "Event not found", 404);

    if (!event.registrationRequired) {
      return ApiResponse.error(res, "Registration is not required for this event", 400);
    }

    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      return ApiResponse.error(res, "Registration deadline has passed", 400);
    }

    if (event.maxParticipants && event.registrations.length >= event.maxParticipants) {
      return ApiResponse.error(res, "Event is full", 400);
    }

    const already = event.registrations.find((r) => r.user.toString() === userId.toString());
    if (already) {
      return ApiResponse.error(res, "Already registered for this event", 409);
    }

    event.registrations.push({ user: userId, registeredAt: new Date() } as any);
    await event.save();

    return ApiResponse.success(res, event, "Registered successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const unregisterFromEvent = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id;
    const event = await Event.findById(req.params.id);
    if (!event) return ApiResponse.error(res, "Event not found", 404);

    event.registrations = event.registrations.filter(
      (r) => r.user.toString() !== userId.toString()
    );
    await event.save();
    return ApiResponse.success(res, event, "Unregistered successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
