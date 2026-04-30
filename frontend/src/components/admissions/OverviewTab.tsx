"use client";

import { useEffect, useState } from "react";
import { admissionService } from "@/services/admission.service";
import { agencyService } from "@/services/agency.service";
import { inquiryService } from "@/services/inquiry.service";
import { Card, CardContent } from "@/components/ui/card";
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
  Legend,
} from "recharts";
import {
  FileCheck,
  Users,
  Building2,
  MessageSquare,
  TrendingUp,
  GraduationCap,
  Wallet,
  ArrowRight,
} from "lucide-react";

interface Stats {
  total: number;
  thisMonth: number;
  byStatus: { _id: string; count: number }[];
  bySource: { _id: string; count: number }[];
  byAgency: { _id: string; name: string; code: string; count: number }[];
}

interface Funnel {
  stages: { stage: string; count: number }[];
  totals: {
    inquiries: number;
    applied: number;
    underReview: number;
    accepted: number;
    enrolled: number;
    totalAdmissions: number;
  };
}

const SOURCE_LABELS: Record<string, string> = {
  direct: "Direct",
  walkin: "Walk-in",
  website: "Website",
  student_referral: "Student Referral",
  alumni_referral: "Alumni Referral",
  agency: "Agency",
  cet: "CET / Govt.",
  online: "Online Portal",
  social: "Social Media",
  event: "Event",
  other: "Other",
};

const SOURCE_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#3b82f6",
  "#84cc16",
  "#ef4444",
  "#f97316",
  "#a855f7",
];

export default function OverviewTab() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [funnel, setFunnel] = useState<Funnel | null>(null);
  const [agencyCount, setAgencyCount] = useState(0);
  const [inquiryCount, setInquiryCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, funnelRes, agencyStatsRes, inquiryStatsRes] = await Promise.all([
          admissionService.getStats(),
          admissionService.getFunnel(),
          agencyService.getStats(),
          inquiryService.getStats(),
        ]);
        setStats(statsRes.data);
        setFunnel(funnelRes.data);
        setAgencyCount(agencyStatsRes.data.total);
        setInquiryCount(inquiryStatsRes.data.total);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  const sourceData = (stats?.bySource || []).map((s, i) => ({
    name: SOURCE_LABELS[s._id] || s._id,
    value: s.count,
    color: SOURCE_COLORS[i % SOURCE_COLORS.length],
  }));

  const agencyData = (stats?.byAgency || []).map((a) => ({
    name: a.name.length > 20 ? a.name.slice(0, 18) + "…" : a.name,
    count: a.count,
  }));

  const directWalkins =
    (stats?.bySource || [])
      .filter((s) => s._id === "direct" || s._id === "walkin")
      .reduce((sum, s) => sum + s.count, 0) || 0;
  const fromAgencies =
    (stats?.bySource || [])
      .filter((s) => s._id === "agency" || s._id === "cet")
      .reduce((sum, s) => sum + s.count, 0) || 0;
  const studentReferrals =
    (stats?.bySource || [])
      .filter((s) => s._id === "student_referral" || s._id === "alumni_referral")
      .reduce((sum, s) => sum + s.count, 0) || 0;

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FileCheck}
          label="Total Admissions"
          value={stats?.total || 0}
          subtitle={`${stats?.thisMonth || 0} this month`}
          gradient="from-indigo-500 to-purple-600"
          tint="indigo"
        />
        <StatCard
          icon={Users}
          label="Direct & Walk-ins"
          value={directWalkins}
          subtitle="Self-applied"
          gradient="from-blue-500 to-cyan-600"
          tint="blue"
        />
        <StatCard
          icon={Building2}
          label="From Agencies"
          value={fromAgencies}
          subtitle={`${agencyCount} active agencies`}
          gradient="from-purple-500 to-pink-600"
          tint="purple"
        />
        <StatCard
          icon={GraduationCap}
          label="Student Referrals"
          value={studentReferrals}
          subtitle="Word-of-mouth wins"
          gradient="from-emerald-500 to-teal-600"
          tint="emerald"
        />
      </div>

      {/* Funnel Widget */}
      <Card className="border-0 shadow-sm">
        <CardContent className="py-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100">
              <TrendingUp className="h-4 w-4 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Admission Funnel</h3>
              <p className="text-xs text-gray-500">From inquiry to enrolment</p>
            </div>
          </div>
          <div className="space-y-3">
            {funnel?.stages.map((s, idx) => {
              const max = funnel.stages[0]?.count || 1;
              const pct = Math.max(5, Math.round((s.count / max) * 100));
              const conversion =
                idx > 0 && funnel.stages[idx - 1].count > 0
                  ? Math.round((s.count / funnel.stages[idx - 1].count) * 100)
                  : 100;
              const colors = ["bg-blue-500", "bg-indigo-500", "bg-violet-500", "bg-purple-500", "bg-emerald-500"];
              return (
                <div key={s.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-700">{s.stage}</span>
                      {idx > 0 && (
                        <span className="text-[10px] text-gray-400 inline-flex items-center gap-0.5">
                          <ArrowRight className="h-2.5 w-2.5" />
                          {conversion}%
                        </span>
                      )}
                    </div>
                    <span className="font-bold text-gray-900">{s.count}</span>
                  </div>
                  <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className={`h-full ${colors[idx % colors.length]} transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-5 border-t flex items-center justify-between">
            <div className="text-xs text-gray-500">
              Open inquiries: <span className="font-semibold text-gray-900">{inquiryCount}</span>
            </div>
            <div className="text-xs text-gray-500">
              Final conversion:{" "}
              <span className="font-semibold text-emerald-600">
                {funnel && funnel.totals.inquiries > 0
                  ? Math.round((funnel.totals.enrolled / funnel.totals.inquiries) * 100)
                  : 0}
                %
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Source Pie */}
        <Card className="border-0 shadow-sm">
          <CardContent className="py-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
                <Wallet className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Source Breakdown</h3>
                <p className="text-xs text-gray-500">Where admissions come from</p>
              </div>
            </div>
            {sourceData.length === 0 ? (
              <div className="h-[260px] flex items-center justify-center text-sm text-gray-400">
                No source data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={sourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {sourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Top Agencies Bar */}
        <Card className="border-0 shadow-sm">
          <CardContent className="py-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
                <Building2 className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Top Agencies</h3>
                <p className="text-xs text-gray-500">Most active partners</p>
              </div>
            </div>
            {agencyData.length === 0 ? (
              <div className="h-[260px] flex items-center justify-center text-sm text-gray-400">
                No agency data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={agencyData} layout="vertical" margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={130} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const TINT_CLASSES: Record<string, string> = {
  indigo: "bg-indigo-50 text-indigo-600",
  blue: "bg-blue-50 text-blue-600",
  purple: "bg-purple-50 text-purple-600",
  emerald: "bg-emerald-50 text-emerald-600",
};

function StatCard({
  icon: Icon,
  label,
  value,
  subtitle,
  gradient,
  tint,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  subtitle: string;
  gradient: string;
  tint: string;
}) {
  const tintClass = TINT_CLASSES[tint] || "bg-gray-50 text-gray-600";
  return (
    <Card className="border-0 shadow-sm overflow-hidden relative">
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient}`} />
      <CardContent className="py-5">
        <div className="flex items-start justify-between mb-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tintClass}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <p className="text-2xl font-bold text-gray-900 mb-0.5">{value.toLocaleString()}</p>
        <p className="text-xs font-medium text-gray-700">{label}</p>
        <p className="text-[11px] text-gray-400 mt-0.5">{subtitle}</p>
      </CardContent>
    </Card>
  );
}
