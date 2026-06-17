import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding roles...');
  const roles = [
    { name: 'ADMIN', description: 'System Administrator with full access' },
    { name: 'TEACHER', description: 'Teacher/Instructor with academic access' },
    { name: 'STUDENT', description: 'Student with access to own profiles and logs' },
    { name: 'PARENT', description: 'Parent with access to linked children data' },
  ];

  const seededRoles = [];
  for (const role of roles) {
    const r = await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: { name: role.name, description: role.description },
    });
    seededRoles.push(r);
  }

  const adminRole = seededRoles.find(r => r.name === 'ADMIN');
  const teacherRole = seededRoles.find(r => r.name === 'TEACHER');
  const studentRole = seededRoles.find(r => r.name === 'STUDENT');
  const parentRole = seededRoles.find(r => r.name === 'PARENT');

  if (!adminRole || !teacherRole || !studentRole || !parentRole) {
    throw new Error('Roles seeding failed.');
  }

  console.log('Seeding default administrator account...');
  const hashedPassword = await bcrypt.hash('Admin@12345', 12);
  await prisma.user.upsert({
    where: { email: 'admin@school.com' },
    update: { password: hashedPassword, isFirstLogin: false },
    create: {
      email: 'admin@school.com',
      password: hashedPassword,
      firstName: 'System',
      lastName: 'Administrator',
      roleId: adminRole.id,
      isActive: true,
      isEmailVerified: true,
      isFirstLogin: false,
    },
  });

  console.log('Seeding custom administrator account...');
  const customHashedPassword = await bcrypt.hash('Farooq100', 12);
  await prisma.user.upsert({
    where: { email: 'mlkrizwan213@gmail.com' },
    update: { password: customHashedPassword, isFirstLogin: false },
    create: {
      email: 'mlkrizwan213@gmail.com',
      password: customHashedPassword,
      firstName: 'Rizwan',
      lastName: 'Admin',
      roleId: adminRole.id,
      isActive: true,
      isEmailVerified: true,
      isFirstLogin: false,
    },
  });

  console.log('Seeding classes...');
  const classesData = [
    { name: 'Grade 1', description: 'First grade primary education', capacity: 30 },
    { name: 'Grade 2', description: 'Second grade primary education', capacity: 30 },
    { name: 'Grade 5', description: 'Fifth grade primary education', capacity: 30 },
    { name: 'Grade 10', description: 'Tenth grade secondary education', capacity: 40 },
  ];

  const seededClasses = [];
  for (const cls of classesData) {
    const c = await prisma.class.upsert({
      where: { name: cls.name },
      update: { description: cls.description, capacity: cls.capacity },
      create: { name: cls.name, description: cls.description, capacity: cls.capacity },
    });
    seededClasses.push(c);
  }

  console.log('Seeding sections...');
  const seededSections = [];
  const sectionsMap = [
    { className: 'Grade 1', sections: ['A', 'B'] },
    { className: 'Grade 2', sections: ['A', 'B'] },
    { className: 'Grade 5', sections: ['A', 'B'] },
    { className: 'Grade 10', sections: ['A', 'B', 'C'] },
  ];

  for (const item of sectionsMap) {
    const classRecord = seededClasses.find(c => c.name === item.className);
    if (!classRecord) continue;
    for (const secName of item.sections) {
      const s = await prisma.section.upsert({
        where: {
          classId_name: {
            classId: classRecord.id,
            name: secName,
          },
        },
        update: {},
        create: {
          name: secName,
          classId: classRecord.id,
        },
      });
      seededSections.push(s);
    }
  }

  console.log('Seeding subjects...');
  const subjectsData = [
    { name: 'Mathematics', code: 'MATH101', description: 'Basic and intermediate algebra' },
    { name: 'English', code: 'ENG101', description: 'Grammar and literature' },
    { name: 'Science', code: 'SCI101', description: 'Introductory biology and chemistry' },
    { name: 'Computer Science', code: 'CS101', description: 'Basic programming concepts' },
  ];

  const seededSubjects = [];
  for (const sub of subjectsData) {
    const s = await prisma.subject.upsert({
      where: { code: sub.code },
      update: { name: sub.name, description: sub.description },
      create: { name: sub.name, code: sub.code, description: sub.description },
    });
    seededSubjects.push(s);
  }

  console.log('Seeding sample teachers...');
  const teacherCreds = [
    {
      email: 'sara@school.com',
      firstName: 'Sara',
      lastName: 'Connor',
      employeeId: 'EMP001',
      qualification: 'B.Ed. Mathematics',
      gender: 'FEMALE',
      joiningDate: new Date('2024-09-01'),
      dateOfBirth: new Date('1985-05-12'),
      address: '123 Forest Rd, Springfield',
    },
    {
      email: 'james@school.com',
      firstName: 'James',
      lastName: 'Carter',
      employeeId: 'EMP002',
      qualification: 'M.Sc. Physics',
      gender: 'MALE',
      joiningDate: new Date('2025-01-15'),
      dateOfBirth: new Date('1988-11-23'),
      address: '456 Hillside Ave, Springfield',
    },
  ];

  const seededTeachers = [];
  const teacherPassword = await bcrypt.hash('Teacher@123', 12);
  for (const tc of teacherCreds) {
    const user = await prisma.user.upsert({
      where: { email: tc.email },
      update: { firstName: tc.firstName, lastName: tc.lastName },
      create: {
        email: tc.email,
        password: teacherPassword,
        firstName: tc.firstName,
        lastName: tc.lastName,
        roleId: teacherRole.id,
        isActive: true,
        isEmailVerified: true,
      },
    });

    const teacher = await prisma.teacherProfile.upsert({
      where: { userId: user.id },
      update: { employeeId: tc.employeeId, qualification: tc.qualification },
      create: {
        userId: user.id,
        employeeId: tc.employeeId,
        qualification: tc.qualification,
        joiningDate: tc.joiningDate,
        gender: tc.gender,
        dateOfBirth: tc.dateOfBirth,
        address: tc.address,
      },
    });
    seededTeachers.push(teacher);
  }

  // Assign Sara Connor as Class Teacher of Grade 5 Section A
  const grade5Class = seededClasses.find(c => c.name === 'Grade 5');
  const grade5SecA = seededSections.find(s => s.classId === grade5Class?.id && s.name === 'A');
  const teacherSara = seededTeachers.find(t => t.employeeId === 'EMP001');
  if (grade5SecA && teacherSara) {
    await prisma.section.update({
      where: { id: grade5SecA.id },
      data: { classTeacherId: teacherSara.id },
    });
    console.log(`Assigned Sara Connor as class teacher of Grade 5 - Section A.`);
  }

  console.log('Seeding sample parents...');
  const parentCreds = [
    {
      email: 'robert@school.com',
      firstName: 'Robert',
      lastName: 'Smith',
      occupation: 'Architect',
      address: '742 Evergreen Terr, Springfield',
      relationshipNotes: 'Authorized to pick up children anytime.',
      emergencyContactName: 'Mary Smith',
      emergencyContactPhone: '+1999999999',
    },
  ];

  const seededParents = [];
  const parentPassword = await bcrypt.hash('Parent@123', 12);
  for (const pc of parentCreds) {
    const user = await prisma.user.upsert({
      where: { email: pc.email },
      update: { firstName: pc.firstName, lastName: pc.lastName },
      create: {
        email: pc.email,
        password: parentPassword,
        firstName: pc.firstName,
        lastName: pc.lastName,
        roleId: parentRole.id,
        isActive: true,
        isEmailVerified: true,
      },
    });

    const parent = await prisma.parentProfile.upsert({
      where: { userId: user.id },
      update: { occupation: pc.occupation, address: pc.address },
      create: {
        userId: user.id,
        occupation: pc.occupation,
        address: pc.address,
        relationshipNotes: pc.relationshipNotes,
        emergencyContactName: pc.emergencyContactName,
        emergencyContactPhone: pc.emergencyContactPhone,
      },
    });
    seededParents.push(parent);
  }

  console.log('Seeding sample students...');
  const grade2Class = seededClasses.find(c => c.name === 'Grade 2');
  const grade2SecB = seededSections.find(s => s.classId === grade2Class?.id && s.name === 'B');

  const studentCreds = [
    {
      email: 'billy@school.com',
      firstName: 'Billy',
      lastName: 'Smith',
      rollNumber: 'R101',
      admissionNumber: 'ADM001',
      gender: 'MALE',
      dateOfBirth: new Date('2016-08-09'),
      admissionDate: new Date('2026-06-01'),
      address: '742 Evergreen Terr, Springfield',
      classId: grade5Class?.id,
      sectionId: grade5SecA?.id,
    },
    {
      email: 'susie@school.com',
      firstName: 'Susie',
      lastName: 'Smith',
      rollNumber: 'R102',
      admissionNumber: 'ADM002',
      gender: 'FEMALE',
      dateOfBirth: new Date('2018-02-14'),
      admissionDate: new Date('2026-06-01'),
      address: '742 Evergreen Terr, Springfield',
      classId: grade2Class?.id,
      sectionId: grade2SecB?.id,
    },
  ];

  const seededStudents = [];
  const studentPassword = await bcrypt.hash('Student@123', 12);
  for (const sc of studentCreds) {
    if (!sc.classId || !sc.sectionId) continue;
    const user = await prisma.user.upsert({
      where: { email: sc.email },
      update: { firstName: sc.firstName, lastName: sc.lastName },
      create: {
        email: sc.email,
        password: studentPassword,
        firstName: sc.firstName,
        lastName: sc.lastName,
        roleId: studentRole.id,
        isActive: true,
        isEmailVerified: true,
      },
    });

    const student = await prisma.studentProfile.upsert({
      where: { userId: user.id },
      update: { rollNumber: sc.rollNumber, admissionNumber: sc.admissionNumber },
      create: {
        userId: user.id,
        rollNumber: sc.rollNumber,
        admissionNumber: sc.admissionNumber,
        gender: sc.gender,
        dateOfBirth: sc.dateOfBirth,
        admissionDate: sc.admissionDate,
        address: sc.address,
        classId: sc.classId,
        sectionId: sc.sectionId,
      },
    });
    seededStudents.push(student);
  }

  console.log('Linking parents to students...');
  const parentRobert = seededParents[0];
  const studentBilly = seededStudents.find(s => s.admissionNumber === 'ADM001');
  const studentSusie = seededStudents.find(s => s.admissionNumber === 'ADM002');

  if (parentRobert && studentBilly) {
    await prisma.parentStudent.upsert({
      where: {
        parentId_studentId: {
          parentId: parentRobert.id,
          studentId: studentBilly.id,
        },
      },
      update: {},
      create: {
        parentId: parentRobert.id,
        studentId: studentBilly.id,
        relationship: 'Father',
        isPrimaryGuardian: true,
      },
    });
  }

  if (parentRobert && studentSusie) {
    await prisma.parentStudent.upsert({
      where: {
        parentId_studentId: {
          parentId: parentRobert.id,
          studentId: studentSusie.id,
        },
      },
      update: {},
      create: {
        parentId: parentRobert.id,
        studentId: studentSusie.id,
        relationship: 'Father',
        isPrimaryGuardian: true,
      },
    });
  }

  console.log('Seeding teacher assignments...');
  const subjectMath = seededSubjects.find(s => s.code === 'MATH101');
  const subjectScience = seededSubjects.find(s => s.code === 'SCI101');
  const teacherJames = seededTeachers.find(t => t.employeeId === 'EMP002');

  // Sara Connor -> Mathematics -> Grade 5 -> Section A
  if (teacherSara && subjectMath && grade5Class && grade5SecA) {
    await prisma.teacherAssignment.upsert({
      where: {
        teacherId_subjectId_classId_sectionId_academicYear: {
          teacherId: teacherSara.id,
          subjectId: subjectMath.id,
          classId: grade5Class.id,
          sectionId: grade5SecA.id,
          academicYear: '2026-2027',
        },
      },
      update: {},
      create: {
        teacherId: teacherSara.id,
        subjectId: subjectMath.id,
        classId: grade5Class.id,
        sectionId: grade5SecA.id,
        academicYear: '2026-2027',
      },
    });
  }

  // James Carter -> Science -> Grade 5 -> Section A
  if (teacherJames && subjectScience && grade5Class && grade5SecA) {
    await prisma.teacherAssignment.upsert({
      where: {
        teacherId_subjectId_classId_sectionId_academicYear: {
          teacherId: teacherJames.id,
          subjectId: subjectScience.id,
          classId: grade5Class.id,
          sectionId: grade5SecA.id,
          academicYear: '2026-2027',
        },
      },
      update: {},
      create: {
        teacherId: teacherJames.id,
        subjectId: subjectScience.id,
        classId: grade5Class.id,
        sectionId: grade5SecA.id,
        academicYear: '2026-2027',
      },
    });
  }

  console.log('Seeding student/teacher attendance and leave requests...');
  // Find admin user for markedBy/reviewedBy
  const adminUser = await prisma.user.findFirst({ where: { email: 'admin@school.com' } });
  if (!adminUser) throw new Error('Admin user not found for seeding.');

  const dates = [
    new Date('2026-06-10'),
    new Date('2026-06-11'),
    new Date('2026-06-12'),
    new Date('2026-06-13'),
    new Date('2026-06-14'),
  ];
  dates.forEach((d) => d.setUTCHours(0, 0, 0, 0));

  // Student Attendances
  if (studentBilly) {
    for (let i = 0; i < dates.length; i++) {
      const status = i === 2 ? 'LATE' : 'PRESENT';
      await prisma.studentAttendance.upsert({
        where: {
          studentId_attendanceDate: {
            studentId: studentBilly.id,
            attendanceDate: dates[i],
          },
        },
        update: {},
        create: {
          studentId: studentBilly.id,
          classId: studentBilly.classId,
          sectionId: studentBilly.sectionId,
          attendanceDate: dates[i],
          status,
          remarks: status === 'LATE' ? 'Late by 15 mins' : 'Regular attendance',
          markedBy: adminUser.id,
        },
      });
    }
  }

  if (studentSusie) {
    for (let i = 0; i < dates.length; i++) {
      const status = i === 1 ? 'ABSENT' : i === 4 ? 'EXCUSED' : 'PRESENT';
      await prisma.studentAttendance.upsert({
        where: {
          studentId_attendanceDate: {
            studentId: studentSusie.id,
            attendanceDate: dates[i],
          },
        },
        update: {},
        create: {
          studentId: studentSusie.id,
          classId: studentSusie.classId,
          sectionId: studentSusie.sectionId,
          attendanceDate: dates[i],
          status,
          remarks: status === 'ABSENT' ? 'Sick leave unnotified' : 'Regular attendance',
          markedBy: adminUser.id,
        },
      });
    }
  }

  // Teacher Attendances
  for (const teacher of seededTeachers) {
    for (let i = 0; i < dates.length; i++) {
      const status = i === 3 ? 'LATE' : 'PRESENT';
      await prisma.teacherAttendance.upsert({
        where: {
          teacherId_attendanceDate: {
            teacherId: teacher.id,
            attendanceDate: dates[i],
          },
        },
        update: {},
        create: {
          teacherId: teacher.id,
          attendanceDate: dates[i],
          status,
          remarks: status === 'LATE' ? 'Traffic delay' : 'On duty',
          markedBy: adminUser.id,
        },
      });
    }
  }

  // Leave Requests
  // 1. Pending leave request by Billy
  if (studentBilly) {
    const billyUser = await prisma.user.findUnique({ where: { id: studentBilly.userId } });
    if (billyUser) {
      await prisma.leaveRequest.create({
        data: {
          requesterUserId: billyUser.id,
          studentId: studentBilly.id,
          leaveType: 'CASUAL',
          startDate: new Date('2026-06-18T00:00:00.000Z'),
          endDate: new Date('2026-06-20T00:00:00.000Z'),
          reason: 'Family trip to countryside',
          emergencyContact: '+1234567890',
          status: 'PENDING',
        },
      });
    }
  }

  // 2. Approved leave request by Susie
  if (studentSusie) {
    const susieUser = await prisma.user.findUnique({ where: { id: studentSusie.userId } });
    if (susieUser) {
      await prisma.leaveRequest.create({
        data: {
          requesterUserId: susieUser.id,
          studentId: studentSusie.id,
          leaveType: 'SICK',
          startDate: new Date('2026-06-15T00:00:00.000Z'),
          endDate: new Date('2026-06-16T00:00:00.000Z'),
          reason: 'Severe fever and doctor appointment',
          supportingDocument: 'http://example.com/doctor-note.pdf',
          emergencyContact: '+1999999999',
          status: 'APPROVED',
          reviewedBy: adminUser.id,
          reviewedAt: new Date('2026-06-14T00:00:00.000Z'),
          reviewComments: 'Get well soon. Medical certificate approved.',
        },
      });
    }
  }

  // 3. Rejected leave request by James Carter (Teacher)
  if (teacherJames) {
    const jamesUser = await prisma.user.findUnique({ where: { id: teacherJames.userId } });
    if (jamesUser) {
      await prisma.leaveRequest.create({
        data: {
          requesterUserId: jamesUser.id,
          teacherId: teacherJames.id,
          leaveType: 'PERSONAL',
          startDate: new Date('2026-06-22T00:00:00.000Z'),
          endDate: new Date('2026-06-25T00:00:00.000Z'),
          reason: 'Attend friend wedding out of city',
          emergencyContact: '+1888888888',
          status: 'REJECTED',
          reviewedBy: adminUser.id,
          reviewedAt: new Date('2026-06-14T00:00:00.000Z'),
          reviewComments: 'Wedding leave during exams cannot be approved.',
        },
      });
    }
  }

  // 4. Cancelled leave request by Billy
  if (studentBilly) {
    const billyUser = await prisma.user.findUnique({ where: { id: studentBilly.userId } });
    if (billyUser) {
      await prisma.leaveRequest.create({
        data: {
          requesterUserId: billyUser.id,
          studentId: studentBilly.id,
          leaveType: 'EMERGENCY',
          startDate: new Date('2026-06-12T00:00:00.000Z'),
          endDate: new Date('2026-06-12T00:00:00.000Z'),
          reason: 'Personal home emergency, resolved now',
          status: 'CANCELLED',
        },
      });
    }
  }

  console.log('Seeding holidays, calendar events, and weekly timetables...');

  // Seeding Holidays
  await prisma.holiday.createMany({
    data: [
      {
        title: 'New Year Day',
        description: 'First day of the calendar year.',
        holidayDate: new Date('2027-01-01T00:00:00.000Z'),
        isRecurring: true,
        createdBy: adminUser.id,
      },
      {
        title: 'Independence Day',
        description: 'National holiday commemorating independence.',
        holidayDate: new Date('2026-07-04T00:00:00.000Z'),
        isRecurring: true,
        createdBy: adminUser.id,
      },
      {
        title: 'Summer Vacation Break',
        description: 'School closed for summer break.',
        holidayDate: new Date('2026-08-01T00:00:00.000Z'),
        isRecurring: false,
        createdBy: adminUser.id,
      },
    ],
  });

  // Seeding Calendar Events
  await prisma.calendarEvent.createMany({
    data: [
      {
        title: 'Term 1 Exams Week',
        description: 'First terminal examination series.',
        eventType: 'EXAM',
        startDate: new Date('2026-06-20T08:00:00.000Z'),
        endDate: new Date('2026-06-25T14:00:00.000Z'),
        location: 'Exams Hall A',
        isAllDay: false,
        targetAudience: 'STUDENT',
        createdBy: adminUser.id,
      },
      {
        title: 'Parent-Teacher Association Meeting',
        description: 'Discussion on academic progress.',
        eventType: 'MEETING',
        startDate: new Date('2026-06-16T15:00:00.000Z'),
        endDate: new Date('2026-06-16T17:00:00.000Z'),
        location: 'Auditorium',
        isAllDay: false,
        targetAudience: 'PARENT',
        createdBy: adminUser.id,
      },
      {
        title: 'Annual Sports Meet',
        description: 'Track and field events.',
        eventType: 'SPORTS',
        startDate: new Date('2026-06-30T09:00:00.000Z'),
        endDate: new Date('2026-06-30T16:00:00.000Z'),
        location: 'Main Field',
        isAllDay: false,
        targetAudience: 'ALL',
        createdBy: adminUser.id,
      },
    ],
  });

  // Seeding Timetables
  if (studentBilly && studentSusie && teacherSara && teacherJames && subjectMath && subjectScience && grade5Class && grade5SecA && grade2Class && grade2SecB) {
    await prisma.timetable.createMany({
      data: [
        // Grade 5 Sec A (Billy)
        {
          classId: grade5Class.id,
          sectionId: grade5SecA.id,
          subjectId: subjectMath.id,
          teacherId: teacherSara.id,
          classroom: 'Room 101',
          dayOfWeek: 'MONDAY',
          startTime: '09:00',
          endTime: '10:00',
          academicYear: '2026-2027',
          createdBy: adminUser.id,
        },
        {
          classId: grade5Class.id,
          sectionId: grade5SecA.id,
          subjectId: subjectScience.id,
          teacherId: teacherJames.id,
          classroom: 'Room 101',
          dayOfWeek: 'MONDAY',
          startTime: '10:00',
          endTime: '11:00',
          academicYear: '2026-2027',
          createdBy: adminUser.id,
        },
        {
          classId: grade5Class.id,
          sectionId: grade5SecA.id,
          subjectId: subjectMath.id,
          teacherId: teacherSara.id,
          classroom: 'Room 101',
          dayOfWeek: 'TUESDAY',
          startTime: '09:00',
          endTime: '10:00',
          academicYear: '2026-2027',
          createdBy: adminUser.id,
        },
        {
          classId: grade5Class.id,
          sectionId: grade5SecA.id,
          subjectId: subjectScience.id,
          teacherId: teacherJames.id,
          classroom: 'Room 101',
          dayOfWeek: 'WEDNESDAY',
          startTime: '11:00',
          endTime: '12:00',
          academicYear: '2026-2027',
          createdBy: adminUser.id,
        },
        {
          classId: grade5Class.id,
          sectionId: grade5SecA.id,
          subjectId: subjectMath.id,
          teacherId: teacherSara.id,
          classroom: 'Room 101',
          dayOfWeek: 'FRIDAY',
          startTime: '09:00',
          endTime: '10:00',
          academicYear: '2026-2027',
          createdBy: adminUser.id,
        },

        // Grade 2 Sec B (Susie)
        {
          classId: grade2Class.id,
          sectionId: grade2SecB.id,
          subjectId: subjectMath.id,
          teacherId: teacherSara.id,
          classroom: 'Room 202',
          dayOfWeek: 'MONDAY',
          startTime: '11:00',
          endTime: '12:00',
          academicYear: '2026-2027',
          createdBy: adminUser.id,
        },
        {
          classId: grade2Class.id,
          sectionId: grade2SecB.id,
          subjectId: subjectScience.id,
          teacherId: teacherJames.id,
          classroom: 'Room 202',
          dayOfWeek: 'TUESDAY',
          startTime: '10:00',
          endTime: '11:00',
          academicYear: '2026-2027',
          createdBy: adminUser.id,
        },
        {
          classId: grade2Class.id,
          sectionId: grade2SecB.id,
          subjectId: subjectMath.id,
          teacherId: teacherSara.id,
          classroom: 'Room 202',
          dayOfWeek: 'THURSDAY',
          startTime: '09:00',
          endTime: '10:00',
          academicYear: '2026-2027',
          createdBy: adminUser.id,
        },
      ],
    });
  }
  console.log('Seeding exams, questions, marks, results, and report cards...');

  if (adminUser && studentBilly && studentSusie && subjectMath && subjectScience && grade5Class && grade5SecA && grade2Class && grade2SecB) {
    // 1. Create Exam
    const examTerm1 = await prisma.exam.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        name: 'First Term Exam 2026',
        term: 'TERM_1',
        academicYear: '2026-2027',
        description: 'Consolidated Term 1 Examination Series',
        startDate: new Date('2026-06-10T00:00:00.000Z'),
        endDate: new Date('2026-06-15T00:00:00.000Z'),
        status: 'ACTIVE',
        createdBy: adminUser.id,
      },
    });

    // 2. Create ExamSchedules
    const scheduleMathG5 = await prisma.examSchedule.upsert({
      where: {
        examId_classId_sectionId_subjectId: {
          examId: examTerm1.id,
          classId: grade5Class.id,
          sectionId: grade5SecA.id,
          subjectId: subjectMath.id,
        },
      },
      update: {},
      create: {
        examId: examTerm1.id,
        classId: grade5Class.id,
        sectionId: grade5SecA.id,
        subjectId: subjectMath.id,
        examDate: new Date('2026-06-10T00:00:00.000Z'),
        startTime: '09:00',
        endTime: '12:00',
        classroom: 'Exam Hall A',
        maxMarks: 100,
        passingMarks: 40,
        createdBy: adminUser.id,
      },
    });

    const scheduleScienceG5 = await prisma.examSchedule.upsert({
      where: {
        examId_classId_sectionId_subjectId: {
          examId: examTerm1.id,
          classId: grade5Class.id,
          sectionId: grade5SecA.id,
          subjectId: subjectScience.id,
        },
      },
      update: {},
      create: {
        examId: examTerm1.id,
        classId: grade5Class.id,
        sectionId: grade5SecA.id,
        subjectId: subjectScience.id,
        examDate: new Date('2026-06-12T00:00:00.000Z'),
        startTime: '09:00',
        endTime: '12:00',
        classroom: 'Exam Hall A',
        maxMarks: 100,
        passingMarks: 40,
        createdBy: adminUser.id,
      },
    });

    const scheduleMathG2 = await prisma.examSchedule.upsert({
      where: {
        examId_classId_sectionId_subjectId: {
          examId: examTerm1.id,
          classId: grade2Class.id,
          sectionId: grade2SecB.id,
          subjectId: subjectMath.id,
        },
      },
      update: {},
      create: {
        examId: examTerm1.id,
        classId: grade2Class.id,
        sectionId: grade2SecB.id,
        subjectId: subjectMath.id,
        examDate: new Date('2026-06-10T00:00:00.000Z'),
        startTime: '09:00',
        endTime: '12:00',
        classroom: 'Room 202',
        maxMarks: 50,
        passingMarks: 20,
        createdBy: adminUser.id,
      },
    });

    // 3. Create Question Bank Questions
    await prisma.question.createMany({
      data: [
        {
          subjectId: subjectMath.id,
          classId: grade5Class.id,
          questionText: 'What is 25 x 4?',
          questionType: 'MCQ',
          difficulty: 'EASY',
          options: ['50', '80', '100', '120'],
          correctAnswer: '100',
          marks: 5,
          isActive: true,
          createdBy: adminUser.id,
        },
        {
          subjectId: subjectScience.id,
          classId: grade5Class.id,
          questionText: 'What is the chemical formula of water?',
          questionType: 'SHORT_ANSWER',
          difficulty: 'EASY',
          options: [],
          correctAnswer: 'H2O',
          marks: 5,
          isActive: true,
          createdBy: adminUser.id,
        },
      ],
      skipDuplicates: true,
    });

    // 4. Create Marks
    await prisma.mark.upsert({
      where: {
        examScheduleId_studentId: {
          examScheduleId: scheduleMathG5.id,
          studentId: studentBilly.id,
        },
      },
      update: {},
      create: {
        examScheduleId: scheduleMathG5.id,
        studentId: studentBilly.id,
        marksObtained: 85.0,
        isAbsent: false,
        remarks: 'Excellent performance',
        gradedBy: adminUser.id,
      },
    });

    await prisma.mark.upsert({
      where: {
        examScheduleId_studentId: {
          examScheduleId: scheduleScienceG5.id,
          studentId: studentBilly.id,
        },
      },
      update: {},
      create: {
        examScheduleId: scheduleScienceG5.id,
        studentId: studentBilly.id,
        marksObtained: 92.5,
        isAbsent: false,
        remarks: 'Great explanation',
        gradedBy: adminUser.id,
      },
    });

    await prisma.mark.upsert({
      where: {
        examScheduleId_studentId: {
          examScheduleId: scheduleMathG2.id,
          studentId: studentSusie.id,
        },
      },
      update: {},
      create: {
        examScheduleId: scheduleMathG2.id,
        studentId: studentSusie.id,
        marksObtained: 42.0,
        isAbsent: false,
        remarks: 'Good logic',
        gradedBy: adminUser.id,
      },
    });

    // 5. Create Results
    await prisma.result.upsert({
      where: {
        examId_studentId: {
          examId: examTerm1.id,
          studentId: studentBilly.id,
        },
      },
      update: {},
      create: {
        examId: examTerm1.id,
        studentId: studentBilly.id,
        totalMaxMarks: 200,
        totalObtainedMarks: 177.50,
        percentage: 88.75,
        grade: 'A',
        gpa: 3.75,
        status: 'PUBLISHED',
        remarks: 'Promoted to next level of exam module.',
      },
    });

    await prisma.result.upsert({
      where: {
        examId_studentId: {
          examId: examTerm1.id,
          studentId: studentSusie.id,
        },
      },
      update: {},
      create: {
        examId: examTerm1.id,
        studentId: studentSusie.id,
        totalMaxMarks: 50,
        totalObtainedMarks: 42.00,
        percentage: 84.00,
        grade: 'A',
        gpa: 3.75,
        status: 'PUBLISHED',
      },
    });

    // 6. Create ReportCards
    await prisma.reportCard.upsert({
      where: {
        examId_studentId: {
          examId: examTerm1.id,
          studentId: studentBilly.id,
        },
      },
      update: {},
      create: {
        examId: examTerm1.id,
        studentId: studentBilly.id,
        attendancePercentage: 100.0,
        rank: 1,
        teacherRemarks: 'Keep up the fantastic work!',
        principalRemarks: 'Outstanding academic year.',
        isPublished: true,
        publishedAt: new Date(),
      },
    });

    await prisma.reportCard.upsert({
      where: {
        examId_studentId: {
          examId: examTerm1.id,
          studentId: studentSusie.id,
        },
      },
      update: {},
      create: {
        examId: examTerm1.id,
        studentId: studentSusie.id,
        attendancePercentage: 60.0,
        rank: 1,
        teacherRemarks: 'Attentive in class.',
        isPublished: true,
        publishedAt: new Date(),
      },
    });

    console.log('Seeding Phase 6: Fees, Notifications, Announcements & Messages...');
    // 1. Fee Structures
    const feeStructureG5 = await prisma.feeStructure.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        name: 'Grade 5 Tuition Fee',
        amount: 150.00,
        classId: grade5Class.id,
        academicYear: '2026-2027',
        frequency: 'MONTHLY',
        isActive: true,
        createdBy: adminUser.id,
      },
    });

    const feeStructureG2 = await prisma.feeStructure.upsert({
      where: { id: 2 },
      update: {},
      create: {
        id: 2,
        name: 'Grade 2 Tuition Fee',
        amount: 120.00,
        classId: grade2Class.id,
        academicYear: '2026-2027',
        frequency: 'MONTHLY',
        isActive: true,
        createdBy: adminUser.id,
      },
    });

    // 2. Invoices
    const invoiceBilly = await prisma.invoice.upsert({
      where: { invoiceNumber: 'INV-2026-0001' },
      update: {},
      create: {
        invoiceNumber: 'INV-2026-0001',
        studentId: studentBilly.id,
        feeStructureId: feeStructureG5.id,
        title: 'Tuition Fee - June 2026',
        amount: 150.00,
        dueDate: new Date('2026-06-25T00:00:00.000Z'),
        status: 'UNPAID',
        paidAmount: 0.00,
      },
    });

    const invoiceSusie = await prisma.invoice.upsert({
      where: { invoiceNumber: 'INV-2026-0002' },
      update: {},
      create: {
        invoiceNumber: 'INV-2026-0002',
        studentId: studentSusie.id,
        feeStructureId: feeStructureG2.id,
        title: 'Tuition Fee - June 2026',
        amount: 120.00,
        dueDate: new Date('2026-06-25T00:00:00.000Z'),
        status: 'PAID',
        paidAmount: 120.00,
      },
    });

    // 3. Payments
    await prisma.payment.upsert({
      where: { uuid: 'payment-susie-uuid' },
      update: {},
      create: {
        uuid: 'payment-susie-uuid',
        invoiceId: invoiceSusie.id,
        amountPaid: 120.00,
        paymentMethod: 'CASH',
        referenceNumber: 'REF-CASH-001',
        recordedBy: adminUser.id,
        remarks: 'Paid in cash at front desk',
      },
    });

    // 4. Announcements
    await prisma.announcement.upsert({
      where: { uuid: 'announcement-all-uuid' },
      update: {},
      create: {
        uuid: 'announcement-all-uuid',
        title: 'Welcome to Academic Year 2026-2027',
        content: 'Dear parents, students and teachers, we welcome you all to the new academic year starting from June 15th.',
        targetAudience: 'ALL',
        createdBy: adminUser.id,
      },
    });

    await prisma.announcement.upsert({
      where: { uuid: 'announcement-g5-uuid' },
      update: {},
      create: {
        uuid: 'announcement-g5-uuid',
        title: 'Grade 5 Math Exam Preparation',
        content: 'Remember to review chapters 1-3 for the math exam coming up next week.',
        targetAudience: 'STUDENT',
        classId: grade5Class.id,
        createdBy: adminUser.id,
      },
    });

    // 5. Messages
    if (parentRobert) {
      await prisma.message.upsert({
        where: { uuid: 'message-admin-parent-uuid' },
        update: {},
        create: {
          uuid: 'message-admin-parent-uuid',
          senderId: adminUser.id,
          receiverId: parentRobert.userId,
          subject: 'Welcome to Tution-Master',
          content: 'Hello Robert, welcome to our management system. Let us know if you have any questions.',
          isRead: false,
        },
      });
    }

    if (teacherSara) {
      await prisma.message.upsert({
        where: { uuid: 'message-teacher-student-uuid' },
        update: {},
        create: {
          uuid: 'message-teacher-student-uuid',
          senderId: teacherSara.userId,
          receiverId: studentBilly.userId,
          subject: 'Assignment feedback',
          content: 'Hi Billy, your recent math homework was excellent. Keep it up!',
          isRead: true,
          readAt: new Date(),
        },
      });
    }

    // 6. Notifications
    await prisma.notification.upsert({
      where: { uuid: 'notification-billy-uuid' },
      update: {},
      create: {
        uuid: 'notification-billy-uuid',
        userId: studentBilly.userId,
        title: 'New Invoice Issued',
        message: 'A new invoice INV-2026-0001 of amount $150.00 has been issued to you.',
        isRead: false,
      },
    });

    // 7. System Settings & Audit Logs
    await prisma.setting.upsert({
      where: { key: 'SCHOOL_NAME' },
      update: {},
      create: {
        key: 'SCHOOL_NAME',
        value: 'Tution-Master Academy',
        description: 'System-seeded official name of the school',
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'SYSTEM_BOOTSTRAP',
        entityName: 'System',
        entityId: '0',
        newValue: { message: 'Database seeded successfully' },
        userId: adminUser.id,
      },
    });
  }

  console.log('Seed seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
