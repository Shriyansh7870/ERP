"use client";

import { useEffect, useState, useMemo } from "react";
import { useFormik, FormikProvider, FieldArray } from "formik";
import {
  Modal,
  Table,
  Input as AntInput,
  Select as AntSelect,
  Button as AntButton,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { feeService } from "@/services/fee.service";
import { departmentService } from "@/services/department.service";
import { FeeStructure, FeePayment, Department } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FField, FormikModal } from "@/components/forms";
import {
  feeStructureSchema,
  feeStructureInitialValues,
  feePaymentSchema,
  feePaymentInitialValues,
} from "@/schemas";
import {
  Plus, Trash2, IndianRupee, TrendingUp, Clock, AlertTriangle, Pencil,
} from "lucide-react";
import { toast } from "sonner";

const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({
  value: s,
  label: `Semester ${s}`,
}));

const PAYMENT_METHOD_OPTIONS = [
  { value: "cash", label: "Cash" },
  { value: "online", label: "Online" },
  { value: "cheque", label: "Cheque" },
  { value: "bank_transfer", label: "Bank Transfer" },
];

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "partial", label: "Partial" },
  { value: "overdue", label: "Overdue" },
  { value: "waived", label: "Waived" },
];

const feeStatusColors: Record<string, string> = {
  pending: "gold",
  paid: "green",
  partial: "blue",
  overdue: "red",
  waived: "default",
};

