import React, { useMemo, useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { jobsAPI } from "../services/api";
import JobCard from "../components/JobCard";
import { mapJobFromApi } from "../utils/jobData";

const categoryLabels = {
  upsc: "UPSC",
  ssc: "SSC",
  banking: "Banking",
  railway: "Railway",
  defence: "Defence",
  "state-psc": "State PSC",
  police: "Police",
  teaching: "Teaching",
};

const CategoryPage = () => {
  const { categoryName } = useParams();
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const categoryKey = categoryName?.toLowerCase();
  const categoryTitle =
    categoryLabels[categoryKey] ||
    categoryName
      ?.replace(/-/g, " ")
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await jobsAPI.getAllJobs();
        setJobs(response.data.map(mapJobFromApi));
      } catch (err) {
        console.error("Error fetching jobs:", err);
        setError("Failed to load jobs. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const filteredJobs = useMemo(
    () =>
      categoryTitle ? jobs.filter((job) => job.category === categoryTitle) : [],
    [categoryTitle, jobs],
  );

  return (
    <Motion.section
      className="max-w-7xl mx-auto px-4 py-14"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-600">
            {categoryTitle ? `${categoryTitle} Jobs` : "Category"}
          </p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            {categoryTitle
              ? `Explore ${categoryTitle} Opportunities`
              : "Category not found"}
          </h1>
          {categoryTitle && (
            <p className="mt-2 text-slate-600">
              Browse verified government openings for {categoryTitle} roles.
            </p>
          )}
        </div>

        <Link
          to="/jobs"
          className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          View all government jobs
        </Link>
      </div>

      {error ? (
        <div className="rounded-3xl border-2 border-red-300 bg-red-50 p-16 text-center text-red-600">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-2xl font-bold mb-2">Error Loading Jobs</h3>
          <p className="text-lg mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-red-600 text-white rounded-full font-semibold hover:bg-red-700 transition shadow-lg"
          >
            Try Again
          </button>
        </div>
      ) : isLoading ? (
        <div className="grid gap-6 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="bg-white border border-slate-200 shadow-lg rounded-3xl p-6 animate-pulse"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-200 flex-shrink-0"></div>
                <div className="min-w-0 flex-1">
                  <div className="h-6 bg-slate-200 rounded mb-2"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                </div>
              </div>
              <div className="space-y-3 mb-6">
                <div className="h-4 bg-slate-200 rounded"></div>
                <div className="h-4 bg-slate-200 rounded"></div>
                <div className="h-4 bg-slate-200 rounded"></div>
              </div>
              <div className="flex gap-3">
                <div className="flex-1 h-10 bg-slate-200 rounded-xl"></div>
                <div className="flex-1 h-10 bg-slate-200 rounded-xl"></div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredJobs.length > 0 ? (
        <div className="grid gap-6 xl:grid-cols-2">
          {filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-slate-600">
          <p className="text-xl font-semibold">
            No jobs found for this category yet.
          </p>
          <p className="mt-3">
            Try exploring a different category or view all government jobs.
          </p>
        </div>
      )}
    </Motion.section>
  );
};

export default CategoryPage;
