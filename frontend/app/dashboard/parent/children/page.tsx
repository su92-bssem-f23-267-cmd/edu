'use client';

import React from 'react';
import { useParentStore } from '@/store/parentStore';
import { DashboardHeader } from '@/components/dashboard/dashboard-card';
import { ChildrenGrid } from '@/components/parent/child-components';

export default function ParentChildren() {
  const { childrenList } = useParentStore();

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="My Children Profiles"
        description="Monitor individual student records, class enrollments, fee statements, and performance indexes."
      />

      <div className="pt-2">
        {childrenList.length > 0 ? (
          <ChildrenGrid childrenList={childrenList} />
        ) : (
          <div className="text-center py-16 text-slate-400 italic bg-white border border-dashed border-slate-200 rounded-3xl">
            No child profile records associated with this parent account.
          </div>
        )}
      </div>
    </div>
  );
}
