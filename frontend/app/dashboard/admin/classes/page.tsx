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
import { Class } from '@/types/academic';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { DeleteDialog } from '@/components/ui/delete-dialog';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';
import { useStudentStore } from '@/store/studentStore';
import { Plus, Edit2, Eye, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function ClassesDirectory() {
  const router = useRouter();

  // Zustand State
  const {
    classes,
    searchQuery,
    filterStatus,
    currentPage,
    itemsPerPage,
    setSearchQuery,
    setFilterStatus,
    setCurrentPage,
    deleteClass,
    fetchClasses,
  } = useClassStore();

  const { teachers, fetchTeachers } = useTeacherStore();
  const { students, fetchStudents } = useStudentStore();

  useEffect(() => {
    fetchClasses();
    fetchTeachers();
    fetchStudents();
  }, [fetchClasses, fetchTeachers, fetchStudents]);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);

  // Filter computation
  const filteredClasses = classes.filter((cls) => {
    const matchesSearch = cls.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         cls.section.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || cls.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Pagination bounds
  const totalPages = Math.ceil(filteredClasses.length / itemsPerPage);
  const paginatedClasses = filteredClasses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDeleteClick = (id: string) => {
    setSelectedDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedDeleteId) {
      deleteClass(selectedDeleteId);
      setIsDeleteOpen(false);
      setSelectedDeleteId(null);
    }
  };

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'Active', label: 'Active' },
    { value: 'Inactive', label: 'Inactive' },
  ];

  const columns: Column<Class>[] = [
    {
      header: 'Class Name',
      accessorKey: 'name',
      render: (row: Class) => (
        <Link href={`/dashboard/admin/classes/${row.id}`} className="text-slate-900 font-extrabold hover:underline hover:text-primary-blue">
          {row.name}
        </Link>
      )
    },
    {
      header: 'Section',
      accessorKey: 'section',
      render: (row: Class) => (
        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold border border-slate-200">
          Section {row.section}
        </span>
      )
    },
    {
      header: 'Capacity Limit',
      accessorKey: 'capacity',
      render: (row: Class) => `${row.capacity} Seats`
    },
    {
      header: 'Students Count',
      accessorKey: 'studentsCount',
      render: (row: Class) => {
        // Resolve student size dynamically from studentStore
        const count = students.filter(s => s.classId === row.id).length;
        const percent = Math.min(Math.round((count / row.capacity) * 100), 100);
        return (
          <div className="space-y-1">
            <span className="font-extrabold text-slate-800 text-xs block">
              {count} Enrolled
            </span>
            <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
              <div 
                className="h-full bg-primary-blue rounded-full" 
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      header: 'Class Teacher',
      accessorKey: 'classTeacherId',
      render: (row: Class) => {
        const t = teachers.find(teach => teach.id === row.classTeacherId);
        return t ? (
          <Link href={`/dashboard/admin/teachers/${t.id}`} className="text-slate-800 font-bold hover:underline hover:text-primary-blue">
            {t.name}
          </Link>
        ) : '—';
      }
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (row: Class) => <StatusBadge status={row.status} />
    }
  ];

  // Mobile list view layout template
  const mobileCardRender = (row: Class) => {
    const t = teachers.find(teach => teach.id === row.classTeacherId);
    const count = students.filter(s => s.classId === row.id).length;
    return (
      <div className="space-y-3">
        <div className="min-w-0">
          <h4 
            onClick={() => router.push(`/dashboard/admin/classes/${row.id}`)}
            className="text-xs font-black text-slate-900 leading-tight hover:text-primary-blue cursor-pointer truncate"
          >
            {row.name} - Section {row.section}
          </h4>
          <span className="text-[10px] text-slate-450 font-bold block mt-0.5">
            {row.description || 'No description provided'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500 pt-2 border-t border-slate-50">
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Students</span>
            <span className="text-slate-800 font-bold">{count} / {row.capacity} Seats</span>
          </div>
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Head Teacher</span>
            <span className="text-slate-800 font-bold truncate block">{t ? t.name : '—'}</span>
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
        title="Class Streams & Batches"
        description="Inspect cohort sizes, assign class head teachers, outline sections, and monitor capacities."
        action={
          <button
            onClick={() => router.push('/dashboard/admin/classes/create')}
            className="flex items-center gap-2 px-4 py-2 bg-primary-blue hover:bg-blue-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/20 transition-all cursor-pointer focus:outline-none"
          >
            <Plus size={16} /> Add Class
          </button>
        }
      />

      <TableToolbar>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search class name or section..." />
          <FilterDropdown
            label="Status"
            value={filterStatus}
            options={statusOptions}
            onChange={setFilterStatus}
          />
        </div>
      </TableToolbar>

      <DataTable
        data={paginatedClasses}
        columns={columns}
        mobileRender={mobileCardRender}
        onRowClick={(row) => router.push(`/dashboard/admin/classes/${row.id}`)}
        emptyMessage="No class batch matching this criteria was found."
        actions={{
          onView: (row) => router.push(`/dashboard/admin/classes/${row.id}`),
          onEdit: (row) => router.push(`/dashboard/admin/classes/${row.id}/edit`),
          onDelete: (row) => handleDeleteClick(row.id),
        }}
      />

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        totalItems={filteredClasses.length}
        itemsPerPage={itemsPerPage}
      />

      <DeleteDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Archive Class Stream"
        description="Are you sure you want to delete this class section? Deleting this section will unassign the class teacher and leave students unassigned."
      />
    </div>
  );
}

