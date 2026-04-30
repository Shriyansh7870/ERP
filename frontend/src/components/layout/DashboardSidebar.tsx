"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Building2,
  Calendar,
  ClipboardList,
  IndianRupee,
  Bell,
  CalendarOff,
  UserCheck,
  Library,
  Home,
  Bus,
  BarChart3,
  Settings,
  LogOut,
  ChevronDown,
  FileCheck,
  CalendarDays,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Role } from "@/types";
import { useState } from "react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  roles: Role[];
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ["super_admin", "admin", "principal", "hod", "faculty", "student", "parent", "librarian", "accountant"],
      },
      {
        title: "Reports",
        href: "/dashboard/reports",
        icon: BarChart3,
        roles: ["super_admin", "admin", "principal", "hod", "accountant"],
      },
    ],
  },
  {
    label: "Academics",
    items: [
      {
        title: "Departments",
        href: "/dashboard/departments",
        icon: Building2,
        roles: ["super_admin", "admin", "principal", "hod"],
      },
      {
        title: "Courses",
        href: "/dashboard/courses",
        icon: BookOpen,
        roles: ["super_admin", "admin", "principal", "hod", "faculty", "student"],
      },
      {
        title: "Timetable",
        href: "/dashboard/timetable",
        icon: Calendar,
        roles: ["super_admin", "admin", "principal", "hod", "faculty", "student"],
      },
      {
        title: "Examinations",
        href: "/dashboard/exams",
        icon: ClipboardList,
        roles: ["super_admin", "admin", "principal", "hod", "faculty", "student"],
      },
    ],
  },
  {
    label: "People",
    items: [
      {
        title: "Admissions",
        href: "/dashboard/admissions",
        icon: FileCheck,
        roles: ["super_admin", "admin", "principal", "hod"],
      },
      {
        title: "Students",
        href: "/dashboard/students",
        icon: GraduationCap,
        roles: ["super_admin", "admin", "principal", "hod", "faculty"],
      },
      {
        title: "Faculty",
        href: "/dashboard/faculty",
        icon: Users,
        roles: ["super_admin", "admin", "principal", "hod"],
      },
      {
        title: "Attendance",
        href: "/dashboard/attendance",
        icon: UserCheck,
        roles: ["super_admin", "admin", "faculty", "student"],
      },
      {
        title: "Leave",
        href: "/dashboard/leave",
        icon: CalendarOff,
        roles: ["super_admin", "admin", "principal", "hod", "faculty", "student"],
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        title: "Fees",
        href: "/dashboard/fees",
        icon: IndianRupee,
        roles: ["super_admin", "admin", "accountant", "student"],
      },
      {
        title: "Notices",
        href: "/dashboard/notices",
        icon: Bell,
        roles: ["super_admin", "admin", "principal", "hod", "faculty", "student", "parent"],
      },
      {
        title: "Library",
        href: "/dashboard/library",
        icon: Library,
        roles: ["super_admin", "admin", "librarian", "faculty", "student"],
      },
      {
        title: "Events",
        href: "/dashboard/events",
        icon: CalendarDays,
        roles: ["super_admin", "admin", "principal", "hod", "faculty", "student", "parent"],
      },
    ],
  },
  {
    label: "Facilities",
    items: [
      {
        title: "Hostel",
        href: "/dashboard/hostel",
        icon: Home,
        roles: ["super_admin", "admin", "hostel_warden", "student"],
      },
      {
        title: "Transport",
        href: "/dashboard/transport",
        icon: Bus,
        roles: ["super_admin", "admin", "transport_manager", "student"],
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        title: "User Management",
        href: "/dashboard/users",
        icon: Settings,
        roles: ["super_admin", "admin"],
      },
    ],
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (label: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const filteredGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => user && item.roles.includes(user.role)),
    }))
    .filter((group) => group.items.length > 0);

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case "super_admin": return "bg-red-500/10 text-red-400 border-red-500/20";
      case "admin": return "bg-orange-500/10 text-orange-400 border-orange-500/20";
      case "principal": return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "hod": return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "faculty": return "bg-green-500/10 text-green-400 border-green-500/20";
      default: return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-72.5 flex flex-col bg-[#0f172a] text-white">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-white/[0.08]">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25">
          <GraduationCap className="h-5 w-5 text-white" />
        </div>
        <div>
          <span className="text-base font-bold tracking-tight">College ERP</span>
          <p className="text-[11px] text-slate-400 -mt-0.5">Management System</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {filteredGroups.map((group, idx) => (
          <div key={group.label} className={cn(idx > 0 && "mt-5")}>
            <button
              onClick={() => toggleGroup(group.label)}
              className="flex items-center justify-between w-full px-3 mb-1.5 group"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 group-hover:text-slate-400 transition-colors">
                {group.label}
              </span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 text-slate-600 transition-transform duration-200",
                  collapsedGroups[group.label] && "-rotate-90"
                )}
              />
            </button>

            {!collapsedGroups[group.label] && (
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                          isActive
                            ? "bg-gradient-to-r from-blue-600/20 to-indigo-600/10 text-blue-400 shadow-sm"
                            : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                        )}
                      >
                        <item.icon className={cn("h-[19px] w-[19px] flex-shrink-0", isActive ? "text-blue-400" : "text-slate-500")} />
                        {item.title}
                        {isActive && (
                          <div className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-400 shadow-sm shadow-blue-400/50" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </nav>

      {/* User section */}
      <div className="border-t border-white/[0.08] p-3">
        <div className="flex items-center gap-3 rounded-lg bg-white/[0.04] p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-purple-600 text-white font-semibold text-sm shadow-lg">
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-200 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <span className={cn("inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border", getRoleBadgeColor(user?.role))}>
              {user?.role?.replace(/_/g, " ")}
            </span>
          </div>
          <button
            onClick={logout}
            className="p-1.5 text-slate-500 hover:text-red-400 rounded-md hover:bg-red-500/10 transition-all"
            title="Logout"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
