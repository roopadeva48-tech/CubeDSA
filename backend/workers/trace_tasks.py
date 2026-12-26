from typing import Any

from workers.celery_app import celery_app


@celery_app.task(name="workers.trace_tasks.generate_trace")
def generate_trace(submission_id: str) -> dict[str, Any]:
    """Generate step-by-step execution trace JSON for 3D visualization."""
    return {
        "submission_id": submission_id,
        "status": "PENDING_RUNNER",
        "steps": [],
    }
