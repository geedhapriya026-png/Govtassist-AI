import React, { useState } from "react";
import {
  ShieldCheck,
  MapPin,
  Users,
  Briefcase,
  IndianRupee,
  Cake,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import NavBar from "./NavBar";
import { checkEligibility } from "./api/client";
import { ErrorState, ButtonSpinner } from "./components/StatusStates";

const STATES = [
  "Andhra Pradesh", "Bihar", "Delhi", "Gujarat", "Karnataka",
  "Kerala", "Maharashtra", "Punjab", "Rajasthan", "Tamil Nadu",
  "Uttar Pradesh", "West Bengal",
];

const colorCycle = ["emerald", "blue", "orange"];

const colorMap = {
  emerald: {
    badge: "bg-emerald-50 text-emerald-700",
    ring: "ring-emerald-100",
    bar: "bg-emerald-500",
    icon: "text-emerald-600 bg-emerald-50",
  },
  blue: {
    badge: "bg-blue-50 text-blue-700",
    ring: "ring-blue-100",
    bar: "bg-blue-700",
    icon: "text-blue-700 bg-blue-50",
  },
  orange: {
    badge: "bg-orange-50 text-orange-700",
    ring: "ring-orange-100",
    bar: "bg-orange-500",
    icon: "text-orange-600 bg-orange-50",
  },
};

export default function SchemeEligibilityChecker() {
  const [form, setForm] = useState({
    state: "",
    age: "",
    gender: "",
    occupation: "",
    income: "",
  });
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [schemes, setSchemes] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");
    try {
      const res = await checkEligibility(form);
      setSchemes(res.data.matched_schemes || []);
      setStatus("success");
    } catch (err) {
      console.error("Eligibility check failed:", err);
      setErrorMessage(
        "Couldn't reach the eligibility service. Make sure the Flask backend is running at http://127.0.0.1:5000."
      );
      setStatus("error");
    }
  };

  const isFormValid =
    form.state && form.age && form.gender && form.occupation && form.income;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <NavBar />

      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* Page intro */}
        <div className="mb-10 flex items-center gap-4 animate-fade-in">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
            <ShieldCheck className="h-6 w-6 text-emerald-600" strokeWidth={2} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Scheme Eligibility Checker
            </h1>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Fill in your details to see government schemes you may qualify for.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-2 h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 animate-slide-up"
          >
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Your Details
            </h2>

            <div className="mt-5 space-y-5">
              {/* State */}
              <div>
                <label htmlFor="state" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <MapPin className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  State
                </label>
                <select
                  id="state"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select your state</option>
                  {STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Age */}
              <div>
                <label htmlFor="age" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <Cake className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  Age
                </label>
                <input
                  id="age"
                  type="number"
                  name="age"
                  min="0"
                  max="120"
                  value={form.age}
                  onChange={handleChange}
                  placeholder="e.g. 32"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Gender */}
              <fieldset>
                <legend className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <Users className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  Gender
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {["Male", "Female", "Other"].map((g) => (
                    <label
                      key={g}
                      className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                        form.gender === g
                          ? "border-blue-700 bg-blue-50 text-blue-800"
                          : "border-slate-300 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={form.gender === g}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      {g}
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Occupation */}
              <div>
                <label htmlFor="occupation" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <Briefcase className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  Occupation
                </label>
                <select
                  id="occupation"
                  name="occupation"
                  value={form.occupation}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select occupation</option>
                  <option>Farmer</option>
                  <option>Salaried Employee</option>
                  <option>Self-Employed / Business</option>
                  <option>Student</option>
                  <option>Unemployed</option>
                  <option>Retired</option>
                </select>
              </div>

              {/* Annual Income */}
              <div>
                <label htmlFor="income" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <IndianRupee className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  Annual Income (₹)
                </label>
                <input
                  id="income"
                  type="number"
                  name="income"
                  min="0"
                  value={form.income}
                  onChange={handleChange}
                  placeholder="e.g. 250000"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!isFormValid || status === "loading"}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-900 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {status === "loading" ? (
                <>
                  <ButtonSpinner />
                  Checking eligibility...
                </>
              ) : (
                <>
                  Check Eligibility
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
            <p className="mt-3 text-center text-xs text-slate-400">
              Results are based on sample data returned by the Flask API.
            </p>
          </form>

          {/* Results */}
          <div className="lg:col-span-3">
            {status === "idle" && (
              <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center animate-fade-in">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                  <Sparkles className="h-7 w-7 text-blue-700" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-base font-bold text-slate-800">
                  Your matched schemes will appear here
                </h3>
                <p className="mt-2 max-w-sm text-sm text-slate-500">
                  Fill out the form and click "Check Eligibility" to see
                  personalized scheme suggestions.
                </p>
              </div>
            )}

            {status === "loading" && (
              <div
                role="status"
                aria-live="polite"
                className="space-y-4"
              >
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex gap-4">
                      <div className="h-11 w-11 rounded-xl bg-slate-200" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-1/2 rounded bg-slate-200" />
                        <div className="h-3 w-full rounded bg-slate-100" />
                        <div className="h-3 w-3/4 rounded bg-slate-100" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {status === "error" && (
              <ErrorState message={errorMessage} onRetry={handleSubmit} />
            )}

            {status === "success" && (
              <div>
                <div className="mb-5 flex items-center justify-between animate-fade-in">
                  <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                    Matched Schemes ({schemes.length})
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Based on your profile
                  </span>
                </div>

                <div className="space-y-4">
                  {schemes.map((scheme, idx) => {
                    const color = colorCycle[idx % colorCycle.length];
                    const c = colorMap[color];
                    return (
                      <div
                        key={scheme.name}
                        style={{ animationDelay: `${idx * 90}ms` }}
                        className={`animate-slide-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ring-1 ring-transparent transition-all hover:shadow-md hover:${c.ring}`}
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex gap-4">
                            <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${c.icon}`}>
                              <ShieldCheck className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-bold text-slate-900">
                                  {scheme.name}
                                </h3>
                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.badge}`}>
                                  {scheme.category}
                                </span>
                              </div>
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                {scheme.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-shrink-0 flex-col items-start gap-1 sm:items-end">
                            <span className="text-xs font-medium text-slate-400">
                              Match score
                            </span>
                            <span className="text-lg font-extrabold text-slate-900">
                              {scheme.match}%
                            </span>
                          </div>
                        </div>

                        {/* Match bar */}
                        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${c.bar} transition-all duration-700 ease-out`}
                            style={{ width: `${scheme.match}%` }}
                          />
                        </div>

                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <span className="text-sm font-semibold text-slate-700">
                            Benefit: <span className="text-slate-900">{scheme.benefit}</span>
                          </span>
                          <button className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                            View Details
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
