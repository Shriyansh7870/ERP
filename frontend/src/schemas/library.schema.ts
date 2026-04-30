import * as Yup from "yup";

export const bookSchema = Yup.object({
  title: Yup.string().trim().required("Title is required"),
  author: Yup.string().trim().required("Author is required"),
  isbn: Yup.string().trim().required("ISBN is required"),
  publisher: Yup.string().nullable(),
  edition: Yup.string().nullable(),
  category: Yup.string().required("Category is required"),
  department: Yup.string().nullable(),
  totalCopies: Yup.number()
    .typeError("Total copies must be a number")
    .min(1, "Min 1")
    .required("Total copies is required"),
  shelfLocation: Yup.string().nullable(),
});

export const bookInitialValues = {
  title: "",
  author: "",
  isbn: "",
  publisher: "",
  edition: "",
  category: "Reference",
  department: "",
  totalCopies: 1,
  shelfLocation: "",
};

export const bookIssueSchema = Yup.object({
  book: Yup.string().required("Book is required"),
  issuedTo: Yup.string().required("Member is required"),
  issuedToModel: Yup.string().oneOf(["Student", "Faculty"]).required("Member type is required"),
  dueDate: Yup.string().required("Due date is required"),
});

export const bookIssueInitialValues = {
  book: "",
  issuedTo: "",
  issuedToModel: "Student",
  dueDate: "",
};
