import apiClient from '../lib/api';
import { Student } from '../types/academic';

export const studentService = {
  async getStudents(): Promise<Student[]> {
    const response = await apiClient.get('/students');
    return response.data;
  },

  async getStudentById(id: string): Promise<Student> {
    const response = await apiClient.get(`/students/${id}`);
    return response.data;
  },

  async createStudent(student: Omit<Student, 'id'>): Promise<Student> {
    const response = await apiClient.post('/students', student);
    return response.data;
  },

  async updateStudent(id: string, student: Partial<Student>): Promise<Student> {
    const response = await apiClient.put(`/students/${id}`, student);
    return response.data;
  },

  async deleteStudent(id: string): Promise<void> {
    await apiClient.delete(`/students/${id}`);
  }
};

export default studentService;
