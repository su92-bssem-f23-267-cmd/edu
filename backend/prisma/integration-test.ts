/**
 * End-to-end integration test for SMS modules.
 * Run: npx ts-node prisma/integration-test.ts
 */
import { PrismaClient } from '@prisma/client';

const API_BASE = process.env.API_BASE_URL || 'http://localhost:3001/api/v1';
const prisma = new PrismaClient();

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.success) {
    throw new Error(payload.message || `Request failed: ${method} ${path}`);
  }
  return payload.data;
}

async function main() {
  const suffix = Date.now();
  const results: { test: string; status: 'PASS' | 'FAIL'; details: string }[] = [];

  const log = (test: string, status: 'PASS' | 'FAIL', details: string) => {
    results.push({ test, status, details });
    console.log(`[${status}] ${test}: ${details}`);
  };

  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    log('DB Connectivity', 'PASS', 'PostgreSQL connection successful');

    // Test 1: Create teacher
    const teacher = await api<{
      id: number;
      email: string;
    }>('POST', '/sms/teachers', {
      firstName: 'Integration',
      lastName: `Teacher${suffix}`,
      email: `teacher.${suffix}@school.com`,
      gender: 'Male',
      qualification: 'M.Ed',
      specialization: 'Science',
      joiningDate: '2026-06-01',
      status: 'Active',
    });

    const dbTeacher = await prisma.smsTeacher.findUnique({ where: { id: teacher.id } });
    log(
      'Test 1 - Create Teacher',
      dbTeacher ? 'PASS' : 'FAIL',
      dbTeacher ? `Teacher ID ${teacher.id} persisted in PostgreSQL` : 'Teacher not found in DB',
    );

    // Test 2: Create class with teacher assignment
    const cls = await api<{ id: number; classTeacherId: number }>('POST', '/sms/classes', {
      className: 'Grade 9',
      section: 'B',
      academicYear: '2026',
      classTeacherId: teacher.id,
      capacity: 30,
      status: 'Active',
    });

    const dbClass = await prisma.smsClass.findUnique({
      where: { id: cls.id },
      include: { classTeacher: true },
    });
    log(
      'Test 2 - Create Class',
      dbClass?.classTeacherId === teacher.id ? 'PASS' : 'FAIL',
      dbClass
        ? `Class ID ${cls.id} linked to teacher ${dbClass.classTeacher?.email}`
        : 'Class not found in DB',
    );

    // Test 3: Create parent
    const parent = await api<{ id: number; email: string }>('POST', '/sms/parents', {
      fatherName: 'Integration Father',
      motherName: 'Integration Mother',
      email: `parent.${suffix}@school.com`,
      phone: `+1555${suffix.toString().slice(-7)}`,
      status: 'Active',
    });

    const dbParent = await prisma.smsParent.findUnique({ where: { id: parent.id } });
    log(
      'Test 3 - Create Parent',
      dbParent ? 'PASS' : 'FAIL',
      dbParent ? `Parent ID ${parent.id} persisted in PostgreSQL` : 'Parent not found in DB',
    );

    // Test 4: Create student with FK relationships
    const student = await api<{
      id: number;
      classId: number;
      parentId: number;
      admissionNumber: string;
    }>('POST', '/sms/students', {
      firstName: 'Integration',
      lastName: `Student${suffix}`,
      gender: 'Female',
      dateOfBirth: '2015-03-15',
      classId: cls.id,
      parentId: parent.id,
      status: 'Active',
    });

    const dbStudent = await prisma.smsStudent.findUnique({
      where: { id: student.id },
      include: { class: true, parent: true },
    });
    log(
      'Test 4 - Create Student',
      dbStudent?.classId === cls.id && dbStudent?.parentId === parent.id ? 'PASS' : 'FAIL',
      dbStudent
        ? `Student ${dbStudent.admissionNumber} linked to class ${dbStudent.class.className} and parent ${dbStudent.parent.email}`
        : 'Student not found in DB',
    );

    // Test 5: Update records
    const updatedTeacher = await api<{ id: number; specialization: string }>(
      'PATCH',
      `/sms/teachers/${teacher.id}`,
      { specialization: 'Physics' },
    );
    const dbUpdatedTeacher = await prisma.smsTeacher.findUnique({ where: { id: teacher.id } });
    log(
      'Test 5 - Update Records',
      dbUpdatedTeacher?.specialization === updatedTeacher.specialization ? 'PASS' : 'FAIL',
      `Teacher specialization updated to ${dbUpdatedTeacher?.specialization}`,
    );

    // Test 6: Delete records (student, class requires student gone first due to cascade from class)
    await api('DELETE', `/sms/students/${student.id}`);
    const deletedStudent = await prisma.smsStudent.findUnique({ where: { id: student.id } });
    log(
      'Test 6a - Delete Student',
      !deletedStudent ? 'PASS' : 'FAIL',
      !deletedStudent ? 'Student removed from PostgreSQL' : 'Student still exists',
    );

    await api('DELETE', `/sms/classes/${cls.id}`);
    const deletedClass = await prisma.smsClass.findUnique({ where: { id: cls.id } });
    log(
      'Test 6b - Delete Class',
      !deletedClass ? 'PASS' : 'FAIL',
      !deletedClass ? 'Class removed from PostgreSQL' : 'Class still exists',
    );

    await api('DELETE', `/sms/parents/${parent.id}`);
    const deletedParent = await prisma.smsParent.findUnique({ where: { id: parent.id } });
    log(
      'Test 6c - Delete Parent',
      !deletedParent ? 'PASS' : 'FAIL',
      !deletedParent ? 'Parent removed from PostgreSQL' : 'Parent still exists',
    );

    await api('DELETE', `/sms/teachers/${teacher.id}`);
    const deletedTeacher = await prisma.smsTeacher.findUnique({ where: { id: teacher.id } });
    log(
      'Test 6d - Delete Teacher',
      !deletedTeacher ? 'PASS' : 'FAIL',
      !deletedTeacher ? 'Teacher removed from PostgreSQL' : 'Teacher still exists',
    );

    const stats = await api<{
      students: number;
      teachers: number;
      parents: number;
      classes: number;
    }>('GET', '/sms/dashboard/stats');

    log(
      'Dashboard Stats',
      typeof stats.students === 'number' ? 'PASS' : 'FAIL',
      `students=${stats.students}, teachers=${stats.teachers}, parents=${stats.parents}, classes=${stats.classes}`,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log('Integration Suite', 'FAIL', message);
  } finally {
    await prisma.$disconnect();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;

  console.log('\n=== INTEGRATION TEST REPORT ===');
  console.log(`Total: ${results.length} | Passed: ${passed} | Failed: ${failed}`);
  for (const result of results) {
    console.log(`- [${result.status}] ${result.test}: ${result.details}`);
  }

  if (failed > 0) {
    process.exit(1);
  }
}

main();
