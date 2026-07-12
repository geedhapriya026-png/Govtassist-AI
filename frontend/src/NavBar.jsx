import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { Landmark, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/eligibility-checker", label: "Eligibility Checker" },
  { to: "/process-guide", label: "Process Guide" },
  { to: "/document-explainer", label: "Document Explainer" },
];

export default function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-blue-800 font-semibold" : "text-slate-600 hover:text-blue-800"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `text-sm font-medium ${isActive ? "text-blue-800 font-semibold" : "text-slate-600"}`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-800">
            <Landmark className="h-5 w-5 text-white" strokeWidth={2.25} />
          </div>
          <span className="text-lg font-bold tracking-tight text-blue-900">
            GovtAssist <span className="text-emerald-600">AI</span>
          </span>
        </NavLink>

        <div className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/"} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
          <NavLink to="/login" className={linkClass}>
            Sign In
          </NavLink>
          <NavLink
            to="/register"
            className="rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-900"
          >
            Get Started
          </NavLink>
        </div>

        <button
          className="md:hidden text-slate-700"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={mobileLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink
              to="/login"
              onClick={() => setMenuOpen(false)}
              className={mobileLinkClass}
            >
              Sign In
            </NavLink>
            <NavLink
              to="/register"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg bg-blue-800 px-5 py-2.5 text-center text-sm font-semibold text-white"
            >
              Get Started
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
