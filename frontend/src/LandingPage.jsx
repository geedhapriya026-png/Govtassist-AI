import React from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ShieldCheck,
  FileSearch,
  Compass,
  FileText,
  ArrowRight,
  CheckCircle2,
  Landmark,
} from "lucide-react";
import NavBar from "./NavBar";

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: ShieldCheck,
      title: "Scheme Eligibility Checker",
      desc: "Answer a few quick questions and instantly see which government schemes and benefits you qualify for.",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      icon: Compass,
      title: "Government Process Guide",
      desc: "Step-by-step walkthroughs for applications, renewals, and approvals — no jargon, no guesswork.",
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
    {
      icon: FileText,
      title: "Document Explainer",
      desc: "Upload any government document and get a plain-language breakdown of what it means and what to do next.",
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      icon: FileSearch,
      title: "Always Up To Date",
      desc: "Guidance grounded in the latest official notifications, so you're never acting on outdated rules.",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  const stats = [
    { value: "120+", label: "Schemes covered" },
    { value: "28", label: "States & UTs" },
    { value: "50k+", label: "Citizens helped" },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased">
      <NavBar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 via-white to-white">
        <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-emerald-100 opacity-50 blur-3xl" />
        <div className="pointer-events-none absolute top-40 -left-24 h-72 w-72 rounded-full bg-orange-100 opacity-60 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 py-20 sm:py-28">
          <div className="mx-auto max-w-3xl text-center animate-fade-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Trusted guidance, in plain language
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Government services,
              <br />
              <span className="text-blue-800">made simple</span> with AI
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
              GovtAssist AI helps you find the right schemes, understand official
              documents, and navigate government processes — without the
              confusion, queues, or guesswork.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <button
                onClick={() => navigate("/register")}
                className="group flex items-center gap-2 rounded-lg bg-blue-800 px-7 py-3.5 text-base font-semibold text-white shadow-md transition-all hover:bg-blue-900 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Get Started
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
              <a
                href="#how"
                className="rounded-lg border border-slate-300 bg-white px-7 py-3.5 text-base font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* Stats */}
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-3 gap-4 rounded-2xl border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur sm:p-8 animate-slide-up">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl font-extrabold text-blue-800 sm:text-3xl">
                  {s.value}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-2xl text-center animate-fade-in">
          <span className="text-sm font-bold uppercase tracking-wide text-orange-600">
            What we offer
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Everything you need to deal with government, easily
          </h2>
          <p className="mt-4 text-slate-600">
            One assistant for eligibility, process, and paperwork — built
            around how citizens actually interact with government services.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, idx) => (
            <div
              key={f.title}
              style={{ animationDelay: `${idx * 80}ms` }}
              className="group animate-slide-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${f.bg}`}>
                <f.icon className={`h-6 w-6 ${f.color}`} strokeWidth={2} aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-base font-bold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <section id="how" className="bg-blue-800">
        <div className="mx-auto max-w-7xl px-6 py-16 text-center sm:py-20 animate-fade-in">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
            Ready to find out what you qualify for?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-blue-100">
            It takes less than two minutes. No paperwork, no waiting rooms —
            just answers.
          </p>
          <button
            onClick={() => navigate("/register")}
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-7 py-3.5 text-base font-semibold text-white shadow-md transition-colors hover:bg-orange-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Get Started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700">
                  <Landmark className="h-4.5 w-4.5 text-white" aria-hidden="true" />
                </div>
                <span className="text-base font-bold text-white">
                  GovtAssist <span className="text-emerald-400">AI</span>
                </span>
              </div>
              <p className="mt-4 text-sm text-slate-400">
                Making government services understandable and accessible for
                every citizen.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white">Product</h4>
              <ul className="mt-4 space-y-3 text-sm">
                <li><Link to="/eligibility-checker" className="hover:text-white transition-colors">Eligibility Checker</Link></li>
                <li><Link to="/process-guide" className="hover:text-white transition-colors">Process Guide</Link></li>
                <li><Link to="/document-explainer" className="hover:text-white transition-colors">Document Explainer</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white">Account</h4>
              <ul className="mt-4 space-y-3 text-sm">
                <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-white transition-colors">Create Account</Link></li>
                <li><Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white">Support</h4>
              <ul className="mt-4 space-y-3 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Feedback</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 sm:flex-row">
            <p className="text-xs text-slate-500">
              © 2026 GovtAssist AI. All rights reserved.
            </p>
            <p className="text-xs text-slate-500">
              Not an official government website. Informational purposes only.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
