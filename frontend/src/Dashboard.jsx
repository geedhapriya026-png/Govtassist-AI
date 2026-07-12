import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Compass,
  FileText,
  ArrowRight,
  Bell,
  Search,
  User,
} from "lucide-react";
import NavBar from "./NavBar";
import { getDashboardData } from "./api/client";
import { LoadingState, ErrorState, SkeletonCard } from "./components/StatusStates";

// Maps backend card ids to icon + route + color, since the API only
// returns plain text/meta data (icons/routes are a frontend concern).
const CARD_UI_MAP = {
  eligibility: {
    icon: ShieldCheck,
    accent: "emerald",
    cta: "Check Eligibility",
    path: "/eligibility-checker",
  },
  "process-guide": {
    icon: Compass,
    accent: "blue",
    cta: "Start a Guide",
    path: "/process-guide",
  },
  "document-explainer": {
    icon: FileText,
    accent: "orange",
    cta: "Explain a Document",
    path: "/document-explainer",
  },
};

const accentStyles = {
  emerald: {
    iconBg: "bg-emerald-50",
    iconText: "text-emerald-600",
    badge: "bg-emerald-50 text-emerald-700",
    button: "bg-emerald-600 hover:bg-emerald-700",
    ring: "hover:ring-emerald-200",
  },
  blue: {
    iconBg: "bg-blue-50",
    iconText: "text-blue-700",
    badge: "bg-blue-50 text-blue-700",
    button: "bg-blue-800 hover:bg-blue-900",
    ring: "hover:ring-blue-200",
  },
  orange: {
    iconBg: "bg-orange-50",
    iconText: "text-orange-600",
    badge: "bg-orange-50 text-orange-700",
    button: "bg-orange-500 hover:bg-orange-600",
    ring: "hover:ring-orange-200",
  },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | success | error

  const fetchDashboard = useCallback(async () => {
    setStatus("loading");
    try {
      const res = await getDashboardData();
      setDashboardData(res.data);
      setStatus("success");
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <NavBar />

      {/* Secondary bar with search + user */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="hidden flex-1 max-w-md items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:flex">
            <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <label htmlFor="dashboard-search" className="sr-only">
              Search schemes, processes, documents
            </label>
            <input
              id="dashboard-search"
              type="text"
              placeholder="Search schemes, processes, documents..."
              className="w-full bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <div className="ml-auto flex items-center gap-4">
            <button
              className="relative text-slate-500 hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-orange-500" aria-hidden="true" />
            </button>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100">
              <User className="h-4.5 w-4.5 text-blue-800" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Welcome */}
        <div className="mb-10 animate-fade-in">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back{dashboardData ? `, ${dashboardData.user_name}` : ""} 👋
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Here's what you can do today. Pick a tool to get started.
          </p>
        </div>

        {/* Loading */}
        {status === "loading" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <ErrorState
            message="Couldn't load your dashboard. Make sure the Flask backend is running at http://127.0.0.1:5000."
            onRetry={fetchDashboard}
          />
        )}

        {/* Success */}
        {status === "success" && dashboardData && (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {dashboardData.cards.map((card, idx) => {
                const ui = CARD_UI_MAP[card.id] || CARD_UI_MAP.eligibility;
                const s = accentStyles[ui.accent];
                const Icon = ui.icon;
                return (
                  <div
                    key={card.id}
                    style={{ animationDelay: `${idx * 80}ms` }}
                    className={`group flex flex-col animate-slide-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ring-1 ring-transparent transition-all hover:-translate-y-1 hover:shadow-lg ${s.ring}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${s.iconBg}`}>
                        <Icon className={`h-6 w-6 ${s.iconText}`} strokeWidth={2} aria-hidden="true" />
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.badge}`}>
                        {card.meta}
                      </span>
                    </div>

                    <h3 className="mt-5 text-base font-bold text-slate-900">{card.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {card.description}
                    </p>

                    <button
                      onClick={() => navigate(ui.path)}
                      className={`mt-6 flex items-center justify-center gap-2 rounded-lg ${s.button} px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600`}
                    >
                      {ui.cta}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Bottom row: recent activity + tip */}
            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 animate-fade-in">
              <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900">Recent Activity</h3>
                <ul className="mt-4 divide-y divide-slate-100">
                  {dashboardData.recent_activity.map((a) => (
                    <li key={a.label} className="flex items-center justify-between py-3">
                      <span className="text-sm text-slate-700">{a.label}</span>
                      <span className="text-xs text-slate-400">{a.time}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
                <h3 className="text-sm font-bold text-blue-900">💡 Quick Tip</h3>
                <p className="mt-3 text-sm leading-relaxed text-blue-800">
                  Keep your income and occupation details updated in your profile
                  so the Eligibility Checker gives you the most accurate scheme
                  matches.
                </p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
