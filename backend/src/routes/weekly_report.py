from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from src.config.database import get_db
from src.controllers import weekly_report_controller
from src.middlewares.auth import get_current_user
from src.models.user import User
from src.models.weekly_report import WeeklyReport
from src.schemas.weekly_report import WeeklyReportGenerate, WeeklyReportRead

router = APIRouter()


@router.get("", response_model=list[WeeklyReportRead])
def list_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[WeeklyReport]:
    return weekly_report_controller.list_reports(db, current_user)


@router.get("/{report_id}", response_model=WeeklyReportRead)
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WeeklyReport | None:
    return weekly_report_controller.get_report(db, current_user, report_id)


@router.post("/generate", response_model=WeeklyReportRead)
def generate_report(
    payload: WeeklyReportGenerate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WeeklyReport:
    return weekly_report_controller.generate_report(
        db, current_user, payload.week_start, payload.week_end
    )


@router.post("/generate/current", response_model=WeeklyReportRead)
def generate_current_week(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WeeklyReport:
    return weekly_report_controller.generate_current_week(db, current_user)
