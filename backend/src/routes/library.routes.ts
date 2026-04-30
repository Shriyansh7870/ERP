import { Router } from "express";
import * as libraryController from "../controllers/library.controller";
import { authenticate, authorize } from "../middleware/auth";
import { ROLES } from "../config/constants";

const router = Router();

// Books
router.get("/books", authenticate, libraryController.getAllBooks);
router.get("/books/:id", authenticate, libraryController.getBookById);
router.post(
  "/books",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.LIBRARIAN),
  libraryController.createBook
);
router.put(
  "/books/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.LIBRARIAN),
  libraryController.updateBook
);
router.delete(
  "/books/:id",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  libraryController.deleteBook
);

// Issues
router.get("/issues", authenticate, libraryController.getAllIssues);
router.post(
  "/issues",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.LIBRARIAN),
  libraryController.issueBook
);
router.patch(
  "/issues/:id/return",
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.LIBRARIAN),
  libraryController.returnBook
);

export default router;
