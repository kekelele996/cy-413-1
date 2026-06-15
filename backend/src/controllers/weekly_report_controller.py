from datetime import date

from sqlalchemy.orm import Session

from src.models.user import User
from src.models.weekly_report import WeeklyReport
from src.services import weekly_report_service
from src.utils.logger import app_logger


def list_reports(db: Session, current_user: User) -> list[WeeklyReport]:
    try:
        return weekly_report_service.list_reports(db, current_user)
    except Exception as exc:
        app_logger.error("WeeklyReport[user_id=%s] controller list failed: %s", current_user.id, exc)
        raise


def get_report(db: Session, current_user: User, report_id: int) -> WeeklyReport | None:
    try:
        return weekly_report_service.get_report(db, current_user, report_id)
    except Exception as exc:
        app_logger.error("WeeklyReport[id=%s] controller get failed: %s", report_id, exc)
        raise


def generate_report(
    db: Session, current_user: User, week_start: date, week_end: date
) -> WeeklyReport:
    try:
        return weekly_report_service.generate_report(db, current_user, week_start, week_end)
    except Exception as exc:
        app_logger.error("WeeklyReport[user_id=%s] controller generate failed: %s", current_user.id, exc)
        raise


def generate_current_week(db: Session, current_user: User) -> WeeklyReport:
    try:
        week_start, week_end = weekly_report_service.get_week_range(date.today())
        return weekly_report_service.generate_report(db, current_user, week_start, week_end)
    except Exception as exc:
        app_logger.error("WeeklyReport[user_id=%s] controller generate current week failed: %s", current_user.id, exc)
        raise
