import { create } from 'zustand';
import { TimetableEntry } from '../types/attendance';
import { timetableService } from '../services/timetable.service';

interface TimetableState {
  timetable: TimetableEntry[];
  isLoading: boolean;
  error: string | null;
  filterClass: string;
  filterTeacher: string;

  setFilterClass: (classId: string) => void;
  setFilterTeacher: (teacherId: string) => void;

  fetchTimetable: () => Promise<void>;
  addTimetableEntry: (entry: Omit<TimetableEntry, 'id'>) => Promise<void>;
  updateTimetableEntry: (id: string, updatedEntry: Partial<TimetableEntry>) => Promise<void>;
  deleteTimetableEntry: (id: string) => Promise<void>;

  getTimetableByClass: (classId: string) => TimetableEntry[];
  getTimetableByTeacher: (teacherId: string) => TimetableEntry[];
}

export const useTimetableStore = create<TimetableState>((set, get) => ({
  timetable: [],
  isLoading: false,
  error: null,
  filterClass: 'all',
  filterTeacher: 'all',

  setFilterClass: (classId) => set({ filterClass: classId }),
  setFilterTeacher: (teacherId) => set({ filterTeacher: teacherId }),

  fetchTimetable: async () => {
    set({ isLoading: true, error: null });
    try {
      const timetable = await timetableService.getTimetable();
      set({ timetable, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch timetable', isLoading: false });
    }
  },

  addTimetableEntry: async (entry) => {
    set({ isLoading: true, error: null });
    try {
      const newEntry = await timetableService.addTimetableEntry(entry);
      set((state) => ({
        timetable: [...state.timetable, newEntry],
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to add timetable entry', isLoading: false });
      throw err;
    }
  },

  updateTimetableEntry: async (id, updatedEntry) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await timetableService.updateTimetableEntry(id, updatedEntry);
      set((state) => ({
        timetable: state.timetable.map((entry) =>
          entry.id === id ? updated : entry
        ),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update timetable entry', isLoading: false });
      throw err;
    }
  },

  deleteTimetableEntry: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await timetableService.deleteTimetableEntry(id);
      set((state) => ({
        timetable: state.timetable.filter((entry) => entry.id !== id),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to delete timetable entry', isLoading: false });
      throw err;
    }
  },

  getTimetableByClass: (classId) => {
    return get().timetable.filter((entry) => entry.classId === classId);
  },

  getTimetableByTeacher: (teacherId) => {
    return get().timetable.filter((entry) => entry.teacherId === teacherId);
  },
}));

export default useTimetableStore;
