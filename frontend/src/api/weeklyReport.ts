import type { WeeklyReport } from '../types';
import { request } from '../utils/request';

export function getWeeklyReports() {
  return request<WeeklyReport[]>('/weekly-reports');
}

export function getWeeklyReport(id: number) {
  return request<WeeklyReport>(`/weekly-reports/${id}`);
}

export function generateWeeklyReport(payload: { week_start: string; week_end: string }) {
  return request<WeeklyReport>('/weekly-reports/generate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function generateCurrentWeekReport() {
  return request<WeeklyReport>('/weekly-reports/generate/current', {
    method: 'POST',
  });
}
