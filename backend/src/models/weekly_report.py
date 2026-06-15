from datetime import date, datetime

from sqlalchemy import Date, DateTime, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.config.database import Base


class WeeklyReport(Base):
    __tablename__ = "weekly_reports"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    week_start: Mapped[date] = mapped_column(Date, nullable=False)
    week_end: Mapped[date] = mapped_column(Date, nullable=False)
    avg_mood: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    mood_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    assessment_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    journal_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    top_tags: Mapped[list[str]] = mapped_column(ARRAY(Text), nullable=False, default=list)
    assessment_summary: Mapped[list[dict]] = mapped_column(JSONB, nullable=False, default=list)
    journal_highlights: Mapped[list[dict]] = mapped_column(JSONB, nullable=False, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    user = relationship("User", back_populates="weekly_reports")
