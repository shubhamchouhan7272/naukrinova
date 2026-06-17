import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarDays,
  ClipboardCheck,
  Download,
  Dumbbell,
  ExternalLink,
  FileCheck2,
  FileText,
  GraduationCap,
  Globe2,
  IndianRupee,
  Info,
  Link as LinkIcon,
  ListChecks,
  MapPin,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import JobCard from "../components/JobCard";
import { jobsAPI } from "../services/api";
import { getLogoSrc, mapJobFromApi } from "../utils/jobData";

const hasContent = (value) => {
  if (Array.isArray(value)) return value.some((item) => hasContent(item));
  if (value && typeof value === "object") {
    return Object.values(value).some((item) => hasContent(item));
  }
  return typeof value === "string" ? value.trim().length > 0 : Boolean(value);
};

const getTextLines = (value) =>
  hasContent(value)
    ? value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

const cleanLine = (line) => line.replace(/^[-*\u2022]\s*/, "").trim();

const containsHtml = (value) =>
  /<\/?[a-z][\s\S]*>/i.test(value) || /&lt;\/?[a-z][\s\S]*&gt;/i.test(value);

const decodeHtmlEntities = (value) => {
  if (typeof document === "undefined") return value;

  const textarea = document.createElement("textarea");
  textarea.innerHTML = value;
  return textarea.value;
};

const getRichHtml = (value) => {
  const html = String(value || "");
  return /&lt;\/?[a-z][\s\S]*&gt;/i.test(html) ? decodeHtmlEntities(html) : html;
};

const RichTextContent = ({ value }) => {
  if (!hasContent(value)) return null;

  return (
    <div
      className="nn-rich-content"
      dangerouslySetInnerHTML={{ __html: getRichHtml(value) }}
    />
  );
};

