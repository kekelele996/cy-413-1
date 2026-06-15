import dayjs from 'dayjs';

export function lastNDays(count: number): string[] {
  return Array.from({ length: count }, (_, index) => dayjs().subtract(count - index - 1, 'day').format('YYYY-MM-DD'));
}

export function today(): string {
  return dayjs().format('YYYY-MM-DD');
}

export function displayDate(value: string): string {
  return dayjs(value).format('MM月DD日');
}

export function getWeekRange(dateStr?: string): { week_start: string; week_end: string } {
  const d = dateStr ? dayjs(dateStr) : dayjs();
  const week_start = d.startOf('week').add(1, 'day').format('YYYY-MM-DD');
  const week_end = d.endOf('week').add(1, 'day').format('YYYY-MM-DD');
  return { week_start, week_end };
}

export function displayWeekRange(week_start: string, week_end: string): string {
  return `${dayjs(week_start).format('MM月DD日')} - ${dayjs(week_end).format('MM月DD日')}`;
}

