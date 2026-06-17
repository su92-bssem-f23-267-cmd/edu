import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding SMS School Management System...');

  // 1. Clear existing SMS tables
  await prisma.smsStudent.deleteMany();
  await prisma.smsParent.deleteMany();
  await prisma.smsClass.deleteMany();
  await prisma.smsTeacher.deleteMany();

  // 2. Create Teachers
  const teacher1 = await prisma.smsTeacher.create({
    data: {
      firstName: 'Albert',
      lastName: 'Einstein',
      email: 'einstein@sms-school.com',
      phone: '+15550010022',
      gender: 'Male',
      qualification: 'Ph.D. in Theoretical Physics',
      specialization: 'Physics & Relativity',
      joiningDate: new Date('2026-01-15'),
      address: '112 Mercer St, Princeton, NJ',
      status: 'Active',
    },
  });

  const teacher2 = await prisma.smsTeacher.create({
    data: {
      firstName: 'Marie',
      lastName: 'Curie',
      email: 'curie@sms-school.com',
      phone: '+15550020033',
      gender: 'Female',
      qualification: 'Ph.D. in Physics & Chemistry',
      specialization: 'Radioactivity & Chemistry',
      joiningDate: new Date('2026-02-10'),
      address: '10 Rue Pierre Curie, Paris, FR',
      status: 'Active',
    },
  });

  console.log(`Created teachers: ${teacher1.firstName}, ${teacher2.firstName}`);

  // 3. Create Classes
  const class1 = await prisma.smsClass.create({
    data: {
      className: 'Grade 10',
      section: 'A',
      academicYear: '2026',
      classTeacherId: teacher1.id,
      capacity: 30,
      status: 'Active',
    },
  });

  const class2 = await prisma.smsClass.create({
    data: {
      className: 'Grade 11',
      section: 'B',
      academicYear: '2026',
      classTeacherId: teacher2.id,
      capacity: 35,
      status: 'Active',
    },
  });

  console.log(`Created classes: ${class1.className}-${class1.section}, ${class2.className}-${class2.section}`);

  // 4. Create Parents
  const parent1 = await prisma.smsParent.create({
    data: {
      fatherName: 'Richard Feynman Sr',
      motherName: 'Lucille Feynman',
      email: 'feynman.parents@sms-gmail.com',
      phone: '+15550189922',
      occupation: 'Research Director',
      address: '45 Oakwood St, Hillsboro, OR',
      status: 'Active',
    },
  });

  const parent2 = await prisma.smsParent.create({
    data: {
      fatherName: 'Thomas Edison Sr',
      motherName: 'Nancy Edison',
      email: 'edison.parents@sms-gmail.com',
      phone: '+15550198811',
      occupation: 'Industrialist',
      address: '9 Main St, West Orange, NJ',
      status: 'Active',
    },
  });

  console.log(`Created parents: ${parent1.fatherName}, ${parent2.fatherName}`);

  // 5. Create Students
  const student1 = await prisma.smsStudent.create({
    data: {
      admissionNumber: 'ADM-2026-9001',
      firstName: 'Richard',
      lastName: 'Feynman',
      gender: 'Male',
      dateOfBirth: new Date('2011-05-11'),
      bloodGroup: 'AB+',
      address: '45 Oakwood St, Hillsboro, OR',
      photo: 'richard_feynman.png',
      status: 'Active',
      classId: class1.id,
      parentId: parent1.id,
    },
  });

  const student2 = await prisma.smsStudent.create({
    data: {
      admissionNumber: 'ADM-2026-9002',
      firstName: 'Thomas',
      lastName: 'Edison',
      gender: 'Male',
      dateOfBirth: new Date('2010-02-11'),
      bloodGroup: 'O+',
      address: '9 Main St, West Orange, NJ',
      photo: 'thomas_edison.png',
      status: 'Active',
      classId: class2.id,
      parentId: parent2.id,
    },
  });

  console.log(`Created students: ${student1.firstName} ${student1.lastName}, ${student2.firstName} ${student2.lastName}`);
  console.log('Seeding SMS successfully completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
