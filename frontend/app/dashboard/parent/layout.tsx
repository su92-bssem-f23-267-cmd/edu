'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { useParentStore } from '../../../store/parentStore';
import { useStudentStore } from '../../../store/studentStore';
import { ProtectedRoute, RoleRoute } from '../../../components/layout/route-guards';
import { ChildSwitcher } from '../../../components/parent/child-components';

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuthStore();
  const { parents, setChildrenList, setSelectedChild, setChildSwitcherState } = useParentStore();
  const { students } = useStudentStore();
  const [init, setInit] = useState(false);

  useEffect(() => {
    if (user && user.role === 'PARENT') {
      const parentRecord = parents.find(p => p.email === user.email || p.id === user.id);
      if (parentRecord) {
        // Resolve linked children students
        const myChildren = students.filter(s => parentRecord.childrenIds.includes(s.id));
        setChildrenList(myChildren);

        if (myChildren.length > 0) {
          const savedId = localStorage.getItem('inst_parent_selected_child_id');
          const activeChild = myChildren.find(s => s.id === savedId) || myChildren[0];
          setSelectedChild(activeChild);
          setChildSwitcherState({ selectedId: activeChild.id });
        } else {
          setSelectedChild(null);
          setChildSwitcherState({ selectedId: null });
        }
      }
      setInit(true);
    }
  }, [user, parents, students, setChildrenList, setSelectedChild, setChildSwitcherState]);

  if (!init) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center bg-slate-50/50 rounded-2xl animate-pulse dark:bg-slate-900/20">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-400">Loading parent space context...</p>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <RoleRoute allowedRoles={['PARENT']}>
        <div className="space-y-6">
          {/* Top Child Context Switcher */}
          <div className="flex justify-end px-4 md:px-0">
            <ChildSwitcher />
          </div>
          <div>
            {children}
          </div>
        </div>
      </RoleRoute>
    </ProtectedRoute>
  );
}
