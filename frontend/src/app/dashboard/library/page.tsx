"use client";

import { useEffect, useState, useMemo } from "react";
import { useFormik } from "formik";
import {
  Modal,
  Table,
  Input as AntInput,
  Select as AntSelect,
  Button as AntButton,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { libraryService } from "@/services/library.service";
import { departmentService } from "@/services/department.service";
import { Book, BookIssue, Department } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FField, FormikModal } from "@/components/forms";
import {
  bookSchema, bookInitialValues,
  bookIssueSchema, bookIssueInitialValues,
} from "@/schemas";
import {
  Plus, Search, Pencil, Trash2, BookOpen, BookCopy,
  RotateCcw, Library, AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = [
  "Science", "Mathematics", "Engineering", "Literature",
  "History", "Computer Science", "Arts", "Commerce", "Reference",
];

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }));

const ISSUE_STATUS_OPTIONS = [
  { value: "issued", label: "Issued" },
  { value: "returned", label: "Returned" },
  { value: "overdue", label: "Overdue" },
  { value: "lost", label: "Lost" },
];

const ISSUED_TO_OPTIONS = [
  { value: "Student", label: "Student" },
  { value: "Faculty", label: "Faculty" },
];

const issueStatusColors: Record<string, string> = {
  issued: "gold",
  returned: "green",
  overdue: "red",
  lost: "default",
};

