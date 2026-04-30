import { Request, Response } from "express";
import { Book, BookIssue } from "../models/Library";
import { ApiResponse } from "../utils/apiResponse";
import { getPaginationParams } from "../utils/helpers";

export const createBook = async (req: Request, res: Response) => {
  try {
    const book = await Book.create(req.body);
    return ApiResponse.created(res, book, "Book added successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllBooks = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { category, search, department } = req.query;

    const filter: any = {};
    if (category) filter.category = category;
    if (department) filter.department = department;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
        { isbn: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter)
      .populate("department", "name code")
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    return ApiResponse.paginated(res, books, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getBookById = async (req: Request, res: Response) => {
  try {
    const book = await Book.findById(req.params.id).populate("department", "name code");
    if (!book) return ApiResponse.error(res, "Book not found", 404);
    return ApiResponse.success(res, book);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const updateBook = async (req: Request, res: Response) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) return ApiResponse.error(res, "Book not found", 404);
    return ApiResponse.success(res, book, "Book updated successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const deleteBook = async (req: Request, res: Response) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return ApiResponse.error(res, "Book not found", 404);
    return ApiResponse.success(res, null, "Book deleted successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

// Book Issues
export const issueBook = async (req: Request, res: Response) => {
  try {
    const { bookId, issuedTo, issuedToModel, dueDate } = req.body;

    const book = await Book.findById(bookId);
    if (!book) return ApiResponse.error(res, "Book not found", 404);
    if (book.availableCopies <= 0) return ApiResponse.error(res, "No copies available", 400);

    const issue = await BookIssue.create({
      book: bookId,
      issuedTo,
      issuedToModel,
      issuedBy: (req as any).user._id,
      dueDate,
    });

    book.availableCopies -= 1;
    await book.save();

    return ApiResponse.created(res, issue, "Book issued successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const returnBook = async (req: Request, res: Response) => {
  try {
    const issue = await BookIssue.findById(req.params.id);
    if (!issue) return ApiResponse.error(res, "Issue record not found", 404);

    issue.returnDate = new Date();
    issue.status = "returned";

    // Calculate fine if overdue (Rs 5 per day)
    if (new Date() > issue.dueDate) {
      const diffDays = Math.ceil(
        (new Date().getTime() - issue.dueDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      issue.fine = diffDays * 5;
    }

    await issue.save();

    const book = await Book.findById(issue.book);
    if (book) {
      book.availableCopies += 1;
      await book.save();
    }

    return ApiResponse.success(res, issue, "Book returned successfully");
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};

export const getAllIssues = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req);
    const { status } = req.query;

    const filter: any = {};
    if (status) filter.status = status;

    const total = await BookIssue.countDocuments(filter);
    const issues = await BookIssue.find(filter)
      .populate("book", "title author isbn")
      .populate("issuedTo", "enrollmentNumber employeeId user")
      .populate("issuedBy", "firstName lastName")
      .skip(skip)
      .limit(limit)
      .sort("-issueDate");

    return ApiResponse.paginated(res, issues, total, page, limit);
  } catch (error: any) {
    return ApiResponse.error(res, error.message);
  }
};
