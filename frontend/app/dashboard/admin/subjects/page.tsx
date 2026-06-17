'use client';

import React, { useState } from 'react';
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
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { DeleteDialog } from '@/components/ui/delete-dialog';
import { useSubjectStore } from '@/store/subjectStore';
import { useClassStore } from '@/store/classStore';
import { useTeacherStore } from '@/store/teacherStore';
import { Plus, Edit2, Eye, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Subject } from '@/types/academic';

export default function SubjectsDirectory() {
  const router = useRouter();

  // Zustand State
  const {
    subjects,
    searchQuery,
    filterStatus,
    currentPage,
    itemsPerPage,
    setSearchQuery,
    setFilterStatus,
    setCurrentPage,
    deleteSubject,
  } = useSubjectStore();

  const { classes } = useClassStore();
  const { teachers } = useTeacherStore();

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);

  // Filter computation
  const filteredSubjects = subjects.filter((sub) => {
    const matchesSearch = sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          sub.code.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || sub.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Pagination bounds
  const totalPages = Math.ceil(filteredSubjects.length / itemsPerPage);
  const paginatedSubjects = filteredSubjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDeleteClick = (id: string) => {
    setSelectedDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedDeleteId) {
      deleteSubject(selectedDeleteId);
      setIsDeleteOpen(false);
      setSelectedDeleteId(null);
    }
  };

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'Active', label: 'Active' },
    { value: 'Inactive', label: 'Inactive' },
  ];

  const columns: Column<Subject>[] = [
    {
      header: 'Subject Name',
      accessorKey: 'name',
      render: (row: Subject) => (
        <Link href={`/dashboard/admin/subjects/${row.id}`} className="text-slate-900 font-extrabold hover:underline hover:text-primary-blue">
          {row.name}
        </Link>
      )
    },
    {
      header: 'Subject Code',
      accessorKey: 'code',
      render: (row: Subject) => (
        <span className="px-2.5 py-1 text-xs font-mono font-bold text-blue-700 bg-blue-50 border border-blue-100 rounded-lg">
          {row.code}
        </span>
      )
    },
    {
      header: 'Assigned Classes',
      accessorKey: 'assignedClassIds',
      render: (row: Subject) => {
        if (!row.assignedClassIds || row.assignedClassIds.length === 0) return 'None';
        return (
          <div className="flex flex-wrap gap-1 max-w-[200px]">
            {row.assignedClassIds.map((cid: string) => {
              const cls = classes.find(c => c.id === cid);
              return cls ? (
                <span key={cid} className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                  {cls.name}-{cls.section}
                </span>
              ) : null;
            })}
          </div>
        );
      }
    },
    {
      header: 'Assigned Teachers',
      accessorKey: 'assignedTeacherIds',
      render: (row: Subject) => {
        if (!row.assignedTeacherIds || row.assignedTeacherIds.length === 0) return 'None';
        return (
          <div className="flex flex-wrap gap-1 max-w-[200px]">
            {row.assignedTeacherIds.map((tid: string) => {
              const t = teachers.find(teach => teach.id === tid);
              return t ? (
                <span key={tid} className="px-1.5 py-0.5 rounded text-[10px] bg-sky-55 text-sky-800 font-semibold border border-sky-100">
                  {t.name}
                </span>
              ) : null;
            })}
          </div>
        );
      }
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (row: Subject) => <StatusBadge status={row.status} />
    }
  ];

  // Mobile list view layout template
  const mobileCardRender = (row: Subject) => {
    return (
      <div className="space-y-3">
        <div className="flex items-start justify-between min-w-0">
          <div>
            <h4 
              onClick={() => router.push(`/dashboard/admin/subjects/${row.id}`)}
              className="text-xs font-black text-slate-900 leading-tight hover:text-primary-blue cursor-pointer truncate"
            >
              {row.name}
            </h4>
            <span className="text-[10px] text-slate-400 font-bold block mt-0.5">
              Code: {row.code}
            </span>
          </div>
          <StatusBadge status={row.status} />
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500 pt-2 border-t border-slate-50">
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Classes</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {row.assignedClassIds?.map((cid: string) => {
                const cls = classes.find(c => c.id === cid);
                return cls ? (
                  <span key={cid} className="px-1 py-0.2 rounded text-[8px] bg-slate-100 text-slate-700 font-semibold">
                    {cls.name}-{cls.section}
                  </span>
                ) : null;
              }) || '—'}
            </div>
          </div>
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Teachers</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {row.assignedTeacherIds?.map((tid: string) => {
                const t = teachers.find(teach => teach.id === tid);
                return t ? (
                  <span key={tid} className="px-1 py-0.2 rounded text-[8px] bg-sky-55 text-sky-800 font-semibold">
                    {t.name}
                  </span>
                ) : null;
              }) || '—'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Subjects & Curriculum"
        description="Configure academic subjects, assign codes, map teacher specializations, and associate classes."
        action={
          <button
            onClick={() => router.push('/dashboard/admin/subjects/create')}
            className="flex items-center gap-2 px-4 py-2 bg-primary-blue hover:bg-blue-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/20 transition-all cursor-pointer focus:outline-none"
          >
            <Plus size={16} /> Add Subject
          </button>
        }
      />

      <TableToolbar>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search subject name or code..." />
          <FilterDropdown
            label="Status"
            value={filterStatus}
            options={statusOptions}
            onChange={setFilterStatus}
          />
        </div>
      </TableToolbar>

      <DataTable
        data={paginatedSubjects}
        columns={columns}
        mobileRender={mobileCardRender}
        onRowClick={(row) => router.push(`/dashboard/admin/subjects/${row.id}`)}
        emptyMessage="No subject matching this criteria was found."
        actions={{
          onView: (row) => router.push(`/dashboard/admin/subjects/${row.id}`),
          onEdit: (row) => router.push(`/dashboard/admin/subjects/${row.id}/edit`),
          onDelete: (row) => handleDeleteClick(row.id),
        }}
      />

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        totalItems={filteredSubjects.length}
        itemsPerPage={itemsPerPage}
      />

      <DeleteDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Remove Subject"
        description="Are you sure you want to delete this subject? Deleting this subject will unassign all teachers and classes mapped to it."
      />
    </div>
  );
}

