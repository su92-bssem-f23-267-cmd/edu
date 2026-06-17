-- CreateTable
CREATE TABLE "sms_teachers" (
    "id" SERIAL NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "gender" TEXT NOT NULL,
    "qualification" TEXT NOT NULL,
    "specialization" TEXT NOT NULL,
    "joiningDate" TIMESTAMP(3) NOT NULL,
    "address" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sms_teachers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sms_classes" (
    "id" SERIAL NOT NULL,
    "className" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "classTeacherId" INTEGER,
    "capacity" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sms_classes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sms_parents" (
    "id" SERIAL NOT NULL,
    "fatherName" TEXT NOT NULL,
    "motherName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "occupation" TEXT,
    "address" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sms_parents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sms_students" (
    "id" SERIAL NOT NULL,
    "admissionNumber" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "bloodGroup" TEXT,
    "address" TEXT,
    "photo" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "classId" INTEGER NOT NULL,
    "parentId" INTEGER NOT NULL,

    CONSTRAINT "sms_students_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sms_teachers_email_key" ON "sms_teachers"("email");

-- CreateIndex
CREATE UNIQUE INDEX "sms_parents_email_key" ON "sms_parents"("email");

-- CreateIndex
CREATE UNIQUE INDEX "sms_students_admissionNumber_key" ON "sms_students"("admissionNumber");

-- AddForeignKey
ALTER TABLE "sms_classes" ADD CONSTRAINT "sms_classes_classTeacherId_fkey" FOREIGN KEY ("classTeacherId") REFERENCES "sms_teachers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sms_students" ADD CONSTRAINT "sms_students_classId_fkey" FOREIGN KEY ("classId") REFERENCES "sms_classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sms_students" ADD CONSTRAINT "sms_students_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "sms_parents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
