import React from "react";
import { motion as Motion } from "framer-motion";

const About = () => (
  <Motion.section
    className="max-w-7xl mx-auto px-4 py-14"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    <div className="rounded-3xl border border-gray-200 bg-white p-10 shadow-sm">
      <h1 className="text-3xl font-bold text-slate-900">About NaukriNova</h1>
      <p className="mt-4 text-lg text-slate-600">
        NaukriNova is a modern job portal designed to help candidates discover
        roles, access admit cards, and track results from one central dashboard.
      </p>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl bg-slate-50 p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Trusted Listings
          </h2>
          <p className="mt-3 text-slate-600">
            Curated job opportunities from top recruiters across industries.
          </p>
        </div>
        <div className="rounded-3xl bg-slate-50 p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Candidate Focused
          </h2>
          <p className="mt-3 text-slate-600">
            A simple experience with fast search, filtering, and information
            access.
          </p>
        </div>
        <div className="rounded-3xl bg-slate-50 p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            Always Updated
          </h2>
          <p className="mt-3 text-slate-600">
            Stay updated with the latest admit cards and result announcements.
          </p>
        </div>
      </div>
    </div>
  </Motion.section>
);

export default About;