export default function LibraryPage() {
  // Books state
  const [books, setBooks] = useState<Book[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [bookSearch, setBookSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string | undefined>(undefined);
  const [filterDept, setFilterDept] = useState<string | undefined>(undefined);
  const [bookPage, setBookPage] = useState(1);
  const [bookTotal, setBookTotal] = useState(0);
  const [bookDialog, setBookDialog] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  // Issues state
  const [issues, setIssues] = useState<BookIssue[]>([]);
  const [issuesLoading, setIssuesLoading] = useState(true);
  const [issueSearch, setIssueSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);
  const [issuePage, setIssuePage] = useState(1);
  const [issueTotal, setIssueTotal] = useState(0);
  const [issueDialog, setIssueDialog] = useState(false);

  // Common
  const [departments, setDepartments] = useState<Department[]>([]);

  const departmentOptions = useMemo(
    () => departments.map((d) => ({ value: d._id, label: d.name })),
    [departments]
  );

  const availableBookOptions = useMemo(
    () =>
      books
        .filter((b) => b.availableCopies > 0)
        .map((b) => ({
          value: b._id,
          label: `${b.title} (${b.availableCopies} available)`,
        })),
    [books]
  );

  // Book formik
  const bookFormik = useFormik({
    initialValues: bookInitialValues,
    validationSchema: bookSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload: any = {
          ...values,
          totalCopies: Number(values.totalCopies) || 1,
          department: values.department || undefined,
          publisher: values.publisher || undefined,
          edition: values.edition || undefined,
          shelfLocation: values.shelfLocation || undefined,
        };
        if (editingBook) {
          await libraryService.updateBook(editingBook._id, payload);
          toast.success("Book updated successfully");
        } else {
          await libraryService.createBook(payload);
          toast.success("Book added successfully");
        }
        setBookDialog(false);
        setEditingBook(null);
        resetForm({ values: bookInitialValues });
        fetchBooks();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Operation failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Issue formik
  const issueFormik = useFormik({
    initialValues: bookIssueInitialValues,
    validationSchema: bookIssueSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        await libraryService.issueBook({
          bookId: values.book,
          issuedTo: values.issuedTo,
          issuedToModel: values.issuedToModel as "Student" | "Faculty",
          dueDate: values.dueDate,
        });
        toast.success("Book issued successfully");
        setIssueDialog(false);
        resetForm({ values: bookIssueInitialValues });
        fetchIssues();
        fetchBooks();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to issue book");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchBooks = async () => {
    try {
      setBooksLoading(true);
      const res = await libraryService.getBooks({
        search: bookSearch || undefined,
        category: filterCategory || undefined,
        department: filterDept || undefined,
        page: bookPage,
        limit: 10,
      });
      setBooks(res.data || []);
      setBookTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch books");
    } finally {
      setBooksLoading(false);
    }
  };

  const fetchIssues = async () => {
    try {
      setIssuesLoading(true);
      const res = await libraryService.getIssues({
        search: issueSearch || undefined,
        status: filterStatus || undefined,
        page: issuePage,
        limit: 10,
      });
      setIssues(res.data || []);
      setIssueTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch issued books");
    } finally {
      setIssuesLoading(false);
    }
  };

  useEffect(() => {
    departmentService.getActive().then((r) => setDepartments(r.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchBooks(); }, [bookSearch, filterCategory, filterDept, bookPage]);
  useEffect(() => { fetchIssues(); }, [issueSearch, filterStatus, issuePage]);

  const openCreateBook = () => {
    setEditingBook(null);
    bookFormik.resetForm({ values: bookInitialValues });
    setBookDialog(true);
  };

  const handleEditBook = (book: Book) => {
    setEditingBook(book);
    bookFormik.resetForm({
      values: {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        publisher: book.publisher || "",
        edition: book.edition || "",
        category: book.category,
        department: book.department?._id || "",
        totalCopies: book.totalCopies,
        shelfLocation: book.shelfLocation || "",
      },
    });
    setBookDialog(true);
  };

  const handleDeleteBook = (id: string) => {
    Modal.confirm({
      title: "Delete this book?",
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await libraryService.deleteBook(id);
          toast.success("Book deleted successfully");
          fetchBooks();
        } catch {
          toast.error("Failed to delete book");
        }
      },
    });
  };

  const openIssueBook = () => {
    issueFormik.resetForm({ values: bookIssueInitialValues });
    setIssueDialog(true);
  };

  const handleReturnBook = (id: string) => {
    Modal.confirm({
      title: "Confirm return of this book?",
      okText: "Return",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await libraryService.returnBook(id);
          toast.success("Book returned successfully");
          fetchIssues();
          fetchBooks();
        } catch (error: any) {
          toast.error(error.response?.data?.message || "Failed to return book");
        }
      },
    });
  };

  const getIssuedToName = (issue: BookIssue) => {
    if (issue.issuedTo?.user) {
      return `${issue.issuedTo.user.firstName} ${issue.issuedTo.user.lastName}`;
    }
    if (issue.issuedTo?.firstName) {
      return `${issue.issuedTo.firstName} ${issue.issuedTo.lastName || ""}`;
    }
    return issue.issuedTo?.name || "Unknown";
  };

  const bookColumns: ColumnsType<Book> = [
    {
      title: "Title",
      key: "title",
      render: (_, b) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{b.title}</p>
          {b.edition && (
            <p className="text-[11px] text-gray-400">{b.edition} Edition</p>
          )}
        </div>
      ),
    },
    {
      title: "Author",
      dataIndex: "author",
      key: "author",
      render: (v: string) => <span className="text-sm text-gray-700">{v}</span>,
    },
    {
      title: "ISBN",
      dataIndex: "isbn",
      key: "isbn",
      render: (v: string) => <span className="font-mono text-xs text-gray-500">{v}</span>,
    },
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
      render: (v: string) => <Tag color="gold">{v}</Tag>,
    },
    {
      title: "Department",
      key: "department",
      render: (_, b) =>
        b.department ? <Tag>{b.department.code}</Tag> : <span className="text-gray-400 text-xs">-</span>,
    },
    {
      title: "Copies",
      key: "copies",
      render: (_, b) => (
        <div className="flex items-center gap-1.5">
          <Tag color={b.availableCopies > 0 ? "green" : "red"} className="font-bold">
            {b.availableCopies}
          </Tag>
          <span className="text-gray-400 text-xs">/</span>
          <span className="text-xs text-gray-600">{b.totalCopies}</span>
        </div>
      ),
    },
    {
      title: "Shelf",
      dataIndex: "shelfLocation",
      key: "shelfLocation",
      render: (v?: string) => <span className="text-sm text-gray-500">{v || "-"}</span>,
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, b) => (
        <div className="flex justify-end gap-1">
          <AntButton
            type="text"
            size="small"
            icon={<Pencil className="h-4 w-4" />}
            onClick={() => handleEditBook(b)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDeleteBook(b._id)}
          />
        </div>
      ),
    },
  ];

  const issueColumns: ColumnsType<BookIssue> = [
    {
      title: "Book",
      key: "book",
      render: (_, i) => (
        <div>
          <p className="text-sm font-medium text-gray-900">{i.book?.title}</p>
          <p className="text-[11px] text-gray-400">{i.book?.isbn}</p>
        </div>
      ),
    },
    {
      title: "Issued To",
      key: "issuedTo",
      render: (_, i) => (
        <p className="text-sm font-medium text-gray-700">{getIssuedToName(i)}</p>
      ),
    },
    {
      title: "Type",
      dataIndex: "issuedToModel",
      key: "issuedToModel",
      render: (v: string) => (
        <Tag color={v === "Faculty" ? "purple" : "blue"}>{v}</Tag>
      ),
    },
    {
      title: "Issue Date",
      dataIndex: "issueDate",
      key: "issueDate",
      render: (v: string) =>
        new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    },
    {
      title: "Due Date",
      key: "dueDate",
      render: (_, i) => {
        const isOverdue = i.status === "issued" && new Date(i.dueDate) < new Date();
        return (
          <div className="flex items-center gap-1">
            <span className={`text-sm ${isOverdue ? "text-red-600 font-medium" : "text-gray-600"}`}>
              {new Date(i.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </span>
            {isOverdue && <AlertTriangle className="h-3.5 w-3.5 text-red-500" />}
          </div>
        );
      },
    },
    {
      title: "Return",
      dataIndex: "returnDate",
      key: "returnDate",
      render: (v?: string) =>
        v ? new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (v: string) => (
        <Tag color={issueStatusColors[v] || "default"} className="capitalize">{v}</Tag>
      ),
    },
    {
      title: "Fine",
      dataIndex: "fine",
      key: "fine",
      render: (v?: number) =>
        v && v > 0 ? (
          <span className="text-sm font-medium text-red-600">
            {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v)}
          </span>
        ) : (
          <span className="text-gray-400 text-sm">-</span>
        ),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, i) =>
        i.status === "issued" || i.status === "overdue" ? (
          <AntButton
            type="text"
            size="small"
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => handleReturnBook(i._id)}
            className="text-emerald-600"
          >
            Return
          </AntButton>
        ) : null,
    },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100">
            <Library className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Library Management</h1>
            <p className="text-sm text-gray-500">Manage books catalog and track issued books</p>
          </div>
        </div>
        <div className="flex gap-2">
          <AntButton icon={<BookCopy className="h-4 w-4" />} onClick={openIssueBook}>
            Issue Book
          </AntButton>
          <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreateBook}>
            Add Book
          </AntButton>
        </div>
      </div>

      <Tabs defaultValue="books" className="space-y-4">
        <TabsList>
          <TabsTrigger value="books">Books Catalog</TabsTrigger>
          <TabsTrigger value="issues">Issued Books</TabsTrigger>
        </TabsList>

        {/* ======= BOOKS TAB ======= */}
        <TabsContent value="books" className="space-y-4">
          {/* Filters */}
          <Card className="border-0 shadow-sm">
            <CardContent className="py-4">
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-10" />
                  <AntInput
                    placeholder="Search by title, author, ISBN..."
                    value={bookSearch}
                    onChange={(e) => { setBookSearch(e.target.value); setBookPage(1); }}
                    className="pl-9"
                    allowClear
                  />
                </div>
                <AntSelect
                  value={filterCategory}
                  onChange={(v) => { setFilterCategory(v); setBookPage(1); }}
                  placeholder="All Categories"
                  allowClear
                  style={{ width: 200 }}
                  options={CATEGORY_OPTIONS}
                />
                <AntSelect
                  value={filterDept}
                  onChange={(v) => { setFilterDept(v); setBookPage(1); }}
                  placeholder="All Departments"
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  style={{ width: 220 }}
                  options={departmentOptions}
                />
              </div>
            </CardContent>
          </Card>

          {/* Books Table */}
          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <Table<Book>
                rowKey="_id"
                columns={bookColumns}
                dataSource={books}
                loading={booksLoading}
                pagination={{
                  current: bookPage,
                  total: bookTotal,
                  pageSize: 10,
                  showSizeChanger: false,
                  onChange: (p) => setBookPage(p),
                }}
                locale={{
                  emptyText: (
                    <div className="py-12">
                      <BookOpen className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm font-medium text-gray-500">No books found</p>
                    </div>
                  ),
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ======= ISSUES TAB ======= */}
        <TabsContent value="issues" className="space-y-4">
          {/* Filters */}
          <Card className="border-0 shadow-sm">
            <CardContent className="py-4">
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-10" />
                  <AntInput
                    placeholder="Search by book or borrower..."
                    value={issueSearch}
                    onChange={(e) => { setIssueSearch(e.target.value); setIssuePage(1); }}
                    className="pl-9"
                    allowClear
                  />
                </div>
                <AntSelect
                  value={filterStatus}
                  onChange={(v) => { setFilterStatus(v); setIssuePage(1); }}
                  placeholder="All Status"
                  allowClear
                  style={{ width: 200 }}
                  options={ISSUE_STATUS_OPTIONS}
                />
              </div>
            </CardContent>
          </Card>

          {/* Issues Table */}
          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <Table<BookIssue>
                rowKey="_id"
                columns={issueColumns}
                dataSource={issues}
                loading={issuesLoading}
                pagination={{
                  current: issuePage,
                  total: issueTotal,
                  pageSize: 10,
                  showSizeChanger: false,
                  onChange: (p) => setIssuePage(p),
                }}
                locale={{
                  emptyText: (
                    <div className="py-12">
                      <BookCopy className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm font-medium text-gray-500">No issued books found</p>
                    </div>
                  ),
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ======= ADD/EDIT BOOK MODAL ======= */}
      <FormikModal
        open={bookDialog}
        onCancel={() => {
          setBookDialog(false);
          setEditingBook(null);
          bookFormik.resetForm({ values: bookInitialValues });
        }}
        title={editingBook ? "Edit Book" : "Add New Book"}
        width={640}
        formik={bookFormik}
        okText={editingBook ? "Update Book" : "Add Book"}
      >
        <FField name="title" label="Title" required placeholder="e.g. Introduction to Algorithms" />

        <div className="grid grid-cols-2 gap-x-4">
          <FField name="author" label="Author" required placeholder="e.g. Thomas H. Cormen" />
          <FField name="isbn" label="ISBN" required placeholder="e.g. 978-0262033848" />
          <FField name="publisher" label="Publisher" placeholder="e.g. MIT Press" />
          <FField name="edition" label="Edition" placeholder="e.g. 3rd" />
          <FField
            name="category"
            label="Category"
            required
            as="select"
            options={CATEGORY_OPTIONS}
            placeholder="Select category"
          />
          <FField
            name="department"
            label="Department"
            as="select"
            options={departmentOptions}
            placeholder="Select department"
          />
          <FField
            name="totalCopies"
            label="Total Copies"
            required
            as="number"
            min={1}
          />
          <FField name="shelfLocation" label="Shelf Location" placeholder="e.g. A-12-3" />
        </div>
      </FormikModal>

      {/* ======= ISSUE BOOK MODAL ======= */}
      <FormikModal
        open={issueDialog}
        onCancel={() => {
          setIssueDialog(false);
          issueFormik.resetForm({ values: bookIssueInitialValues });
        }}
        title="Issue Book"
        width={520}
        formik={issueFormik}
        okText="Issue Book"
      >
        <FField
          name="book"
          label="Book"
          required
          as="select"
          options={availableBookOptions}
          placeholder="Select a book"
        />
        <div className="grid grid-cols-2 gap-x-4">
          <FField
            name="issuedToModel"
            label="Issued To Type"
            required
            as="select"
            options={ISSUED_TO_OPTIONS}
          />
          <FField
            name="issuedTo"
            label={`${issueFormik.values.issuedToModel} ID`}
            required
            placeholder={`Enter ${issueFormik.values.issuedToModel} ID`}
          />
        </div>
        <FField name="dueDate" label="Due Date" required as="date" />
      </FormikModal>
    </div>
  );
}
