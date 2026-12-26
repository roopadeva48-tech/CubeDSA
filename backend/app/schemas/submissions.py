from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from db.models import SubmissionStatus


class SubmissionCreateIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    problem_slug: str = Field(min_length=1, max_length=120)
    language: Literal["python", "javascript", "typescript", "cpp", "java"] = "python"
    code: str = Field(min_length=1, max_length=65536)
    mode: Literal["run", "submit"] = "submit"


class SubmissionSummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    problem_id: int
    language: str
    mode: str
    status: SubmissionStatus
    passed_count: int
    total_count: int
    runtime_ms: int | None = None
    memory_kb: int | None = None
    created_at: datetime


class SubmissionOut(SubmissionSummaryOut):
    code: str
    stdout: str | None = None
    stderr: str | None = None
    trace_json: dict[str, Any] | list[Any] | None = None
