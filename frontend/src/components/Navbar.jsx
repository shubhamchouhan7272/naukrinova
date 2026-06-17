import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Bell, Menu, X } from "lucide-react";

const routeLinks = [
  { label: "Home", to: "/" },
  { label: "Govt Jobs", to: "/jobs" },
  { label: "Admit Card", to: "/admit-card" },
  { label: "Results", to: "/results" },
  { label: "Syllabus", to: "/syllabus" },
  { label: "Answer Key", to: "/answer-key" },
];

const navLinkClass = ({ isActive }) =>
  `flex h-10 items-center rounded-lg border px-3 font-heading text-[15px] font-extrabold tracking-[-0.1px] transition ${
    isActive
      ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1A56DB] shadow-sm"
      : "border-transparent text-[#0F172A] hover:border-[#E2E8F0] hover:bg-[#F8FAFF] hover:text-[#1A56DB]"
  }`;

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-[#E2E8F0] bg-white/95 shadow-[0_6px_22px_rgba(15,23,42,0.04)] backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 lg:px-10">
        <Link
          to="/"
          className="font-heading text-[27px] font-extrabold tracking-[-0.8px]"
        >
          <span className="text-[#1A56DB]">Naukri</span>
          <span className="text-[#F59E0B]">Nova</span>
        </Link>

        <div className="hidden items-center gap-2 lg:flex">
          {routeLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href="#alerts"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1A56DB] px-5 font-heading text-[15px] font-extrabold text-white shadow-[0_10px_22px_rgba(26,86,219,0.22)] transition hover:-translate-y-0.5 hover:bg-[#1749ba]"
          >
            <Bell className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
            Get Alerts
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] shadow-sm lg:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-5 py-4 shadow-lg lg:hidden">
          <div className="grid gap-2">
            {routeLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl border px-4 py-3 font-heading text-[15px] font-extrabold ${
                    isActive
                      ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1A56DB]"
                      : "border-transparent text-[#0F172A]"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="mt-2 grid gap-2 border-t border-[#E2E8F0] pt-3">
              <a
                href="#alerts"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1A56DB] font-heading text-[15px] font-extrabold text-white shadow-[0_10px_22px_rgba(26,86,219,0.22)]"
              >
                <Bell className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                Get Alerts
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
