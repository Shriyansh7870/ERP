import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User";
import Department from "./models/Department";
import Student from "./models/Student";
import Faculty from "./models/Faculty";
import Course from "./models/Course";
import { Exam, ExamResult } from "./models/Exam";
import { FeeStructure, FeePayment } from "./models/Fee";
import Attendance from "./models/Attendance";
import Notice from "./models/Notice";
import Leave from "./models/Leave";
import Timetable from "./models/Timetable";
import Agency from "./models/Agency";
import Inquiry from "./models/Inquiry";
import Admission from "./models/Admission";

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log("Connected to MongoDB");

    // Check if super admin exists
    const existingAdmin = await User.findOne({ role: "super_admin" });
    if (existingAdmin) {
      console.log("Data already seeded. Clearing and re-seeding...");
      await Promise.all([
        User.deleteMany({}),
        Department.deleteMany({}),
        Student.deleteMany({}),
        Faculty.deleteMany({}),
        Course.deleteMany({}),
        Exam.deleteMany({}),
        ExamResult.deleteMany({}),
        FeeStructure.deleteMany({}),
        FeePayment.deleteMany({}),
        Attendance.deleteMany({}),
        Notice.deleteMany({}),
        Leave.deleteMany({}),
        Timetable.deleteMany({}),
        Agency.deleteMany({}),
        Inquiry.deleteMany({}),
        Admission.deleteMany({}),
      ]);
      console.log("Old data cleared.");
    }

    // ==================== SUPER ADMIN ====================
    const superAdmin = await User.create({
      email: "admin@college.com",
      password: "admin123",
      firstName: "Super",
      lastName: "Admin",
      phone: "9876543210",
      role: "super_admin",
    });
    console.log("Super Admin created:", superAdmin.email);

    // ==================== DEPARTMENTS ====================
    const departments = await Department.insertMany([
      { name: "Computer Science & Engineering", code: "CSE", description: "Department of Computer Science and Engineering", establishedYear: 2000 },
      { name: "Electronics & Communication", code: "ECE", description: "Department of Electronics and Communication Engineering", establishedYear: 2000 },
      { name: "Mechanical Engineering", code: "ME", description: "Department of Mechanical Engineering", establishedYear: 2000 },
      { name: "Civil Engineering", code: "CE", description: "Department of Civil Engineering", establishedYear: 2000 },
      { name: "Electrical Engineering", code: "EE", description: "Department of Electrical Engineering", establishedYear: 2000 },
      { name: "Information Technology", code: "IT", description: "Department of Information Technology", establishedYear: 2005 },
    ]);
    console.log(`${departments.length} departments created`);

    const cse = departments[0];
    const ece = departments[1];
    const me = departments[2];
    const it = departments[5];

    // ==================== FACULTY ====================
    const facultyData = [
      { email: "rajesh.sharma@college.com", firstName: "Rajesh", lastName: "Sharma", phone: "9876501001", department: cse._id, designation: "professor", qualification: "Ph.D. Computer Science", specialization: "Artificial Intelligence", experience: 18, dateOfBirth: "1975-03-15", gender: "male", joiningDate: "2005-07-01", salary: 120000, address: { street: "12, Nehru Nagar", city: "Mumbai", state: "Maharashtra", pincode: "400001", country: "India" } },
      { email: "priya.nair@college.com", firstName: "Priya", lastName: "Nair", phone: "9876501002", department: ece._id, designation: "associate_professor", qualification: "Ph.D. Electronics", specialization: "VLSI Design", experience: 12, dateOfBirth: "1980-08-22", gender: "female", joiningDate: "2010-06-15", salary: 95000, address: { street: "45, MG Road", city: "Bangalore", state: "Karnataka", pincode: "560001", country: "India" } },
      { email: "amit.patel@college.com", firstName: "Amit", lastName: "Patel", phone: "9876501003", department: me._id, designation: "assistant_professor", qualification: "M.Tech Mechanical", specialization: "Thermodynamics", experience: 8, dateOfBirth: "1985-01-10", gender: "male", joiningDate: "2015-08-01", salary: 75000, address: { street: "78, Ashram Road", city: "Ahmedabad", state: "Gujarat", pincode: "380001", country: "India" } },
      { email: "sunita.reddy@college.com", firstName: "Sunita", lastName: "Reddy", phone: "9876501004", department: it._id, designation: "assistant_professor", qualification: "M.Tech IT", specialization: "Data Science", experience: 6, dateOfBirth: "1988-05-20", gender: "female", joiningDate: "2017-01-10", salary: 70000, address: { street: "23, Banjara Hills", city: "Hyderabad", state: "Telangana", pincode: "500034", country: "India" } },
      { email: "vikram.singh@college.com", firstName: "Vikram", lastName: "Singh", phone: "9876501005", department: cse._id, designation: "lecturer", qualification: "M.Tech Software Engineering", specialization: "Web Technologies", experience: 4, dateOfBirth: "1990-11-05", gender: "male", joiningDate: "2019-07-15", salary: 55000, address: { street: "56, Sector 15", city: "Noida", state: "Uttar Pradesh", pincode: "201301", country: "India" } },
      { email: "meena.iyer@college.com", firstName: "Meena", lastName: "Iyer", phone: "9876501006", department: ece._id, designation: "lecturer", qualification: "M.Tech Communication Systems", specialization: "Signal Processing", experience: 5, dateOfBirth: "1989-07-12", gender: "female", joiningDate: "2018-06-01", salary: 58000, address: { street: "89, Anna Nagar", city: "Chennai", state: "Tamil Nadu", pincode: "600040", country: "India" } },
      { email: "arjun.deshmukh@college.com", firstName: "Arjun", lastName: "Deshmukh", phone: "9876501007", department: cse._id, designation: "assistant_professor", qualification: "Ph.D. Computer Science", specialization: "Machine Learning", experience: 7, dateOfBirth: "1986-09-28", gender: "male", joiningDate: "2016-01-05", salary: 80000, address: { street: "34, FC Road", city: "Pune", state: "Maharashtra", pincode: "411005", country: "India" } },
      { email: "kavitha.bala@college.com", firstName: "Kavitha", lastName: "Balasubramanian", phone: "9876501008", department: it._id, designation: "associate_professor", qualification: "Ph.D. Information Technology", specialization: "Cyber Security", experience: 10, dateOfBirth: "1982-12-03", gender: "female", joiningDate: "2012-08-20", salary: 90000, address: { street: "67, Koramangala", city: "Bangalore", state: "Karnataka", pincode: "560034", country: "India" } },
    ];

    const createdFaculty = [];
    for (let i = 0; i < facultyData.length; i++) {
      const f = facultyData[i];
      const user = await User.create({
        email: f.email, password: "password123", firstName: f.firstName,
        lastName: f.lastName, phone: f.phone, role: "faculty",
      });
      const faculty = await Faculty.create({
        user: user._id, employeeId: `FAC${String(i + 1).padStart(4, "0")}`,
        department: f.department, designation: f.designation,
        qualification: f.qualification, specialization: f.specialization,
        experience: f.experience, dateOfBirth: f.dateOfBirth, gender: f.gender,
        joiningDate: f.joiningDate, salary: f.salary, address: f.address,
      });
      createdFaculty.push(faculty);
    }
    console.log(`${createdFaculty.length} faculty members created`);

    // ==================== STUDENTS ====================
    const studentData = [
      { email: "aarav.mehta@college.com", firstName: "Aarav", lastName: "Mehta", phone: "9876601001", department: cse._id, semester: 3, batch: "2023-2027", gender: "male", dateOfBirth: "2005-04-15", guardian: { name: "Rajendra Mehta", relation: "Father", phone: "9876700001" }, address: { street: "12, Pali Hill", city: "Mumbai", state: "Maharashtra", pincode: "400050", country: "India" } },
      { email: "priya.s@college.com", firstName: "Priya", lastName: "Sharma", phone: "9876601002", department: cse._id, semester: 3, batch: "2023-2027", gender: "female", dateOfBirth: "2005-08-22", guardian: { name: "Suresh Sharma", relation: "Father", phone: "9876700002" }, address: { street: "45, Rajouri Garden", city: "Delhi", state: "Delhi", pincode: "110027", country: "India" } },
      { email: "rohan.gupta@college.com", firstName: "Rohan", lastName: "Gupta", phone: "9876601003", department: ece._id, semester: 5, batch: "2022-2026", gender: "male", dateOfBirth: "2004-01-10", guardian: { name: "Anil Gupta", relation: "Father", phone: "9876700003" }, address: { street: "78, Gomti Nagar", city: "Lucknow", state: "Uttar Pradesh", pincode: "226010", country: "India" } },
      { email: "ananya.k@college.com", firstName: "Ananya", lastName: "Krishnan", phone: "9876601004", department: cse._id, semester: 3, batch: "2023-2027", gender: "female", dateOfBirth: "2005-11-05", guardian: { name: "Mohan Krishnan", relation: "Father", phone: "9876700004" }, address: { street: "23, Indiranagar", city: "Bangalore", state: "Karnataka", pincode: "560038", country: "India" } },
      { email: "vikash.yadav@college.com", firstName: "Vikash", lastName: "Yadav", phone: "9876601005", department: me._id, semester: 5, batch: "2022-2026", gender: "male", dateOfBirth: "2004-06-18", guardian: { name: "Ram Yadav", relation: "Father", phone: "9876700005" }, address: { street: "56, Boring Road", city: "Patna", state: "Bihar", pincode: "800001", country: "India" } },
      { email: "sneha.patil@college.com", firstName: "Sneha", lastName: "Patil", phone: "9876601006", department: it._id, semester: 3, batch: "2023-2027", gender: "female", dateOfBirth: "2005-03-25", guardian: { name: "Manoj Patil", relation: "Father", phone: "9876700006" }, address: { street: "89, Kothrud", city: "Pune", state: "Maharashtra", pincode: "411038", country: "India" } },
      { email: "arjun.m@college.com", firstName: "Arjun", lastName: "Malhotra", phone: "9876601007", department: cse._id, semester: 5, batch: "2022-2026", gender: "male", dateOfBirth: "2004-09-12", guardian: { name: "Sanjay Malhotra", relation: "Father", phone: "9876700007" }, address: { street: "34, Model Town", city: "Jalandhar", state: "Punjab", pincode: "144003", country: "India" } },
      { email: "diya.c@college.com", firstName: "Diya", lastName: "Choudhury", phone: "9876601008", department: ece._id, semester: 3, batch: "2023-2027", gender: "female", dateOfBirth: "2005-07-30", guardian: { name: "Tapas Choudhury", relation: "Father", phone: "9876700008" }, address: { street: "67, Salt Lake", city: "Kolkata", state: "West Bengal", pincode: "700064", country: "India" } },
      { email: "karan.joshi@college.com", firstName: "Karan", lastName: "Joshi", phone: "9876601009", department: me._id, semester: 3, batch: "2023-2027", gender: "male", dateOfBirth: "2005-02-14", guardian: { name: "Vinod Joshi", relation: "Father", phone: "9876700009" }, address: { street: "12, Civil Lines", city: "Jaipur", state: "Rajasthan", pincode: "302006", country: "India" } },
      { email: "nisha.agarwal@college.com", firstName: "Nisha", lastName: "Agarwal", phone: "9876601010", department: it._id, semester: 5, batch: "2022-2026", gender: "female", dateOfBirth: "2004-12-08", guardian: { name: "Prakash Agarwal", relation: "Father", phone: "9876700010" }, address: { street: "45, Hazratganj", city: "Lucknow", state: "Uttar Pradesh", pincode: "226001", country: "India" } },
      { email: "rahul.verma@college.com", firstName: "Rahul", lastName: "Verma", phone: "9876601011", department: cse._id, semester: 5, batch: "2022-2026", gender: "male", dateOfBirth: "2004-04-20", guardian: { name: "Dinesh Verma", relation: "Father", phone: "9876700011" }, address: { street: "78, Arera Colony", city: "Bhopal", state: "Madhya Pradesh", pincode: "462016", country: "India" } },
      { email: "pooja.bhatt@college.com", firstName: "Pooja", lastName: "Bhatt", phone: "9876601012", department: ece._id, semester: 5, batch: "2022-2026", gender: "female", dateOfBirth: "2004-10-15", guardian: { name: "Hemant Bhatt", relation: "Father", phone: "9876700012" }, address: { street: "23, Vastrapur", city: "Ahmedabad", state: "Gujarat", pincode: "380015", country: "India" } },
      { email: "siddharth.m@college.com", firstName: "Siddharth", lastName: "Menon", phone: "9876601013", department: it._id, semester: 3, batch: "2023-2027", gender: "male", dateOfBirth: "2005-06-07", guardian: { name: "Krishna Menon", relation: "Father", phone: "9876700013" }, address: { street: "56, Marine Drive", city: "Kochi", state: "Kerala", pincode: "682031", country: "India" } },
      { email: "ishita.saxena@college.com", firstName: "Ishita", lastName: "Saxena", phone: "9876601014", department: cse._id, semester: 3, batch: "2023-2027", gender: "female", dateOfBirth: "2005-09-19", guardian: { name: "Vivek Saxena", relation: "Father", phone: "9876700014" }, address: { street: "89, Connaught Place", city: "Delhi", state: "Delhi", pincode: "110001", country: "India" } },
      { email: "aditya.pandey@college.com", firstName: "Aditya", lastName: "Pandey", phone: "9876601015", department: me._id, semester: 5, batch: "2022-2026", gender: "male", dateOfBirth: "2004-05-25", guardian: { name: "Ramesh Pandey", relation: "Father", phone: "9876700015" }, address: { street: "34, Sigra", city: "Varanasi", state: "Uttar Pradesh", pincode: "221010", country: "India" } },
    ];

    const createdStudents = [];
    for (let i = 0; i < studentData.length; i++) {
      const s = studentData[i];
      const user = await User.create({
        email: s.email, password: "password123", firstName: s.firstName,
        lastName: s.lastName, phone: s.phone, role: "student",
      });
      const student = await Student.create({
        user: user._id, enrollmentNumber: `STU${String(2023)}${String(i + 1).padStart(4, "0")}`,
        department: s.department, currentSemester: s.semester,
        batch: s.batch, admissionDate: "2023-08-01", dateOfBirth: s.dateOfBirth,
        gender: s.gender, address: s.address, guardian: s.guardian,
      });
      createdStudents.push(student);
    }
    console.log(`${createdStudents.length} students created`);

    // ==================== COURSES ====================
    const coursesData = [
      { name: "Data Structures & Algorithms", code: "CS301", department: cse._id, semester: 3, credits: 4, type: "theory", faculty: createdFaculty[0]._id, maxStudents: 60 },
      { name: "Database Management Systems", code: "CS302", department: cse._id, semester: 3, credits: 4, type: "both", faculty: createdFaculty[4]._id, maxStudents: 60 },
      { name: "Operating Systems", code: "CS501", department: cse._id, semester: 5, credits: 4, type: "theory", faculty: createdFaculty[6]._id, maxStudents: 60 },
      { name: "Computer Networks", code: "CS502", department: cse._id, semester: 5, credits: 3, type: "both", faculty: createdFaculty[0]._id, maxStudents: 60 },
      { name: "Digital Electronics", code: "EC301", department: ece._id, semester: 3, credits: 4, type: "both", faculty: createdFaculty[1]._id, maxStudents: 60 },
      { name: "Signal Processing", code: "EC501", department: ece._id, semester: 5, credits: 4, type: "theory", faculty: createdFaculty[5]._id, maxStudents: 60 },
      { name: "Thermodynamics", code: "ME301", department: me._id, semester: 3, credits: 3, type: "theory", faculty: createdFaculty[2]._id, maxStudents: 60 },
      { name: "Fluid Mechanics", code: "ME501", department: me._id, semester: 5, credits: 4, type: "both", faculty: createdFaculty[2]._id, maxStudents: 60 },
      { name: "Web Technologies", code: "IT301", department: it._id, semester: 3, credits: 3, type: "both", faculty: createdFaculty[3]._id, maxStudents: 60 },
      { name: "Machine Learning", code: "IT501", department: it._id, semester: 5, credits: 4, type: "theory", faculty: createdFaculty[7]._id, maxStudents: 60 },
      { name: "Object Oriented Programming", code: "CS303", department: cse._id, semester: 3, credits: 3, type: "both", faculty: createdFaculty[6]._id, maxStudents: 60 },
      { name: "Microprocessors", code: "EC302", department: ece._id, semester: 3, credits: 3, type: "both", faculty: createdFaculty[1]._id, maxStudents: 60 },
    ];

    const createdCourses = await Course.insertMany(coursesData);
    console.log(`${createdCourses.length} courses created`);

    // ==================== EXAMS ====================
    const examsData = [
      { name: "DSA Midterm Exam", course: createdCourses[0]._id, department: cse._id, semester: 3, type: "midterm", totalMarks: 100, passingMarks: 40, date: "2025-10-15", startTime: "10:00", endTime: "13:00", room: "Hall A" },
      { name: "DBMS Internal Assessment", course: createdCourses[1]._id, department: cse._id, semester: 3, type: "internal", totalMarks: 50, passingMarks: 20, date: "2025-09-20", startTime: "09:00", endTime: "10:30", room: "Room 201" },
      { name: "OS Final Exam", course: createdCourses[2]._id, department: cse._id, semester: 5, type: "final", totalMarks: 100, passingMarks: 40, date: "2025-12-10", startTime: "10:00", endTime: "13:00", room: "Hall B" },
      { name: "Digital Electronics Practical", course: createdCourses[4]._id, department: ece._id, semester: 3, type: "practical", totalMarks: 50, passingMarks: 20, date: "2025-10-25", startTime: "14:00", endTime: "17:00", room: "Lab 1" },
      { name: "Web Tech Quiz 1", course: createdCourses[8]._id, department: it._id, semester: 3, type: "quiz", totalMarks: 20, passingMarks: 8, date: "2025-09-10", startTime: "11:00", endTime: "11:30", room: "Room 105" },
    ];

    const createdExams = await Exam.insertMany(examsData);
    console.log(`${createdExams.length} exams created`);

    // Exam results for DSA Midterm (CSE sem 3 students)
    const cseSem3Students = createdStudents.filter((s, i) =>
      [0, 1, 3, 13].includes(i) // Aarav, Priya S, Ananya, Ishita
    );
    const dsaResults = cseSem3Students.map((s, i) => ({
      exam: createdExams[0]._id,
      student: s._id,
      marksObtained: [78, 85, 92, 71][i],
      grade: ["B+", "A", "A+", "B"][i],
      isPublished: true,
    }));
    await ExamResult.insertMany(dsaResults);
    console.log(`${dsaResults.length} exam results created`);

    // ==================== FEE STRUCTURES ====================
    const feeStructures = await FeeStructure.insertMany([
      {
        name: "CSE Semester 3 Fees",
        department: cse._id, semester: 3, academicYear: "2025-2026",
        components: [
          { name: "Tuition Fee", amount: 45000 },
          { name: "Lab Fee", amount: 8000 },
          { name: "Library Fee", amount: 3000 },
          { name: "Development Fee", amount: 5000 },
          { name: "Exam Fee", amount: 2000 },
        ],
        totalAmount: 63000,
        dueDate: "2025-08-15",
      },
      {
        name: "ECE Semester 3 Fees",
        department: ece._id, semester: 3, academicYear: "2025-2026",
        components: [
          { name: "Tuition Fee", amount: 42000 },
          { name: "Lab Fee", amount: 10000 },
          { name: "Library Fee", amount: 3000 },
          { name: "Development Fee", amount: 5000 },
        ],
        totalAmount: 60000,
        dueDate: "2025-08-15",
      },
      {
        name: "IT Semester 3 Fees",
        department: it._id, semester: 3, academicYear: "2025-2026",
        components: [
          { name: "Tuition Fee", amount: 40000 },
          { name: "Lab Fee", amount: 7000 },
          { name: "Library Fee", amount: 3000 },
          { name: "Development Fee", amount: 4000 },
        ],
        totalAmount: 54000,
        dueDate: "2025-08-15",
      },
    ]);
    console.log(`${feeStructures.length} fee structures created`);

    // Fee payments
    const feePayments = [
      { student: createdStudents[0]._id, feeStructure: feeStructures[0]._id, amountPaid: 63000, totalAmount: 63000, balanceAmount: 0, status: "paid", paymentMethod: "online", paymentDate: "2025-08-10", receiptNumber: "REC-2025-001" },
      { student: createdStudents[1]._id, feeStructure: feeStructures[0]._id, amountPaid: 30000, totalAmount: 63000, balanceAmount: 33000, status: "partial", paymentMethod: "bank_transfer", paymentDate: "2025-08-12", receiptNumber: "REC-2025-002" },
      { student: createdStudents[3]._id, feeStructure: feeStructures[0]._id, amountPaid: 0, totalAmount: 63000, balanceAmount: 63000, status: "pending" },
      { student: createdStudents[7]._id, feeStructure: feeStructures[1]._id, amountPaid: 60000, totalAmount: 60000, balanceAmount: 0, status: "paid", paymentMethod: "cash", paymentDate: "2025-08-05", receiptNumber: "REC-2025-003" },
      { student: createdStudents[5]._id, feeStructure: feeStructures[2]._id, amountPaid: 54000, totalAmount: 54000, balanceAmount: 0, status: "paid", paymentMethod: "online", paymentDate: "2025-08-08", receiptNumber: "REC-2025-004" },
    ];
    await FeePayment.insertMany(feePayments);
    console.log(`${feePayments.length} fee payments created`);

    // ==================== ATTENDANCE ====================
    const today = new Date();
    const attendanceRecords = [];
    // CSE Sem 3 students for DSA course - past 5 days
    for (let d = 1; d <= 5; d++) {
      const date = new Date(today);
      date.setDate(date.getDate() - d);
      if (date.getDay() === 0 || date.getDay() === 6) continue; // skip weekends
      for (const student of cseSem3Students) {
        attendanceRecords.push({
          student: student._id,
          course: createdCourses[0]._id,
          faculty: createdFaculty[0]._id,
          date: date.toISOString().split("T")[0],
          status: Math.random() > 0.15 ? "present" : Math.random() > 0.5 ? "absent" : "late",
        });
      }
    }
    if (attendanceRecords.length > 0) {
      await Attendance.insertMany(attendanceRecords);
      console.log(`${attendanceRecords.length} attendance records created`);
    }

    // ==================== NOTICES ====================
    const notices = await Notice.insertMany([
      {
        title: "Mid-Semester Examination Schedule Released",
        content: "The mid-semester examination schedule for all departments has been released. Students are requested to check the timetable section for their respective exam dates and timings. All students must carry their ID cards to the examination hall.",
        author: superAdmin._id,
        priority: "high",
        targetAudience: ["students"],
        isPublished: true,
      },
      {
        title: "Fee Payment Deadline - Last Date 15th August",
        content: "All students are reminded that the last date for semester fee payment is 15th August 2025. Late payment will attract a fine of Rs. 100 per day. Students facing financial difficulties may contact the accounts office for installment options.",
        author: superAdmin._id,
        priority: "urgent",
        targetAudience: ["students", "parents"],
        isPublished: true,
      },
      {
        title: "Annual Cultural Fest - Technotsav 2025",
        content: "We are pleased to announce the annual cultural and technical fest 'Technotsav 2025' scheduled for 20th-22nd November. Registrations for various events including coding competition, robotics, debate, and cultural performances are now open. Contact your department coordinator for details.",
        author: superAdmin._id,
        priority: "medium",
        targetAudience: ["all"],
        isPublished: true,
      },
      {
        title: "Diwali Holiday Notice",
        content: "The college will remain closed from 20th October to 25th October on account of Diwali vacation. Classes will resume on 26th October. Hostel students may contact the hostel warden for stay arrangements during the break.",
        author: superAdmin._id,
        priority: "medium",
        targetAudience: ["all"],
        isPublished: true,
      },
      {
        title: "Campus Placement Drive - Infosys & TCS",
        content: "Infosys and TCS will be conducting campus placement drives on 5th and 8th December respectively. Eligible students (CSE, IT, ECE with 60%+ aggregate) must register on the placement portal before 25th November. Pre-placement talk will be held in the auditorium.",
        author: superAdmin._id,
        department: cse._id,
        priority: "high",
        targetAudience: ["students"],
        isPublished: true,
      },
    ]);
    console.log(`${notices.length} notices created`);

    // ==================== LEAVES ====================
    const leaves = await Leave.insertMany([
      {
        applicant: createdFaculty[2]._id,
        applicantModel: "Faculty",
        leaveType: "casual",
        startDate: "2025-10-05",
        endDate: "2025-10-07",
        totalDays: 3,
        reason: "Family function in hometown",
        status: "approved",
        approvedBy: superAdmin._id,
        approvalRemarks: "Approved. Arrange for substitute.",
      },
      {
        applicant: createdStudents[0]._id,
        applicantModel: "Student",
        leaveType: "sick",
        startDate: "2025-09-28",
        endDate: "2025-09-30",
        totalDays: 3,
        reason: "Fever and cold, doctor has advised rest",
        status: "approved",
        approvedBy: superAdmin._id,
      },
      {
        applicant: createdStudents[4]._id,
        applicantModel: "Student",
        leaveType: "casual",
        startDate: "2025-10-10",
        endDate: "2025-10-11",
        totalDays: 2,
        reason: "Sister's wedding ceremony",
        status: "pending",
      },
      {
        applicant: createdFaculty[5]._id,
        applicantModel: "Faculty",
        leaveType: "study",
        startDate: "2025-11-01",
        endDate: "2025-11-05",
        totalDays: 5,
        reason: "Attending IEEE conference on Signal Processing in Delhi",
        status: "pending",
      },
    ]);
    console.log(`${leaves.length} leave applications created`);

    // ==================== TIMETABLES ====================
    const timetables = await Timetable.insertMany([
      {
        department: cse._id,
        semester: 3,
        academicYear: "2025-2026",
        slots: [
          { day: "monday", startTime: "09:00", endTime: "10:00", course: createdCourses[0]._id, faculty: createdFaculty[0]._id, room: "A-101", type: "lecture" },
          { day: "monday", startTime: "10:00", endTime: "11:00", course: createdCourses[1]._id, faculty: createdFaculty[4]._id, room: "A-102", type: "lecture" },
          { day: "monday", startTime: "11:15", endTime: "12:15", course: createdCourses[10]._id, faculty: createdFaculty[6]._id, room: "A-103", type: "lecture" },
          { day: "tuesday", startTime: "09:00", endTime: "10:00", course: createdCourses[10]._id, faculty: createdFaculty[6]._id, room: "A-101", type: "lecture" },
          { day: "tuesday", startTime: "10:00", endTime: "11:00", course: createdCourses[0]._id, faculty: createdFaculty[0]._id, room: "A-102", type: "tutorial" },
          { day: "tuesday", startTime: "14:00", endTime: "16:00", course: createdCourses[1]._id, faculty: createdFaculty[4]._id, room: "Lab-1", type: "lab" },
          { day: "wednesday", startTime: "09:00", endTime: "10:00", course: createdCourses[1]._id, faculty: createdFaculty[4]._id, room: "A-101", type: "lecture" },
          { day: "wednesday", startTime: "10:00", endTime: "11:00", course: createdCourses[0]._id, faculty: createdFaculty[0]._id, room: "A-102", type: "lecture" },
          { day: "wednesday", startTime: "11:15", endTime: "12:15", course: createdCourses[10]._id, faculty: createdFaculty[6]._id, room: "A-103", type: "tutorial" },
          { day: "thursday", startTime: "09:00", endTime: "10:00", course: createdCourses[0]._id, faculty: createdFaculty[0]._id, room: "A-101", type: "lecture" },
          { day: "thursday", startTime: "10:00", endTime: "12:00", course: createdCourses[10]._id, faculty: createdFaculty[6]._id, room: "Lab-2", type: "lab" },
          { day: "thursday", startTime: "14:00", endTime: "15:00", course: createdCourses[1]._id, faculty: createdFaculty[4]._id, room: "A-102", type: "lecture" },
          { day: "friday", startTime: "09:00", endTime: "10:00", course: createdCourses[10]._id, faculty: createdFaculty[6]._id, room: "A-101", type: "lecture" },
          { day: "friday", startTime: "10:00", endTime: "11:00", course: createdCourses[1]._id, faculty: createdFaculty[4]._id, room: "A-102", type: "tutorial" },
          { day: "friday", startTime: "14:00", endTime: "16:00", course: createdCourses[0]._id, faculty: createdFaculty[0]._id, room: "Lab-1", type: "lab" },
          { day: "saturday", startTime: "09:00", endTime: "10:00", course: createdCourses[0]._id, faculty: createdFaculty[0]._id, room: "A-101", type: "tutorial" },
        ],
      },
      {
        department: cse._id,
        semester: 5,
        academicYear: "2025-2026",
        slots: [
          { day: "monday", startTime: "09:00", endTime: "10:00", course: createdCourses[2]._id, faculty: createdFaculty[6]._id, room: "B-201", type: "lecture" },
          { day: "monday", startTime: "10:00", endTime: "11:00", course: createdCourses[3]._id, faculty: createdFaculty[0]._id, room: "B-202", type: "lecture" },
          { day: "tuesday", startTime: "09:00", endTime: "10:00", course: createdCourses[3]._id, faculty: createdFaculty[0]._id, room: "B-201", type: "lecture" },
          { day: "tuesday", startTime: "10:00", endTime: "12:00", course: createdCourses[2]._id, faculty: createdFaculty[6]._id, room: "Lab-3", type: "lab" },
          { day: "wednesday", startTime: "09:00", endTime: "10:00", course: createdCourses[2]._id, faculty: createdFaculty[6]._id, room: "B-201", type: "lecture" },
          { day: "wednesday", startTime: "14:00", endTime: "16:00", course: createdCourses[3]._id, faculty: createdFaculty[0]._id, room: "Lab-4", type: "lab" },
          { day: "thursday", startTime: "09:00", endTime: "10:00", course: createdCourses[3]._id, faculty: createdFaculty[0]._id, room: "B-202", type: "tutorial" },
          { day: "thursday", startTime: "10:00", endTime: "11:00", course: createdCourses[2]._id, faculty: createdFaculty[6]._id, room: "B-201", type: "lecture" },
          { day: "friday", startTime: "09:00", endTime: "10:00", course: createdCourses[2]._id, faculty: createdFaculty[6]._id, room: "B-201", type: "tutorial" },
          { day: "friday", startTime: "10:00", endTime: "11:00", course: createdCourses[3]._id, faculty: createdFaculty[0]._id, room: "B-202", type: "lecture" },
        ],
      },
      {
        department: ece._id,
        semester: 3,
        academicYear: "2025-2026",
        slots: [
          { day: "monday", startTime: "09:00", endTime: "10:00", course: createdCourses[4]._id, faculty: createdFaculty[1]._id, room: "C-101", type: "lecture" },
          { day: "monday", startTime: "10:00", endTime: "11:00", course: createdCourses[11]._id, faculty: createdFaculty[1]._id, room: "C-102", type: "lecture" },
          { day: "tuesday", startTime: "09:00", endTime: "10:00", course: createdCourses[11]._id, faculty: createdFaculty[1]._id, room: "C-101", type: "lecture" },
          { day: "tuesday", startTime: "14:00", endTime: "16:00", course: createdCourses[4]._id, faculty: createdFaculty[1]._id, room: "ECE-Lab-1", type: "lab" },
          { day: "wednesday", startTime: "09:00", endTime: "10:00", course: createdCourses[4]._id, faculty: createdFaculty[1]._id, room: "C-101", type: "lecture" },
          { day: "wednesday", startTime: "10:00", endTime: "11:00", course: createdCourses[11]._id, faculty: createdFaculty[1]._id, room: "C-102", type: "tutorial" },
          { day: "thursday", startTime: "09:00", endTime: "10:00", course: createdCourses[4]._id, faculty: createdFaculty[1]._id, room: "C-101", type: "tutorial" },
          { day: "thursday", startTime: "14:00", endTime: "16:00", course: createdCourses[11]._id, faculty: createdFaculty[1]._id, room: "ECE-Lab-2", type: "lab" },
          { day: "friday", startTime: "09:00", endTime: "10:00", course: createdCourses[11]._id, faculty: createdFaculty[1]._id, room: "C-101", type: "lecture" },
          { day: "friday", startTime: "10:00", endTime: "11:00", course: createdCourses[4]._id, faculty: createdFaculty[1]._id, room: "C-102", type: "lecture" },
        ],
      },
      {
        department: it._id,
        semester: 3,
        academicYear: "2025-2026",
        slots: [
          { day: "monday", startTime: "09:00", endTime: "10:00", course: createdCourses[8]._id, faculty: createdFaculty[3]._id, room: "D-101", type: "lecture" },
          { day: "tuesday", startTime: "09:00", endTime: "10:00", course: createdCourses[8]._id, faculty: createdFaculty[3]._id, room: "D-101", type: "lecture" },
          { day: "tuesday", startTime: "14:00", endTime: "16:00", course: createdCourses[8]._id, faculty: createdFaculty[3]._id, room: "IT-Lab-1", type: "lab" },
          { day: "wednesday", startTime: "09:00", endTime: "10:00", course: createdCourses[8]._id, faculty: createdFaculty[3]._id, room: "D-101", type: "tutorial" },
          { day: "thursday", startTime: "09:00", endTime: "10:00", course: createdCourses[8]._id, faculty: createdFaculty[3]._id, room: "D-101", type: "lecture" },
          { day: "friday", startTime: "14:00", endTime: "16:00", course: createdCourses[8]._id, faculty: createdFaculty[3]._id, room: "IT-Lab-1", type: "lab" },
        ],
      },
    ]);
    console.log(`${timetables.length} timetables created`);

    // ==================== AGENCIES ====================
    const agencies = await Agency.insertMany([
      {
        name: "Bright Future Educational Consultants",
        code: "AGY001",
        type: "agency",
        contactPerson: "Suresh Kapoor",
        email: "contact@brightfuture.in",
        phone: "9988776601",
        address: { street: "12, Park Street", city: "Mumbai", state: "Maharashtra", pincode: "400020", country: "India" },
        commissionRate: 5,
        agreementDate: "2024-01-15",
        agreementExpiry: "2027-01-14",
        description: "Leading admission consultancy specializing in engineering colleges across India.",
        website: "https://brightfuture.in",
        status: "active",
        createdBy: superAdmin._id,
      },
      {
        name: "EduPath Career Counselors",
        code: "AGY002",
        type: "consultant",
        contactPerson: "Anita Verma",
        email: "info@edupath.co.in",
        phone: "9988776602",
        address: { street: "45, MG Road", city: "Bangalore", state: "Karnataka", pincode: "560001", country: "India" },
        commissionRate: 4,
        agreementDate: "2023-06-10",
        agreementExpiry: "2026-06-09",
        description: "Career counseling and admission guidance for technical and management courses.",
        website: "https://edupath.co.in",
        status: "active",
        createdBy: superAdmin._id,
      },
      {
        name: "Karnataka CET Cell",
        code: "AGY003",
        type: "government",
        contactPerson: "KEA Office",
        email: "kea@karnataka.gov.in",
        phone: "08023460460",
        address: { street: "18th Cross, Malleshwaram", city: "Bangalore", state: "Karnataka", pincode: "560012", country: "India" },
        commissionRate: 0,
        description: "Government counseling body for engineering admissions through Karnataka CET.",
        website: "https://kea.kar.nic.in",
        status: "active",
        createdBy: superAdmin._id,
      },
      {
        name: "COMEDK Allotment Portal",
        code: "AGY004",
        type: "portal",
        contactPerson: "COMEDK Helpdesk",
        email: "helpdesk@comedk.org",
        phone: "08040611500",
        address: { street: "132, II Floor, 11th Main", city: "Bangalore", state: "Karnataka", pincode: "560003", country: "India" },
        commissionRate: 0,
        description: "Online portal for COMEDK UGET admissions to private engineering colleges.",
        website: "https://www.comedk.org",
        status: "active",
        createdBy: superAdmin._id,
      },
      {
        name: "NextGen Admission Partners",
        code: "AGY005",
        type: "partner",
        contactPerson: "Rohit Bhatnagar",
        email: "rohit@nextgenadmissions.com",
        phone: "9988776605",
        address: { street: "78, Sector 18", city: "Noida", state: "Uttar Pradesh", pincode: "201301", country: "India" },
        commissionRate: 6,
        agreementDate: "2024-03-01",
        agreementExpiry: "2027-02-28",
        description: "Strategic admission partner with offline reach across North India.",
        website: "https://nextgenadmissions.com",
        status: "active",
        createdBy: superAdmin._id,
      },
      {
        name: "Global Edu Connect",
        code: "AGY006",
        type: "agency",
        contactPerson: "Meera Pillai",
        email: "meera@globaleduconnect.in",
        phone: "9988776606",
        address: { street: "23, Anna Salai", city: "Chennai", state: "Tamil Nadu", pincode: "600002", country: "India" },
        commissionRate: 5,
        agreementDate: "2023-09-12",
        agreementExpiry: "2026-09-11",
        description: "Multi-state admission agency focused on tier-2 engineering colleges.",
        website: "https://globaleduconnect.in",
        status: "active",
        createdBy: superAdmin._id,
      },
    ]);
    console.log(`${agencies.length} agencies created`);

    // ==================== INQUIRIES ====================
    const inquiriesData = [
      // 6 NEW
      { firstName: "Rohan", lastName: "Kumar", email: "rohan.k@gmail.com", phone: "9123456701", source: "walkin", programInterest: cse._id, academicYear: "2025-2026", notes: "Walked in asking about CSE seats and fees", status: "new" },
      { firstName: "Sneha", lastName: "Pillai", email: "sneha.p@gmail.com", phone: "9123456702", source: "phone", programInterest: it._id, academicYear: "2025-2026", notes: "Called inquiring about IT department curriculum", status: "new" },
      { firstName: "Aakash", lastName: "Das", email: "aakash.d@gmail.com", phone: "9123456703", source: "website", programInterest: ece._id, academicYear: "2025-2026", notes: "Submitted website contact form", status: "new" },
      { firstName: "Tanvi", lastName: "Joshi", email: "tanvi.j@gmail.com", phone: "9123456704", source: "agency", agency: agencies[0]._id, programInterest: cse._id, academicYear: "2025-2026", notes: "Referred by Bright Future agency", status: "new" },
      { firstName: "Manoj", lastName: "Bansal", email: "manoj.b@gmail.com", phone: "9123456705", source: "event", programInterest: me._id, academicYear: "2025-2026", notes: "Met at education fair in Pune", status: "new" },
      { firstName: "Pooja", lastName: "Reddy", email: "pooja.r@gmail.com", phone: "9123456706", source: "social", programInterest: it._id, academicYear: "2025-2026", notes: "Reached out via Instagram DM", status: "new" },

      // 5 CONTACTED
      { firstName: "Karthik", lastName: "Iyer", email: "karthik.i@gmail.com", phone: "9123456707", source: "walkin", programInterest: cse._id, academicYear: "2025-2026", notes: "Visited campus with parents", status: "contacted", followUps: [{ date: new Date(), note: "Initial call done. Sent brochure via email.", by: superAdmin._id }] },
      { firstName: "Divya", lastName: "Menon", email: "divya.m@gmail.com", phone: "9123456708", source: "referral", referredBy: createdStudents[0].user, referrerName: "Aarav Mehta", programInterest: cse._id, academicYear: "2025-2026", notes: "Referred by current CSE student", status: "contacted", followUps: [{ date: new Date(), note: "Discussed CSE curriculum and placements", by: superAdmin._id }] },
      { firstName: "Vivek", lastName: "Singh", email: "vivek.s@gmail.com", phone: "9123456709", source: "phone", programInterest: ece._id, academicYear: "2025-2026", notes: "Asked about hostel facilities", status: "contacted", followUps: [{ date: new Date(), note: "Hostel info shared", by: superAdmin._id }] },
      { firstName: "Riya", lastName: "Saxena", email: "riya.s@gmail.com", phone: "9123456710", source: "agency", agency: agencies[1]._id, programInterest: it._id, academicYear: "2025-2026", notes: "EduPath sent profile", status: "contacted", followUps: [{ date: new Date(), note: "Counsellor explained admission process", by: superAdmin._id }] },
      { firstName: "Naveen", lastName: "Rao", email: "naveen.r@gmail.com", phone: "9123456711", source: "website", programInterest: me._id, academicYear: "2025-2026", notes: "Filled inquiry form", status: "contacted", followUps: [{ date: new Date(), note: "Sent course details PDF", by: superAdmin._id }] },

      // 4 INTERESTED
      { firstName: "Arpita", lastName: "Nair", email: "arpita.n@gmail.com", phone: "9123456712", source: "agency", agency: agencies[4]._id, programInterest: cse._id, academicYear: "2025-2026", notes: "Very keen on CSE-AI specialization", status: "interested", followUps: [{ date: new Date(Date.now() - 86400000 * 5), note: "First call, shared brochure", by: superAdmin._id }, { date: new Date(), note: "Confirmed interest, asked about scholarship", by: superAdmin._id }] },
      { firstName: "Harshit", lastName: "Mishra", email: "harshit.m@gmail.com", phone: "9123456713", source: "referral", referredBy: createdStudents[3].user, referrerName: "Ananya Krishnan", programInterest: cse._id, academicYear: "2025-2026", notes: "Wants to apply for CSE", status: "interested" },
      { firstName: "Lavanya", lastName: "Bhat", email: "lavanya.b@gmail.com", phone: "9123456714", source: "walkin", programInterest: it._id, academicYear: "2025-2026", notes: "Visited twice, very interested", status: "interested", followUps: [{ date: new Date(), note: "Toured campus, met faculty", by: superAdmin._id }] },
      { firstName: "Ankit", lastName: "Pawar", email: "ankit.p@gmail.com", phone: "9123456715", source: "event", programInterest: me._id, academicYear: "2025-2026", notes: "Met at engineering expo", status: "interested" },

      // 3 FOLLOW_UP
      { firstName: "Sweta", lastName: "Mukherjee", email: "sweta.m@gmail.com", phone: "9123456716", source: "agency", agency: agencies[5]._id, programInterest: ece._id, academicYear: "2025-2026", notes: "Awaiting decision from family", status: "follow_up", followUps: [{ date: new Date(Date.now() - 86400000 * 10), note: "First contact", by: superAdmin._id }, { date: new Date(Date.now() - 86400000 * 3), note: "Discussing with parents", by: superAdmin._id, nextFollowUp: new Date(Date.now() + 86400000 * 4) }] },
      { firstName: "Imran", lastName: "Khan", email: "imran.k@gmail.com", phone: "9123456717", source: "phone", programInterest: cse._id, academicYear: "2025-2026", notes: "Comparing with another college", status: "follow_up", followUps: [{ date: new Date(Date.now() - 86400000 * 7), note: "Sent comparison sheet", by: superAdmin._id, nextFollowUp: new Date(Date.now() + 86400000 * 3) }] },
      { firstName: "Pratiksha", lastName: "Kale", email: "pratiksha.k@gmail.com", phone: "9123456718", source: "website", programInterest: it._id, academicYear: "2025-2026", notes: "Wants campus visit before deciding", status: "follow_up", followUps: [{ date: new Date(), note: "Scheduled campus visit for next Saturday", by: superAdmin._id, nextFollowUp: new Date(Date.now() + 86400000 * 6) }] },

      // 4 CONVERTED
      { firstName: "Vaibhav", lastName: "Tiwari", email: "vaibhav.t@gmail.com", phone: "9123456719", source: "agency", agency: agencies[0]._id, programInterest: cse._id, academicYear: "2025-2026", notes: "Successfully converted to admission", status: "converted", followUps: [{ date: new Date(Date.now() - 86400000 * 14), note: "Initial inquiry", by: superAdmin._id }, { date: new Date(Date.now() - 86400000 * 7), note: "Confirmed enrolment", by: superAdmin._id }] },
      { firstName: "Sakshi", lastName: "Choudhary", email: "sakshi.c@gmail.com", phone: "9123456720", source: "referral", referredBy: createdStudents[1].user, referrerName: "Priya Sharma", programInterest: it._id, academicYear: "2025-2026", notes: "Converted from referral", status: "converted" },
      { firstName: "Yash", lastName: "Goel", email: "yash.g@gmail.com", phone: "9123456721", source: "walkin", programInterest: ece._id, academicYear: "2025-2026", notes: "Walked in and applied same day", status: "converted" },
      { firstName: "Trisha", lastName: "Banerjee", email: "trisha.b@gmail.com", phone: "9123456722", source: "agency", agency: agencies[1]._id, programInterest: cse._id, academicYear: "2025-2026", notes: "EduPath conversion", status: "converted" },

      // 2 NOT_INTERESTED
      { firstName: "Deepak", lastName: "Yadav", email: "deepak.y@gmail.com", phone: "9123456723", source: "phone", programInterest: me._id, academicYear: "2025-2026", notes: "Decided to take a gap year", status: "not_interested", closedReason: "Taking gap year" },
      { firstName: "Megha", lastName: "Sinha", email: "megha.s@gmail.com", phone: "9123456724", source: "website", programInterest: it._id, academicYear: "2025-2026", notes: "Chose another college", status: "not_interested", closedReason: "Joined competing college" },

      // 1 CLOSED
      { firstName: "Ravi", lastName: "Pal", email: "ravi.p@gmail.com", phone: "9123456725", source: "agency", agency: agencies[2]._id, programInterest: cse._id, academicYear: "2025-2026", notes: "Did not respond to follow-ups", status: "closed", closedReason: "Unreachable after 3 attempts" },
    ];

    const createdInquiries: any[] = [];
    for (const inq of inquiriesData) {
      const num: string = `INQ${new Date().getFullYear()}${String(createdInquiries.length + 1).padStart(5, "0")}`;
      const created: any = await Inquiry.create({
        ...inq,
        inquiryNumber: num,
        assignedTo: superAdmin._id,
        createdBy: superAdmin._id,
      });
      createdInquiries.push(created);
    }
    console.log(`${createdInquiries.length} inquiries created`);

    // ==================== ADMISSIONS ====================
    // Rich, varied data pools so every admission gets realistic field values
    const PU_COLLEGES = [
      { institution: "Christ PU College", board: "Karnataka State Board", percentage: 82.4 },
      { institution: "Jain PU College", board: "Karnataka State Board", percentage: 78.6 },
      { institution: "Delhi Public School", board: "CBSE", percentage: 89.2 },
      { institution: "Kendriya Vidyalaya No. 1", board: "CBSE", percentage: 84.8 },
      { institution: "St. Xavier's HSC", board: "ICSE", percentage: 91.5 },
      { institution: "Bishop Cotton Boys' School", board: "ICSE", percentage: 86.0 },
      { institution: "Amrita Vidyalayam", board: "CBSE", percentage: 79.3 },
      { institution: "Narayana Junior College", board: "Andhra Pradesh State Board", percentage: 93.7 },
      { institution: "Sri Chaitanya Junior College", board: "Telangana State Board", percentage: 90.1 },
      { institution: "Modern HSC, Pune", board: "Maharashtra State Board", percentage: 81.5 },
      { institution: "Rishi Valley School", board: "ICSE", percentage: 88.9 },
      { institution: "DAV Public School", board: "CBSE", percentage: 76.4 },
    ];

    const ADDRESSES = [
      { street: "12, MG Road", city: "Bangalore", state: "Karnataka", pincode: "560001", country: "India" },
      { street: "45, Brigade Road", city: "Bangalore", state: "Karnataka", pincode: "560025", country: "India" },
      { street: "78, FC Road, Shivajinagar", city: "Pune", state: "Maharashtra", pincode: "411004", country: "India" },
      { street: "23, Anna Salai", city: "Chennai", state: "Tamil Nadu", pincode: "600002", country: "India" },
      { street: "56, Banjara Hills, Road No. 12", city: "Hyderabad", state: "Telangana", pincode: "500034", country: "India" },
      { street: "89, Connaught Place", city: "New Delhi", state: "Delhi", pincode: "110001", country: "India" },
      { street: "34, Park Street", city: "Kolkata", state: "West Bengal", pincode: "700016", country: "India" },
      { street: "67, Marine Drive", city: "Mumbai", state: "Maharashtra", pincode: "400020", country: "India" },
      { street: "21, SG Highway, Bodakdev", city: "Ahmedabad", state: "Gujarat", pincode: "380054", country: "India" },
      { street: "90, MI Road, C-Scheme", city: "Jaipur", state: "Rajasthan", pincode: "302001", country: "India" },
      { street: "11, Civil Lines", city: "Lucknow", state: "Uttar Pradesh", pincode: "226001", country: "India" },
      { street: "44, Bistupur Main Road", city: "Jamshedpur", state: "Jharkhand", pincode: "831001", country: "India" },
    ];

    const GUARDIANS = [
      { name: "Rajesh Kumar Sharma", relation: "Father", phone: "9845012301", email: "rajesh.sharma.parent@gmail.com", occupation: "Business Owner" },
      { name: "Sunita Devi", relation: "Mother", phone: "9845012302", email: "sunita.devi.parent@gmail.com", occupation: "Homemaker" },
      { name: "Vikram Singh Rathore", relation: "Father", phone: "9845012303", email: "vikram.rathore@gmail.com", occupation: "Government Officer" },
      { name: "Anita Sharma", relation: "Mother", phone: "9845012304", email: "anita.sharma.parent@gmail.com", occupation: "School Teacher" },
      { name: "Ramesh Iyer", relation: "Father", phone: "9845012305", email: "ramesh.iyer@gmail.com", occupation: "Software Engineer" },
      { name: "Lakshmi Reddy", relation: "Mother", phone: "9845012306", email: "lakshmi.reddy@gmail.com", occupation: "Doctor" },
      { name: "Pradeep Mehta", relation: "Father", phone: "9845012307", email: "pradeep.mehta@gmail.com", occupation: "Chartered Accountant" },
      { name: "Kavita Patel", relation: "Mother", phone: "9845012308", email: "kavita.patel@gmail.com", occupation: "Bank Manager" },
      { name: "Suresh Joshi", relation: "Father", phone: "9845012309", email: "suresh.joshi@gmail.com", occupation: "Architect" },
      { name: "Meena Khanna", relation: "Mother", phone: "9845012310", email: "meena.khanna@gmail.com", occupation: "Lawyer" },
      { name: "Dinesh Pillai", relation: "Father", phone: "9845012311", email: "dinesh.pillai@gmail.com", occupation: "Civil Engineer" },
      { name: "Geeta Verma", relation: "Mother", phone: "9845012312", email: "geeta.verma@gmail.com", occupation: "College Lecturer" },
    ];

    const CATEGORIES = ["general", "general", "obc", "general", "obc", "sc", "ews", "general", "st", "obc", "general", "ews"];

    const STANDARD_DOCS = [
      { name: "10th Marksheet", url: "/docs/sample/10th-marksheet.pdf" },
      { name: "12th Marksheet", url: "/docs/sample/12th-marksheet.pdf" },
      { name: "Transfer Certificate", url: "/docs/sample/tc.pdf" },
      { name: "Aadhaar Card", url: "/docs/sample/aadhaar.pdf" },
      { name: "Passport Photo", url: "/docs/sample/photo.jpg" },
    ];

    const REMARKS_BY_STATUS: Record<string, string[]> = {
      applied: [
        "Application received, pending document verification.",
        "Initial application submitted via online portal.",
        "Documents uploaded successfully, awaiting review.",
      ],
      under_review: [
        "Documents under verification by admissions team.",
        "Awaiting confirmation from previous institution.",
        "Eligibility check in progress.",
      ],
      accepted: [
        "Strong academic profile, recommended for admission.",
        "Meets all eligibility criteria. Offer letter dispatched.",
        "Excellent entrance score. Selected for the course.",
      ],
      rejected: [
        "Did not meet minimum eligibility percentage.",
        "Incomplete documentation despite multiple reminders.",
        "Course quota full for this academic year.",
      ],
      enrolled: [
        "Enrolled successfully. Fee paid in full.",
        "Joined the program. Welcome kit dispatched.",
        "Enrollment confirmed. Orientation scheduled.",
      ],
      cancelled: [
        "Candidate withdrew the application.",
        "Cancelled at applicant's request.",
      ],
    };

    const FEE_BY_DEPT: Record<string, number> = {
      [String(cse._id)]: 125000,
      [String(it._id)]: 115000,
      [String(ece._id)]: 105000,
      [String(me._id)]: 95000,
    };

    const pick = <T>(arr: T[], i: number): T => arr[i % arr.length];

    let admIndex = 0;

    const buildAdmission = (overrides: any) => {
      const i = admIndex++;
      const prevEdu = overrides.previousEducation
        ? { ...pick(PU_COLLEGES, i), ...overrides.previousEducation }
        : { ...pick(PU_COLLEGES, i), yearOfPassing: 2025 };
      if (!("yearOfPassing" in prevEdu) || !prevEdu.yearOfPassing) {
        (prevEdu as any).yearOfPassing = 2025;
      }
      const address = { ...pick(ADDRESSES, i), ...(overrides.address || {}) };
      const guardian = { ...pick(GUARDIANS, i + 1), ...(overrides.guardian || {}) };
      const category = overrides.category || pick(CATEGORIES, i);
      const status = overrides.status || "applied";
      const remarks =
        overrides.remarks || pick(REMARKS_BY_STATUS[status] || REMARKS_BY_STATUS.applied, i);
      // DOB: between 2005-06-01 and 2007-12-15, varied per index
      const dobYear = 2005 + (i % 3);
      const dobMonth = ((i * 7) % 12) + 1;
      const dobDay = ((i * 11) % 27) + 1;
      const dateOfBirth =
        overrides.dateOfBirth ||
        new Date(`${dobYear}-${String(dobMonth).padStart(2, "0")}-${String(dobDay).padStart(2, "0")}`);

      return {
        firstName: overrides.firstName,
        lastName: overrides.lastName,
        email: overrides.email,
        phone: overrides.phone,
        dateOfBirth,
        gender: overrides.gender || "male",
        category,
        department: overrides.department,
        academicYear: overrides.academicYear || "2025-2026",
        batch: overrides.batch || "2025-2029",
        previousEducation: prevEdu,
        entranceExam: overrides.entranceExam,
        address,
        guardian,
        feeQuoted: overrides.feeQuoted || FEE_BY_DEPT[String(overrides.department)] || 95000,
        documents: overrides.documents || STANDARD_DOCS,
        sourceCategory: overrides.sourceCategory,
        source: overrides.source,
        referenceId: overrides.referenceId,
        agency: overrides.agency,
        referredBy: overrides.referredBy,
        referralCode: overrides.referralCode,
        inquiryId: overrides.inquiryId,
        counsellor: superAdmin._id,
        status,
        remarks,
        reviewedBy: status !== "applied" ? superAdmin._id : undefined,
      };
    };

    const admissionSpecs: any[] = [
      // 12 direct/walkin
      { firstName: "Rakesh", lastName: "Sharma", email: "rakesh.adm1@gmail.com", phone: "9000000001", department: cse._id, sourceCategory: "direct", status: "applied" },
      { firstName: "Anjali", lastName: "Verma", email: "anjali.adm2@gmail.com", phone: "9000000002", department: cse._id, sourceCategory: "direct", status: "applied", gender: "female" },
      { firstName: "Suresh", lastName: "Reddy", email: "suresh.adm3@gmail.com", phone: "9000000003", department: ece._id, sourceCategory: "walkin", status: "under_review" },
      { firstName: "Kavya", lastName: "Nair", email: "kavya.adm4@gmail.com", phone: "9000000004", department: it._id, sourceCategory: "walkin", status: "under_review", gender: "female" },
      { firstName: "Mohan", lastName: "Das", email: "mohan.adm5@gmail.com", phone: "9000000005", department: me._id, sourceCategory: "direct", status: "accepted" },
      { firstName: "Neha", lastName: "Kapoor", email: "neha.adm6@gmail.com", phone: "9000000006", department: cse._id, sourceCategory: "walkin", status: "accepted", gender: "female" },
      { firstName: "Aman", lastName: "Bhatia", email: "aman.adm7@gmail.com", phone: "9000000007", department: it._id, sourceCategory: "direct", status: "enrolled" },
      { firstName: "Riya", lastName: "Khanna", email: "riya.adm8@gmail.com", phone: "9000000008", department: ece._id, sourceCategory: "walkin", status: "applied", gender: "female" },
      { firstName: "Vinay", lastName: "Hegde", email: "vinay.adm9@gmail.com", phone: "9000000009", department: cse._id, sourceCategory: "direct", status: "applied" },
      { firstName: "Sonia", lastName: "Mehta", email: "sonia.adm10@gmail.com", phone: "9000000010", department: it._id, sourceCategory: "direct", status: "under_review", gender: "female" },
      { firstName: "Kiran", lastName: "Dube", email: "kiran.adm11@gmail.com", phone: "9000000011", department: me._id, sourceCategory: "walkin", status: "applied" },
      { firstName: "Asha", lastName: "Roy", email: "asha.adm12@gmail.com", phone: "9000000012", department: ece._id, sourceCategory: "direct", status: "accepted", gender: "female" },

      // 8 student_referral
      { firstName: "Bhavik", lastName: "Patel", email: "bhavik.adm13@gmail.com", phone: "9000000013", department: cse._id, sourceCategory: "student_referral", referredBy: createdStudents[0].user, referralCode: "REF-AARAV", status: "applied" },
      { firstName: "Charu", lastName: "Singh", email: "charu.adm14@gmail.com", phone: "9000000014", department: cse._id, sourceCategory: "student_referral", referredBy: createdStudents[1].user, referralCode: "REF-PRIYA", status: "under_review", gender: "female" },
      { firstName: "Deepika", lastName: "Iyer", email: "deepika.adm15@gmail.com", phone: "9000000015", department: it._id, sourceCategory: "student_referral", referredBy: createdStudents[5].user, referralCode: "REF-SNEHA", status: "accepted", gender: "female" },
      { firstName: "Eshan", lastName: "Gupta", email: "eshan.adm16@gmail.com", phone: "9000000016", department: ece._id, sourceCategory: "student_referral", referredBy: createdStudents[7].user, referralCode: "REF-DIYA", status: "applied" },
      { firstName: "Farah", lastName: "Khan", email: "farah.adm17@gmail.com", phone: "9000000017", department: cse._id, sourceCategory: "student_referral", referredBy: createdStudents[3].user, referralCode: "REF-ANANYA", status: "enrolled", gender: "female" },
      { firstName: "Gagan", lastName: "Bose", email: "gagan.adm18@gmail.com", phone: "9000000018", department: me._id, sourceCategory: "student_referral", referredBy: createdStudents[4].user, referralCode: "REF-VIKASH", status: "under_review" },
      { firstName: "Hina", lastName: "Pawar", email: "hina.adm19@gmail.com", phone: "9000000019", department: ece._id, sourceCategory: "student_referral", referredBy: createdStudents[11].user, referralCode: "REF-POOJA", status: "applied", gender: "female" },
      { firstName: "Ishaan", lastName: "Chopra", email: "ishaan.adm20@gmail.com", phone: "9000000020", department: it._id, sourceCategory: "student_referral", referredBy: createdStudents[12].user, referralCode: "REF-SIDDHARTH", status: "accepted" },

      // 6 agency (commercial)
      { firstName: "Jaya", lastName: "Naidu", email: "jaya.adm21@gmail.com", phone: "9000000021", department: cse._id, sourceCategory: "agency", agency: agencies[0]._id, source: "Bright Future Educational Consultants", referenceId: "BF-2025-001", status: "applied", gender: "female" },
      { firstName: "Kunal", lastName: "Trivedi", email: "kunal.adm22@gmail.com", phone: "9000000022", department: it._id, sourceCategory: "agency", agency: agencies[1]._id, source: "EduPath Career Counselors", referenceId: "EP-2025-014", status: "under_review" },
      { firstName: "Lakshmi", lastName: "Rao", email: "lakshmi.adm23@gmail.com", phone: "9000000023", department: ece._id, sourceCategory: "agency", agency: agencies[4]._id, source: "NextGen Admission Partners", referenceId: "NG-2025-007", status: "accepted", gender: "female" },
      { firstName: "Mihir", lastName: "Joshi", email: "mihir.adm24@gmail.com", phone: "9000000024", department: cse._id, sourceCategory: "agency", agency: agencies[5]._id, source: "Global Edu Connect", referenceId: "GEC-2025-021", status: "enrolled" },
      { firstName: "Nidhi", lastName: "Bhatt", email: "nidhi.adm25@gmail.com", phone: "9000000025", department: me._id, sourceCategory: "agency", agency: agencies[0]._id, source: "Bright Future Educational Consultants", referenceId: "BF-2025-002", status: "applied", gender: "female" },
      { firstName: "Omkar", lastName: "Phadke", email: "omkar.adm26@gmail.com", phone: "9000000026", department: it._id, sourceCategory: "agency", agency: agencies[4]._id, source: "NextGen Admission Partners", referenceId: "NG-2025-008", status: "under_review" },

      // 5 cet (Karnataka CET Cell)
      { firstName: "Pranav", lastName: "Kulkarni", email: "pranav.adm27@gmail.com", phone: "9000000027", department: cse._id, sourceCategory: "cet", agency: agencies[2]._id, source: "Karnataka CET", referenceId: "KCET-2025-101234", status: "accepted", entranceExam: { name: "Karnataka CET", score: 142, rank: 1894 } },
      { firstName: "Quincy", lastName: "Fernandes", email: "quincy.adm28@gmail.com", phone: "9000000028", department: ece._id, sourceCategory: "cet", agency: agencies[2]._id, source: "Karnataka CET", referenceId: "KCET-2025-101235", status: "enrolled", gender: "female", entranceExam: { name: "Karnataka CET", score: 156, rank: 982 } },
      { firstName: "Rakesh", lastName: "Shetty", email: "rakesh2.adm29@gmail.com", phone: "9000000029", department: me._id, sourceCategory: "cet", agency: agencies[2]._id, source: "Karnataka CET", referenceId: "KCET-2025-101236", status: "applied", entranceExam: { name: "Karnataka CET", score: 118, rank: 4521 } },
      { firstName: "Sahana", lastName: "Murthy", email: "sahana.adm30@gmail.com", phone: "9000000030", department: it._id, sourceCategory: "cet", agency: agencies[2]._id, source: "Karnataka CET", referenceId: "KCET-2025-101237", status: "under_review", gender: "female", entranceExam: { name: "Karnataka CET", score: 134, rank: 2310 } },
      { firstName: "Tarun", lastName: "Bhatia", email: "tarun.adm31@gmail.com", phone: "9000000031", department: cse._id, sourceCategory: "cet", agency: agencies[3]._id, source: "COMEDK UGET", referenceId: "COMEDK-2025-7891", status: "applied", entranceExam: { name: "COMEDK UGET", score: 148, rank: 1156 } },

      // 4 website / online
      { firstName: "Uma", lastName: "Krishnan", email: "uma.adm32@gmail.com", phone: "9000000032", department: it._id, sourceCategory: "website", source: "College website form", status: "applied", gender: "female", entranceExam: { name: "JEE Main", score: 87, rank: 35420 } },
      { firstName: "Varun", lastName: "Salgaonkar", email: "varun.adm33@gmail.com", phone: "9000000033", department: cse._id, sourceCategory: "online", source: "Shiksha.com", referenceId: "SHK-2025-552", status: "under_review", entranceExam: { name: "JEE Main", score: 102, rank: 18764 } },
      { firstName: "Wasim", lastName: "Akhtar", email: "wasim.adm34@gmail.com", phone: "9000000034", department: ece._id, sourceCategory: "online", source: "Collegedunia listing", referenceId: "CD-2025-119", status: "rejected" },
      { firstName: "Xenia", lastName: "Lobo", email: "xenia.adm35@gmail.com", phone: "9000000035", department: it._id, sourceCategory: "website", source: "College website form", status: "accepted", gender: "female", entranceExam: { name: "JEE Main", score: 124, rank: 8902 } },

      // 3 event
      { firstName: "Yash", lastName: "Mhatre", email: "yash.adm36@gmail.com", phone: "9000000036", department: me._id, sourceCategory: "event", source: "Education Fair Pune 2025", status: "applied" },
      { firstName: "Zara", lastName: "Sheikh", email: "zara.adm37@gmail.com", phone: "9000000037", department: cse._id, sourceCategory: "event", source: "Bangalore Career Expo", status: "under_review", gender: "female" },
      { firstName: "Aniket", lastName: "More", email: "aniket.adm38@gmail.com", phone: "9000000038", department: it._id, sourceCategory: "event", source: "School Outreach Program", status: "applied" },

      // 2 from converted inquiries (pick the converted ones)
      // These will be wired up below using inquiry ids
    ];

    const createdAdmissions = [];
    let directCount = 0;
    let thirdPartyCount = 0;
    for (const spec of admissionSpecs) {
      const isDirect = ["direct", "walkin", "website", "student_referral", "alumni_referral"].includes(spec.sourceCategory);
      const prefix = isDirect ? "DR" : "TP";
      const counter = isDirect ? ++directCount : ++thirdPartyCount;
      const applicationNumber = `APP${prefix}${new Date().getFullYear()}${String(counter).padStart(5, "0")}`;
      const adm = await Admission.create({
        ...buildAdmission(spec),
        applicationNumber,
      });
      createdAdmissions.push(adm);
    }

    // Wire 2 admissions from converted inquiries
    const convertedInquiries = createdInquiries.filter((i) => i.status === "converted").slice(0, 2);
    for (const inq of convertedInquiries) {
      const isAgency = !!inq.agency;
      const prefix = isAgency ? "TP" : "DR";
      const counter = isAgency ? ++thirdPartyCount : ++directCount;
      const applicationNumber = `APP${prefix}${new Date().getFullYear()}${String(counter).padStart(5, "0")}`;
      const adm = await Admission.create({
        ...buildAdmission({
          firstName: inq.firstName,
          lastName: inq.lastName,
          email: inq.email || `${inq.firstName.toLowerCase()}.conv@gmail.com`,
          phone: inq.phone,
          department: inq.programInterest,
          sourceCategory: isAgency ? "agency" : "walkin",
          source: isAgency ? "Converted from inquiry (agency lead)" : "Converted from walk-in inquiry",
          agency: inq.agency,
          referredBy: inq.referredBy,
          inquiryId: inq._id,
          status: "accepted",
          remarks: `Converted from inquiry ${inq.inquiryNumber}. Strong interest, candidate verified.`,
          gender: "female",
        }),
        applicationNumber,
      });
      createdAdmissions.push(adm);
      await Inquiry.findByIdAndUpdate(inq._id, { convertedToAdmission: adm._id });
    }

    console.log(`${createdAdmissions.length} admissions created`);

    console.log("\n==========================================");
    console.log("  SEED COMPLETE - College ERP Data Ready  ");
    console.log("==========================================");
    console.log("\nLogin credentials:");
    console.log("  Admin:   admin@college.com / admin123");
    console.log("  Faculty: rajesh.sharma@college.com / password123");
    console.log("  Student: aarav.mehta@college.com / password123");
    console.log("\nData summary:");
    console.log(`  ${departments.length} departments`);
    console.log(`  ${createdFaculty.length} faculty members`);
    console.log(`  ${createdStudents.length} students`);
    console.log(`  ${createdCourses.length} courses`);
    console.log(`  ${createdExams.length} exams`);
    console.log(`  ${dsaResults.length} exam results`);
    console.log(`  ${feeStructures.length} fee structures`);
    console.log(`  ${feePayments.length} fee payments`);
    console.log(`  ${attendanceRecords.length} attendance records`);
    console.log(`  ${notices.length} notices`);
    console.log(`  ${leaves.length} leave applications`);
    console.log(`  ${timetables.length} timetables`);
    console.log(`  ${agencies.length} agencies`);
    console.log(`  ${createdInquiries.length} inquiries`);
    console.log(`  ${createdAdmissions.length} admissions`);

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
};

seedData();