export default function FeesPage() {
  const [structures, setStructures] = useState<FeeStructure[]>([]);
  const [payments, setPayments] = useState<FeePayment[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);
  const [structureDialog, setStructureDialog] = useState(false);
  const [paymentDialog, setPaymentDialog] = useState(false);
  const [editingStructure, setEditingStructure] = useState<FeeStructure | null>(null);
  const [summary, setSummary] = useState<any>(null);

  const departmentOptions = useMemo(
    () => departments.map((d) => ({ value: d._id, label: d.name })),
    [departments]
  );
  const structureOptions = useMemo(
    () => structures.map((s) => ({ value: s._id, label: `${s.name} - ${formatINR(s.totalAmount)}` })),
    [structures]
  );

  const structureFormik = useFormik({
    initialValues: feeStructureInitialValues,
    validationSchema: feeStructureSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload: any = {
          ...values,
          semester: Number(values.semester),
          components: values.components.map((c) => ({
            name: c.name,
            amount: Number(c.amount) || 0,
          })),
        };
        if (editingStructure) {
          await feeService.updateStructure(editingStructure._id, payload);
          toast.success("Fee structure updated");
        } else {
          await feeService.createStructure(payload);
          toast.success("Fee structure created");
        }
        setStructureDialog(false);
        setEditingStructure(null);
        resetForm({ values: feeStructureInitialValues });
        fetchStructures();
        fetchSummary();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Operation failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const paymentFormik = useFormik({
    initialValues: feePaymentInitialValues,
    validationSchema: feePaymentSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        await feeService.createPayment({
          ...values,
          amountPaid: Number(values.amountPaid),
          transactionId: values.transactionId || undefined,
        });
        toast.success("Payment recorded");
        setPaymentDialog(false);
        resetForm({ values: feePaymentInitialValues });
        fetchPayments();
        fetchSummary();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to record payment");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchStructures = async () => {
    try {
      setLoading(true);
      const res = await feeService.getStructures({ limit: 50 });
      setStructures(res.data || []);
    } catch {
      toast.error("Failed to fetch fee structures");
    } finally {
      setLoading(false);
    }
  };

  const fetchPayments = async () => {
    try {
      setPaymentsLoading(true);
      const res = await feeService.getPayments({ limit: 50, status: filterStatus || undefined });
      setPayments(res.data || []);
    } catch {
      toast.error("Failed to fetch payments");
    } finally {
      setPaymentsLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const res = await feeService.getSummary();
      setSummary(res.data);
    } catch {}
  };

  useEffect(() => {
    departmentService.getActive().then((r) => setDepartments(r.data)).catch(() => {});
    fetchStructures();
    fetchPayments();
    fetchSummary();
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [filterStatus]);

  const openCreateStructure = () => {
    setEditingStructure(null);
    structureFormik.resetForm({ values: feeStructureInitialValues });
    setStructureDialog(true);
  };

  const handleEditStructure = (s: FeeStructure) => {
    setEditingStructure(s);
    structureFormik.resetForm({
      values: {
        name: s.name,
        department: s.department?._id || "",
        semester: s.semester,
        academicYear: s.academicYear,
        dueDate: s.dueDate?.split("T")[0] || "",
        components: s.components.map((c) => ({ name: c.name, amount: c.amount })),
      },
    });
    setStructureDialog(true);
  };

  const openPaymentDialog = () => {
    paymentFormik.resetForm({ values: feePaymentInitialValues });
    setPaymentDialog(true);
  };

  const totalAmount = structureFormik.values.components.reduce(
    (sum, c) => sum + (Number(c.amount) || 0),
    0
  );

  const structureColumns: ColumnsType<FeeStructure> = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (v) => <span className="font-medium">{v}</span>,
    },
    {
      title: "Department",
      key: "department",
      render: (_, s) => <Tag>{s.department?.code}</Tag>,
    },
    {
      title: "Semester",
      key: "semester",
      render: (_, s) => `Sem ${s.semester}`,
    },
    {
      title: "Academic Year",
      dataIndex: "academicYear",
      key: "academicYear",
    },
    {
      title: "Components",
      key: "components",
      render: (_, s) => s.components?.length || 0,
    },
    {
      title: "Total Amount",
      dataIndex: "totalAmount",
      key: "totalAmount",
      render: (v: number) => <span className="font-semibold">{formatINR(v)}</span>,
    },
    {
      title: "Due Date",
      dataIndex: "dueDate",
      key: "dueDate",
      render: (v: string) => new Date(v).toLocaleDateString("en-IN"),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, s) => (
        <AntButton
          type="text"
          size="small"
          icon={<Pencil className="h-4 w-4" />}
          onClick={() => handleEditStructure(s)}
        />
      ),
    },
  ];

  const paymentColumns: ColumnsType<FeePayment> = [
    {
      title: "Receipt",
      dataIndex: "receiptNumber",
      key: "receiptNumber",
      render: (v?: string) => <span className="font-mono text-sm">{v || "-"}</span>,
    },
    {
      title: "Student",
      key: "student",
      render: (_, p) => (
        <span className="font-medium">{p.student?.user?.firstName} {p.student?.user?.lastName}</span>
      ),
    },
    {
      title: "Fee Structure",
      key: "feeStructure",
      render: (_, p) => <span className="text-sm">{p.feeStructure?.name || "-"}</span>,
    },
    {
      title: "Total",
      dataIndex: "totalAmount",
      key: "totalAmount",
      render: (v: number) => formatINR(v),
    },
    {
      title: "Paid",
      dataIndex: "amountPaid",
      key: "amountPaid",
      render: (v: number) => <span className="text-green-700 font-medium">{formatINR(v)}</span>,
    },
    {
      title: "Balance",
      dataIndex: "balanceAmount",
      key: "balanceAmount",
      render: (v: number) => <span className="text-red-600">{formatINR(v)}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (v: string) => (
        <Tag color={feeStatusColors[v] || "default"} className="capitalize">{v}</Tag>
      ),
    },
    {
      title: "Method",
      dataIndex: "paymentMethod",
      key: "paymentMethod",
      render: (v?: string) => <span className="capitalize text-sm">{v?.replace("_", " ") || "-"}</span>,
    },
    {
      title: "Date",
      dataIndex: "paymentDate",
      key: "paymentDate",
      render: (v?: string) => v ? new Date(v).toLocaleDateString("en-IN") : "-",
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fee Management</h1>
          <p className="text-gray-500">Manage fee structures and payments</p>
        </div>
        <div className="flex gap-2">
          <AntButton icon={<IndianRupee className="h-4 w-4" />} onClick={openPaymentDialog}>
            Record Payment
          </AntButton>
          <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreateStructure}>
            Add Structure
          </AntButton>
        </div>
      </div>

      <Tabs defaultValue="structures" className="space-y-4">
        <TabsList>
          <TabsTrigger value="structures">Fee Structures</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="structures">
          <Card>
            <CardContent className="pt-6">
              <Table<FeeStructure>
                rowKey="_id"
                columns={structureColumns}
                dataSource={structures}
                loading={loading}
                pagination={false}
                locale={{
                  emptyText: (
                    <div className="py-8 text-gray-500">
                      <IndianRupee className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                      No fee structures found
                    </div>
                  ),
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardContent className="pt-6">
              <div className="mb-6">
                <AntSelect
                  value={filterStatus}
                  onChange={setFilterStatus}
                  placeholder="All Status"
                  allowClear
                  style={{ width: 200 }}
                  options={STATUS_OPTIONS}
                />
              </div>

              <Table<FeePayment>
                rowKey="_id"
                columns={paymentColumns}
                dataSource={payments}
                loading={paymentsLoading}
                pagination={false}
                locale={{ emptyText: "No payments found" }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="summary">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Total Collected</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-700">{formatINR(summary?.totalCollected || 0)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Total Pending</CardTitle>
                <Clock className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-yellow-700">{formatINR(summary?.totalPending || 0)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Overdue</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-red-700">{formatINR(summary?.totalOverdue || 0)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Total Students</CardTitle>
                <IndianRupee className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{summary?.totalStudents || 0}</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Structure Dialog */}
      <FormikModal
        open={structureDialog}
        onCancel={() => {
          setStructureDialog(false);
          setEditingStructure(null);
          structureFormik.resetForm({ values: feeStructureInitialValues });
        }}
        title={editingStructure ? "Edit Fee Structure" : "Add Fee Structure"}
        width={680}
        formik={structureFormik}
        okText={editingStructure ? "Update" : "Create"}
      >
        <FField name="name" label="Name" required placeholder="e.g. Semester 1 Fees" />
        <div className="grid grid-cols-2 gap-x-4">
          <FField
            name="department"
            label="Department"
            required
            as="select"
            options={departmentOptions}
            placeholder="Select"
          />
          <FField
            name="semester"
            label="Semester"
            required
            as="select"
            options={SEMESTER_OPTIONS}
          />
          <FField name="academicYear" label="Academic Year" required />
          <FField name="dueDate" label="Due Date" required as="date" />
        </div>

        <FormikProvider value={structureFormik}>
          <FieldArray
            name="components"
            render={(arrayHelpers) => (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Fee Components</label>
                  <AntButton
                    type="dashed"
                    size="small"
                    icon={<Plus className="h-3 w-3" />}
                    onClick={() => arrayHelpers.push({ name: "", amount: 0 })}
                  >
                    Add
                  </AntButton>
                </div>
                {structureFormik.values.components.map((_, idx) => (
                  <div key={idx} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <FField name={`components.${idx}.name`} placeholder="Component name" />
                    </div>
                    <div className="w-36">
                      <FField name={`components.${idx}.amount`} as="number" placeholder="Amount" min={0} />
                    </div>
                    {structureFormik.values.components.length > 1 && (
                      <AntButton
                        type="text"
                        danger
                        icon={<Trash2 className="h-4 w-4" />}
                        onClick={() => arrayHelpers.remove(idx)}
                      />
                    )}
                  </div>
                ))}
                <div className="text-right text-sm font-semibold text-gray-700">
                  Total: {formatINR(totalAmount)}
                </div>
              </div>
            )}
          />
        </FormikProvider>
      </FormikModal>

      {/* Payment Dialog */}
      <FormikModal
        open={paymentDialog}
        onCancel={() => {
          setPaymentDialog(false);
          paymentFormik.resetForm({ values: feePaymentInitialValues });
        }}
        title="Record Payment"
        width={520}
        formik={paymentFormik}
        okText="Record Payment"
      >
        <FField name="student" label="Student ID" required placeholder="Student MongoDB ID" />
        <FField
          name="feeStructure"
          label="Fee Structure"
          required
          as="select"
          options={structureOptions}
          placeholder="Select structure"
        />
        <FField name="amountPaid" label="Amount Paid" required as="number" min={0} />
        <FField
          name="paymentMethod"
          label="Payment Method"
          required
          as="select"
          options={PAYMENT_METHOD_OPTIONS}
        />
        <FField name="transactionId" label="Transaction ID (optional)" />
      </FormikModal>
    </div>
  );
}
