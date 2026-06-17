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
import { Teacher } from '@/types/academic';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { DeleteDialog } from '@/components/ui/delete-dialog';
import { useTeacherStore } from '@/store/teacherStore';
import { Plus, Edit2, Eye, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function TeachersDirectory() {
  const router = useRouter();

  // Zustand State
  const {
    teachers,
    searchQuery,
    filterDepartment,
    filterStatus,
    currentPage,
    itemsPerPage,
    setSearchQuery,
    setFilterDepartment,
    setFilterStatus,
    setCurrentPage,
    deleteTeacher,
    fetchTeachers,
  } = useTeacherStore();

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);

  // Search & Filter computation
  const filteredTeachers = teachers.filter((teach) => {
    const matchesSearch = teach.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         teach.employeeId.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDept = filterDepartment === 'all' || teach.department === filterDepartment;
    const matchesStatus = filterStatus === 'all' || teach.status === filterStatus;

    return matchesSearch && matchesDept && matchesStatus;
  });

  // Pagination bounds
  const totalPages = Math.ceil(filteredTeachers.length / itemsPerPage);
  const paginatedTeachers = filteredTeachers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDeleteClick = (id: string) => {
    setSelectedDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedDeleteId) {
      deleteTeacher(selectedDeleteId);
      setIsDeleteOpen(false);
      setSelectedDeleteId(null);
    }
  };

  const departmentOptions = [
    { value: 'all', label: 'All Departments' },
    { value: 'Science', label: 'Science' },
    { value: 'Mathematics', label: 'Mathematics' },
    { value: 'Languages', label: 'Languages' },
  ];

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'Active', label: 'Active' },
    { value: 'Inactive', label: 'Inactive' },
  ];

  const columns: Column<Teacher>[] = [
    {
      header: 'Photo',
      accessorKey: 'profilePicture',
      render: (row: Teacher) => (
        row.profilePicture ? (
          <img src={row.profilePicture} alt={row.name} className="w-8 h-8 rounded-lg object-cover" />
        ) : (
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-primary-blue flex items-center justify-center font-bold text-xs">
            {row.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('')}
          </div>
        )
      )
    },
    {
      header: 'Name',
      accessorKey: 'name',
      render: (row: Teacher) => (
        <Link href={`/dashboard/admin/teachers/${row.id}`} className="text-slate-900 font-extrabold hover:underline hover:text-primary-blue">
          {row.name}
        </Link>
      )
    },
    {
      header: 'Employee ID',
      accessorKey: 'employeeId',
    },
    {
      header: 'Department',
      accessorKey: 'department',
    },
    {
      header: 'Assigned Subjects',
      accessorKey: 'subjects',
      render: (row: Teacher) => (
        <span className="text-[11px] font-bold text-slate-500 leading-tight">
          {row.subjects?.join(', ') || '—'}
        </span>
      )
    },
    {
      header: 'Phone Number',
      accessorKey: 'phone',
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (row: Teacher) => <StatusBadge status={row.status} />
    }
  ];

  // Mobile templates
  const mobileCardRender = (row: Teacher) => {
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
              onClick={() => router.push(`/dashboard/admin/teachers/${row.id}`)}
              className="text-xs font-black text-slate-900 leading-tight hover:text-primary-blue cursor-pointer truncate"
            >
              {row.name}
            </h4>
            <span className="text-[10px] text-slate-400 font-bold block mt-0.5">
              Emp ID: {row.employeeId} • {row.department}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500 pt-2 border-t border-slate-50">
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Subjects</span>
            <span className="text-slate-800 font-bold truncate block">{row.subjects?.join(', ') || '—'}</span>
          </div>
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Phone</span>
            <span className="text-slate-800 font-bold">{row.phone}</span>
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
        title="Teacher Faculty Directory"
        description="Monitor staff departments, teach allocations, check qualifications, and administer credentials."
        action={
          <button
            onClick={() => router.push('/dashboard/admin/teachers/create')}
            className="flex items-center gap-2 px-4 py-2 bg-primary-blue hover:bg-blue-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/20 transition-all cursor-pointer focus:outline-none"
          >
            <Plus size={16} /> Add Teacher
          </button>
        }
      />

      <TableToolbar>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search by name or Employee ID..." />
          <FilterDropdown
            label="Department"
            value={filterDepartment}
            options={departmentOptions}
            onChange={setFilterDepartment}
          />
          <FilterDropdown
            label="Status"
            value={filterStatus}
            options={statusOptions}
            onChange={setFilterStatus}
          />
        </div>
      </TableToolbar>

      <DataTable
        data={paginatedTeachers}
        columns={columns}
        mobileRender={mobileCardRender}
        onRowClick={(row) => router.push(`/dashboard/admin/teachers/${row.id}`)}
        emptyMessage="No teacher profile matching this criteria was found."
        actions={{
          onView: (row) => router.push(`/dashboard/admin/teachers/${row.id}`),
          onEdit: (row) => router.push(`/dashboard/admin/teachers/${row.id}/edit`),
          onDelete: (row) => handleDeleteClick(row.id),
        }}
      />

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        totalItems={filteredTeachers.length}
        itemsPerPage={itemsPerPage}
      />

      <DeleteDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Remove Faculty Member"
        description="Are you sure you want to delete this teacher's directory record? This will unassign the teacher from classes, timetables, and restrict system access."
      />
    </div>
  );
}

