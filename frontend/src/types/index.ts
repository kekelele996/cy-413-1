import type { AssessmentCategory } from '../constants/assessment';
import type { MoodTag } from '../constants/mood';

export interface User {
  id: number;
  email: string;
  nickname: string;
  avatar?: string | null;
  birth_date?: string | null;
  gender?: string | null;
  role: 'admin' | 'member' | 'guest';
  created_at: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Mood {
  id: number;
  user_id: number;
  mood_level: number;
  mood_tags: MoodTag[];
  note?: string | null;
  record_date: string;
  created_at: string;
}

export interface MoodPayload {
  mood_level: number;
  mood_tags: MoodTag[];
  note?: string;
  record_date: string;
}

export interface MoodTrendPoint {
  date: string;
  mood_level: number;
  dominant_tag: MoodTag | string;
}

export interface AssessmentQuestion {
  id: string;
  text: string;
}

export interface Assessment {
  id: number;
  title: string;
  description: string;
  category: AssessmentCategory;
  questions: AssessmentQuestion[];
  scoring_rule: Record<string, { max: number; text: string }>;
  created_at: string;
}

export interface UserAssessment {
  id: number;
  user_id: number;
  assessment_id: number;
  answers: Record<string, number>;
  score: number;
  result_level: 'low' | 'medium' | 'high' | string;
  suggestion: string;
  created_at: string;
}

export interface Journal {
  id: number;
  user_id: number;
  title: string;
  content: string;
  mood_level: number;
  weather?: string | null;
  is_private: boolean;
  created_at: string;
}

export interface JournalPayload {
  title: string;
  content: string;
  mood_level: number;
  weather?: string;
  is_private: boolean;
}

export interface ProfileReport {
  user: User;
  avg_mood: number;
  mood_count: number;
  assessment_count: number;
  journal_count: number;
}

export interface WeeklyReportAssessment {
  id: number;
  assessment_id: number;
  title: string;
  category: string;
  score: number;
  result_level: string;
  suggestion: string;
  created_at: string;
}

export interface WeeklyReportJournal {
  id: number;
  title: string;
  content_snippet: string;
  mood_level: number;
  created_at: string;
}

export interface WeeklyReport {
  id: number;
  user_id: number;
  week_start: string;
  week_end: string;
  avg_mood: number;
  mood_count: number;
  assessment_count: number;
  journal_count: number;
  top_tags: MoodTag[];
  assessment_summary: WeeklyReportAssessment[];
  journal_highlights: WeeklyReportJournal[];
  created_at: string;
}

