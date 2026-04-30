"use client";

import { useFormik, FormikProvider } from "formik";
import { useAuth } from "@/context/AuthContext";
import { GraduationCap, Users, BookOpen, ClipboardCheck, IndianRupee, Shield, Mail } from "lucide-react";
import { Button, Card, Form } from "antd";
import { toast } from "sonner";
import { FField } from "@/components/forms";
import { loginSchema, loginInitialValues, LoginValues } from "@/schemas/auth.schema";

export default function LoginPage() {
  const { login } = useAuth();

  const formik = useFormik<LoginValues>({
    initialValues: loginInitialValues,
    validationSchema: loginSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await login(values.email, values.password);
        toast.success("Login successful!");
      } catch (error: any) {
        toast.error(error?.response?.data?.message || "Login failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const features = [
    { icon: Users, label: "Student & Faculty Management" },
    { icon: BookOpen, label: "Course & Exam Management" },
    { icon: ClipboardCheck, label: "Attendance Tracking" },
    { icon: IndianRupee, label: "Fee Collection & Reports" },
    { icon: Shield, label: "Role-Based Access Control" },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/5 rounded-full" />
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-white/5 rounded-full" />
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-white/5 rounded-full" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <GraduationCap className="h-7 w-7" />
            </div>
            <span className="text-2xl font-bold">College ERP</span>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h1 className="text-4xl font-bold leading-tight mb-4">
              Complete College
              <br />
              Management System
            </h1>
            <p className="text-blue-100 text-lg max-w-md">
              Streamline your institution&apos;s operations with our comprehensive ERP solution designed for Indian colleges and universities.
            </p>
          </div>

          <div className="space-y-4">
            {features.map((feature, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                  <feature.icon className="h-5 w-5 text-blue-200" />
                </div>
                <span className="text-blue-50">{feature.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-sm text-blue-200">
          Trusted by colleges across India
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex flex-1 items-center justify-center bg-gray-50 px-4 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">College ERP</span>
          </div>

          <Card
            className="shadow-lg"
            styles={{ body: { padding: 24 } }}
            title={
              <div>
                <div className="text-xl font-semibold">Welcome back</div>
                <div className="text-sm font-normal text-gray-500">Sign in to your account to continue</div>
              </div>
            }
          >
            <FormikProvider value={formik}>
              <Form
                layout="vertical"
                component="form"
                onFinish={() => formik.submitForm()}
                onSubmitCapture={(e) => {
                  e.preventDefault();
                  formik.submitForm();
                }}
              >
                <FField
                  name="email"
                  label="Email Address"
                  as="email"
                  placeholder="admin@college.com"
                  prefix={<Mail className="h-4 w-4 text-gray-400" />}
                  required
                />
                <FField
                  name="password"
                  label="Password"
                  as="password"
                  placeholder="Enter your password"
                  required
                />
                <Button
                  type="primary"
                  size="large"
                  htmlType="submit"
                  block
                  loading={formik.isSubmitting}
                  className="!h-11 !text-base"
                >
                  Sign In
                </Button>
              </Form>
            </FormikProvider>

            <div className="mt-6 rounded-lg bg-blue-50 border border-blue-100 p-4 text-sm">
              <p className="font-medium text-blue-800 mb-2">Demo Credentials</p>
              <div className="space-y-1 text-blue-700">
                <p>
                  Email: <span className="font-mono">admin@college.com</span>
                </p>
                <p>
                  Password: <span className="font-mono">admin123</span>
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
