/* eslint-disable react-hooks/set-state-in-effect */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion as Motion } from "framer-motion";
import { useLocation, useSearchParams } from "react-router-dom";
import {
  FaBriefcase,
  FaClock,
  FaFilter,
  FaGraduationCap,
  FaHistory,
  FaMapMarkerAlt,
  FaSearch,
  FaTimes,
} from "react-icons/fa";
import JobCard from "../components/JobCard";
import { jobsAPI } from "../services/api";
import { mapJobFromApi } from "../utils/jobData";

const SkeletonCard = () => (
  <div className="h-[360px] animate-pulse rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
    <div className="mb-4 flex items-start gap-4">
      <div className="h-16 w-16 rounded-2xl bg-slate-200" />
      <div className="min-w-0 flex-1">
        <div className="mb-2 h-6 rounded bg-slate-200" />
        <div className="h-4 w-1/2 rounded bg-slate-200" />
      </div>
    </div>
    <div className="mb-6 space-y-3">
      <div className="h-4 rounded bg-slate-200" />
      <div className="h-4 rounded bg-slate-200" />
      <div className="h-4 rounded bg-slate-200" />
    </div>
    <div className="h-10 rounded-xl bg-slate-200" />
  </div>
);

const FilterSelect = ({ icon, label, value, onChange, options }) => {
  const SelectIcon = icon;

  return (
    <label className="space-y-2">
      <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <SelectIcon className="text-blue-600" />
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
};

const Jobs = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedQualification, setSelectedQualification] = useState("All");
  const [selectedJobType, setSelectedJobType] = useState("All");
  const [searchQuery, setSearchQuery] = useState(
    () => location.state?.searchQuery || "",
  );
  const [showRecentlyViewed, setShowRecentlyViewed] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    const viewed = localStorage.getItem("recentlyViewedJobs");
    return viewed ? JSON.parse(viewed) : [];
  });

  const fetchJobs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await jobsAPI.getAllJobs();
      setJobs(response.data.map(mapJobFromApi));
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError("Failed to load jobs.");
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const categories = useMemo(
    () => ["All", ...new Set(jobs.map((job) => job.category).filter(Boolean))],
    [jobs],
  );

  const locations = useMemo(
    () => ["All", ...new Set(jobs.map((job) => job.location).filter(Boolean))],
    [jobs],
  );

  const qualificationOptions = useMemo(
    () => [
      "All",
      ...new Set(jobs.map((job) => job.qualification).filter(Boolean)),
    ],
    [jobs],
  );

  const jobTypes = ["All", "Latest", "Ending Soon"];

  useEffect(() => {
    const sector = searchParams.get("sector");
    const query = searchParams.get("q");
    const state = searchParams.get("state");
    const qualification =
      searchParams.get("qual") || searchParams.get("qualification");

    if (query !== null) {
      setSearchQuery(query);
    }

    if (sector && categories.length > 1) {
      const matchingCategory = categories.find((category) =>
        category.toLowerCase().includes(sector.toLowerCase()),
      );
      if (matchingCategory) setSelectedCategory(matchingCategory);
    }

    if (state && locations.includes(state)) {
      setSelectedLocation(state);
    }

    if (qualification && qualificationOptions.includes(qualification)) {
      setSelectedQualification(qualification);
    }
  }, [categories, locations, qualificationOptions, searchParams]);

  const filteredJobs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesCategory =
        selectedCategory === "All" || job.category === selectedCategory;
      const matchesLocation =
        selectedLocation === "All" || job.location === selectedLocation;
      const matchesQualification =
        selectedQualification === "All" ||
        job.qualification === selectedQualification;
      const matchesSearch =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.category.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        job.qualification.toLowerCase().includes(query);
      const matchesType =
        selectedJobType === "All" ||
        (selectedJobType === "Latest" && job.badge === "NEW") ||
        (selectedJobType === "Ending Soon" && job.badge === "ENDING SOON");

      return (
        matchesCategory &&
        matchesLocation &&
        matchesQualification &&
        matchesSearch &&
        matchesType
      );
    });
  }, [
    jobs,
    searchQuery,
    selectedCategory,
    selectedJobType,
    selectedLocation,
    selectedQualification,
  ]);

  const featuredJobs = useMemo(() => filteredJobs.slice(0, 3), [filteredJobs]);

  const recentlyViewedJobs = useMemo(
    () =>
      recentlyViewed
        .map((id) => jobs.find((job) => job.id === id))
        .filter(Boolean)
        .slice(0, 6),
    [jobs, recentlyViewed],
  );

  const currentJobs = showRecentlyViewed ? recentlyViewedJobs : filteredJobs;

  const clearFilters = () => {
    setSelectedCategory("All");
    setSelectedLocation("All");
    setSelectedQualification("All");
    setSelectedJobType("All");
    setSearchQuery("");
  };

  const markViewed = (job) => {
    setRecentlyViewed((prev) => {
      const next = [job.id, ...prev.filter((id) => id !== job.id)].slice(0, 10);
      localStorage.setItem("recentlyViewedJobs", JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Motion.section
        style={{
          background:
            "linear-gradient(135deg, #0A1628 0%, #1A3A5C 55%, #064E3B 100%)",
          padding: "52px min(60px, 5vw)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "40px",
          minHeight: "280px",
          position: "relative",
          overflow: "hidden",
          flexWrap: "wrap",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <div style={{ flex: "1 1 560px" }}>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              color: "#34D399",
              display: "block",
              marginBottom: "12px",
            }}
          >
            LATEST JOBS
          </span>
          <Motion.h1
            style={{
              fontSize: "38px",
              fontWeight: 800,
              color: "#ffffff",
              fontFamily: "Sora, sans-serif",
              lineHeight: 1.2,
              letterSpacing: "-0.5px",
              marginBottom: "10px",
            }}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Find Your Dream Job Today
          </Motion.h1>
          <Motion.p
            style={{
              fontSize: "15px",
              color: "rgba(255,255,255,0.6)",
              marginBottom: "8px",
              maxWidth: "620px",
            }}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            All Govt & Private Job Updates in One Place
          </Motion.p>
          <Motion.p
            style={{
              fontSize: "14px",
              color: "rgba(255,255,255,0.55)",
              marginBottom: "24px",
              maxWidth: "620px",
            }}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.45 }}
          >
            {isLoading ? "Loading jobs..." : `${jobs.length} active jobs`}
          </Motion.p>

          <Motion.div
            style={{ maxWidth: "560px" }}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#fff",
                borderRadius: "10px",
                padding: "10px 16px",
                gap: "10px",
                boxShadow: "0 14px 40px rgba(2,6,23,0.16)",
              }}
            >
              <FaSearch style={{ color: "#94A3B8", flexShrink: 0 }} />
              <input
                type="search"
                placeholder="Search for jobs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  border: "none",
                  outline: "none",
                  flex: 1,
                  fontSize: "14px",
                  color: "#0F172A",
                  fontFamily: "DM Sans, sans-serif",
                  background: "transparent",
                  minWidth: 0,
                }}
              />
            </div>
          </Motion.div>
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: "16px",
            padding: "24px 28px",
            minWidth: "220px",
            flexShrink: 0,
          }}
        >
          {[
            {
              icon: <FaBriefcase style={{ color: "#34D399" }} />,
              value: jobs.length,
              label: "Total Jobs",
            },
            {
              icon: <FaClock style={{ color: "#34D399" }} />,
              value: featuredJobs.length,
              label: "Featured",
            },
            {
              icon: <FaFilter style={{ color: "#34D399" }} />,
              value: Math.max(categories.length - 1, 0),
              label: "Categories",
            },
          ].map((stat, index, array) => (
            <div
              key={stat.label}
              style={{
                paddingBottom: index < array.length - 1 ? "16px" : 0,
                marginBottom: index < array.length - 1 ? "16px" : 0,
                borderBottom:
                  index < array.length - 1
                    ? "1px solid rgba(255,255,255,0.1)"
                    : "none",
              }}
            >
              <div
                style={{
                  fontSize: "28px",
                  fontWeight: 800,
                  color: "#fff",
                  fontFamily: "Sora, sans-serif",
                  lineHeight: 1,
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "13px",
                  color: "rgba(255,255,255,0.55)",
                  marginTop: "6px",
                }}
              >
                {stat.icon}
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </Motion.section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Motion.aside
          className="lg:sticky lg:top-24 lg:self-start"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <div className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl backdrop-blur-md">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <FaFilter className="text-lg" />
              </span>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Filter Jobs
                </h2>
                <p className="text-sm text-slate-500">
                  {currentJobs.length} matching jobs
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <FilterSelect
                icon={FaBriefcase}
                label="Category"
                value={selectedCategory}
                onChange={setSelectedCategory}
                options={categories}
              />
              <FilterSelect
                icon={FaMapMarkerAlt}
                label="Location"
                value={selectedLocation}
                onChange={setSelectedLocation}
                options={locations}
              />
              <FilterSelect
                icon={FaGraduationCap}
                label="Qualification"
                value={selectedQualification}
                onChange={setSelectedQualification}
                options={qualificationOptions}
              />
              <FilterSelect
                icon={FaClock}
                label="Status"
                value={selectedJobType}
                onChange={setSelectedJobType}
                options={jobTypes}
              />
            </div>

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
              <button
                onClick={() => setShowRecentlyViewed((value) => !value)}
                className={`btn btn-md w-full ${
                  showRecentlyViewed ? "btn-primary" : "btn-outline"
                }`}
              >
                <FaHistory
                  className={
                    showRecentlyViewed ? "text-white" : "text-blue-600"
                  }
                />
                Recently Viewed
              </button>

              {showRecentlyViewed && (
                <button
                  onClick={() => setShowRecentlyViewed(false)}
                  className="btn btn-danger btn-md w-full"
                >
                  <FaTimes />
                  Clear View
                </button>
              )}

              <button
                onClick={clearFilters}
                className="w-full rounded-full bg-red-500 px-6 py-3 font-semibold text-white shadow-lg transition hover:bg-red-600"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </Motion.aside>

        <div className="min-w-0">
          {!showRecentlyViewed && (
            <Motion.section
              className="mb-12"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <div className="mb-8 flex flex-col gap-3 text-center lg:text-left">
                <h2 className="text-3xl font-bold text-slate-900">
                  Featured Jobs
                </h2>
                <p className="max-w-2xl text-slate-600">
                  Handpicked opportunities to help you move faster. These top
                  listings are updated daily and easy to scan.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {isLoading
                  ? Array.from({ length: 3 }).map((_, index) => (
                      <SkeletonCard key={index} />
                    ))
                  : featuredJobs.map((job, index) => (
                      <Motion.div
                        key={job.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                      >
                        <JobCard job={job} onView={markViewed} />
                      </Motion.div>
                    ))}
              </div>
            </Motion.section>
          )}

          <Motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
          >
            <div className="mb-8 flex flex-col gap-2 text-center lg:text-left">
              <h2 className="text-3xl font-bold text-slate-900">
                {showRecentlyViewed
                  ? "Recently Viewed Jobs"
                  : "All Available Jobs"}{" "}
                ({currentJobs.length})
              </h2>
              {!showRecentlyViewed && (
                <p className="text-slate-600">
                  Refine results from the sidebar filters.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {error ? (
                <div className="col-span-full rounded-3xl border-2 border-red-300 bg-red-50 p-16 text-center text-red-600">
                  <h3 className="mb-2 text-2xl font-bold">
                    Error Loading Jobs
                  </h3>
                  <p className="mb-6 text-lg">Failed to load jobs.</p>
                  <button
                    onClick={fetchJobs}
                    className="rounded-full bg-red-600 px-8 py-3 font-semibold text-white shadow-lg transition hover:bg-red-700"
                  >
                    Retry
                  </button>
                </div>
              ) : isLoading && !showRecentlyViewed ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <SkeletonCard key={index} />
                ))
              ) : jobs.length === 0 ? (
                <div className="col-span-full rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 p-16 text-center text-slate-600">
                  <h3 className="mb-2 text-2xl font-bold">
                    No openings right now.
                  </h3>
                  <p className="text-lg">Check back soon!</p>
                </div>
              ) : currentJobs.length > 0 ? (
                currentJobs.map((job, index) => (
                  <Motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                  >
                    <JobCard job={job} onView={markViewed} />
                  </Motion.div>
                ))
              ) : (
                <div className="col-span-full rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 p-16 text-center text-slate-600">
                  <h3 className="mb-2 text-2xl font-bold">No jobs found</h3>
                  <p className="mb-6 text-lg">
                    {showRecentlyViewed
                      ? "You have not viewed any jobs recently."
                      : "Try adjusting your filters or search terms."}
                  </p>
                  {!showRecentlyViewed && (
                    <button
                      onClick={clearFilters}
                      className="rounded-full bg-blue-600 px-8 py-3 font-semibold text-white shadow-lg transition hover:bg-blue-700"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </Motion.section>
        </div>
      </div>
    </div>
  );
};

export default Jobs;
