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
import { Parent } from '@/types/academic';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { DeleteDialog } from '@/components/ui/delete-dialog';
import { useParentStore } from '@/store/parentStore';
import { useStudentStore } from '@/store/studentStore';
import { Plus, Edit2, Eye, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function ParentsDirectory() {
  const router = useRouter();

  // Zustand State
  const {
    parents,
    searchQuery,
    filterStatus,
    currentPage,
    itemsPerPage,
    setSearchQuery,
    setFilterStatus,
    setCurrentPage,
    deleteParent,
    fetchParents,
  } = useParentStore();

  const { students, fetchStudents } = useStudentStore();

  useEffect(() => {
    fetchParents();
    fetchStudents();
  }, [fetchParents, fetchStudents]);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);

  // Search & Filter computation
  const filteredParents = parents.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.phoneNumber.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Pagination bounds
  const totalPages = Math.ceil(filteredParents.length / itemsPerPage);
  const paginatedParents = filteredParents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDeleteClick = (id: string) => {
    setSelectedDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedDeleteId) {
      deleteParent(selectedDeleteId);
      setIsDeleteOpen(false);
      setSelectedDeleteId(null);
    }
  };

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'Active', label: 'Active' },
    { value: 'Inactive', label: 'Inactive' },
  ];

  const columns: Column<Parent>[] = [
    {
      header: 'Parent Name',
      accessorKey: 'name',
      render: (row: Parent) => (
        <Link href={`/dashboard/admin/parents/${row.id}`} className="text-slate-900 font-extrabold hover:underline hover:text-primary-blue">
          {row.name}
        </Link>
      )
    },
    {
      header: 'Children Linked',
      accessorKey: 'childrenIds',
      render: (row: Parent) => {
        // Resolve children names
        const childrenNames = row.childrenIds.map((cId: string) => {
          const s = students.find(stud => stud.id === cId);
          return s ? s.name : 'Unknown';
        });

        return (
          <div className="space-y-0.5 text-slate-800">
            <span className="font-extrabold text-xs block">
              {row.childrenIds.length} Child(ren)
            </span>
            {childrenNames.length > 0 && (
              <span className="text-[10px] font-semibold text-slate-450 block truncate max-w-[200px]" title={childrenNames.join(', ')}>
                {childrenNames.join(', ')}
              </span>
            )}
          </div>
        );
      }
    },
    {
      header: 'Phone Number',
      accessorKey: 'phoneNumber',
    },
    {
      header: 'Email Address',
      accessorKey: 'email',
    },
    {
      header: 'Occupation',
      accessorKey: 'occupation',
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (row: Parent) => <StatusBadge status={row.status} />
    }
  ];

  // Mobile templates
  const mobileCardRender = (row: Parent) => {
    const childrenNames = row.childrenIds.map((cId: string) => {
      const s = students.find(stud => stud.id === cId);
      return s ? s.name : 'Unknown';
    });

    return (
      <div className="space-y-3">
        <div className="min-w-0">
          <h4 
            onClick={() => router.push(`/dashboard/admin/parents/${row.id}`)}
            className="text-xs font-black text-slate-900 leading-tight hover:text-primary-blue cursor-pointer truncate"
          >
            {row.name}
          </h4>
          <span className="text-[10px] text-slate-450 font-bold block mt-0.5">
            {row.occupation}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500 pt-2 border-t border-slate-50">
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Children</span>
            <span className="text-slate-800 font-bold block truncate">{childrenNames.join(', ') || 'None'}</span>
          </div>
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Phone</span>
            <span className="text-slate-800 font-bold">{row.phoneNumber}</span>
          </div>
          <div>
            <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Email</span>
            <span className="text-slate-800 font-bold truncate block">{row.email}</span>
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
        title="Guardian & Parent Directory"
        description="Verify student parent links, audit contact phone registers, inspect address records, and manage billing profiles."
        action={
          <button
            onClick={() => router.push('/dashboard/admin/parents/create')}
            className="flex items-center gap-2 px-4 py-2 bg-primary-blue hover:bg-blue-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/20 transition-all cursor-pointer focus:outline-none"
          >
            <Plus size={16} /> Add Parent
          </button>
        }
      />

      <TableToolbar>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search by name, email, or phone..." />
          <FilterDropdown
            label="Status"
            value={filterStatus}
            options={statusOptions}
            onChange={setFilterStatus}
          />
        </div>
      </TableToolbar>

      <DataTable
        data={paginatedParents}
        columns={columns}
        mobileRender={mobileCardRender}
        onRowClick={(row) => router.push(`/dashboard/admin/parents/${row.id}`)}
        emptyMessage="No parent profile matching this criteria was found."
        actions={{
          onView: (row) => router.push(`/dashboard/admin/parents/${row.id}`),
          onEdit: (row) => router.push(`/dashboard/admin/parents/${row.id}/edit`),
          onDelete: (row) => handleDeleteClick(row.id),
        }}
      />

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        totalItems={filteredParents.length}
        itemsPerPage={itemsPerPage}
      />

      <DeleteDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Unregister Guardian Profile"
        description="Are you sure you want to delete this parent account? This will unlink children links and delete associated billing addresses."
      />
    </div>
  );
}

