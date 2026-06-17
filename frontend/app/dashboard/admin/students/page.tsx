'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  DataTable, 
  SearchBar, 
  FilterDropdown, 
  TableToolbar, 
  PaginationControls,
  StatusBadge,
  Column
} from '@/components/ui/data-table';
import { Student } from '@/types/academic';
import { DashboardHeader, RoleBadge } from '@/components/dashboard/dashboard-card';
import { DeleteDialog } from '@/components/ui/delete-dialog';
import { useStudentStore } from '@/store/studentStore';
import { useParentStore } from '@/store/parentStore';
import { useClassStore } from '@/store/classStore';
import { Plus, Trash2, Edit2, Eye, User } from 'lucide-react';
import Link from 'next/link';

export default function StudentsDirectory() {
  const router = useRouter();
  
  // Zustand States
  const { 
    students, 
    searchQuery, 
    filterClass, 
    filterStatus, 
    currentPage, 
    itemsPerPage,
    setSearchQuery, 
    setFilterClass, 
    setFilterStatus, 
    setCurrentPage, 
    deleteStudent,
    fetchStudents
  } = useStudentStore();

  const { parents, fetchParents } = useParentStore();
  const { classes, fetchClasses } = useClassStore();

  useEffect(() => {
    fetchStudents();
    fetchParents();
    fetchClasses();
  }, [fetchStudents, fetchParents, fetchClasses]);

  // Delete dialog modal states
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);

  // Filter students based on search and selected categories
  const filteredStudents = students.filter((student) => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesClass = filterClass === 'all' || student.classId === filterClass;
    const matchesStatus = filterStatus === 'all' || student.status === filterStatus;

    return matchesSearch && matchesClass && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDeleteClick = (id: string) => {
    setSelectedDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedDeleteId) {
      deleteStudent(selectedDeleteId);
      setIsDeleteOpen(false);
      setSelectedDeleteId(null);
    }
  };

  // Build options lists for filters
  const classFilterOptions = [
    { value: 'all', label: 'All Classes' },
    ...classes.map((cls) => ({ value: cls.id, label: `${cls.name} - ${cls.section}` }))
  ];

  const statusFilterOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'Active', label: 'Active' },
    { value: 'Inactive', label: 'Inactive' }
  ];

  // Table Columns config
  const columns: Column<Student>[] = [
    {
      header: 'Photo',
      accessorKey: 'profilePicture',
      render: (row: Student) => (
        row.profilePicture ? (
          <img
            src={row.profilePicture}
            alt={row.name}
            className="w-8 h-8 rounded-lg object-cover"
          />
        ) : (
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-primary-blue flex items-center justify-center font-bold text-xs">
            {row.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('')}
          </div>
        )
      )
    },
    {
      header: 'Student Name',
      accessorKey: 'name',
      render: (row: Student) => (
        <Link 
          href={`/dashboard/admin/students/${row.id}`}
          className="text-slate-900 font-extrabold hover:text-primary-blue hover:underline text-xs"
        >
          {row.name}
        </Link>
      )
    },
    {
      header: 'Roll Number',
      accessorKey: 'rollNumber',
    },
    {
      header: 'Class / Sec',
      accessorKey: 'classId',
      render: (row: Student) => {
        const cls = classes.find(c => c.id === row.classId);
        return cls ? `${cls.name} - ${cls.section}` : `${row.classId} - ${row.section}`;
      }
    },
    {
      header: 'Parent Name',
      accessorKey: 'parentId',
      render: (row: Student) => {
        const p = parents.find(parent => parent.id === row.parentId);
        return p ? (
          <Link href={`/dashboard/admin/parents/${p.id}`} className="text-slate-800 font-bold hover:underline hover:text-primary-blue">
            {p.name}
          </Link>
        ) : '—';
      }
    },
    {
      header: 'Contact Number',
      accessorKey: 'contactNumber',
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (row: Student) => <StatusBadge status={row.status} />
    }
  ];

  // Mobile list view layout template
  const mobileCardRender = (row: Student) => {
    const cls = classes.find(c => c.id === row.classId);
    const p = parents.find(parent => parent.id === row.parentId);
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          {row.profilePicture ? (
            <img src={row.profilePicture} alt={row.name} className="w-10 h-10 rounded-xl object-cover shrink-0" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary-blue flex items-center justify-center font-bold text-xs shrink-0">
              {row.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('')}
            </div>
          )}
          <div className="min-w-0">
            <h4 
              onClick={() => router.push(`/dashboard/admin/students/${row.id}`)}
              className="text-xs font-black text-slate-900 leading-tight hover:text-primary-blue cursor-pointer truncate"
            >
              {row.name}
            </h4>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">
              Roll No: {row.rollNumber}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500 pt-2 border-t border-slate-50">
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Class</span>
            <span className="text-slate-800 font-bold">{cls ? `${cls.name} - ${cls.section}` : '—'}</span>
          </div>
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Guardian</span>
            <span className="text-slate-800 font-bold">{p ? p.name : '—'}</span>
          </div>
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Contact</span>
            <span className="text-slate-800 font-bold">{row.contactNumber}</span>
          </div>
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Status</span>
            <span className="inline-block mt-0.5"><StatusBadge status={row.status} /></span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Student Registry"
        description="Search profiles, examine admission papers, check guardian records, and update academic sections."
        action={
          <button
            onClick={() => router.push('/dashboard/admin/students/create')}
            className="flex items-center gap-2 px-4 py-2 bg-primary-blue hover:bg-blue-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/20 transition-all cursor-pointer focus:outline-none"
          >
            <Plus size={16} /> Add Student
          </button>
        }
      />

      {/* Toolbar controls */}
      <TableToolbar>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search student by name or roll..." />
          <FilterDropdown
            label="Class"
            value={filterClass}
            options={classFilterOptions}
            onChange={setFilterClass}
          />
          <FilterDropdown
            label="Status"
            value={filterStatus}
            options={statusFilterOptions}
            onChange={setFilterStatus}
          />
        </div>
      </TableToolbar>

      {/* Main Table viewport */}
      <DataTable
        data={paginatedStudents}
        columns={columns}
        mobileRender={mobileCardRender}
        onRowClick={(row) => router.push(`/dashboard/admin/students/${row.id}`)}
        emptyMessage="No student matching this criteria was found."
        actions={{
          onView: (row) => router.push(`/dashboard/admin/students/${row.id}`),
          onEdit: (row) => router.push(`/dashboard/admin/students/${row.id}/edit`),
          onDelete: (row) => handleDeleteClick(row.id),
        }}
      />

      {/* Pagination controls */}
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        totalItems={filteredStudents.length}
        itemsPerPage={itemsPerPage}
      />

      {/* Reusable Delete Dialog */}
      <DeleteDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Student Profile"
        description="Are you sure you want to delete this student record? This will revoke access logs and remove student details from billing files."
      />
    </div>
  );
}

