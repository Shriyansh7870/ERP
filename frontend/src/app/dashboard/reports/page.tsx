"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  BarChart3, Download, GraduationCap, Users, IndianRupee, UserCheck,
  BookOpen, Building2, TrendingUp, TrendingDown, Calendar,
} from "lucide-react";
import { analyticsService } from "@/services/analytics.service";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend,
} from "recharts";

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4", "#84cc16"];

const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

export default function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState("overview");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await analyticsService.getDashboard();
        setData(res.data);
      } catch (error) {
        console.error("Failed to fetch report data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="animate-pulse h-8 w-48 bg-gray-200 rounded" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="pt-6"><div className="animate-pulse h-64 bg-gray-100 rounded-lg" /></CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { overview } = data;

  const semesterData = (data.studentsBySemester || []).map((s: any) => ({
    name: `Sem ${s._id}`,
    students: s.count,
  }));

  const deptData = (data.studentsByDepartment || []).map((d: any, i: number) => ({
    name: d.name,
    fullName: d.fullName,
    students: d.count,
    color: COLORS[i % COLORS.length],
  }));

  const facultyDeptData = (data.facultyByDepartment || []).map((d: any, i: number) => ({
    name: d.name,
    faculty: d.count,
    color: COLORS[i % COLORS.length],
  }));

  const genderData = (data.studentsByGender || []).map((g: any) => ({
    name: g._id.charAt(0).toUpperCase() + g._id.slice(1),
    value: g.count,
    color: g._id === "male" ? "#3b82f6" : g._id === "female" ? "#ec4899" : "#8b5cf6",
  }));

  const feeStatusData = Object.entries(data.feeCollection?.feeByStatus || {}).map(([key, val]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value: val as number,
    color: key === "paid" ? "#10b981" : key === "partial" ? "#f59e0b" : key === "pending" ? "#ef4444" : "#94a3b8",
  }));

  const summaryCards = [
    { title: "Total Students", value: overview.totalStudents, icon: GraduationCap, color: "bg-blue-100 text-blue-600", change: `${overview.activeStudents} active` },
    { title: "Total Faculty", value: overview.totalFaculty, icon: Users, color: "bg-emerald-100 text-emerald-600", change: `${overview.activeFaculty} active` },
    { title: "Total Departments", value: overview.totalDepartments, icon: Building2, color: "bg-violet-100 text-violet-600", change: "Active departments" },
    { title: "Total Courses", value: overview.totalCourses, icon: BookOpen, color: "bg-amber-100 text-amber-600", change: "Active courses" },
    { title: "Fee Collected", value: formatINR(overview.totalCollected), icon: IndianRupee, color: "bg-emerald-100 text-emerald-600", change: `${formatINR(overview.totalPending)} pending` },
    { title: "Attendance Rate", value: `${overview.attendanceRate}%`, icon: UserCheck, color: "bg-orange-100 text-orange-600", change: "Last 30 days" },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
            <BarChart3 className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-sm text-gray-500">Comprehensive institutional overview</p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {summaryCards.map((card) => (
          <Card key={card.title} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                  <card.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">{card.value}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">{card.title}</p>
                </div>
              </div>
              <p className="text-[11px] text-gray-400 mt-2">{card.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Students by Department */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Student Enrollment by Department</CardTitle>
            <p className="text-xs text-gray-500">Distribution of students across departments</p>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: "13px" }} />
                  <Bar dataKey="students" fill="url(#blueGrad)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Faculty by Department */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Faculty by Department</CardTitle>
            <p className="text-xs text-gray-500">Faculty distribution across departments</p>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={facultyDeptData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: "13px" }} />
                  <Bar dataKey="faculty" fill="url(#greenGrad)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Gender Distribution */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Gender Distribution</CardTitle>
            <p className="text-xs text-gray-500">Student body composition</p>
          </CardHeader>
          <CardContent>
            <div className="h-56 flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={genderData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" stroke="none">
                    {genderData.map((entry: any) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: "13px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-5">
              {genderData.map((g: any) => (
                <div key={g.name} className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                  <span className="text-xs text-gray-600">{g.name}: <span className="font-semibold">{g.value}</span></span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Students by Semester */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Students by Semester</CardTitle>
            <p className="text-xs text-gray-500">Semester-wise enrollment</p>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={semesterData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }} />
                  <Bar dataKey="students" fill="url(#purpleGrad)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#7c3aed" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Fee Payment Status */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Fee Payment Status</CardTitle>
            <p className="text-xs text-gray-500">Payment completion overview</p>
          </CardHeader>
          <CardContent>
            <div className="h-56 flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={feeStatusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" stroke="none">
                    {feeStatusData.map((entry: any) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: "13px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 flex-wrap">
              {feeStatusData.map((f: any) => (
                <div key={f.name} className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: f.color }} />
                  <span className="text-xs text-gray-600">{f.name}: <span className="font-semibold">{f.value}</span></span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Exam Performance Summary */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Exam Performance Summary</CardTitle>
          <p className="text-xs text-gray-500">Results overview across all examinations</p>
        </CardHeader>
        <CardContent>
          {(data.examPerformance || []).length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <BarChart3 className="h-8 w-8 mx-auto mb-2" />
              <p className="text-sm">No exam results available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(data.examPerformance || []).map((exam: any) => {
                const passRate = exam.totalStudents > 0 ? Math.round((exam.passedStudents / exam.totalStudents) * 100) : 0;
                return (
                  <div key={exam.examName} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{exam.examName}</p>
                        <p className="text-[11px] text-gray-500 capitalize">{exam.examType} &middot; {exam.totalStudents} students</p>
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${passRate >= 75 ? "bg-emerald-100 text-emerald-700" : passRate >= 50 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>
                        {passRate}% pass
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="bg-white rounded-lg py-2 px-1">
                        <p className="text-[10px] text-gray-500">AVG</p>
                        <p className="text-sm font-bold text-gray-900">{Math.round(exam.avgMarks)}</p>
                      </div>
                      <div className="bg-white rounded-lg py-2 px-1">
                        <p className="text-[10px] text-gray-500">MAX</p>
                        <p className="text-sm font-bold text-emerald-600">{exam.maxMarks}</p>
                      </div>
                      <div className="bg-white rounded-lg py-2 px-1">
                        <p className="text-[10px] text-gray-500">MIN</p>
                        <p className="text-sm font-bold text-red-500">{exam.minMarks}</p>
                      </div>
                      <div className="bg-white rounded-lg py-2 px-1">
                        <p className="text-[10px] text-gray-500">TOTAL</p>
                        <p className="text-sm font-bold text-gray-600">{exam.totalMarks}</p>
                      </div>
                    </div>
                    <div className="mt-3 h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${passRate >= 75 ? "bg-emerald-500" : passRate >= 50 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${passRate}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
