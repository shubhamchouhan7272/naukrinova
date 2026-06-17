/* eslint-disable react-hooks/set-state-in-effect */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import api, { admitCardsAPI, jobsAPI, resultsAPI } from "../services/api";
import { formatDate, getLogoSrc, mapJobFromApi } from "../utils/jobData";

const states = [
  "All States",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

const qualifications = [
  "All Qualifications",
  "8th Pass",
  "10th Pass",
  "12th Pass",
  "Graduate",
  "Postgraduate",
  "B.Tech/B.E.",
  "M.Tech/M.E."
];

const sectors = [
  {
    key: "upsc",
    query: "UPSC",
    icon: getLogoSrc("UPSC"),
    name: "UPSC",
    description: "Civil services, NDA, CDS and central exams",
    tint: "bg-sky-50",
    matchTerms: ["upsc"],
  },
  {
    key: "ssc",
    query: "SSC",
    icon: getLogoSrc("SSC"),
    name: "SSC",
    description: "CGL, CHSL, MTS and selection posts",
    tint: "bg-amber-50",
    matchTerms: ["ssc"],
  },
  {
    key: "railway",
    query: "Railway",
    icon: getLogoSrc("Railway"),
    name: "Railway",
    description: "RRB, ALP, NTPC and technical posts",
    tint: "bg-blue-50",
    matchTerms: ["railway", "rrb"],
  },
  {
    key: "police",
    query: "Police",
    icon: getLogoSrc("Police"),
    name: "Police",
    description: "Constable, SI and state police roles",
    tint: "bg-red-50",
    matchTerms: ["police", "constable"],
  },
  {
    key: "defence",
    query: "Defence",
    icon: getLogoSrc("Defence"),
    name: "Defence",
    description: "Army, Navy, Air Force and paramilitary",
    tint: "bg-emerald-50",
    matchTerms: [
      "defence",
      "defense",
      "army",
      "navy",
      "air force",
      "afcat",
      "nda",
      "cds",
    ],
  },
  {
    key: "banking",
    query: "Banking",
    icon: getLogoSrc("Banking"),
    name: "Banking",
    description: "IBPS, SBI, RBI and insurance jobs",
    tint: "bg-indigo-50",
    matchTerms: ["banking", "bank", "ibps", "sbi", "rbi"],
  },
  {
    key: "state-psc",
    query: "State PSC",
    icon: getLogoSrc("State PSC"),
    name: "State PSC",
    description: "State commission and civil service vacancies",
    tint: "bg-rose-50",
    matchTerms: ["state psc", "psc"],
  },
  {
    key: "teaching",
    query: "Teaching",
    icon: getLogoSrc("Teaching"),
    name: "Teaching",
    description: "TET, professor and school vacancies",
    tint: "bg-purple-50",
    matchTerms: ["teaching", "teacher", "tet", "professor", "school"],
  },
];

const whyCards = [
  {
    icon: "⚡",
    title: "Instant Alerts",
    description: "Get important updates before deadlines close.",
  },
  {
    icon: "✅",
    title: "100% Verified",
    description: "Every listing links back to official sources.",
  },
  {
    icon: "🆓",
    title: "Completely Free",
    description: "No hidden fees, paywalls, or premium traps.",
  },
  {
    icon: "📱",
    title: "Multi-Channel",
    description: "Follow updates by web, WhatsApp, and email.",
  },
];

const resources = [
  {
    tag: "Syllabus",
    type: "syllabus",
    exam: "all",
    title: "Exam Syllabus",
    description: "Know subjects, marks, and paper pattern.",
    href: "/syllabus",
  },
  {
    tag: "Answer Key",
    type: "answer-key",
    exam: "all",
    title: "Official Answer Keys",
    description: "Track provisional and final answer keys.",
    href: "/answer-key",
  },
  {
    tag: "Papers",
    type: "previous-papers",
    exam: "all",
    title: "Previous Papers",
    description: "Practice from past exam questions.",
  },
  
];

const toDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const daysUntil = (value) => {
  const date = toDate(value);
  if (!date) return null;
  return Math.ceil((date - new Date()) / 86400000);
};

const parseNumber = (value) => {
  if (!value) return 0;
  const match = String(value).match(/\d+/);
  return match ? Number(match[0]) : 0;
};

const normalizeText = (value) => String(value || "").toLowerCase();

const getSectorForJob = (job) => {
  const searchable = normalizeText(
    [job.sector, job.category, job.organization_name].filter(Boolean).join(" "),
  );

  return sectors.find((sector) =>
    sector.matchTerms.some((term) => searchable.includes(term)),
  );
};

const getJobDate = (job) => job.last_date || job.rawDate;

const getJobStatus = (job) => {
  const daysLeft = daysUntil(getJobDate(job));
  if (
    job.badge === "ENDING SOON" ||
    (daysLeft !== null && daysLeft <= 7)
  ) {
    return "ENDING SOON";
  }
  if (job.badge === "NEW") return "NEW";
  if ((job.vacancies || parseNumber(job.total_posts)) >= 100) {
    return "HIGH VACANCY";
  }
  return "NEW";
};

const statusStyles = {
  NEW: "bg-[#DCFCE7] text-[#15803D]",
  "ENDING SOON": "bg-[#FEE2E2] text-[#991B1B]",
  "HIGH VACANCY": "bg-[#FEF3C7] text-[#92400E]",
};

const getStatus = (dateStr) => {
  const days = daysUntil(dateStr);
  if (days === null) {
    return { label: "Expected", color: "bg-[#F1F5F9] text-[#64748B]" };
  }
  if (days < 0) {
    return { label: "Expired", color: "bg-red-200 text-red-800" };
  }
  if (days <= 3) {
    return {
      label:
        days === 0
          ? "Closing Today"
          : days === 1
            ? "Closing Tomorrow"
            : `${days} days left`,
      color: "bg-[#FEE2E2] text-[#991B1B]",
    };
  }
  if (days <= 14) {
    return { label: `${days} days left`, color: "bg-[#FEF3C7] text-[#92400E]" };
  }
  return { label: `${days} days left`, color: "bg-[#DCFCE7] text-[#15803D]" };
};

const sectionTitle = (eyebrow, title, action) => (
  <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#1A56DB]">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-heading text-[28px] font-extrabold tracking-[-0.5px] text-[#0F172A]">
        {title}
      </h2>
    </div>
    {action}
  </div>
);

const JobCardSkeleton = () => (
  <div className="animate-pulse rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5">
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-slate-200" />
        <div className="space-y-2">
          <div className="h-3 w-20 rounded bg-slate-200" />
          <div className="h-3 w-14 rounded bg-slate-200" />
        </div>
      </div>
      <div className="h-6 w-20 rounded-lg bg-slate-200" />
    </div>
    <div className="mt-4 h-5 w-4/5 rounded bg-slate-200" />
    <div className="mt-3 h-5 w-2/3 rounded bg-slate-200" />
    <div className="mt-5 flex gap-3">
      <div className="h-4 w-24 rounded bg-slate-200" />
      <div className="h-4 w-28 rounded bg-slate-200" />
      <div className="h-4 w-20 rounded bg-slate-200" />
    </div>
    <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
      <div className="h-4 w-32 rounded bg-slate-200" />
      <div className="flex gap-2">
        <div className="h-8 w-16 rounded-lg bg-slate-200" />
        <div className="h-8 w-16 rounded-lg bg-slate-200" />
      </div>
    </div>
  </div>
);

const ListItemSkeleton = () => (
  <div className="flex animate-pulse items-center justify-between gap-3 rounded-xl px-3 py-3">
    <div className="min-w-0 flex-1 space-y-2">
      <div className="h-4 w-3/4 rounded bg-slate-200" />
      <div className="h-3 w-1/2 rounded bg-slate-200" />
    </div>
    <div className="h-6 w-20 rounded-lg bg-slate-200" />
  </div>
);

const CalendarCardSkeleton = () => (
  <div className="animate-pulse rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5">
    <div className="h-4 w-24 rounded bg-slate-200" />
    <div className="mt-3 h-5 w-4/5 rounded bg-slate-200" />
    <div className="mt-3 h-4 w-2/3 rounded bg-slate-200" />
    <div className="mt-5 h-6 w-24 rounded-lg bg-slate-200" />
  </div>
);

const fillToFour = (items) => {
  const next = items.slice(0, 4);
  while (next.length < 4) {
    next.push({
      id: `placeholder-${next.length}`,
      title: "More coming soon",
      date: "",
      tag: "soon",
      isPlaceholder: true,
    });
  }
  return next;
};

const getVacancyLabel = (job) =>
  job.vacancies
    ? `${job.vacancies.toLocaleString("en-IN")} Vacancies`
    : "Vacancies TBA";

const trackApplyClick = (job) => {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  window.gtag("event", "apply_click", {
    job_id: job.id,
    sector: job.sector,
    days_to_deadline: daysUntil(getJobDate(job)),
  });
};

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedState, setSelectedState] = useState("All States");
  const [selectedQualification, setSelectedQualification] = useState(
    "All Qualifications",
  );
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState({
    type: "idle",
    message: "",
  });
  const [jobs, setJobs] = useState([]);
  const [admitCards, setAdmitCards] = useState([]);
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [homeError, setHomeError] = useState(null);

  const fetchHomeData = useCallback(async () => {
    try {
      setIsLoading(true);
      setHomeError(null);
      const [jobsResponse, admitCardsResponse, resultsResponse] =
        await Promise.all([
          jobsAPI.getAllJobs(),
          admitCardsAPI.getAllAdmitCards(),
          resultsAPI.getAllResults(),
        ]);

      setJobs(jobsResponse.data.map(mapJobFromApi));
      setAdmitCards(admitCardsResponse.data);
      setResults(resultsResponse.data);
    } catch (error) {
      console.error("Error fetching home data:", error);
      setHomeError("Failed to load jobs.");
      setJobs([]);
      setAdmitCards([]);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  const latestJobs = useMemo(() => jobs.slice(0, 4), [jobs]);
  const latestAdmitCards = useMemo(() => admitCards.slice(0, 4), [admitCards]);
  const latestResults = useMemo(() => results.slice(0, 4), [results]);
  const displayAdmitCards = useMemo(() => fillToFour(admitCards), [admitCards]);
  const displayResults = useMemo(() => fillToFour(results), [results]);
  const calendarItems = useMemo(() => jobs.slice(0, 6), [jobs]);

  const sectorCounts = useMemo(() => {
    return jobs.reduce((acc, job) => {
      const sector = getSectorForJob(job);
      if (sector) acc[sector.key] = (acc[sector.key] || 0) + 1;
      return acc;
    }, {});
  }, [jobs]);

  const urgentJob = useMemo(() => {
    return jobs
      .filter((job) => toDate(getJobDate(job)) && daysUntil(getJobDate(job)) >= 0)
      .sort((a, b) => toDate(getJobDate(a)) - toDate(getJobDate(b)))[0];
  }, [jobs]);

  const tickerItems = useMemo(() => {
    const jobItems = latestJobs.map(
      (job) => `${job.title} closes ${formatDate(getJobDate(job))}`,
    );
    const resultItems = latestResults.map(
      (result) => `${result.title} result out`,
    );
    const admitItems = latestAdmitCards.map(
      (card) => `${card.exam_name || card.title} admit card live`,
    );
    const items = [...jobItems, ...resultItems, ...admitItems].filter(Boolean);
    const fallbackItems = [
      "Latest SSC notifications updated",
      "Railway job deadlines tracked",
      "Police vacancies verified from source",
      "Banking results and admit cards live",
      "Government job alerts remain free",
      "Check official portals before applying",
    ];

    let index = 0;
    while (items.length < 6) {
      items.push(fallbackItems[index % fallbackItems.length]);
      index += 1;
    }

    return items;
  }, [latestAdmitCards, latestJobs, latestResults]);

  const handleSearchOrFilter = () => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (selectedState !== "All States") params.set("state", selectedState);
    if (selectedQualification !== "All Qualifications") {
      params.set("qual", selectedQualification);
    }

    navigate(`/jobs${params.toString() ? `?${params}` : ""}`, {
      state: { searchQuery: searchQuery.trim() },
    });
  };

  const markViewed = (job) => {
    const stored = localStorage.getItem("recentlyViewedJobs");
    const previous = stored ? JSON.parse(stored) : [];
    const next = [job.id, ...previous.filter((id) => id !== job.id)].slice(
      0,
      10,
    );
    localStorage.setItem("recentlyViewedJobs", JSON.stringify(next));
  };

  const handleNewsletterSubmit = async (event) => {
    event.preventDefault();
    const email = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNewsletterStatus({
        type: "error",
        message: "Something went wrong. Try again.",
      });
      return;
    }

    try {
      setNewsletterStatus({ type: "loading", message: "" });
      await api.post("/subscribe", { email });
      setNewsletterStatus({ type: "success", message: "You're subscribed! ✅" });
      setNewsletterEmail("");
    } catch (error) {
      console.error("Error subscribing:", error);
      setNewsletterStatus({
        type: "error",
        message: "Something went wrong. Try again.",
      });
    }
  };

  const urgentDays = urgentJob ? daysUntil(getJobDate(urgentJob)) : null;

  return (
    <main className="bg-[#F8FAFF] font-body text-[#0F172A]">
      <Helmet>
        <title>NaukriNova</title>
        <meta
          name="description"
          content="Get free instant alerts for SSC, Railway, Police, Banking government jobs in India."
        />
        <meta
          property="og:title"
          content="NaukriNova — Latest Govt Jobs, Admit Cards & Results 2026"
        />
        <meta
          property="og:description"
          content="Get free instant alerts for SSC, Railway, Police, Banking government jobs in India."
        />
        <meta property="og:image" content="/og-image.png" />
      </Helmet>
      <section className="overflow-hidden bg-[#0A1628] py-3 text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 lg:px-10">
          <span className="rounded-lg bg-[#F59E0B] px-3 py-1 font-heading text-xs font-bold text-[#0A1628]">
            LIVE
          </span>
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="nn-ticker-track flex w-max items-center gap-8">
              {[...tickerItems, ...tickerItems].map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="flex items-center gap-2 whitespace-nowrap text-sm text-white/80"
                >
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[linear-gradient(135deg,#0A1628_0%,#1A2744_60%,#0F3460_100%)] px-5 py-14 text-white lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex rounded-full border border-[#F59E0B]/50 bg-[#F59E0B]/15 px-4 py-2 text-sm font-bold text-[#F59E0B]">
              🚀 India's Fastest Govt Job Portal
            </span>
            <h1 className="mx-auto mt-6 max-w-4xl font-heading text-[38px] font-extrabold leading-tight tracking-[-1px] md:text-[46px]">
              Your <span className="text-[#F59E0B]">Dream Govt Job</span>{" "}
              Notification, First.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-white/70">
              Free alerts for SSC, Railway, Police, Banking & more — get
              notified before deadlines hit.
            </p>
          </div>

          <div className="mx-auto mt-9 max-w-5xl rounded-xl border border-white/20 bg-white p-3 shadow-2xl">
            <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr_1fr_auto]">
              <input
                type="search"
                placeholder="Search jobs, exams or qualifications..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) =>
                  event.key === "Enter" && handleSearchOrFilter()
                }
                className="h-12 rounded-lg border border-[#E2E8F0] px-4 text-sm text-[#0F172A] outline-none focus:border-[#1A56DB]"
              />
              <select
                value={selectedState}
                onChange={(event) => setSelectedState(event.target.value)}
                className="h-12 rounded-lg border border-[#E2E8F0] px-4 text-sm text-[#0F172A] outline-none focus:border-[#1A56DB]"
              >
                {states.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
              <select
                value={selectedQualification}
                onChange={(event) =>
                  setSelectedQualification(event.target.value)
                }
                className="h-12 rounded-lg border border-[#E2E8F0] px-4 text-sm text-[#0F172A] outline-none focus:border-[#1A56DB]"
              >
                {qualifications.map((qualification) => (
                  <option key={qualification} value={qualification}>
                    {qualification}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleSearchOrFilter}
                className="h-12 rounded-lg bg-[#1A56DB] px-6 font-heading text-sm font-bold text-white transition hover:bg-[#1749ba]"
              >
                Search Jobs
              </button>
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              // TODO: replace with real API data.
              ["--", "Registered Users"],
              [isLoading ? "..." : jobs.length, "Active Jobs"],
              [isLoading ? "..." : admitCards.length, "Admit Cards Live"],
              [isLoading ? "..." : results.length, "Results Out"],
              ["100%", "Free Forever"],
            ].map(([number, label]) => (
              <div key={label} className="text-center">
                <p className="font-heading text-[26px] font-extrabold text-white">
                  {number}
                </p>
                <p className="mt-1 text-sm text-white/55">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#E2E8F0] bg-white px-5 py-4 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-3 text-center text-[13px] font-medium text-[#64748B] sm:grid-cols-2 lg:grid-cols-5">
          <span>⚡ Instant Notifications</span>
          <span>🆓 Always Free</span>
          <span>✅ Government Source Verified</span>
          <span>📱 WhatsApp + Email Alerts</span>
          <span>🔒 No Spam, Ever</span>
        </div>
      </section>

      {urgentJob && (
        <section className="bg-[linear-gradient(90deg,#7F1D1D,#991B1B)] px-5 py-5 text-white lg:px-10">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <span className="nn-urgency-dot mt-2 h-3 w-3 rounded-full bg-[#EF4444]" />
              <div>
                <p className="font-heading text-bold text-white text-lg">
                  ⚠️ {urgentJob.title} closing in {urgentDays} day(s)
                </p>
                <p className="mt-1 text-sm text-white/70">
                  Do not miss this deadline. Apply on the official portal now.
                </p>
              </div>
            </div>
            <Link
              to={`/job/${urgentJob.slug}`}
              onClick={() => markViewed(urgentJob)}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-white px-5 font-heading text-sm font-bold text-[#991B1B] transition hover:bg-[#F1F5F9]"
            >
              View Details →
            </Link>
          </div>
        </section>
      )}

      <section className="px-5 py-14 lg:px-10">
        <div className="mx-auto max-w-7xl">
          {sectionTitle("Browse by Department", "Explore Government Sectors")}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sectors.map((sector) => {
              const count = sectorCounts[sector.key] || 0;
              return (
                <Link
                  key={sector.key}
                  to={`/jobs?sector=${encodeURIComponent(sector.query)}`}
                  className="group flex min-h-[116px] items-start gap-4 rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1A56DB] hover:shadow-[0_4px_20px_rgba(26,86,219,0.12)]"
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${sector.tint}`}
                  >
                    <img
                      src={sector.icon}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="h-12 w-12 object-contain"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-heading text-base font-bold text-[#0F172A]">
                        {sector.name}
                      </span>
                      <span
                        className={`shrink-0 rounded-lg px-2.5 py-1 font-heading text-[10px] font-bold ${
                          count
                            ? "bg-[#DBEAFE] text-[#1D4ED8]"
                            : "bg-[#F1F5F9] text-[#64748B]"
                        }`}
                      >
                        {count} open
                      </span>
                    </span>
                    <span className="mt-2 block text-sm leading-5 text-[#64748B]">
                      {sector.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-14 lg:px-10">
        <div className="mx-auto max-w-7xl">
          {sectionTitle(
            "Latest Notifications",
            "Hot Openings You Can't Miss",
            <Link
              to="/jobs"
              className="font-heading text-sm font-bold text-[#1A56DB]"
            >
              View all jobs →
            </Link>,
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <JobCardSkeleton key={index} />
              ))
            ) : homeError ? (
              <div className="lg:col-span-2 rounded-[14px] border-[1.5px] border-[#FEE2E2] bg-white p-5 text-center">
                <p className="font-heading text-base font-bold text-[#991B1B]">
                  Failed to load jobs.
                </p>
                <button
                  type="button"
                  onClick={fetchHomeData}
                  className="mt-4 rounded-lg bg-[#1A56DB] px-4 py-2 font-heading text-xs font-bold text-white transition hover:bg-[#1749ba]"
                >
                  Retry
                </button>
              </div>
            ) : latestJobs.length ? (
              latestJobs.map((job) => {
                const status = getJobStatus(job);
                const jobDate = getJobDate(job);
                const daysLeft = daysUntil(jobDate);
                const closingSoon = daysLeft !== null && daysLeft <= 7;
                const logoSrc =
                  getSectorForJob(job)?.icon || getLogoSrc(job.category);
                return (
                  <article
                    key={job.id}
                    className="rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1A56DB] hover:shadow-[0_4px_20px_rgba(26,86,219,0.12)]"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F5F9]">
                          <img
                            src={logoSrc}
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            className="h-12 w-12 object-contain"
                          />
                        </span>
                        <span>
                          <span className="block text-m font-bold text-[#898989]">
                            {job.category}
                          </span>
                        </span>
                      </div>
                      <span
                        className={`rounded-lg px-2.5 py-1 font-heading text-[10px] font-bold ${statusStyles[status]}`}
                      >
                        {status}
                      </span>
                    </div>

                    <h3 className="mt-4 font-heading text-[18 px] font-bold leading-6 text-[#0F172A]">
                      {job.title}
                    </h3>

                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-[#64748B]">
                      <span>📍 {job.location}</span>
                      <span>🎓 {job.qualification}</span>
                      <span>💼 {getVacancyLabel(job)}</span>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <p
                        className={`text-sm font-bold ${
                          closingSoon ? "text-[#EF4444]" : "text-[#0F172A]"
                        }`}
                      >
                        {closingSoon ? "🔴 " : ""}Last Date:{" "}
                        {formatDate(jobDate)}
                      </p>
                      <div className="flex gap-2">
                        <Link
                          to={`/job/${job.slug}`}
                          onClick={() => markViewed(job)}
                          className="rounded-lg bg-[#F1F5F9] px-4 py-2 font-heading text-xs font-bold text-[#0F172A] transition hover:bg-[#E2E8F0]"
                        >
                          View
                        </Link>
                        <a
                          href={job.official_link || job.apply_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackApplyClick(job)}
                          className="rounded-lg bg-[#1A56DB] px-4 py-2 font-heading text-xs font-bold text-white transition hover:bg-[#1749ba]"
                        >
                          Apply →
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="lg:col-span-2">
                <EmptyState
                  title="No openings right now."
                  message="Check back soon!"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="px-5 py-14 lg:px-10">
        <div className="mx-auto max-w-7xl">
          {sectionTitle("Quick Access", "Admit Cards & Results")}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-heading text-lg font-bold">
                  📥 Latest Admit Cards
                </h3>
                <Link
                  to="/admit-card"
                  className="font-heading text-xs font-bold text-[#1A56DB]"
                >
                  View all →
                </Link>
              </div>
              <div className="mt-4 grid gap-2">
                {isLoading
                  ? Array.from({ length: 4 }).map((_, index) => (
                      <ListItemSkeleton key={index} />
                    ))
                  : displayAdmitCards.map((card) => {
                      const content = (
                        <>
                          <span>
                            <span className="block text-sm font-bold">
                              {card.exam_name || card.title}
                            </span>
                            <span className="mt-1 block text-xs text-[#64748B]">
                              {card.isPlaceholder
                                ? "Updates will appear here"
                                : `${card.organization || "Official"} | ${formatDate(
                                    card.date,
                                  )}`}
                            </span>
                          </span>
                          <span className="rounded-lg bg-[#DBEAFE] px-2.5 py-1 font-heading text-[10px] font-bold text-[#1D4ED8]">
                            {card.tag === "soon" ? "Soon" : "Download"}
                          </span>
                        </>
                      );

                      return card.isPlaceholder ? (
                        <div
                          key={card.id}
                          className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-[#64748B]"
                        >
                          {content}
                        </div>
                      ) : (
                        <a
                          key={card.id}
                          href={card.download_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-[#F8FAFF]"
                        >
                          {content}
                        </a>
                      );
                    })}
              </div>
            </div>

            <div className="rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-heading text-lg font-bold">
                  📄 Latest Results
                </h3>
                <Link
                  to="/results"
                  className="font-heading text-xs font-bold text-[#1A56DB]"
                >
                  View all →
                </Link>
              </div>
              <div className="mt-4 grid gap-2">
                {isLoading
                  ? Array.from({ length: 4 }).map((_, index) => (
                      <ListItemSkeleton key={index} />
                    ))
                  : displayResults.map((result, index) => {
                      const isMerit = normalizeText(result.title).includes(
                        "merit",
                      );
                      const content = (
                        <>
                          <span>
                            <span className="block text-sm font-bold">
                              {result.title}
                            </span>
                            <span className="mt-1 block text-xs text-[#64748B]">
                              {result.isPlaceholder
                                ? "Updates will appear here"
                                : `${result.organization || "Official"} | ${formatDate(
                                    result.release_date,
                                  )}`}
                            </span>
                          </span>
                          <span
                            className={`rounded-lg px-2.5 py-1 font-heading text-[10px] font-bold ${
                              result.tag === "soon"
                                ? "bg-[#F1F5F9] text-[#64748B]"
                                : isMerit || index % 2
                                  ? "bg-[#DBEAFE] text-[#1D4ED8]"
                                  : "bg-[#DCFCE7] text-[#15803D]"
                            }`}
                          >
                            {result.tag === "soon"
                              ? "Soon"
                              : isMerit || index % 2
                                ? "Merit List"
                                : "Declared"}
                          </span>
                        </>
                      );

                      return result.isPlaceholder ? (
                        <div
                          key={result.id}
                          className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-[#64748B]"
                        >
                          {content}
                        </div>
                      ) : (
                        <a
                          key={result.id}
                          href={result.pdf_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-[#F8FAFF]"
                        >
                          {content}
                        </a>
                      );
                    })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-14 lg:px-10">
        <div className="mx-auto max-w-7xl">
          {sectionTitle("Plan Ahead", "Upcoming Exam Calendar")}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <CalendarCardSkeleton key={index} />
                ))
              : calendarItems.map((job) => {
                  const jobDate = getJobDate(job);
                  const status = getStatus(jobDate);
                  return (
                    <article
                      key={job.id}
                      className="rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1A56DB]"
                    >
                      <p className="font-heading text-[15px] font-bold text-[#1A56DB]">
                        {formatDate(jobDate)}
                      </p>
                      <h3 className="mt-2 font-heading text-base font-bold">
                        {job.title}
                      </h3>
                      <p className="mt-3 text-sm text-[#64748B]">
                        {job.location} | {job.qualification}
                      </p>
                      <span
                        className={`mt-4 inline-flex rounded-lg px-2.5 py-1 font-heading text-[14px] font-bold ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </article>
                  );
                })}
          </div>
        </div>
      </section>

      <section className="px-5 py-14 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center font-heading text-[28px] font-extrabold tracking-[-0.5px]">
            Why 1 Lakh+ Students Trust Us
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {whyCards.map((card) => (
              <article
                key={card.title}
                className="rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5 text-center"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center text-[28px]">
                  {card.icon}
                </div>
                <h3 className="mt-4 font-heading text-base font-bold">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#64748B]">
                  {card.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="resources" className="bg-white px-5 py-14 lg:px-10">
        <div className="mx-auto max-w-7xl">
          {sectionTitle("Preparation Hub", "Study Resources & Answer Keys")}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {resources.map((resource) => (
              <Link
                key={resource.title}
                to={
                  resource.href ||
                  `/resources?type=${resource.type}&exam=${resource.exam}`
                }
                className="rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1A56DB] hover:shadow-[0_4px_20px_rgba(26,86,219,0.12)]"
              >
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#1A56DB]">
                  {resource.tag}
                </p>
                <h3 className="mt-3 font-heading text-lg font-bold">
                  {resource.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#64748B]">
                  {resource.description}
                </p>
                <span className="mt-4 inline-flex font-heading text-sm font-bold text-[#1A56DB]">
                  Explore →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="alerts" className="px-5 py-14 lg:px-10">
        <div className="mx-auto max-w-7xl rounded-[20px] bg-[linear-gradient(135deg,#0A1628,#132a4a)] px-6 py-12 text-center text-white md:px-12">
          <h2 className="font-heading text-[32px] font-extrabold">
            Never Miss a Deadline Again
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-white/65">
            Join students getting free govt job alerts on WhatsApp & Email
          </p>
          <form
            onSubmit={handleNewsletterSubmit}
            className="mx-auto mt-8 grid max-w-[480px] gap-3 sm:grid-cols-[1fr_auto]"
          >
            <input
              type="email"
              required
              placeholder="Enter your email"
              value={newsletterEmail}
              onChange={(event) => setNewsletterEmail(event.target.value)}
              className="h-12 rounded-lg border border-white/15 bg-white px-4 text-sm text-[#0F172A] outline-none"
            />
            <button
              type="submit"
              disabled={newsletterStatus.type === "loading"}
              className="h-12 rounded-lg bg-[#F59E0B] px-5 font-heading text-sm font-bold text-[#0A1628] transition hover:bg-[#f8ad2d]"
            >
              {newsletterStatus.type === "loading" ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0A1628]/30 border-t-[#0A1628]" />
                  Sending
                </span>
              ) : (
                "Get Free Alerts 🔔"
              )}
            </button>
          </form>
          {newsletterStatus.message && (
            <p
              className={`mt-3 text-sm ${
                newsletterStatus.type === "success"
                  ? "text-[#DCFCE7]"
                  : "text-[#FEE2E2]"
              }`}
            >
              {newsletterStatus.message}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm text-white/70">
            <span>✅ No spam</span>
            <span>✅ Unsubscribe anytime</span>
            <span>✅ WhatsApp option available</span>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
