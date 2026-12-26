
import type {
  ExtractionPreview,
  Job,
  SavedJobFields,
  SearchResponse,
} from "../types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export type AuthUser = {
  id: number | string;
  email: string;
  full_name: string;
};

export type AlertFrequency = "every_4_hours" | "daily" | "weekly";

export type AlertSeniority =
  | "all"
  | "internship"
  | "entry"
  | "junior"
  | "mid"
  | "senior"
  | "lead"
  | "manager"
  | "director";

export type PersonalAlert = {
  id: number;
  user_id: number | string;
  name: string;
  query: string;
  locations: string[];
  job_titles: string[];
  seniority: AlertSeniority;
  include_keywords: string[];
  exclude_keywords: string[];
  sources: string[];
  frequency: AlertFrequency;
  is_active: boolean;
  next_run_at: string | null;
  last_run_at: string | null;
  last_error: string | null;
  created_at: string;
  updated_at: string;
};

export type AlertMatch = {
  id: number;
  alert_id: number;
  source: string;
  source_job_id: string | number;
  title: string;
  company: string;
  location: string;
  url: string;
  job_data?: Partial<Job> | null;
  matched_at: string;
  emailed_at: string | null;
};

export type AlertMatchesResponse = {
  items: AlertMatch[];
  total: number;
  limit: number;
  offset: number;
};

export type CreateAlertInput = {
  name: string;
  query: string;
  locations: string[];
  job_titles: string[];
  seniority: AlertSeniority;
  include_keywords: string[];
  exclude_keywords: string[];
  sources: string[];
  frequency: AlertFrequency;
};

export type UpdateAlertInput = {
  name?: string;
  query?: string;
  locations?: string[];
  job_titles?: string[];
  seniority?: AlertSeniority;
  include_keywords?: string[];
  exclude_keywords?: string[];
  sources?: string[];
  frequency?: AlertFrequency;
  is_active?: boolean;
};

