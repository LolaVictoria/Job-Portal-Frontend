
import { useEffect, useState, type FormEvent } from "react";
import {
  BellRing,
  Plus,
  Pause,
  Play,
  Trash2,
  ChevronDown,
  ChevronUp,
  BriefcaseBusiness,
  Clock3,
  LoaderCircle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  getPersonalAlerts,
  createPersonalAlert,
  updatePersonalAlert,
  deletePersonalAlert,
  getAlertMatches,
  saveJob,
  type PersonalAlert,
  type AlertMatch,
  type AlertFrequency,
  type AlertSeniority,
} from "../lib/api";
import type { Job } from "../types";
import TagInput from "../components/ui/TagInput";

const SOURCES = [
  { value: "workday", label: "Workday" },
  { value: "greenhouse", label: "Greenhouse" },
  { value: "lever", label: "Lever" },
  { value: "ashby", label: "Ashby" },
  { value: "workable", label: "Workable" },
  { value: "recruitee", label: "Recruitee" },
  { value: "personio", label: "Personio" },
  { value: "rippling", label: "Rippling" },
  { value: "hiretik", label: "HireTik" },
];

const SENIORITY_OPTIONS: { value: AlertSeniority; label: string }[] = [
  { value: "all", label: "All levels" },
  { value: "internship", label: "Internship" },
  { value: "entry", label: "Entry level" },
  { value: "junior", label: "Junior" },
  { value: "mid", label: "Mid level" },
  { value: "senior", label: "Senior" },
  { value: "lead", label: "Lead / Principal" },
  { value: "manager", label: "Manager" },
  { value: "director", label: "Director" },
];

const PAGE_SIZE = 25;

const fieldClassName =
  "w-full min-h-[46px] rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#34443e] outline-none transition placeholder:text-[#aab4ae] focus:border-[#8bbca8] focus:ring-[3px] focus:ring-[#edf6f0]";

const labelClassName = "text-sm font-medium text-[#52635b]";

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function formatDate(value: string | null) {
  if (!value) return "Not yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleString();
}

function sourceLabel(value: string) {
  return SOURCES.find((source) => source.value === value)?.label ?? value;
}

function seniorityLabel(value?: AlertSeniority) {
  return (
    SENIORITY_OPTIONS.find((option) => option.value === value)?.label ??
    "All levels"
  );
}

