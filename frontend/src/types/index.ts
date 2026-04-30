export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  phone?: string;
  avatar?: string;
  isActive: boolean;
}

export type Role =
  | "super_admin"
  | "admin"
  | "principal"
  | "hod"
  | "faculty"
  | "student"
  | "parent"
  | "librarian"
  | "accountant"
  | "hostel_warden"
  | "transport_manager";

export interface Department {
  _id: string;
  name: string;
  code: string;
  description?: string;
  hod?: any;
  establishedYear?: number;
  isActive: boolean;
  createdAt: string;
}

export interface Student {
  _id: string;
  user: User & { _id: string };
  enrollmentNumber: string;
  department: Department;
  currentSemester: number;
  batch: string;
  admissionDate: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup?: string;
  address: Address;
  guardian: Guardian;
  isActive: boolean;
  createdAt: string;
}

export interface Faculty {
  _id: string;
  user: User & { _id: string };
  employeeId: string;
  department: Department;
  designation: string;
  qualification: string;
  specialization?: string;
  experience: number;
  dateOfBirth: string;
  gender: string;
  joiningDate: string;
  salary: number;
  isActive: boolean;
  createdAt: string;
}

export interface Course {
  _id: string;
  name: string;
  code: string;
  department: Department;
  semester: number;
  credits: number;
  type: "theory" | "practical" | "both";
  description?: string;
  faculty?: Faculty;
  maxStudents: number;
  isElective: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface Guardian {
  name: string;
  relation: string;
  phone: string;
  email?: string;
  occupation?: string;
}

export interface Exam {
  _id: string;
  name: string;
  course: { _id: string; name: string; code: string };
  department: { _id: string; name: string; code: string };
  semester: number;
  type: "internal" | "midterm" | "final" | "practical" | "assignment" | "quiz";
  totalMarks: number;
  passingMarks: number;
  date: string;
  startTime: string;
  endTime: string;
  room?: string;
  isPublished: boolean;
  createdAt: string;
}

export interface ExamResult {
  _id: string;
  exam: Exam;
  student: { _id: string; enrollmentNumber: string; user: { firstName: string; lastName: string } };
  marksObtained: number;
  grade?: string;
  remarks?: string;
  isPublished: boolean;
}

export interface FeeStructure {
  _id: string;
  name: string;
  department: { _id: string; name: string; code: string };
  semester: number;
  academicYear: string;
  components: { name: string; amount: number }[];
  totalAmount: number;
  dueDate: string;
  isActive: boolean;
  createdAt: string;
}

export interface FeePayment {
  _id: string;
  student: { _id: string; enrollmentNumber: string; user: { firstName: string; lastName: string } };
  feeStructure: FeeStructure;
  amountPaid: number;
  totalAmount: number;
  balanceAmount: number;
  status: "pending" | "paid" | "partial" | "overdue" | "waived";
  paymentMethod?: "cash" | "online" | "cheque" | "bank_transfer";
  transactionId?: string;
  paymentDate?: string;
  receiptNumber?: string;
  remarks?: string;
  createdAt: string;
}

export interface AttendanceRecord {
  _id: string;
  student: { _id: string; enrollmentNumber: string; user: { firstName: string; lastName: string } };
  course: { _id: string; name: string; code: string };
  faculty: { _id: string };
  date: string;
  status: "present" | "absent" | "late" | "excused";
  remarks?: string;
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  percentage: number;
}

export interface Leave {
  _id: string;
  applicant: any;
  applicantModel: "Faculty" | "Student";
  leaveType: "casual" | "sick" | "earned" | "maternity" | "study" | "other";
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: "pending" | "approved" | "rejected" | "cancelled";
  approvedBy?: { firstName: string; lastName: string };
  approvalRemarks?: string;
  createdAt: string;
}

export interface TimetableSlot {
  day: "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday";
  startTime: string;
  endTime: string;
  course: { _id: string; name: string; code: string };
  faculty: { _id: string; user: { firstName: string; lastName: string } };
  room: string;
  type: "lecture" | "lab" | "tutorial";
}

export interface Timetable {
  _id: string;
  department: { _id: string; name: string; code: string };
  semester: number;
  academicYear: string;
  slots: TimetableSlot[];
  isActive: boolean;
  createdAt: string;
}

export interface Notice {
  _id: string;
  title: string;
  content: string;
  author: { firstName: string; lastName: string; role: string };
  department?: Department;
  priority: "low" | "medium" | "high" | "urgent";
  targetAudience: string[];
  attachments?: { name: string; url: string }[];
  expiryDate?: string;
  isPublished: boolean;
  createdAt: string;
}

export interface Book {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  publisher?: string;
  edition?: string;
  category: string;
  department?: { _id: string; name: string; code: string };
  totalCopies: number;
  availableCopies: number;
  shelfLocation?: string;
  isActive: boolean;
  createdAt: string;
}

export interface BookIssue {
  _id: string;
  book: { _id: string; title: string; author: string; isbn: string };
  issuedTo: any;
  issuedToModel: "Student" | "Faculty";
  issuedBy: { firstName: string; lastName: string };
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  fine?: number;
  status: "issued" | "returned" | "overdue" | "lost";
}

export interface HostelType {
  _id: string;
  name: string;
  type: "boys" | "girls";
  warden?: { _id: string; firstName: string; lastName: string; email: string; phone?: string };
  totalRooms: number;
  address?: string;
  facilities?: string[];
  isActive: boolean;
  createdAt: string;
}

export interface HostelRoom {
  _id: string;
  hostel: { _id: string; name: string };
  roomNumber: string;
  floor: number;
  type: "single" | "double" | "triple" | "dormitory";
  capacity: number;
  occupants: any[];
  rentPerMonth: number;
  isAvailable: boolean;
}

export interface TransportRoute {
  _id: string;
  routeName: string;
  routeNumber: string;
  stops: { name: string; time: string; order: number }[];
  vehicle: {
    number: string;
    type: "bus" | "van" | "mini_bus";
    capacity: number;
    driverName: string;
    driverPhone: string;
  };
  fare: number;
  isActive: boolean;
  createdAt: string;
}

export interface TransportAllocation {
  _id: string;
  student: { _id: string; enrollmentNumber: string; user: { firstName: string; lastName: string } };
  route: { _id: string; routeName: string; routeNumber: string };
  pickupStop: string;
  dropStop: string;
  academicYear: string;
  isActive: boolean;
}

export type AdmissionType = "direct" | "third_party";
export type AdmissionStatus =
  | "applied"
  | "under_review"
  | "accepted"
  | "rejected"
  | "enrolled"
  | "cancelled";

export type AdmissionSourceCategory =
  | "direct"
  | "walkin"
  | "website"
  | "student_referral"
  | "alumni_referral"
  | "agency"
  | "cet"
  | "online"
  | "social"
  | "event"
  | "other";

export interface Admission {
  _id: string;
  applicationNumber: string;
  admissionType: AdmissionType;
  sourceCategory?: AdmissionSourceCategory;
  source?: string;
  referenceId?: string;
  agency?: Agency | string;
  referredBy?: (User & { _id: string }) | string;
  referralCode?: string;
  inquiryId?: string | { _id: string; inquiryNumber: string; status: string };
  counsellor?: (User & { _id: string }) | string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  category?: string;
  department: Department;
  academicYear: string;
  batch?: string;
  previousEducation: {
    institution: string;
    board: string;
    percentage: number;
    yearOfPassing: number;
  };
  entranceExam?: { name: string; score: number; rank?: number };
  feeQuoted?: number;
  address: Address;
  guardian: Guardian;
  documents?: { name: string; url: string }[];
  status: AdmissionStatus;
  remarks?: string;
  reviewedBy?: { firstName: string; lastName: string; email: string };
  enrolledStudent?: { _id: string; enrollmentNumber: string };
  createdAt: string;
}

// ==================== AGENCY ====================
export type AgencyType = "agency" | "consultant" | "partner" | "portal" | "government";
export type AgencyStatus = "active" | "inactive" | "terminated";

export interface Agency {
  _id: string;
  name: string;
  code: string;
  type: AgencyType;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: Partial<Address>;
  commissionRate: number;
  agreementDate?: string;
  agreementExpiry?: string;
  description?: string;
  website?: string;
  status: AgencyStatus;
  admissionCount?: number;
  stats?: {
    total: number;
    accepted: number;
    enrolled: number;
    conversionRate: number;
  };
  createdBy?: { firstName: string; lastName: string; email: string };
  createdAt: string;
  updatedAt: string;
}

// ==================== INQUIRY ====================
export type InquiryStatus =
  | "new"
  | "contacted"
  | "interested"
  | "not_interested"
  | "follow_up"
  | "converted"
  | "closed";

export type InquirySource =
  | "walkin"
  | "phone"
  | "email"
  | "website"
  | "referral"
  | "agency"
  | "social"
  | "event"
  | "advertisement"
  | "other";

export interface InquiryFollowUp {
  _id?: string;
  date: string;
  note: string;
  by?: { _id: string; firstName: string; lastName: string; email: string };
  nextFollowUp?: string;
}

export interface Inquiry {
  _id: string;
  inquiryNumber: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  source: InquirySource;
  agency?: Agency | string;
  referredBy?: (User & { _id: string }) | string;
  referrerName?: string;
  programInterest?: Department | string;
  academicYear?: string;
  notes?: string;
  status: InquiryStatus;
  followUps: InquiryFollowUp[];
  assignedTo?: (User & { _id: string }) | string;
  convertedToAdmission?: { _id: string; applicationNumber: string; status: string } | string;
  closedReason?: string;
  createdBy?: { firstName: string; lastName: string };
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  _id: string;
  title: string;
  description?: string;
  type:
    | "cultural"
    | "sports"
    | "academic"
    | "technical"
    | "workshop"
    | "seminar"
    | "fest"
    | "other";
  organizer: string;
  department?: Department;
  startDate: string;
  endDate: string;
  venue: string;
  registrationRequired: boolean;
  registrationDeadline?: string;
  maxParticipants?: number;
  fee?: number;
  bannerUrl?: string;
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  registrations: { user: any; registeredAt: string }[];
  createdBy?: { firstName: string; lastName: string };
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
