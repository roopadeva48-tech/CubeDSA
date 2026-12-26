from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.errors import ApiException
from app.dependencies import get_current_user
from app.schemas.submissions import (
    SubmissionCreateIn,
    SubmissionOut,
    SubmissionSummaryOut,
)
from app.services.evaluator import evaluate_python_submission
from db.models import Problem, Submission, SubmissionStatus, TestCase, User
from db.session import get_db

router = APIRouter(tags=["submissions"])


@router.post(
    "/submissions",
    response_model=SubmissionOut,
    status_code=status.HTTP_201_CREATED,
)
async def create_submission(
    payload: SubmissionCreateIn,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> SubmissionOut:
    problem_result = await db.execute(
        select(Problem).where(Problem.slug == payload.problem_slug)
    )
    problem = problem_result.scalar_one_or_none()
    if problem is None:
        raise ApiException(
            404,
            "PROBLEM_NOT_FOUND",
            f"Problem '{payload.problem_slug}' was not found.",
        )

    tc_query = select(TestCase).where(TestCase.problem_id == problem.id)
    if payload.mode == "run":
        tc_query = tc_query.where(TestCase.is_sample.is_(True))
    test_cases = list((await db.execute(tc_query)).scalars().all())
    total_count = len(test_cases)

    submission = Submission(
        user_id=current_user.id,
        problem_id=problem.id,
        language=payload.language,
        code=payload.code,
        mode=payload.mode,
        status=SubmissionStatus.PENDING,
        total_count=total_count,
    )

    if payload.language == "python":
        result = evaluate_python_submission(payload.code, test_cases)
        submission.status = result["status"]
        submission.passed_count = result["passed_count"]
        submission.total_count = result["total_count"]
        submission.runtime_ms = result["runtime_ms"]
        submission.stdout = result["stdout"]
        submission.stderr = result["stderr"]

    db.add(submission)
    await db.commit()
    await db.refresh(submission)
    return SubmissionOut.model_validate(submission)


@router.get("/submissions/{submission_id}", response_model=SubmissionOut)
async def get_submission(
    submission_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> SubmissionOut:
    result = await db.execute(
        select(Submission).where(
            Submission.id == submission_id,
            Submission.user_id == current_user.id,
        )
    )
    submission = result.scalar_one_or_none()
    if submission is None:
        raise ApiException(404, "SUBMISSION_NOT_FOUND", "Submission was not found.")
    return SubmissionOut.model_validate(submission)


@router.get(
    "/problems/{slug}/submissions",
    response_model=list[SubmissionSummaryOut],
)
async def list_problem_submissions(
    slug: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[SubmissionSummaryOut]:
    problem_result = await db.execute(select(Problem).where(Problem.slug == slug))
    problem = problem_result.scalar_one_or_none()
    if problem is None:
        raise ApiException(404, "PROBLEM_NOT_FOUND", f"Problem '{slug}' was not found.")

    result = await db.execute(
        select(Submission)
        .where(
            Submission.problem_id == problem.id,
            Submission.user_id == current_user.id,
        )
        .order_by(Submission.created_at.desc())
        .limit(50)
    )
    return [SubmissionSummaryOut.model_validate(s) for s in result.scalars().all()]
