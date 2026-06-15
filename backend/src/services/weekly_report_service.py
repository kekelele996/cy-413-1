from collections import Counter
from datetime import date, timedelta

from sqlalchemy import and_, select
from sqlalchemy.orm import Session

from src.constants.log_templates import LOG_TEMPLATES
from src.models.assessment import Assessment, UserAssessment
from src.models.journal import Journal
from src.models.mood import Mood
from src.models.user import User
from src.models.weekly_report import WeeklyReport
from src.utils.logger import app_logger


def get_week_range(target_date: date) -> tuple[date, date]:
    week_start = target_date - timedelta(days=target_date.weekday())
    week_end = week_start + timedelta(days=6)
    return week_start, week_end


def list_reports(db: Session, user: User) -> list[WeeklyReport]:
    app_logger.info(LOG_TEMPLATES.get("WEEKLY_REPORT_LIST", "WeeklyReport[user_id={user_id}] list").format(user_id=user.id))
    query = (
        select(WeeklyReport)
        .where(WeeklyReport.user_id == user.id)
        .order_by(WeeklyReport.week_start.desc())
    )
    return list(db.scalars(query).all())


def get_report(db: Session, user: User, report_id: int) -> WeeklyReport | None:
    query = select(WeeklyReport).where(
        WeeklyReport.id == report_id,
        WeeklyReport.user_id == user.id,
    )
    return db.scalars(query).first()


def generate_report(db: Session, user: User, week_start: date, week_end: date) -> WeeklyReport:
    app_logger.info(
        "WeeklyReport[user_id=%s] generate week_start=%s week_end=%s",
        user.id,
        week_start,
        week_end,
    )

    existing = db.scalars(
        select(WeeklyReport).where(
            WeeklyReport.user_id == user.id,
            WeeklyReport.week_start == week_start,
            WeeklyReport.week_end == week_end,
        )
    ).first()

    moods = list(
        db.scalars(
            select(Mood).where(
                Mood.user_id == user.id,
                and_(Mood.record_date >= week_start, Mood.record_date <= week_end),
            )
        ).all()
    )

    assessments = list(
        db.scalars(
            select(UserAssessment)
            .join(Assessment, UserAssessment.assessment_id == Assessment.id)
            .where(
                UserAssessment.user_id == user.id,
                and_(UserAssessment.created_at >= week_start, UserAssessment.created_at <= week_end + timedelta(days=1)),
            )
        ).all()
    )

    journals = list(
        db.scalars(
            select(Journal).where(
                Journal.user_id == user.id,
                and_(Journal.created_at >= week_start, Journal.created_at <= week_end + timedelta(days=1)),
            )
        ).all()
    )

    avg_mood = round(sum(m.mood_level for m in moods) / len(moods), 2) if moods else 0.0
    mood_count = len(moods)
    assessment_count = len(assessments)
    journal_count = len(journals)

    all_tags = [tag for m in moods for tag in m.mood_tags]
    tag_counter = Counter(all_tags)
    top_tags = [tag for tag, _ in tag_counter.most_common(5)]

    assessment_summary = []
    for ua in assessments:
        assessment = db.get(Assessment, ua.assessment_id)
        if assessment:
            assessment_summary.append({
                "id": ua.id,
                "assessment_id": assessment.id,
                "title": assessment.title,
                "category": assessment.category,
                "score": ua.score,
                "result_level": ua.result_level,
                "suggestion": ua.suggestion,
                "created_at": ua.created_at.isoformat(),
            })

    journal_highlights = []
    for j in journals:
        snippet = j.content[:80] + "..." if len(j.content) > 80 else j.content
        journal_highlights.append({
            "id": j.id,
            "title": j.title,
            "content_snippet": snippet,
            "mood_level": j.mood_level,
            "created_at": j.created_at.isoformat(),
        })

    if existing:
        existing.avg_mood = avg_mood
        existing.mood_count = mood_count
        existing.assessment_count = assessment_count
        existing.journal_count = journal_count
        existing.top_tags = top_tags
        existing.assessment_summary = assessment_summary
        existing.journal_highlights = journal_highlights
        db.commit()
        db.refresh(existing)
        return existing

    report = WeeklyReport(
        user_id=user.id,
        week_start=week_start,
        week_end=week_end,
        avg_mood=avg_mood,
        mood_count=mood_count,
        assessment_count=assessment_count,
        journal_count=journal_count,
        top_tags=top_tags,
        assessment_summary=assessment_summary,
        journal_highlights=journal_highlights,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report
