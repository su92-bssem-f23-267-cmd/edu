export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  classId: string; // references Class.id
  section: string;
  parentId: string; // references Parent.id
  contactNumber: string;
  status: 'Active' | 'Inactive';
  gender: string;
  dateOfBirth: string;
  email: string;
  address: string;
  admissionDate: string;
  profilePicture?: string;
  birthCertificateUrl?: string;
  admissionDocumentsUrl?: string;
}

export interface Teacher {
  id: string;
  name: string;
  employeeId: string;
  department: string;
  subjects: string[]; // Subject names or IDs
  phone: string;
  status: 'Active' | 'Inactive';
  gender: string;
  email: string;
  qualification: string;
  joiningDate: string;
  profilePicture?: string;
}

export interface Parent {
  id: string;
  name: string;
  childrenIds: string[]; // references Student.id[]
  phoneNumber: string;
  email: string;
  occupation: string;
  address: string;
  status: 'Active' | 'Inactive';
  communicationPreferences?: string[]; // e.g. ['Email', 'SMS']
}

export interface Class {
  id: string;
  name: string; // e.g. 'Grade 11', 'Grade 12'
  section: string; // e.g. 'A', 'B'
  capacity: number;
  studentsCount: number;
  classTeacherId: string; // references Teacher.id
  status: 'Active' | 'Inactive';
  description?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string; // e.g. 'PHY-12', 'ALG-11'
  description?: string;
  assignedTeacherIds: string[]; // references Teacher.id[]
  assignedClassIds: string[]; // references Class.id[]
  status: 'Active' | 'Inactive';
}
