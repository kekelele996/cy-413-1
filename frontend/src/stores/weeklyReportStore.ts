import { create } from 'zustand';
import * as weeklyReportApi from '../api/weeklyReport';
import type { WeeklyReport } from '../types';

interface WeeklyReportState {
  reports: WeeklyReport[];
  currentReport: WeeklyReport | null;
  loading: boolean;
  loadReports: () => Promise<void>;
  loadReport: (id: number) => Promise<void>;
  generateCurrentWeek: () => Promise<WeeklyReport | null>;
  generateReport: (week_start: string, week_end: string) => Promise<WeeklyReport | null>;
}

export const useWeeklyReportStore = create<WeeklyReportState>((set, get) => ({
  reports: [],
  currentReport: null,
  loading: false,
  loadReports: async () => {
    set({ loading: true });
    try {
      const reports = await weeklyReportApi.getWeeklyReports();
      set({ reports });
    } finally {
      set({ loading: false });
    }
  },
  loadReport: async (id: number) => {
    set({ loading: true });
    try {
      const report = await weeklyReportApi.getWeeklyReport(id);
      set({ currentReport: report });
    } finally {
      set({ loading: false });
    }
  },
  generateCurrentWeek: async () => {
    set({ loading: true });
    try {
      const report = await weeklyReportApi.generateCurrentWeekReport();
      set({ currentReport: report });
      await get().loadReports();
      return report;
    } finally {
      set({ loading: false });
    }
  },
  generateReport: async (week_start: string, week_end: string) => {
    set({ loading: true });
    try {
      const report = await weeklyReportApi.generateWeeklyReport({ week_start, week_end });
      set({ currentReport: report });
      await get().loadReports();
      return report;
    } finally {
      set({ loading: false });
    }
  },
}));
