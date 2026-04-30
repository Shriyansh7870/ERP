"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  GraduationCap,
  Users,
  BookOpen,
  Building2,
  IndianRupee,
  UserCheck,
  Bell,
  CalendarOff,
  FileText,
  Calendar,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { analyticsService } from "@/services/analytics.service";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from "recharts";

interface AnalyticsData {
  overview: {
    totalStudents: number;
    totalFaculty: number;
    totalDepartments: number;
    totalCourses: number;
    activeStudents: number;
    activeFaculty: number;
    totalCollected: number;
    totalPending: number;
    attendanceRate: number;
  };
  studentsByDepartment: { name: string; fullName: string; count: number }[];
  studentsByGender: { _id: string; count: number }[];
  studentsBySemester: { _id: number; count: number }[];
  facultyByDepartment: { name: string; count: number }[];
  feeCollection: {
    totalCollected: number;
    totalPending: number;
    totalFeeStudents: number;
    feeByStatus: Record<string, number>;
    feeByMonth: { _id: { year: number; month: number }; collected: number; count: number }[];
  };
  attendance: {
    total: number;
    present: number;
    absent: number;
    late: number;
    byDay: { _id: { date: string; status: string }; count: number }[];
  };
  examPerformance: {
    examName: string;
    examType: string;
    totalMarks: number;
    avgMarks: number;
    maxMarks: number;
    minMarks: number;
    totalStudents: number;
    passedStudents: number;
  }[];
  recentNotices: {
    _id: string;
    title: string;
    content: string;
    priority: string;
    author: { firstName: string; lastName: string };
    createdAt: string;
  }[];
  leaveStats: { _id: string; count: number }[];
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#ec4899"];
const GENDER_COLORS: Record<string, string> = { male: "#3b82f6", female: "#ec4899", other: "#8b5cf6" };

const priorityConfig: Record<string, { bg: string; text: string; dot: string }> = {
  low: { bg: "bg-slate-50", text: "text-slate-600", dot: "bg-slate-400" },
  medium: { bg: "bg-blue-50", text: "text-blue-600", dot: "bg-blue-400" },
  high: { bg: "bg-amber-50", text: "text-amber-600", dot: "bg-amber-400" },
  urgent: { bg: "bg-red-50", text: "text-red-600", dot: "bg-red-400" },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await analyticsService.getDashboard();
        setData(res.data);
      } catch (error) {
        console.error("Failed to fetch analytics:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 w-24 bg-gray-200 rounded" />
                  <div className="h-8 w-16 bg-gray-200 rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="animate-pulse h-64 bg-gray-100 rounded-lg" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { overview } = data;

  const statCards = [
    {
      title: "Total Students",
      value: overview.totalStudents,
      subtitle: `${overview.activeStudents} active`,
      icon: GraduationCap,
      gradient: "from-blue-500 to-blue-600",
      lightBg: "bg-blue-50",
      lightText: "text-blue-700",
    },
    {
      title: "Total Faculty",
      value: overview.totalFaculty,
      subtitle: `${overview.activeFaculty} active`,
      icon: Users,
      gradient: "from-emerald-500 to-emerald-600",
      lightBg: "bg-emerald-50",
      lightText: "text-emerald-700",
    },
    {
      title: "Revenue Collected",
      value: formatINR(overview.totalCollected),
      subtitle: `${formatINR(overview.totalPending)} pending`,
      icon: IndianRupee,
      gradient: "from-violet-500 to-violet-600",
      lightBg: "bg-violet-50",
      lightText: "text-violet-700",
    },
    {
      title: "Attendance Rate",
      value: `${overview.attendanceRate}%`,
      subtitle: "Last 30 days",
      icon: UserCheck,
      gradient: "from-amber-500 to-orange-500",
      lightBg: "bg-amber-50",
      lightText: "text-amber-700",
    },
  ];

  // Process attendance by day for chart
  const attendanceDayMap: Record<string, { date: string; present: number; absent: number; late: number }> = {};
  data.attendance.byDay.forEach((item) => {
    const dateStr = item._id.date;
    if (!attendanceDayMap[dateStr]) {
      attendanceDayMap[dateStr] = { date: dateStr.slice(5), present: 0, absent: 0, late: 0 };
    }
    if (item._id.status === "present") attendanceDayMap[dateStr].present = item.count;
    if (item._id.status === "absent") attendanceDayMap[dateStr].absent = item.count;
    if (item._id.status === "late") attendanceDayMap[dateStr].late = item.count;
  });
  const attendanceChartData = Object.values(attendanceDayMap).sort((a, b) => a.date.localeCompare(b.date));

  // Gender data for pie chart
  const genderData = data.studentsByGender.map((g) => ({
    name: g._id.charAt(0).toUpperCase() + g._id.slice(1),
    value: g.count,
    color: GENDER_COLORS[g._id] || "#8b5cf6",
  }));

  // Leave stats
  const leaveMap: Record<string, number> = {};
  data.leaveStats.forEach((l) => (leaveMap[l._id] = l.count));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title} className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-0">
              <div className="flex items-stretch">
                <div className={`w-1.5 bg-gradient-to-b ${card.gradient}`} />
                <div className="flex-1 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{card.title}</p>
                      <p className="mt-1.5 text-2xl font-bold text-gray-900">{card.value}</p>
                      <p className="mt-1 text-xs text-gray-500">{card.subtitle}</p>
                    </div>
                    <div className={`rounded-xl p-2.5 ${card.lightBg}`}>
                      <card.icon className={`h-5 w-5 ${card.lightText}`} />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-7">
        {/* Students by Department - Bar Chart */}
        <Card className="lg:col-span-4 border-0 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Students by Department</CardTitle>
                <p className="text-xs text-gray-500 mt-0.5">Enrollment distribution across departments</p>
              </div>
              <Link href="/dashboard/students" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.studentsByDepartment} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: "13px" }}
                    cursor={{ fill: "rgba(59, 130, 246, 0.05)" }}
                    formatter={(value: number, name: string) => [value, "Students"]}
                  />
                  <Bar dataKey="count" fill="url(#blueGradient)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Gender Distribution - Pie Chart */}
        <Card className="lg:col-span-3 border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Gender Distribution</CardTitle>
            <p className="text-xs text-gray-500">Student body composition</p>
          </CardHeader>
          <CardContent>
            <div className="h-72 flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {genderData.map((entry, index) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: "13px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-5 -mt-4">
              {genderData.map((g) => (
                <div key={g.name} className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                  <span className="text-xs text-gray-600">{g.name}: <span className="font-semibold text-gray-900">{g.value}</span></span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-7">
        {/* Attendance Trend - Area Chart */}
        <Card className="lg:col-span-4 border-0 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Attendance Trend</CardTitle>
                <p className="text-xs text-gray-500 mt-0.5">Daily attendance overview (last 7 days)</p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Present</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-400" /> Absent</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" /> Late</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={attendanceChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: "10px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: "13px" }} />
                  <Area type="monotone" dataKey="present" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.15} strokeWidth={2} />
                  <Area type="monotone" dataKey="absent" stackId="2" stroke="#ef4444" fill="#ef4444" fillOpacity={0.1} strokeWidth={2} />
                  <Area type="monotone" dataKey="late" stackId="3" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Exam Performance */}
        <Card className="lg:col-span-3 border-0 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Exam Performance</CardTitle>
                <p className="text-xs text-gray-500 mt-0.5">Results overview by exam</p>
              </div>
              <Link href="/dashboard/exams" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
                Details <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.examPerformance.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <FileText className="h-8 w-8 mb-2" />
                  <p className="text-sm">No exam results yet</p>
                </div>
              ) : (
                data.examPerformance.map((exam) => {
                  const passRate = exam.totalStudents > 0 ? Math.round((exam.passedStudents / exam.totalStudents) * 100) : 0;
                  const avgPercent = exam.totalMarks > 0 ? Math.round((exam.avgMarks / exam.totalMarks) * 100) : 0;
                  return (
                    <div key={exam.examName} className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100">
                      <div className="flex items-center justify-between mb-2.5">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{exam.examName}</p>
                          <p className="text-[11px] text-gray-500 capitalize">{exam.examType} &middot; {exam.totalStudents} students</p>
                        </div>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${passRate >= 75 ? "bg-emerald-100 text-emerald-700" : passRate >= 50 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>
                          {passRate}% pass
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-white rounded-lg py-1.5 px-2">
                          <p className="text-[10px] text-gray-500 uppercase">Avg</p>
                          <p className="text-sm font-bold text-gray-900">{Math.round(exam.avgMarks)}<span className="text-[10px] text-gray-400">/{exam.totalMarks}</span></p>
                        </div>
                        <div className="bg-white rounded-lg py-1.5 px-2">
                          <p className="text-[10px] text-gray-500 uppercase">Highest</p>
                          <p className="text-sm font-bold text-emerald-600">{exam.maxMarks}</p>
                        </div>
                        <div className="bg-white rounded-lg py-1.5 px-2">
                          <p className="text-[10px] text-gray-500 uppercase">Lowest</p>
                          <p className="text-sm font-bold text-red-500">{exam.minMarks}</p>
                        </div>
                      </div>
                      {/* Progress bar */}
                      <div className="mt-2.5 h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${avgPercent >= 75 ? "bg-emerald-500" : avgPercent >= 50 ? "bg-amber-500" : "bg-red-500"}`}
                          style={{ width: `${avgPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Fee Summary */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Fee Collection</CardTitle>
              <Link href="/dashboard/fees" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
                Manage <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-100">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-emerald-600 font-medium">Collected</p>
                    <p className="text-lg font-bold text-emerald-700">{formatINR(data.feeCollection.totalCollected)}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50 border border-amber-100">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-amber-600 font-medium">Pending</p>
                    <p className="text-lg font-bold text-amber-700">{formatINR(data.feeCollection.totalPending)}</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="text-center p-2.5 rounded-lg bg-gray-50">
                  <p className="text-lg font-bold text-gray-900">{data.feeCollection.feeByStatus?.paid || 0}</p>
                  <p className="text-[10px] text-gray-500 uppercase font-medium">Paid</p>
                </div>
                <div className="text-center p-2.5 rounded-lg bg-gray-50">
                  <p className="text-lg font-bold text-gray-900">{data.feeCollection.feeByStatus?.partial || 0}</p>
                  <p className="text-[10px] text-gray-500 uppercase font-medium">Partial</p>
                </div>
                <div className="text-center p-2.5 rounded-lg bg-gray-50">
                  <p className="text-lg font-bold text-gray-900">{data.feeCollection.feeByStatus?.pending || 0}</p>
                  <p className="text-[10px] text-gray-500 uppercase font-medium">Due</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Notices */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Recent Notices</CardTitle>
              <Link href="/dashboard/notices" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {data.recentNotices.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Bell className="h-8 w-8 mb-2" />
                <p className="text-sm">No notices yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.recentNotices.map((notice) => {
                  const config = priorityConfig[notice.priority] || priorityConfig.low;
                  return (
                    <div key={notice._id} className={`p-3 rounded-xl ${config.bg} border border-transparent hover:border-gray-200 transition-colors`}>
                      <div className="flex items-start gap-2.5">
                        <div className={`h-2 w-2 rounded-full mt-1.5 flex-shrink-0 ${config.dot}`} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">{notice.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{notice.content}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className={`text-[10px] font-semibold uppercase ${config.text}`}>{notice.priority}</span>
                            <span className="text-[10px] text-gray-400">&middot;</span>
                            <span className="text-[10px] text-gray-400">
                              {new Date(notice.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions + Leave Summary */}
        <div className="space-y-6">
          {/* Leave Overview */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Leave Overview</CardTitle>
                <Link href="/dashboard/leave" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
                  Manage <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-amber-50">
                  <Clock className="h-4 w-4 text-amber-500" />
                  <div>
                    <p className="text-lg font-bold text-gray-900">{leaveMap.pending || 0}</p>
                    <p className="text-[10px] text-gray-500 uppercase font-medium">Pending</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-emerald-50">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <div>
                    <p className="text-lg font-bold text-gray-900">{leaveMap.approved || 0}</p>
                    <p className="text-[10px] text-gray-500 uppercase font-medium">Approved</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-red-50">
                  <XCircle className="h-4 w-4 text-red-500" />
                  <div>
                    <p className="text-lg font-bold text-gray-900">{leaveMap.rejected || 0}</p>
                    <p className="text-[10px] text-gray-500 uppercase font-medium">Rejected</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-gray-50">
                  <AlertTriangle className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-lg font-bold text-gray-900">{leaveMap.cancelled || 0}</p>
                    <p className="text-[10px] text-gray-500 uppercase font-medium">Cancelled</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Add Student", icon: GraduationCap, href: "/dashboard/students", color: "text-blue-600" },
                  { label: "Mark Attendance", icon: UserCheck, href: "/dashboard/attendance", color: "text-emerald-600" },
                  { label: "Post Notice", icon: Bell, href: "/dashboard/notices", color: "text-violet-600" },
                  { label: "Record Fee", icon: IndianRupee, href: "/dashboard/fees", color: "text-amber-600" },
                ].map((action) => (
                  <Link
                    key={action.label}
                    href={action.href}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-gray-100 p-3 transition-all hover:bg-gray-50 hover:border-gray-200 hover:shadow-sm"
                  >
                    <action.icon className={`h-5 w-5 ${action.color}`} />
                    <span className="text-[11px] font-medium text-gray-700">{action.label}</span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
