from typing import Any

from workers.celery_app import celery_app


@celery_app.task(name="workers.execution_tasks.run_submission")
def run_submission(submission_id: str) -> dict[str, Any]:
    """Execute a submission against problem test cases in the isolated runner."""
    return {
        "submission_id": submission_id,
        "status": "PENDING_RUNNER",
        "detail": "Execution task queued; connect runner sandbox to evaluate test cases.",
    }