export type UserJobPreferences = {
  include_keywords: string[];
  exclude_keywords: string[];
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getApiBase() {
  return API_BASE;
}

function getErrorMessage(payload: unknown, fallback: string): string {
  if (
    payload &&
    typeof payload === "object" &&
    "detail" in payload &&
    typeof payload.detail === "string"
  ) {
    return payload.detail;
  }

  return fallback;
}

async function getCsrfToken(): Promise<string> {
  if (!API_BASE) {
    throw new Error(
      "API URL is missing. Add VITE_API_BASE_URL to your .env file and restart Vite.",
    );
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE}/api/auth/csrf`, {
      method: "GET",
      credentials: "include",
    });
  } catch {
    throw new Error(
      "Could not reach the API to obtain a security token. Try again shortly.",
    );
  }

  if (!response.ok) {
    throw new ApiError(
      "Could not obtain a security token. Please try again.",
      response.status,
    );
  }

  const payload = (await response.json()) as { csrf_token?: string };

  if (!payload.csrf_token) {
    throw new Error("The API did not return a valid security token.");
  }

  return payload.csrf_token;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_BASE) {
    throw new Error(
      "API URL is missing. Add VITE_API_BASE_URL to your .env file and restart Vite.",
    );
  }

  const method = (init.method || "GET").toUpperCase();
  const isUnsafeMethod = !["GET", "HEAD", "OPTIONS"].includes(method);

  const headers = new Headers(init.headers);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (isUnsafeMethod) {
    const csrfToken = await getCsrfToken();
    headers.set("X-CSRF-Token", csrfToken);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      method,
      headers,
      credentials: "include",
    });
  } catch {
    throw new Error(
      "Could not reach the API. It may be waking up from sleep. Wait a moment and try again.",
    );
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;

    try {
      const contentType = response.headers.get("content-type") || "";

      if (contentType.includes("application/json")) {
        const payload = await response.json();
        message = getErrorMessage(payload, message);
      } else {
        const text = await response.text();
        if (text.trim()) message = text;
      }
    } catch {
      // Keep the fallback message if the response cannot be parsed.
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;

  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function registerAccount(input: {
  email: string;
  full_name: string;
  password: string;
}): Promise<AuthUser> {
  const result = await request<{ user: AuthUser }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return result.user;
}

export async function login(input: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  const result = await request<{ user: AuthUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return result.user;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const result = await request<{ user: AuthUser }>("/api/auth/me");
  return result.user;
}

export async function logout(): Promise<void> {
  await request<void>("/api/auth/logout", {
    method: "POST",
  });
}

function normalizeSavedJob<
  T extends Partial<Job> & {
    original_url?: string;
    application_url?: string;
  },
>(job: T): T & Job {
  return {
    ...job,
    url: job.original_url || job.url || job.application_url || "",
    original_url: job.original_url || job.url || "",
    application_url: job.application_url || job.original_url || job.url || "",
    saved_snapshot: true,
  } as T & Job;
}

export async function searchJobs(input: {
  query: string;
  locations: string[];
  job_titles: string[];
  sources: string[];
  limit: number;
  offset: number;
  seniority: string;
  include_keywords: string[];
  exclude_keywords: string[];
}) {
  const result = await request<SearchResponse>("/api/search", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return {
    ...result,
    items: result.items ?? result.jobs ?? [],
  };
}


export async function getScheduledJobs(params: {
  q?: string;
  location?: string;
  source?: string;
  date_from?: string;
  date_to?: string;
  seniority?: AlertSeniority;
  exclude_keywords?: string[];
  limit?: number;
  offset?: number;
}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      if (Array.isArray(value)) {
        value.forEach((item) => query.append(key, item));
      } else {
        query.set(key, String(value));
      }
    }
  });

  return request<{
    items: Job[];
    total: number;
    limit: number;
    offset: number;
  }>(`/api/jobs?${query.toString()}`);
}


export async function getSavedJobs(): Promise<(Job & { id: number })[]> {
  const result = await request<{
    items: (Job & { id: number })[];
  }>("/api/saved-jobs");

  return (result.items ?? []).map((item) => normalizeSavedJob(item));
}

export async function getSavedJob(id: number): Promise<Job & { id: number }> {
  const result = await request<
    Job & {
      id: number;
      original_url?: string;
      application_url?: string;
    }
  >(`/api/saved-jobs/${id}`);

  return normalizeSavedJob(result);
}

export async function extractJobFromUrl(
  url: string,
): Promise<ExtractionPreview> {
  return request<ExtractionPreview>("/api/saved-jobs/extract", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}

export async function saveJob(
  job: Job | SavedJobFields,
): Promise<Job & { id: number }> {
  const sourceJobId =
    "id" in job && typeof job.id === "number" ? job.id : undefined;

  const originalUrl = job.original_url || job.url || "";

  const payload = {
    title: job.title,
    company: job.company,
    location: job.location || "",
    description: job.description || "",
    responsibilities: job.responsibilities || "",
    qualifications: job.qualifications || "",
    skills: job.skills || "",
    experience_requirements: job.experience_requirements || "",
    education_requirements: job.education_requirements || "",
    employment_type: job.employment_type || "",
    work_arrangement: job.work_arrangement || "",
    salary: job.salary || "",
    original_url: originalUrl,
    application_url:
      job.application_url || job.latest_url || job.url || originalUrl,
    source: job.source || "manual",
    missing_fields: (job as SavedJobFields).missing_fields || [],
    ...(sourceJobId !== undefined ? { source_job_id: sourceJobId } : {}),
  };

  const result = await request<Job & { id: number }>("/api/saved-jobs", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return normalizeSavedJob(result);
}

export async function deleteSavedJob(id: number): Promise<void> {
  await request<void>(`/api/saved-jobs/${id}`, {
    method: "DELETE",
  });
}

// ---------------------------------------------------------------------
// Personal scheduled alerts
// ---------------------------------------------------------------------

export async function getPersonalAlerts(): Promise<PersonalAlert[]> {
  const result = await request<{ items: PersonalAlert[] }>("/api/alerts");
  return result.items ?? [];
}

export async function createPersonalAlert(
  input: CreateAlertInput,
): Promise<PersonalAlert> {
  return request<PersonalAlert>("/api/alerts", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updatePersonalAlert(
  id: number,
  input: UpdateAlertInput,
): Promise<PersonalAlert> {
  return request<PersonalAlert>(`/api/alerts/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function deletePersonalAlert(id: number): Promise<void> {
  await request<void>(`/api/alerts/${id}`, {
    method: "DELETE",
  });
}

export async function getAlertMatches(
  alertId: number,
  params: {
    limit?: number;
    offset?: number;
  } = {},
): Promise<AlertMatchesResponse> {
  const query = new URLSearchParams();

  if (params.limit !== undefined) {
    query.set("limit", String(params.limit));
  }

  if (params.offset !== undefined) {
    query.set("offset", String(params.offset));
  }

  const suffix = query.toString() ? `?${query.toString()}` : "";

  return request<AlertMatchesResponse>(
    `/api/alerts/${alertId}/matches${suffix}`,
  );
}

// ---------------------------------------------------------------------
// Shared job preferences (legacy API)
// ---------------------------------------------------------------------

export async function getUserJobPreferences(): Promise<UserJobPreferences> {
  return request<UserJobPreferences>("/api/preferences");
}

export async function updateUserJobPreferences(
  input: UserJobPreferences,
): Promise<UserJobPreferences> {
  return request<UserJobPreferences>("/api/preferences", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