const renderTextContent = (value) => {
  if (!hasContent(value)) return null;

  if (containsHtml(value)) {
    return <RichTextContent value={value} />;
  }

  const lines = getTextLines(value);

  if (lines.length > 1 && lines.every((line) => line.includes("|"))) {
    const rows = lines.map((line) =>
      line
        .split("|")
        .map((cell) => cell.trim())
        .filter(Boolean),
    );
    const header = rows[0];
    const body = rows.slice(1);

    return (
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-100 text-left text-xs font-bold uppercase tracking-normal text-slate-600">
              <tr>
                {header.map((cell) => (
                  <th key={cell} className="px-4 py-3">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {body.map((row, rowIndex) => (
                <tr key={`${row.join("-")}-${rowIndex}`}>
                  {header.map((_, cellIndex) => (
                    <td
                      key={`${rowIndex}-${cellIndex}`}
                      className="px-4 py-3 text-slate-700"
                    >
                      {row[cellIndex] || "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-[15px] leading-7 text-slate-700">
      {lines.map((line, index) => {
        const isBullet = /^[-*\u2022]\s+/.test(line);

        return isBullet ? (
          <div key={`${line}-${index}`} className="flex gap-3">
            <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
            <p>{cleanLine(line)}</p>
          </div>
        ) : (
          <p key={`${line}-${index}`} className="whitespace-pre-line">
            {line}
          </p>
        );
      })}
    </div>
  );
};

const hasTableRows = (rows) =>
  Array.isArray(rows) && rows.some((row) => hasContent(row));

const hasTableRowsForColumns = (rows, columns) =>
  Array.isArray(rows) &&
  columns.length > 0 &&
  rows.some((row) => columns.some((column) => hasContent(row[column.key])));

const DataTable = ({ columns, rows }) => {
  if (!columns.length) return null;

  const visibleRows = Array.isArray(rows)
    ? rows.filter((row) =>
        columns.some((column) => hasContent(row[column.key])),
      )
    : [];

  if (!visibleRows.length) return null;

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-100 text-left text-xs font-bold uppercase tracking-normal text-slate-600">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {visibleRows.map((row, rowIndex) => (
              <tr key={`${rowIndex}-${columns.map((column) => row[column.key]).join("-")}`}>
                {columns.map((column, columnIndex) => (
                  <td
                    key={column.key}
                    className={`px-4 py-3 text-slate-700 ${
                      columnIndex === 0 ? "font-semibold text-slate-900" : ""
                    }`}
                  >
                    {hasContent(row[column.key]) ? row[column.key] : "-"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const parsePipeRows = (value, keys) => {
  const lines = getTextLines(value);
  if (lines.length < 2 || !lines.every((line) => line.includes("|"))) return [];

  return lines.slice(1).map((line) => {
    const cells = line
      .split("|")
      .map((cell) => cell.trim())
      .filter(Boolean);

    return keys.reduce((row, key, index) => {
      row[key] = cells[index] || "";
      return row;
    }, {});
  });
};

const parseVacancyRows = (value) => {
  const pipeRows = parsePipeRows(value, [
    "post_name",
    "category",
    "number_of_posts",
  ]);
  if (pipeRows.length) return pipeRows;

  const rows = [];
  const lines = getTextLines(value).filter(
    (line) => !/^post\s+name/i.test(line),
  );

  lines.forEach((line, index) => {
    const parts = line.split(/\s+/);
    const numberOfPosts = parts.pop() || "";
    const label = parts.join(" ").trim();
    const labelParts = label.split(/\s+/);
    const category =
      index === 0 && labelParts.length > 1 ? labelParts.pop() : label;
    const postName =
      index === 0 && labelParts.length > 0 ? labelParts.join(" ") : "";

    rows.push({
      post_name: postName,
      category,
      number_of_posts: numberOfPosts,
    });
  });

  return normalizeVacancyRows(rows.filter(hasContent));
};

const normalizeVacancyRows = (rows) => {
  const postNames = [
    ...new Set(rows.map((row) => row.post_name).filter(hasContent)),
  ];

  if (postNames.length !== 1) return rows;

  return rows.map((row) => ({
    ...row,
    post_name: row.post_name || postNames[0],
  }));
};

const parsePhysicalStandardRows = (value) => {
  const pipeRows = parsePipeRows(value, ["category", "height", "chest", "weight"]);
  if (pipeRows.length) return pipeRows;

  return getTextLines(value)
    .filter((line) => !/^category\s+height/i.test(line))
    .map((line) => {
      const normalized = line.replace(/[\u2013\u2014]/g, "-");
      const heightMatch = normalized.match(/^(.*?)\s+(\d+\s*cms?)\s+(.+)$/i);

      if (!heightMatch) {
        return { category: normalized, height: "", chest: "", weight: "" };
      }

      const [, category, height, remaining] = heightMatch;
      const weightMatch = remaining.match(/\s+(-|\d+\s*kg|N\/A)$/i);
      const weight = weightMatch ? weightMatch[1] : "";
      const chest = weightMatch
        ? remaining.slice(0, weightMatch.index).trim()
        : remaining.trim();

      return {
        category: category.trim(),
        height: height.trim(),
        chest,
        weight,
      };
    })
    .filter(hasContent);
};

const parsePhysicalEfficiencyRows = (value) => {
  const pipeRows = parsePipeRows(value, ["test_name", "gender", "details"]);
  if (pipeRows.length) return pipeRows;

  const rows = [];
  let currentTestName = "";

  getTextLines(value)
    .filter((line) => !/^test\s+name/i.test(line))
    .forEach((line) => {
      const genderMatch = line.match(/\b(Male|Female)\b/i);

      if (!genderMatch) {
        if (rows.length) {
          rows[rows.length - 1].details = `${rows[rows.length - 1].details} ${line}`.trim();
        }
        return;
      }

      const testName = line.slice(0, genderMatch.index).trim();
      const gender = genderMatch[1];
      const details = line
        .slice(genderMatch.index + gender.length)
        .trim();

      if (testName) currentTestName = testName;

      rows.push({
        test_name: testName || currentTestName,
        gender,
        details,
      });
    });

  return rows.filter(hasContent);
};

const getTableRows = (structuredRows, fallbackValue, parser) =>
  hasTableRows(structuredRows) ? structuredRows : parser(fallbackValue);

const groupPhysicalEfficiencyRows = (rows) => {
  const groups = {
    male: [],
    female: [],
    other: [],
  };

  rows.forEach((row) => {
    const gender = (row.gender || "").trim().toLowerCase();

    if (gender === "male") {
      groups.male.push(row);
    } else if (gender === "female") {
      groups.female.push(row);
    } else {
      groups.other.push(row);
    }
  });

  return groups;
};

const GenderBadge = ({ tone, title }) => {
  const label = tone === "male" ? "M" : tone === "female" ? "F" : title.charAt(0);
  const classes =
    tone === "male"
      ? "bg-blue-600 text-white"
      : tone === "female"
        ? "bg-rose-600 text-white"
        : "bg-slate-700 text-white";

  return (
    <span
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-black shadow-sm ${classes}`}
    >
      {label}
    </span>
  );
};

const GenderTestPanel = ({ title, tone, rows }) => {
  if (!hasTableRows(rows)) return null;

  const tones = {
    male: {
      card: "border-blue-100 bg-blue-50/60",
      tableHead: "bg-blue-100 text-blue-900",
      accent: "bg-blue-600",
    },
    female: {
      card: "border-rose-100 bg-rose-50/60",
      tableHead: "bg-rose-100 text-rose-900",
      accent: "bg-rose-600",
    },
    other: {
      card: "border-slate-200 bg-slate-50",
      tableHead: "bg-slate-100 text-slate-700",
      accent: "bg-slate-600",
    },
  };
  const style = tones[tone] || tones.other;

  return (
    <div className={`overflow-hidden rounded-xl border ${style.card}`}>
      <div className="flex items-center justify-between gap-3 px-4 py-4">
        <div className="flex items-center gap-3">
          <GenderBadge tone={tone} title={title} />
          <div>
            <h3 className="text-lg font-bold text-slate-950">
              {title} Candidates
            </h3>
          </div>
        </div>
        <span className={`hidden h-2 w-16 rounded-full sm:block ${style.accent}`} />
      </div>

      <div className="overflow-x-auto border-t border-white/70 bg-white">
        <table className="min-w-full divide-y divide-slate-100 text-sm">
          <thead className={`${style.tableHead} text-left text-xs font-bold uppercase tracking-normal`}>
            <tr>
              <th className="px-4 py-3">Test Name</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">Unit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, index) => (
              <tr key={`${row.test_name}-${row.details}-${index}`}>
                <td className="px-4 py-3 font-bold text-slate-950">
                  {hasContent(row.test_name) ? row.test_name : "-"}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {hasContent(row.details) ? row.details : "-"}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {hasContent(row.unit) ? row.unit : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const PhysicalEfficiencyGroups = ({ rows }) => {
  if (!hasTableRows(rows)) return null;

  const groups = groupPhysicalEfficiencyRows(rows);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <GenderTestPanel title="Male" tone="male" rows={groups.male} />
      <GenderTestPanel title="Female" tone="female" rows={groups.female} />
      {hasTableRows(groups.other) && (
        <div className="xl:col-span-2">
          <GenderTestPanel title="Other" tone="other" rows={groups.other} />
        </div>
      )}
    </div>
  );
};

const SectionCard = ({ icon, title, children }) => {
  const CardIcon = icon;

  if (!children) return null;

  return (
    <Motion.section
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm md:p-6"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
          <CardIcon size={20} />
        </span>
        <h2 className="text-xl font-bold text-slate-950">{title}</h2>
      </div>
      {children}
    </Motion.section>
  );
};

const FactRow = ({ icon, label, value }) => {
  const RowIcon = icon;

  if (!hasContent(value)) return null;

  return (
    <div className="flex items-start gap-3 border-b border-slate-100 py-3 last:border-b-0">
      <RowIcon className="mt-0.5 shrink-0 text-blue-700" size={18} />
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-normal text-slate-500">
          {label}
        </p>
        <p className="break-words text-sm font-semibold text-slate-900">
          {value}
        </p>
      </div>
    </div>
  );
};

const ActionButton = ({ href, icon, children, variant = "primary" }) => {
  const ButtonIcon = icon;

  if (!hasContent(href)) return null;

  const styles =
    variant === "primary"
      ? "bg-blue-700 text-white hover:bg-blue-800"
      : "border border-slate-200 bg-white text-slate-900 hover:border-blue-300 hover:text-blue-700";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${styles}`}
    >
      <ButtonIcon size={18} />
      <span>{children}</span>
    </a>
  );
};

const vacancyColumnOptions = [
  { key: "post_name", label: "Post Name" },
  { key: "category", label: "Category" },
  { key: "number_of_posts", label: "No. of Post" },
  { key: "ur", label: "UR" },
  { key: "obc", label: "OBC" },
  { key: "sc", label: "SC" },
  { key: "st", label: "ST" },
  { key: "ews", label: "EWS" },
  { key: "ph", label: "PH/PWD" },
  { key: "salary", label: "Salary" },
];

const getVacancyColumns = (selectedColumns) => {
  if (!Array.isArray(selectedColumns)) {
    return vacancyColumnOptions.slice(0, 3);
  }

  return vacancyColumnOptions.filter((column) =>
    selectedColumns.includes(column.key),
  );
};

const ImportantLinks = ({ job }) => {
  const links = [
    {
      label: "Apply Online",
      href: job.apply_link,
      icon: Send,
      variant: "primary",
    },
    {
      label: "Short Notification",
      href: job.short_notification_url,
      icon: FileText,
      variant: "secondary",
    },
    {
      label: "Open Notification",
      href: job.notification_pdf_url,
      icon: Download,
      variant: "secondary",
    },
    {
      label: "Official Website",
      href: job.official_website,
      icon: Globe2,
      variant: "secondary",
    },
  ].filter((item) => hasContent(item.href));

  if (!links.length) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {links.map((item) => (
        <ActionButton
          key={item.label}
          href={item.href}
          icon={item.icon}
          variant={item.variant}
        >
          {item.label}
        </ActionButton>
      ))}
    </div>
  );
};

const JobDetail = () => {
  const { slug } = useParams();
  const [job, setJob] = useState(null);
  const [allJobs, setAllJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [jobResponse, jobsResponse] = await Promise.all([
          jobsAPI.getJobBySlug(slug),
          jobsAPI.getAllJobs(),
        ]);

        setJob(mapJobFromApi(jobResponse.data));
        setAllJobs(jobsResponse.data.map(mapJobFromApi));
      } catch (err) {
        console.error("Error fetching job details:", err);
        setError("Failed to load job details. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) {
      fetchJobDetails();
    }
  }, [slug]);

  const relatedJobs = useMemo(() => {
    if (!job) return [];
    return allJobs
      .filter(
        (candidate) =>
          candidate.slug !== job.slug && candidate.category === job.category,
      )
      .slice(0, 3);
  }, [allJobs, job]);

  const markViewed = (viewedJob) => {
    const stored = localStorage.getItem("recentlyViewedJobs");
    const previous = stored ? JSON.parse(stored) : [];
    const next = [
      viewedJob.id,
      ...previous.filter((id) => id !== viewedJob.id),
    ].slice(0, 10);
    localStorage.setItem("recentlyViewedJobs", JSON.stringify(next));
  };

  if (isLoading) {
    return (
      <Motion.div
        className="flex min-h-screen items-center justify-center bg-slate-50 px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />
          <h2 className="text-2xl font-bold text-slate-950 md:text-3xl">
            Loading Job Details
          </h2>
        </div>
      </Motion.div>
    );
  }

  if (error || !job) {
    return (
      <Motion.div
        className="flex min-h-screen items-center justify-center bg-slate-50 px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-lg rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="mb-2 text-2xl font-bold text-slate-950 md:text-3xl">
            {error ? "Error Loading Job" : "Job Not Found"}
          </h2>
          <p className="mb-6 text-slate-600">
            {error ||
              "The job you are looking for does not exist or has been removed."}
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-700 px-5 text-sm font-bold text-white hover:bg-blue-800"
            >
              Try Again
            </button>
            <Link
              to="/jobs"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 px-5 text-sm font-bold text-slate-900 hover:border-blue-300 hover:text-blue-700"
            >
              Back to Jobs
            </Link>
          </div>
        </div>
      </Motion.div>
    );
  }

  const logoSrc = getLogoSrc(job.category);
  const organization = job.organization_name || job.category;
  const importantDateRows = [
    { label: "Application Start Date", value: job.application_start_date },
    { label: "Last Date", value: job.date },
    { label: "Fee Payment Last Date", value: job.fee_payment_last_date },
    { label: "Exam Date", value: job.exam_date },
    { label: "Admit Card", value: job.admit_card_date },
  ].filter((row) => hasContent(row.value));
  const vacancyRows = normalizeVacancyRows(
    getTableRows(job.vacancy_table, job.vacancy_details, parseVacancyRows),
  );
  const vacancyColumns = getVacancyColumns(job.vacancy_visible_columns);
  const physicalStandardRows = getTableRows(
    job.physical_standard_table,
    job.physical_standard,
    parsePhysicalStandardRows,
  );
  const physicalEfficiencyRows = getTableRows(
    job.physical_efficiency_table,
    job.physical_efficiency_test,
    parsePhysicalEfficiencyRows,
  );
  const detailSections = [
    {
      title: "Application Fee",
      icon: IndianRupee,
      content: job.application_fee,
    },
    {
      title: "Age Limit",
      icon: ShieldCheck,
      content: job.age_limit,
    },
    {
      title: "Educational Qualification",
      icon: GraduationCap,
      content: job.educational_qualification,
    },
    {
      title: "How To Apply",
      icon: ClipboardCheck,
      content: job.how_to_apply,
    },
    {
      title: "Mode Of Selection",
      icon: ListChecks,
      content: job.selection_process,
    },
  ].filter((section) => hasContent(section.content));

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            to="/jobs"
            className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900"
          >
            <ArrowLeft size={17} />
            Back to Jobs
          </Link>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            <Motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                  <img
                    src={logoSrc}
                    alt={`${job.category} logo`}
                    className="h-10 w-10"
                  />
                </div>
                {job.badge && (
                  <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-normal text-emerald-700">
                    {job.badge}
                  </span>
                )}
              </div>

              <p className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-normal text-blue-700">
                <Building2 size={16} />
                {organization}
              </p>
              <h1 className="max-w-4xl text-3xl font-black leading-tight text-slate-950 md:text-5xl">
                {job.title}
              </h1>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">
                  <MapPin size={16} />
                  {job.location}
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">
                  <GraduationCap size={16} />
                  {job.qualification}
                </span>
                {job.total_posts && (
                  <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">
                    <Users size={16} />
                    {job.total_posts}
                  </span>
                )}
              </div>
            </Motion.div>

            <Motion.div
              className="rounded-lg border border-slate-200 bg-slate-50 p-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
            >
              <p className="mb-3 text-sm font-bold uppercase tracking-normal text-slate-500">
                Quick Actions
              </p>
              <div className="grid gap-3">
                <ActionButton href={job.apply_link} icon={Send}>
                  Apply Online
                </ActionButton>
                <ActionButton
                  href={job.short_notification_url}
                  icon={FileText}
                  variant="secondary"
                >
                  Short Notification
                </ActionButton>
                <ActionButton
                  href={job.notification_pdf_url}
                  icon={FileText}
                  variant="secondary"
                >
                  Open Notification
                </ActionButton>
                <ActionButton
                  href={job.official_website}
                  icon={Globe2}
                  variant="secondary"
                >
                  Official Website
                </ActionButton>
              </div>
            </Motion.div>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8">
        <div className="space-y-6">
          <SectionCard icon={Info} title="Short Information">
            {renderTextContent(job.summary)}
          </SectionCard>

          <SectionCard icon={CalendarDays} title="Important Dates">
            <DataTable
              columns={[
                { key: "label", label: "Event" },
                { key: "value", label: "Date" },
              ]}
              rows={importantDateRows}
            />
          </SectionCard>

          {hasTableRowsForColumns(vacancyRows, vacancyColumns) && (
            <SectionCard icon={Users} title="Vacancy Details">
              <DataTable columns={vacancyColumns} rows={vacancyRows} />
            </SectionCard>
          )}

          {hasTableRows(physicalStandardRows) && (
            <SectionCard icon={Dumbbell} title="Physical Standard Test">
              <DataTable
                columns={[
                  { key: "category", label: "Category" },
                  { key: "height", label: "Height" },
                  { key: "chest", label: "Chest" },
                  { key: "weight", label: "Weight" },
                  { key: "run_distance", label: "Run Distance" },
                  { key: "run_time", label: "Run Time" },
                ]}
                rows={physicalStandardRows}
              />
            </SectionCard>
          )}

          {hasTableRows(physicalEfficiencyRows) && (
            <SectionCard icon={BadgeCheck} title="Physical Efficiency Test">
              <PhysicalEfficiencyGroups rows={physicalEfficiencyRows} />
            </SectionCard>
          )}

          {detailSections.map((section) => (
            <SectionCard
              key={section.title}
              icon={section.icon}
              title={section.title}
            >
              {renderTextContent(section.content)}
            </SectionCard>
          ))}

          <SectionCard icon={LinkIcon} title="Important Links">
            <ImportantLinks job={job} />
          </SectionCard>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <FileCheck2 size={19} className="text-blue-700" />
              <h2 className="text-lg font-bold text-slate-950">Quick Facts</h2>
            </div>
            <FactRow icon={Building2} label="Organization" value={organization} />
            <FactRow icon={MapPin} label="Location" value={job.location} />
            <FactRow
              icon={GraduationCap}
              label="Qualification"
              value={job.qualification}
            />
            <FactRow icon={CalendarDays} label="Last Date" value={job.date} />
            <FactRow icon={Users} label="Total Posts" value={job.total_posts} />
            <FactRow
              icon={FileText}
              label="Advertisement No."
              value={job.advertisement_number}
            />
          </section>

          <section className="rounded-lg border border-blue-100 bg-blue-50 p-5">
            <h2 className="mb-3 text-lg font-bold text-slate-950">
              Source Links
            </h2>
            <div className="grid gap-3">
              <ActionButton href={job.apply_link} icon={ExternalLink}>
                Apply Online
              </ActionButton>
              <ActionButton
                href={job.short_notification_url}
                icon={FileText}
                variant="secondary"
              >
                Short Notification
              </ActionButton>
              <ActionButton
                href={job.notification_pdf_url}
                icon={Download}
                variant="secondary"
              >
                Notification
              </ActionButton>
              <ActionButton
                href={job.official_website}
                icon={Globe2}
                variant="secondary"
              >
                Website
              </ActionButton>
            </div>
          </section>
        </aside>
      </main>

      {relatedJobs.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-950">
              More {job.category} Jobs
            </h2>
            <Link
              to="/jobs"
              className="text-sm font-bold text-blue-700 hover:text-blue-900"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedJobs.map((relatedJob) => (
              <JobCard
                key={relatedJob.id}
                job={relatedJob}
                onView={markViewed}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default JobDetail;
