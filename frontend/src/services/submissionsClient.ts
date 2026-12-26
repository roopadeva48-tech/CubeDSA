const API_V1_BASE = import.meta.env.VITE_API_V1_BASE_URL ?? '/api/v1';

export type SubmissionStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED'
  | 'RUNTIME_ERROR'
  | 'COMPILE_ERROR';

export interface SubmissionSummary {
  id: string;
  problem_id: number;
  language: string;
  mode: string;
  status: SubmissionStatus;
  passed_count: number;
  total_count: number;
  runtime_ms: number | null;
  memory_kb: number | null;
  created_at: string;
}

export interface SubmissionDetail extends SubmissionSummary {
  code: string;
  stdout: string | null;
  stderr: string | null;
  trace_json: Record<string, unknown> | unknown[] | null;
}

async function v1Fetch<T>(
  path: string,
  options: RequestInit = {},
  accessToken?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const res = await fetch(`${API_V1_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || data?.detail || `Request failed (${res.status})`);
  }
  return data as T;
}

export const submissionsClient = {
  createSubmission(
    accessToken: string,
    payload: {
      problem_slug: string;
      language: 'python' | 'javascript' | 'typescript' | 'cpp' | 'java';
      code: string;
      mode: 'run' | 'submit';
    }
  ) {
    return v1Fetch<SubmissionDetail>(
      '/submissions',
      { method: 'POST', body: JSON.stringify(payload) },
      accessToken
    );
  },

  getSubmission(accessToken: string, submissionId: string) {
    return v1Fetch<SubmissionDetail>(`/submissions/${submissionId}`, {}, accessToken);
  },

  listProblemSubmissions(accessToken: string, slug: string) {
    return v1Fetch<SubmissionSummary[]>(`/problems/${slug}/submissions`, {}, accessToken);
  },
};