export default function PersonalAlerts() {
  const [alerts, setAlerts] = useState<PersonalAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState<string[]>([]);
  const [jobTitles, setJobTitles] = useState<string[]>([]);
  const [seniority, setSeniority] = useState<AlertSeniority>("all");
  const [includeKeywords, setIncludeKeywords] = useState<string[]>([]);
  const [excludeKeywords, setExcludeKeywords] = useState<string[]>([]);
  const [frequency, setFrequency] = useState<AlertFrequency>("daily");
  const [selectedSources, setSelectedSources] = useState<string[]>(
    SOURCES.map((source) => source.value),
  );

  const [expandedAlertId, setExpandedAlertId] = useState<number | null>(null);
  const [matchesByAlert, setMatchesByAlert] = useState<
    Record<number, AlertMatch[]>
  >({});
  const [matchTotals, setMatchTotals] = useState<Record<number, number>>({});
  const [matchOffsets, setMatchOffsets] = useState<Record<number, number>>({});
  const [loadingMatchesId, setLoadingMatchesId] = useState<number | null>(null);

  const [updatingAlertId, setUpdatingAlertId] = useState<number | null>(null);
  const [deletingAlertId, setDeletingAlertId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [savingMatchId, setSavingMatchId] = useState<number | null>(null);
  const [savedMatchIds, setSavedMatchIds] = useState<number[]>([]);
  const [matchError, setMatchError] = useState("");

  async function loadAlerts() {
    setLoading(true);
    setPageError("");
    try {
      const result = await getPersonalAlerts();
      setAlerts(result);
    } catch (error) {
      setPageError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAlerts();
  }, []);

  function toggleSource(source: string) {
    setSelectedSources((current) =>
      current.includes(source)
        ? current.filter((item) => item !== source)
        : [...current, source],
    );
  }

  async function handleCreateAlert(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageError("");
    setSuccessMessage("");

    if (selectedSources.length === 0) {
      setPageError("Select at least one job source.");
      return;
    }

    setSubmitting(true);

    try {
      const created = await createPersonalAlert({
        name: name.trim(),
        query: query.trim(),
        locations,
        job_titles: jobTitles,
        seniority,
        include_keywords: includeKeywords,
        exclude_keywords: excludeKeywords,
        sources: selectedSources,
        frequency,
      });

      setAlerts((current) => [created, ...current]);
      setName("");
      setQuery("");
      setLocations([]);
      setJobTitles([]);
      setSeniority("all");
      setIncludeKeywords([]);
      setExcludeKeywords([]);
      setFrequency("daily");
      setSelectedSources(SOURCES.map((source) => source.value));
      setSuccessMessage("Your personal alert has been created.");
      setShowCreateForm(false);
    } catch (error) {
      setPageError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleAlert(alert: PersonalAlert) {
    setPageError("");
    setUpdatingAlertId(alert.id);
    try {
      const updated = await updatePersonalAlert(alert.id, {
        is_active: !alert.is_active,
      });
      setAlerts((current) =>
        current.map((item) => (item.id === alert.id ? updated : item)),
      );
    } catch (error) {
      setPageError(errorMessage(error));
    } finally {
      setUpdatingAlertId(null);
    }
  }

  async function handleDeleteAlert(alertId: number) {
    setPageError("");
    setDeletingAlertId(alertId);
    try {
      await deletePersonalAlert(alertId);
      setAlerts((current) => current.filter((alert) => alert.id !== alertId));
      setConfirmDeleteId(null);

      if (expandedAlertId === alertId) {
        setExpandedAlertId(null);
      }

      setSuccessMessage("Alert deleted.");
    } catch (error) {
      setPageError(errorMessage(error));
    } finally {
      setDeletingAlertId(null);
    }
  }

  async function loadMatches(alertId: number, offset = 0) {
    setLoadingMatchesId(alertId);
    setMatchError("");
    try {
      const result = await getAlertMatches(alertId, {
        limit: PAGE_SIZE,
        offset,
      });
      setMatchesByAlert((current) => ({
        ...current,
        [alertId]: result.items,
      }));
      setMatchTotals((current) => ({
        ...current,
        [alertId]: result.total,
      }));
      setMatchOffsets((current) => ({
        ...current,
        [alertId]: result.offset,
      }));
    } catch (error) {
      setMatchError(errorMessage(error));
    } finally {
      setLoadingMatchesId(null);
    }
  }

  async function toggleMatches(alertId: number) {
    if (expandedAlertId === alertId) {
      setExpandedAlertId(null);
      return;
    }

    setExpandedAlertId(alertId);
    if (!matchesByAlert[alertId]) {
      await loadMatches(alertId);
    }
  }

  async function handleSaveMatch(match: AlertMatch) {
    setSavingMatchId(match.id);
    setMatchError("");

    try {
      const data = match.job_data ?? {};
      const jobToSave = {
        ...data,
        ...(typeof data.id === "number" ? { id: data.id } : {}),
        title: match.title || data.title || "",
        company: match.company || data.company || "",
        location: match.location || data.location || "",
        url: match.url || data.url || "",
        source: match.source || data.source || "manual",
      } as Job;

      await saveJob(jobToSave);
      setSavedMatchIds((current) => [...current, match.id]);
    } catch (error) {
      setMatchError(errorMessage(error));
    } finally {
      setSavingMatchId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#202b2b] sm:text-3xl">
            Your job searches, on autopilot
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Create recurring searches for the roles you want. New matches appear
            here and are also delivered to your email.
          </p>
        </div>

        {!showCreateForm && (
          <button
            type="button"
            onClick={() => {
              setPageError("");
              setSuccessMessage("");
              setShowCreateForm(true);
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#167a67] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#126553]"
          >
            <Plus size={17} />
            Create alert
          </button>
        )}
      </div>

      {(pageError || successMessage) && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
            pageError
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {pageError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{pageError || successMessage}</span>
        </div>
      )}

      {showCreateForm && (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f3f0] text-[#167a67]">
              <Plus size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-[#202b2b]">
                Create a personal alert
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Choose what jobs to search for and how often.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateAlert} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className={labelClassName}>Alert name</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="e.g. Junior backend roles"
                  className={fieldClassName}
                />
                <span className="block text-xs text-gray-400">
                  Give this search a name you can easily recognise.
                </span>
              </label>

              <label className="block space-y-2">
                <span className={labelClassName}>Main search query</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="e.g. software engineering"
                  className={fieldClassName}
                />
                <span className="block text-xs text-gray-400">
                  Enter the main keyword or phrase for this search.
                </span>
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-5">
                <TagInput
                  label="Locations"
                  value={locations}
                  onChange={setLocations}
                  maxItems={10}
                  placeholder="Add a city, country or remote"
                  hint="Add up to 10 locations. Leave blank for any location."
                />

                <TagInput
                  label="Specific job titles"
                  value={jobTitles}
                  onChange={setJobTitles}
                  maxItems={5}
                  placeholder="e.g. Backend Engineer"
                  hint="Add up to 5 titles, such as Backend Engineer or Python Developer. Custom titles are supported."
                />
              </div>

              <div className="space-y-5">
                <label className="block space-y-2">
                  <span className={labelClassName}>Seniority level</span>
                  <select
                    value={seniority}
                    onChange={(event) =>
                      setSeniority(event.target.value as AlertSeniority)
                    }
                    className={fieldClassName}
                  >
                    {SENIORITY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <span className="block text-xs text-gray-400">
                    Choose the experience level you want. All levels is the
                    default.
                  </span>
                </label>

                <label className="block space-y-2">
                  <span className={`${labelClassName} flex items-center gap-1.5`}>
                    <Clock3 size={15} /> Frequency
                  </span>
                  <select
                    value={frequency}
                    onChange={(event) =>
                      setFrequency(event.target.value as AlertFrequency)
                    }
                    className={fieldClassName}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <TagInput
                label="Include keywords"
                value={includeKeywords}
                onChange={setIncludeKeywords}
                maxItems={20}
                placeholder="e.g. Python, Django, PostgreSQL"
                hint="Add up to 20. A job must match at least one included keyword. Leave blank for no include restriction."
              />

              <TagInput
                label="Exclude keywords"
                value={excludeKeywords}
                onChange={setExcludeKeywords}
                maxItems={20}
                placeholder="e.g. unpaid, volunteer, internship"
                hint="Add up to 20. Jobs containing any excluded keyword will be removed."
              />
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className={labelClassName}>Job sources</span>
                <span className="text-xs text-gray-400">
                  {selectedSources.length} selected
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-4 sm:grid-cols-3">
                {SOURCES.map((source) => (
                  <label
                    key={source.value}
                    className="flex cursor-pointer items-center gap-2 text-sm text-gray-600"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSources.includes(source.value)}
                      onChange={() => toggleSource(source.value)}
                      className="h-4 w-4 rounded border-gray-300 accent-[#167a67]"
                    />
                    {source.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-between sm:items-center">
              <p className="text-xs text-gray-400">
                Manage your scheduled job searches on the{" "}
                <Link
                  to="/scheduled"
                  className="font-medium text-[#167a67] hover:underline"
                >
                  Job Alerts page
                </Link>
                .
              </p>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setPageError("");
                  }}
                  disabled={submitting}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || selectedSources.length === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#167a67] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#126553] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Plus size={17} />
                  )}
                  {submitting ? "Creating alert..." : "Create alert"}
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#202b2b]">
              Your alerts
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {alerts.length} {alerts.length === 1 ? "alert" : "alerts"}{" "}
              configured
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadAlerts()}
            className="text-sm font-medium text-[#167a67] hover:underline"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-gray-200 bg-white py-14 text-sm text-gray-500">
            <LoaderCircle size={19} className="mr-2 animate-spin" />
            Loading your alerts...
          </div>
        ) : alerts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#e8f3f0] text-[#167a67]">
              <BellRing size={22} />
            </div>
            <h3 className="font-semibold text-[#202b2b]">
              No personal alerts yet
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Create your first alert to start tracking matching jobs.
            </p>
            <button
              type="button"
              onClick={() => {
                setPageError("");
                setSuccessMessage("");
                setShowCreateForm(true);
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#167a67] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#126553]"
            >
              <Plus size={16} />
              Create your first alert
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => {
              const isExpanded = expandedAlertId === alert.id;
              const matches = matchesByAlert[alert.id] ?? [];
              const total = matchTotals[alert.id] ?? 0;
              const offset = matchOffsets[alert.id] ?? 0;
              const start = total === 0 ? 0 : offset + 1;
              const end = Math.min(offset + matches.length, total);

              return (
                <article
                  key={alert.id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                >
                  <div className="p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-[#202b2b]">
                            {alert.name}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                              alert.is_active
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {alert.is_active ? "Active" : "Paused"}
                          </span>
                          <span className="rounded-full bg-[#e8f3f0] px-2.5 py-1 text-xs font-medium capitalize text-[#167a67]">
                            {alert.frequency === "every_4_hours" ? "Every 4 hours" : alert.frequency === "daily" ? "Daily" : "Weekly"}
                          </span>
                        </div>

                        <p className="text-sm text-gray-600">
                          <span className="font-medium text-gray-800">
                            Search:
                          </span>{" "}
                          {alert.query}
                        </p>

                        {alert.locations?.length > 0 && (
                          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                            {alert.locations.join(", ")}
                          </p>
                        )}

                        {alert.job_titles?.length > 0 && (
                          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                            <BriefcaseBusiness size={14} />
                            {alert.job_titles.join(", ")}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded-md bg-blue-50 px-2 py-1 font-medium text-blue-700">
                            {seniorityLabel(alert.seniority)}
                          </span>
                        </div>

                        {alert.include_keywords?.length > 0 && (
                          <p className="mt-2 text-xs text-gray-500">
                            <span className="font-medium text-gray-700">
                              Include:
                            </span>{" "}
                            {alert.include_keywords.join(", ")}
                          </p>
                        )}

                        {alert.exclude_keywords?.length > 0 && (
                          <p className="mt-1 text-xs text-gray-500">
                            <span className="font-medium text-gray-700">
                              Exclude:
                            </span>{" "}
                            {alert.exclude_keywords.join(", ")}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {alert.sources.map((source) => (
                            <span
                              key={source}
                              className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                            >
                              {sourceLabel(source)}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-400">
                          <span>Next run: {formatDate(alert.next_run_at)}</span>
                          <span>Last run: {formatDate(alert.last_run_at)}</span>
                        </div>

                        {alert.last_error && (
                          <p className="mt-2 flex items-start gap-1.5 text-xs text-red-600">
                            <AlertCircle
                              size={14}
                              className="mt-0.5 shrink-0"
                            />
                            {alert.last_error}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <button
                          type="button"
                          onClick={() => void toggleAlert(alert)}
                          disabled={updatingAlertId === alert.id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                        >
                          {updatingAlertId === alert.id ? (
                            <LoaderCircle size={14} className="animate-spin" />
                          ) : alert.is_active ? (
                            <Pause size={14} />
                          ) : (
                            <Play size={14} />
                          )}
                          {alert.is_active ? "Pause" : "Resume"}
                        </button>

                        <button
                          type="button"
                          onClick={() => void toggleMatches(alert.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#cfe4de] px-3 py-2 text-xs font-medium text-[#167a67] transition hover:bg-[#f0f7f5]"
                        >
                          <BriefcaseBusiness size={14} />
                          Matches
                          {isExpanded ? (
                            <ChevronUp size={14} />
                          ) : (
                            <ChevronDown size={14} />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(alert.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>

                    {confirmDeleteId === alert.id && (
                      <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-3 sm:flex-row sm:items-center">
                        <p className="text-sm text-red-700">
                          Delete this alert permanently?
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteAlert(alert.id)}
                            disabled={deletingAlertId === alert.id}
                            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                          >
                            {deletingAlertId === alert.id
                              ? "Deleting..."
                              : "Confirm delete"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {isExpanded && (
                    <div className="border-t border-gray-100 bg-gray-50/60 p-5">
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-[#202b2b]">
                            Matching jobs
                          </h4>
                          <p className="mt-1 text-xs text-gray-500">
                            Jobs found by this recurring search.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void loadMatches(alert.id, offset)}
                          className="text-xs font-medium text-[#167a67] hover:underline"
                        >
                          Refresh
                        </button>
                      </div>

                      {matchError && (
                        <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                          {matchError}
                        </p>
                      )}

                      {loadingMatchesId === alert.id ? (
                        <div className="flex items-center justify-center py-8 text-sm text-gray-500">
                          <LoaderCircle
                            size={17}
                            className="mr-2 animate-spin"
                          />
                          Loading matches...
                        </div>
                      ) : matches.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-gray-200 bg-white py-8 text-center text-sm text-gray-500">
                          No matches yet. New matches will appear after this
                          alert runs.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {matches.map((match) => {
                            const isSaved = savedMatchIds.includes(match.id);

                            return (
                              <div
                                key={match.id}
                                className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center"
                              >
                                <div className="min-w-0">
                                  <h5 className="font-medium text-[#202b2b]">
                                    {match.title}
                                  </h5>
                                  <p className="mt-1 text-sm text-gray-600">
                                    {match.company}
                                  </p>
                                  <p className="mt-1 text-xs text-gray-400">
                                    {match.location || "Location not specified"}{" "}
                                    Â· {sourceLabel(match.source)}
                                  </p>
                                  <p className="mt-1 text-xs text-gray-400">
                                    Found {formatDate(match.matched_at)}
                                  </p>
                                  {match.url && (
                                    <a
                                      href={match.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="mt-2 inline-block text-xs font-medium text-[#167a67] hover:underline"
                                    >
                                      View original job
                                    </a>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => void handleSaveMatch(match)}
                                  disabled={
                                    isSaved || savingMatchId === match.id
                                  }
                                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#cfe4de] px-3 py-2 text-xs font-semibold text-[#167a67] transition hover:bg-[#f0f7f5] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {savingMatchId === match.id ? (
                                    <LoaderCircle
                                      size={14}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Bookmark size={14} />
                                  )}
                                  {isSaved ? "Saved" : "Save job"}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {total > PAGE_SIZE && (
                        <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-4 sm:flex-row">
                          <p className="text-xs text-gray-500">
                            Showing {start}â€“{end} of {total}
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                void loadMatches(
                                  alert.id,
                                  Math.max(0, offset - PAGE_SIZE),
                                )
                              }
                              disabled={
                                offset === 0 || loadingMatchesId === alert.id
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 disabled:opacity-40"
                            >
                              <ChevronLeft size={14} /> Previous
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void loadMatches(alert.id, offset + PAGE_SIZE)
                              }
                              disabled={
                                offset + PAGE_SIZE >= total ||
                                loadingMatchesId === alert.id
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 disabled:opacity-40"
                            >
                              Next <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

