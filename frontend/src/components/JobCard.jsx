import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  FaMapMarkerAlt,
  FaGraduationCap,
  FaCalendarAlt,
  FaEye,
  FaExternalLinkAlt,
  FaBookmark,
  FaRegBookmark,
  FaWhatsapp,
} from "react-icons/fa";
import { getLogoSrc } from "../utils/jobData";

const getSavedJobs = () =>
  JSON.parse(localStorage.getItem("saved_jobs") || "[]").map(String);

const JobCard = ({ job, onView }) => {
  const logoSrc = getLogoSrc(job.category);

  // Use badge from API instead of calculating
  const showNewBadge = job.badge === "NEW";
  const showEndingSoonBadge = job.badge === "ENDING SOON";
  const showEndBadge = job.badge === "END";
  const [isSaved, setIsSaved] = useState(() =>
    getSavedJobs().includes(String(job.id)),
  );

  const handleViewDetails = () => {
    if (onView) onView(job);
  };

  const handleApplyClick = () => {
    if (typeof window.gtag !== "function") return;

    const deadline = job.last_date ? new Date(job.last_date) : null;
    const daysLeft =
      deadline && !Number.isNaN(deadline.getTime())
        ? Math.ceil((deadline - new Date()) / 86400000)
        : null;

    window.gtag("event", "apply_click", {
      job_id: job.id,
      sector: job.sector,
      days_to_deadline: daysLeft,
    });
  };

  const handleShare = () => {
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(
      `🔔 ${job.title}\n📅 Last Date: ${job.last_date}\n🔗 naukrinova.com/jobs/${job.id}`,
    )}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  const handleSave = () => {
    const savedJobs = JSON.parse(localStorage.getItem("saved_jobs") || "[]");
    const exists = getSavedJobs().includes(String(job.id));
    const next = exists
      ? savedJobs.filter((id) => String(id) !== String(job.id))
      : [...savedJobs, job.id];

    localStorage.setItem("saved_jobs", JSON.stringify(next));
    setIsSaved(!exists);
    window.dispatchEvent(new Event("saved_jobs_updated"));
  };

  return (
    <Motion.article
      className="flex h-[360px] flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <div className="mb-4 flex h-16 items-start justify-between gap-3">
        <div className="flex h-8 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-white">
          <img
            src={logoSrc}
            alt={`${job.category} logo`}
            className="h-10 w-10 object-contain"
          />
        </div>
        <div className="flex h-7 flex-shrink-0 items-center justify-end gap-2">
          {showNewBadge ? (
            <span className="rounded-full bg-green-400 px-3 py-1 text-xs font-bold text-white shadow-md">
              NEW
            </span>
          ) : showEndingSoonBadge ? (
            <span className="rounded-full bg-red-400 px-3 py-1 text-xs font-bold text-white shadow-md">
              ENDING SOON
            </span>
          ) : showEndBadge ? (
            <span className="rounded-full bg-red-400 px-3 py-1 text-xs font-bold text-white shadow-md">
              END
            </span>
            ):null}
          <button
            type="button"
            onClick={handleSave}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
            aria-label={isSaved ? "Remove saved job" : "Save job"}
            title={isSaved ? "Remove saved job" : "Save job"}
          >
            {isSaved ? <FaBookmark /> : <FaRegBookmark />}
          </button>
        </div>
      </div>

      <div className="mb-4 h-[108px]">
        <h2
          title={job.title}
          className="h-[76px] text-lg font-bold leading-snug text-slate-900"
          style={{
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 3,
            overflow: "hidden",
          }}
        >
          {job.title}
        </h2>
        <p className="mt-2 truncate text-sm font-medium text-blue-600">
          {job.category}
        </p>
      </div>

      <div className="mb-4 flex-1 space-y-2 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <FaMapMarkerAlt className="text-gray-400 flex-shrink-0 text-xs" />
          <span className="font-bold text-black">Location :</span>
          <span className="truncate">{job.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <FaGraduationCap className="text-gray-400 flex-shrink-0 text-xs" />
          <span className="font-bold text-black ">Qualification :</span>
          <span className="truncate">{job.qualification}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <FaCalendarAlt className="text-gray-400 flex-shrink-0 text-xs" />
          <span className="font-bold text-black">Last Date :</span>
          <span
            className={showEndingSoonBadge ? "text-red-600 font-semibold" : ""}
          >
            {job.date}
          </span>
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="btn btn-outline btn-sm w-10 flex-none px-0 text-emerald-600"
            aria-label="Share on WhatsApp"
            title="Share on WhatsApp"
          >
            <FaWhatsapp className="text-sm" />
          </button>
          <Link
            to={`/job/${job.slug}`}
            onClick={handleViewDetails}
            className="btn btn-primary btn-sm flex-1"
          >
            <FaEye className="text-xs" />
            View
          </Link>
          <a
            href={job.official_link || job.apply_link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleApplyClick}
            className="btn btn-success btn-sm flex-1"
          >
            <FaExternalLinkAlt className="text-xs" />
            Apply
          </a>
        </div>
      </div>
    </Motion.article>
  );
};

export default JobCard;
