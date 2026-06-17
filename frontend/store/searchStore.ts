import { create } from 'zustand';

export interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Students' | 'Teachers' | 'Parents' | 'Classes' | 'Subjects' | 'Results' | 'Help Guides' | 'Notifications';
  href: string;
}

interface SearchState {
  isOpen: boolean;
  searchQuery: string;
  recentSearches: string[];
  searchIndex: SearchItem[];
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  setSearchQuery: (query: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecent: () => void;
  getResultsForRole: (role: string) => SearchItem[];
}

const MOCK_INDEX: SearchItem[] = [
  // Students
  { id: 'usr_student_2', title: 'John Doe', subtitle: 'Roll: R-11-A-01 • Class: Grade 11 - A', category: 'Students', href: '#students-list' },
  { id: 'usr_student_3', title: 'Alice Smith', subtitle: 'Roll: R-11-A-02 • Class: Grade 11 - A', category: 'Students', href: '#students-list' },
  { id: 'usr_student_4', title: 'Bob Johnson', subtitle: 'Roll: R-11-A-03 • Class: Grade 11 - A', category: 'Students', href: '#students-list' },
  { id: 'usr_4', title: 'Emily Watson', subtitle: 'Roll: R-11-A-04 • Class: Grade 11 - A', category: 'Students', href: '#students-list' },
  
  // Teachers
  { id: 't_1', title: 'Prof. Alan Turing', subtitle: 'Employee ID: EMP-101 • Dept: Mathematics', category: 'Teachers', href: '#faculty-list' },
  { id: 't_2', title: 'Dr. Sarah Jenkins', subtitle: 'Employee ID: EMP-102 • Dept: Physics', category: 'Teachers', href: '#faculty-list' },
  { id: 't_3', title: 'Marie Curie', subtitle: 'Employee ID: EMP-103 • Dept: Chemistry', category: 'Teachers', href: '#faculty-list' },
  { id: 't_4', title: 'Gregor Mendel', subtitle: 'Employee ID: EMP-104 • Dept: Biology', category: 'Teachers', href: '#faculty-list' },
  
  // Parents
  { id: 'p_1', title: 'Mrs. Watson', subtitle: 'Parent of Emily Watson • Contact: +1 (555) 123-4567', category: 'Parents', href: '#parents-list' },
  { id: 'p_2', title: 'Mr. Doe', subtitle: 'Parent of John Doe • Contact: +1 (555) 234-5678', category: 'Parents', href: '#parents-list' },
  { id: 'p_3', title: 'Mrs. Smith', subtitle: 'Parent of Alice Smith • Contact: +1 (555) 345-6789', category: 'Parents', href: '#parents-list' },
  
  // Classes
  { id: 'class_1', title: 'Grade 11 - A', subtitle: 'Capacity: 35 • Class Teacher: Dr. Sarah Jenkins', category: 'Classes', href: '/dashboard/calendar' },
  { id: 'class_2', title: 'Grade 12 - B', subtitle: 'Capacity: 40 • Class Teacher: Prof. Alan Turing', category: 'Classes', href: '/dashboard/calendar' },
  
  // Subjects
  { id: 'sub_1', title: 'Algebra', subtitle: 'Code: ALG-11 • Teacher: Prof. Alan Turing', category: 'Subjects', href: '/dashboard/calendar' },
  { id: 'sub_2', title: 'Physics', subtitle: 'Code: PHY-11 • Teacher: Dr. Sarah Jenkins', category: 'Subjects', href: '/dashboard/calendar' },
  { id: 'sub_3', title: 'Chemistry', subtitle: 'Code: CHE-11 • Teacher: Marie Curie', category: 'Subjects', href: '/dashboard/calendar' },
  { id: 'sub_4', title: 'Biology', subtitle: 'Code: BIO-11 • Teacher: Gregor Mendel', category: 'Subjects', href: '/dashboard/calendar' },
  
  // Results / Exams
  { id: 'exam_1', title: 'Mid-Term Examinations 2026', subtitle: 'Evaluation covering chapters 1 to 5', category: 'Results', href: '/dashboard/admin/exams' },
  { id: 'exam_2', title: 'Final Term Examinations 2026', subtitle: 'Complete syllabus annual assessment', category: 'Results', href: '/dashboard/admin/exams' },
  { id: 'exam_4', title: 'Physics MCQ Quiz', subtitle: 'Surprise quiz for kinematics assessment', category: 'Results', href: '/dashboard/admin/exams' },
  
  // Help Guides
  { id: 'faq_1', title: 'How to Submit a Leave Request?', subtitle: 'Tutorial explaining student and parent leave request portals', category: 'Help Guides', href: '/dashboard/help' },
  { id: 'faq_2', title: 'Understanding the Grade Scale', subtitle: 'Explanation of A+, A, B, C scoring percentages', category: 'Help Guides', href: '/dashboard/help' },
  { id: 'faq_3', title: 'Timetable Scheduling Tutorial', subtitle: 'Admin guide to setting class period times', category: 'Help Guides', href: '/dashboard/help' },

  // Notifications
  { id: 'not_1', title: 'Mid-Term Results Out', subtitle: 'Official publication of Grade 11 mid-term marks roster', category: 'Notifications', href: '/dashboard/notifications' },
  { id: 'not_2', title: 'Class Timetable Shifted', subtitle: 'Physics period moved from Room 102 to Physics Lab Hall', category: 'Notifications', href: '/dashboard/notifications' },
];

export const useSearchStore = create<SearchState>((set, get) => ({
  isOpen: false,
  searchQuery: '',
  recentSearches: ['Algebra', 'John Doe'],
  searchIndex: MOCK_INDEX,
  
  setOpen: (open) => set({ isOpen: open }),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  addRecentSearch: (query) => {
    if (!query.trim()) return;
    set((state) => {
      const filtered = state.recentSearches.filter((item) => item !== query);
      return {
        recentSearches: [query, ...filtered].slice(0, 5), // Keep latest 5
      };
    });
  },
  
  clearRecent: () => set({ recentSearches: [] }),
  
  getResultsForRole: (role) => {
    const query = get().searchQuery.toLowerCase().trim();
    if (!query) return [];
    
    // Filter index based on query text
    const matched = get().searchIndex.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
    );
    
    // Filter categories based on role permissions
    return matched.filter((item) => {
      if (role === 'ADMIN') {
        return ['Students', 'Teachers', 'Parents', 'Classes', 'Subjects', 'Results', 'Help Guides'].includes(item.category);
      }
      if (role === 'TEACHER') {
        return ['Students', 'Classes', 'Subjects', 'Help Guides'].includes(item.category);
      }
      if (role === 'STUDENT') {
        return ['Subjects', 'Results', 'Help Guides'].includes(item.category);
      }
      if (role === 'PARENT') {
        return ['Students', 'Notifications', 'Help Guides'].includes(item.category); // 'Students' acts as children
      }
      return false;
    });
  },
}));

export default useSearchStore;
