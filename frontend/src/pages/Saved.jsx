import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import JobCard from "../components/JobCard";
import { jobsAPI } from "../services/api";
import { mapJobFromApi } from "../utils/jobData";

const Saved = () => {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [savedIds, setSavedIds] = useState(() =>
    JSON.parse(localStorage.getItem("saved_jobs") || "[]").map(String),
  );

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await jobsAPI.getAllJobs();
        setJobs(response.data.map(mapJobFromApi));
      } catch (err) {
        console.error("Error fetching saved jobs:", err);
        setError("Failed to load jobs.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, []);

  useEffect(() => {
    const handleStorage = () => {
      setSavedIds(JSON.parse(localStorage.getItem("saved_jobs") || "[]").map(String));
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("saved_jobs_updated", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("saved_jobs_updated", handleStorage);
    };
  }, []);

  const savedJobs = useMemo(
    () => jobs.filter((job) => savedIds.includes(String(job.id))),
    [jobs, savedIds],
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[1.5px] text-blue-600">
              Saved Jobs
            </p>
            <h1 className="mt-2 text-4xl font-bold text-slate-900">
              Your Bookmarked Openings
            </h1>
          </div>
          <Link to="/jobs" className="btn btn-primary btn-md">
            Browse Jobs
          </Link>
        </div>

        {error ? (
          <div className="rounded-3xl border-2 border-red-300 bg-red-50 p-12 text-center text-red-600">
            <p className="text-lg font-bold">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-[360px] animate-pulse rounded-3xl border border-slate-200 bg-white p-6 shadow-lg"
              />
            ))}
          </div>
        ) : savedJobs.length ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {savedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-white p-16 text-center text-slate-600">
            <h2 className="mb-2 text-2xl font-bold text-slate-900">
              No saved jobs yet
            </h2>
            <p className="mb-6 text-lg">
              Save jobs from any listing and they will appear here.
            </p>
            <Link to="/jobs" className="btn btn-primary btn-md">
              Find Jobs
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Saved;
