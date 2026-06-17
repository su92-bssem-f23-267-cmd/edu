import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- SMS Relation Verification ---');

  // Query teachers with classes
  const teachers = await prisma.smsTeacher.findMany({
    include: { classes: true },
  });
  console.log('Teachers with Classes:');
  for (const t of teachers) {
    console.log(`- Teacher ${t.firstName} ${t.lastName} manages classes: ${t.classes.map((c: any) => c.className).join(', ') || 'None'}`);
  }

  // Query classes with students
  const classes = await prisma.smsClass.findMany({
    include: { students: true, classTeacher: true },
  });
  console.log('\nClasses with Students & Teachers:');
  for (const c of classes) {
    console.log(`- Class ${c.className}-${c.section} (Teacher: ${c.classTeacher ? c.classTeacher.firstName : 'None'}) has students: ${c.students.map((s: any) => `${s.firstName} ${s.lastName}`).join(', ') || 'None'}`);
  }

  // Query parents with students
  const parents = await prisma.smsParent.findMany({
    include: { students: true },
  });
  console.log('\nParents with Students:');
  for (const p of parents) {
    console.log(`- Parent ${p.fatherName} & ${p.motherName} has children: ${p.students.map((s: any) => `${s.firstName} ${s.lastName}`).join(', ') || 'None'}`);
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
