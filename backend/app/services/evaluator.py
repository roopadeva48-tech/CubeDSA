import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

from db.models import SubmissionStatus, TestCase


def evaluate_python_submission(
    code: str,
    test_cases: list[TestCase],
    timeout_seconds: float = 3.0,
) -> dict[str, Any]:
    """Run Python code against test cases in a subprocess with a strict timeout."""
    if not test_cases:
        return {
            "status": SubmissionStatus.ACCEPTED,
            "passed_count": 0,
            "total_count": 0,
            "runtime_ms": 0,
            "stdout": "",
            "stderr": None,
        }

    passed = 0
    total = len(test_cases)
    total_runtime_ms = 0
    last_stdout = ""
    last_stderr: str | None = None
    final_status = SubmissionStatus.ACCEPTED

    with tempfile.TemporaryDirectory() as tmpdir:
        script_path = Path(tmpdir) / "solution.py"
        script_path.write_text(code, encoding="utf-8")

        for tc in test_cases:
            stdin_data = (
                tc.input_data
                if isinstance(tc.input_data, str)
                else json.dumps(tc.input_data)
            )
            expected = (
                tc.expected_output
                if isinstance(tc.expected_output, str)
                else json.dumps(tc.expected_output)
            ).strip()

            start = time.perf_counter()
            try:
                proc = subprocess.run(
                    [sys.executable, str(script_path)],
                    input=stdin_data,
                    capture_output=True,
                    text=True,
                    timeout=timeout_seconds,
                    cwd=tmpdir,
                )
            except subprocess.TimeoutExpired:
                final_status = SubmissionStatus.TIME_LIMIT_EXCEEDED
                last_stderr = f"Time limit exceeded ({timeout_seconds}s)"
                break

            elapsed_ms = int((time.perf_counter() - start) * 1000)
            total_runtime_ms += elapsed_ms
            last_stdout = proc.stdout.strip()
            last_stderr = proc.stderr.strip() or None

            if proc.returncode != 0:
                final_status = SubmissionStatus.RUNTIME_ERROR
                break

            if last_stdout == expected:
                passed += 1
            else:
                final_status = SubmissionStatus.WRONG_ANSWER
                break

    return {
        "status": final_status,
        "passed_count": passed,
        "total_count": total,
        "runtime_ms": total_runtime_ms,
        "stdout": last_stdout,
        "stderr": last_stderr,
    }
