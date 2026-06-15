from datetime import date, datetime

from pydantic import BaseModel


class WeeklyReportBase(BaseModel):
    week_start: date
    week_end: date
    avg_mood: float
    mood_count: int
    assessment_count: int
    journal_count: int
    top_tags: list[str]
    assessment_summary: list[dict]
    journal_highlights: list[dict]


class WeeklyReportRead(WeeklyReportBase):
    id: int
    user_id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class WeeklyReportGenerate(BaseModel):
    week_start: date
    week_end: date
