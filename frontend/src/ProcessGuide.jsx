import React, { useEffect, useState, useCallback } from "react";
import {
  Search,
  Compass,
  Clock,
  FileCheck2,
  MapPin,
  CreditCard,
  Car,
  GraduationCap,
  Home as HomeIcon,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import NavBar from "./NavBar";
import { getProcessGuides } from "./api/client";
import { LoadingState, ErrorState } from "./components/StatusStates";

// Maps backend category to an icon + accent color — icons are a frontend
// concern so this stays separate from the API response shape.
const ICON_MAP = {
  Identity: MapPin,
  Travel: FileCheck2,
  Transport: Car,
  Education: GraduationCap,
  Housing: HomeIcon,
  Default: CreditCard,
};

const COLOR_CYCLE = ["blue", "emerald", "orange"];

const colorMap = {
  blue: {
    icon: "text-blue-700 bg-blue-50",
    badge: "bg-blue-50 text-blue-700",
    ring: "hover:ring-blue-200",
    step: "bg-blue-800",
  },
  emerald: {
    icon: "text-emerald-600 bg-emerald-50",
    badge: "bg-emerald-50 text-emerald-700",
    ring: "hover:ring-emerald-200",
    step: "bg-emerald-600",
  },
  orange: {
    icon: "text-orange-600 bg-orange-50",
    badge: "bg-orange-50 text-orange-700",
    ring: "hover:ring-orange-200",
    step: "bg-orange-500",
  },
};

export default function ProcessGuide() {
  const [query, setQuery] = useState("");
  const [guides, setGuides] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | success | error

  const fetchGuides = useCallback(async () => {
    setStatus("loading");
    try {
      const res = await getProcessGuides();
      setGuides(res.data || []);
      setSelectedId(res.data?.[0]?.id ?? null);
      setStatus("success");
    } catch (err) {
      console.error("Failed to load process guides:", err);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    fetchGuides();
  }, [fetchGuides]);

  const filteredGuides = guides.filter(
    (g) =>
      g.title.toLowerCase().includes(query.toLowerCase()) ||
      g.category.toLowerCase().includes(query.toLowerCase())
  );

  const selectedGuide =
    filteredGuides.find((g) => g.id === selectedId) || filteredGuides[0];

  const guideColor = (idx) => COLOR_CYCLE[idx % COLOR_CYCLE.length];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <NavBar />

      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* Page intro */}
        <div className="mb-8 flex items-center gap-4 animate-fade-in">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
            <Compass className="h-6 w-6 text-blue-700" strokeWidth={2} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Government Process Guide
            </h1>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Search a service to get clear, step-by-step guidance.
            </p>
          </div>
        </div>

        {/* Search bar */}
        <div className="mb-8 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm animate-slide-up">
          <Search className="h-5 w-5 flex-shrink-0 text-slate-400" aria-hidden="true" />
          <label htmlFor="guide-search" className="sr-only">
            Search government services
          </label>
          <input
            id="guide-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for a service — e.g. Aadhaar address change, passport renewal..."
            className="w-full bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {status === "loading" && <LoadingState label="Loading process guides..." />}

        {status === "error" && (
          <ErrorState
            message="Couldn't load process guides. Make sure the Flask backend is running at http://127.0.0.1:5000."
            onRetry={fetchGuides}
          />
        )}

        {status === "success" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
            {/* Guide list */}
            <div className="lg:col-span-2">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">
                {filteredGuides.length} service{filteredGuides.length !== 1 && "s"} found
              </h2>
              <div className="space-y-3">
                {filteredGuides.map((g, idx) => {
                  const Icon = ICON_MAP[g.category] || ICON_MAP.Default;
                  const gc = colorMap[guideColor(idx)];
                  const active = selectedGuide?.id === g.id;
                  return (
                    <button
                      key={g.id}
                      onClick={() => setSelectedId(g.id)}
                      style={{ animationDelay: `${idx * 60}ms` }}
                      className={`flex w-full animate-slide-up items-start gap-3 rounded-xl border p-4 text-left transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        active
                          ? "border-blue-700 bg-blue-50/60 shadow-sm"
                          : `border-slate-200 bg-white hover:shadow-md ${gc.ring} hover:ring-1`
                      }`}
                      aria-pressed={active}
                    >
                      <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg ${gc.icon}`}>
                        <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">{g.title}</h3>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${gc.badge}`}>
                            {g.category}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">{g.summary}</p>
                      </div>
                    </button>
                  );
                })}
                {filteredGuides.length === 0 && (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                    No services match "{query}". Try a different search term.
                  </div>
                )}
              </div>
            </div>

            {/* Guide detail */}
            <div className="lg:col-span-3">
              {selectedGuide && (
                <div
                  key={selectedGuide.id}
                  className="animate-fade-in rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                >
                  {(() => {
                    const idx = filteredGuides.findIndex((g) => g.id === selectedGuide.id);
                    const c = colorMap[guideColor(idx)];
                    const Icon = ICON_MAP[selectedGuide.category] || ICON_MAP.Default;
                    return (
                      <>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${c.icon}`}>
                              <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                            </div>
                            <div>
                              <h2 className="text-xl font-extrabold text-slate-900">
                                {selectedGuide.title}
                              </h2>
                              <p className="mt-1 text-sm text-slate-600">{selectedGuide.summary}</p>
                            </div>
                          </div>
                        </div>

                        {/* Meta chips */}
                        <div className="mt-5 flex flex-wrap gap-3">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {selectedGuide.duration}
                          </span>
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${c.badge}`}>
                            <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {selectedGuide.difficulty}
                          </span>
                        </div>

                        {/* Documents needed */}
                        <div className="mt-6 rounded-xl bg-slate-50 p-4">
                          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                            Documents you'll need
                          </h3>
                          <ul className="mt-2 flex flex-wrap gap-2">
                            {selectedGuide.documents.map((doc) => (
                              <li
                                key={doc}
                                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                {doc}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Steps */}
                        <div className="mt-8">
                          <h3 className="mb-5 text-sm font-bold uppercase tracking-wide text-slate-500">
                            Step-by-step process
                          </h3>
                          <ol className="relative space-y-6 border-l-2 border-slate-100 pl-8">
                            {selectedGuide.steps.map((step, stepIdx) => {
                              // Backend may return steps as plain strings or {title, detail} objects.
                              const title = typeof step === "string" ? step : step.title;
                              const detail = typeof step === "string" ? null : step.detail;
                              return (
                                <li key={title} className="relative">
                                  <span
                                    className={`absolute -left-[38px] flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white ${c.step}`}
                                  >
                                    {stepIdx + 1}
                                  </span>
                                  <h4 className="text-sm font-bold text-slate-900">{title}</h4>
                                  {detail && (
                                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                                      {detail}
                                    </p>
                                  )}
                                </li>
                              );
                            })}
                          </ol>
                        </div>

                        <button
                          className={`mt-8 flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${c.step}`}
                        >
                          Visit Official Portal
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <p className="mt-3 text-center text-xs text-slate-400">
                          This guide is for informational purposes. Always verify steps on the official government portal.
                        </p>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
