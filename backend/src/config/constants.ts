export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  PRINCIPAL: "principal",
  HOD: "hod",
  FACULTY: "faculty",
  STUDENT: "student",
  PARENT: "parent",
  LIBRARIAN: "librarian",
  ACCOUNTANT: "accountant",
  HOSTEL_WARDEN: "hostel_warden",
  TRANSPORT_MANAGER: "transport_manager",
} as const;

export type RoleType = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_HIERARCHY: Record<RoleType, number> = {
  super_admin: 100,
  admin: 90,
  principal: 80,
  hod: 70,
  faculty: 60,
  accountant: 50,
  librarian: 50,
  hostel_warden: 50,
  transport_manager: 50,
  parent: 20,
  student: 10,
};

export const GENDER = ["male", "female", "other"] as const;
export type GenderType = (typeof GENDER)[number];

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export const ATTENDANCE_STATUS = ["present", "absent", "late", "excused"] as const;
export type AttendanceStatusType = (typeof ATTENDANCE_STATUS)[number];

export const FEE_STATUS = ["pending", "paid", "partial", "overdue", "waived"] as const;
export type FeeStatusType = (typeof FEE_STATUS)[number];

export const SEMESTER = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const LEAVE_STATUS = ["pending", "approved", "rejected", "cancelled"] as const;

export const ADMISSION_STATUS = ["applied", "under_review", "accepted", "rejected", "enrolled", "cancelled"] as const;

export const ADMISSION_SOURCE_CATEGORIES = [
  "direct",
  "walkin",
  "website",
  "student_referral",
  "alumni_referral",
  "agency",
  "cet",
  "online",
  "social",
  "event",
  "other",
] as const;
export type AdmissionSourceCategoryType = (typeof ADMISSION_SOURCE_CATEGORIES)[number];

export const INQUIRY_STATUSES = [
  "new",
  "contacted",
  "interested",
  "not_interested",
  "follow_up",
  "converted",
  "closed",
] as const;
export type InquiryStatusType = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_SOURCES = [
  "walkin",
  "phone",
  "email",
  "website",
  "referral",
  "agency",
  "social",
  "event",
  "advertisement",
  "other",
] as const;
export type InquirySourceType = (typeof INQUIRY_SOURCES)[number];

export const AGENCY_TYPES = ["agency", "consultant", "partner", "portal", "government"] as const;
export type AgencyTypeT = (typeof AGENCY_TYPES)[number];

export const AGENCY_STATUS = ["active", "inactive", "terminated"] as const;
export type AgencyStatusType = (typeof AGENCY_STATUS)[number];

export const EXAM_TYPE = ["internal", "midterm", "final", "practical", "assignment", "quiz"] as const;

export const DAY_OF_WEEK = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

export const BOOK_STATUS = ["available", "issued", "reserved", "lost", "damaged"] as const;

export const HOSTEL_ROOM_TYPE = ["single", "double", "triple", "dormitory"] as const;

export const NOTICE_PRIORITY = ["low", "medium", "high", "urgent"] as const;
