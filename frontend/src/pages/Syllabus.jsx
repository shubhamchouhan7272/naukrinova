import React, { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  Award,
  BookOpen,
  BookOpenCheck,
  Building2,
  Clock3,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers3,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import { examGroups, syllabusResources } from "../utils/prepResources";

const metricCards = [
  {
    label: "Exam syllabus",
    value: syllabusResources.length,
    icon: BookOpenCheck,
    helper: "Official patterns",
  },
  {
    label: "Departments",
    value: examGroups.length - 1,
    icon: Building2,
    helper: "Major hiring bodies",
  },
  {
    label: "Subject areas",
    value: new Set(syllabusResources.flatMap((item) => item.subjects)).size,
    icon: Layers3,
    helper: "Topic coverage",
  },
];

const trustItems = [
  { label: "Official links verified", icon: ShieldCheck },
  { label: "Updated regularly", icon: RefreshCw },
  { label: "Telegram alerts available", icon: Send },
];

const InfoBlock = ({ icon: Icon, label, value }) => (
  <div className="rounded-xl border border-[#DBEAFE] bg-[#F8FAFF] p-3.5 shadow-[0_8px_18px_rgba(15,23,42,0.03)]">
    <span className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[1.2px] text-[#64748B]">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1A56DB]">
        {React.createElement(Icon, { className: "h-4 w-4" })}
      </span>
      {label}
    </span>
    <p className="mt-3 text-sm font-extrabold leading-5 text-[#0F172A]">
      {value}
    </p>
  </div>
);

const TelegramCta = ({ compact = false }) => (
  <div
    className={`overflow-hidden rounded-2xl border border-[#BFDBFE] bg-[#0A1628] text-white shadow-[0_18px_44px_rgba(15,23,42,0.16)] ${
      compact ? "p-5" : "p-6 sm:p-7"
    }`}
  >
    <div className="flex items-start gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1A56DB] text-white shadow-[0_10px_22px_rgba(26,86,219,0.32)]">
        <Send className="h-5 w-5" />
      </span>
      <div>
        <h3 className="font-heading text-lg font-extrabold leading-6">
          Get syllabus and job alerts faster
        </h3>
        <p className="mt-2 text-sm leading-6 text-white/68">
          Join NaukriNova Telegram for latest syllabus, admit card and job
          updates.
        </p>
      </div>
    </div>
    <a
      href="https://t.me/NaukriNova"
      target="_blank"
      rel="noopener noreferrer"
      className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 font-heading text-sm font-extrabold text-[#0A1628] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#EFF6FF]"
    >
      Join Telegram
      <ExternalLink className="h-4 w-4" />
    </a>
  </div>
);

const getGroupCount = (group) =>
  group === "All Exams"
    ? syllabusResources.length
    : syllabusResources.filter((item) => item.group === group).length;

const getSubjectPreview = (subjects) => {
  const visible = subjects.slice(0, 4);
  const remaining = subjects.length - visible.length;

  return { visible, remaining };
};

const SyllabusCard = ({ item }) => {
  const { visible, remaining } = getSubjectPreview(item.subjects);

  return (
    <article className="group flex min-h-[390px] flex-col rounded-2xl border-[1.5px] border-[#E2E8F0] bg-white p-5 shadow-[0_10px_28px_rgba(15,23,42,0.05)] transition duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-[0_18px_42px_rgba(26,86,219,0.14)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[1.2px] text-[#1A56DB]">
              {item.group}
            </p>
            <span className="rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-bold text-[#64748B]">
              {item.level}
            </span>
          </div>
          <h2 className="mt-3 font-heading text-xl font-extrabold leading-7 text-[#0F172A]">
            {item.exam}
          </h2>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DBEAFE] bg-[#F8FAFF] text-[#1A56DB] transition group-hover:bg-[#EFF6FF]">
          <FileText className="h-5 w-5" />
        </span>
      </div>

      <p className="mt-4 min-h-[72px] text-sm leading-6 text-[#64748B]">
        {item.focus}
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <InfoBlock icon={Layers3} label="Pattern" value={item.mode} />
        <InfoBlock icon={Clock3} label="Duration" value={item.duration} />
        <InfoBlock icon={Award} label="Marks" value={item.marks} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {visible.map((subject) => (
          <span
            key={subject}
            className="rounded-lg border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-1 text-xs font-bold text-[#075985]"
          >
            {subject}
          </span>
        ))}
        {remaining > 0 && (
          <span className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-bold text-[#64748B]">
            +{remaining} more
          </span>
        )}
      </div>

      <div className="mt-auto flex flex-col gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row">
        <a
          href={item.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1A56DB] px-4 font-heading text-sm font-extrabold text-white shadow-[0_10px_22px_rgba(26,86,219,0.22)] transition hover:-translate-y-0.5 hover:bg-[#1749ba]"
        >
          Official Syllabus
          <ExternalLink className="h-4 w-4" />
        </a>
        <Link
          to={item.jobsUrl}
          className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 font-heading text-sm font-extrabold text-[#1A56DB] transition hover:-translate-y-0.5 hover:border-[#93C5FD] hover:bg-[#DBEAFE]"
        >
          Related Jobs
        </Link>
      </div>
    </article>
  );
};

const EmptySyllabusState = ({ onReset }) => (
  <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center shadow-sm">
    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1A56DB]">
      <Search className="h-6 w-6" />
    </div>
    <h3 className="mt-4 font-heading text-lg font-extrabold text-[#0F172A]">
      No syllabus entries found
    </h3>
    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#64748B]">
      Try another exam group or clear the search to browse every syllabus.
    </p>
    <button
      type="button"
      onClick={onReset}
      className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#1A56DB] px-4 font-heading text-sm font-extrabold text-white transition hover:bg-[#1749ba]"
    >
      Show all syllabus
    </button>
  </div>
);

const Syllabus = () => {
  const [selectedGroup, setSelectedGroup] = useState("All Exams");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredResources = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return syllabusResources.filter((item) => {
      const matchesGroup =
        selectedGroup === "All Exams" || item.group === selectedGroup;
      const matchesSearch =
        !query ||
        item.exam.toLowerCase().includes(query) ||
        item.group.toLowerCase().includes(query) ||
        item.level.toLowerCase().includes(query) ||
        item.focus.toLowerCase().includes(query) ||
        item.subjects.some((subject) => subject.toLowerCase().includes(query));

      return matchesGroup && matchesSearch;
    });
  }, [searchQuery, selectedGroup]);

  return (
    <div className="min-h-screen bg-[#F8FAFF] text-[#0F172A]">
      <Helmet>
        <title>Syllabus - NaukriNova</title>
        <meta
          name="description"
          content="Browse exam syllabus details for SSC, Railway, Banking, UPSC, Defence, Police, Teaching, and State PSC exams."
        />
      </Helmet>

      <section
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
            PREPARATION HUB
          </span>
          <h1
            style={{
              fontSize: "38px",
              fontWeight: 800,
              color: "#ffffff",
              fontFamily: "Sora, sans-serif",
              lineHeight: 1.2,
              letterSpacing: "-0.5px",
              marginBottom: "10px",
            }}
          >
              Exam Syllabus for Government Jobs
          </h1>
          <p
            style={{
              fontSize: "15px",
              color: "rgba(255,255,255,0.6)",
              marginBottom: "8px",
              maxWidth: "620px",
            }}
          >
              Find official syllabus, exam pattern, marks and preparation links
              in one place.
          </p>
          <p
            style={{
              fontSize: "14px",
              color: "rgba(255,255,255,0.55)",
              maxWidth: "620px",
            }}
          >
              Department-wise coverage for SSC, Railway, Banking, UPSC,
              Defence, Police, Teaching and State PSC exams.
          </p>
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
          {metricCards.map((metric, index, array) => {
            const Icon = metric.icon;

            return (
              <div
                key={metric.label}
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
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "16px",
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
                    {metric.value}
                  </div>
                  {React.createElement(Icon, {
                    size: 18,
                    color: "#34D399",
                    "aria-hidden": "true",
                  })}
                </div>
                <div
                  style={{
                    fontSize: "13px",
                    color: "rgba(255,255,255,0.55)",
                    marginTop: "6px",
                  }}
                >
                  {metric.label}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-b border-[#E2E8F0] bg-white px-5 py-4 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-3 md:grid-cols-3">
          {trustItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFF] px-4 py-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1A56DB]">
                  {React.createElement(Icon, { className: "h-4 w-4" })}
                </span>
                <span className="text-sm font-extrabold text-[#0F172A]">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-5 py-10 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border-[1.5px] border-[#E2E8F0] bg-white p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
              <div className="mb-4">
                <p className="font-heading text-base font-extrabold text-[#0F172A]">
                  Find syllabus
                </p>
                <p className="mt-1 text-xs leading-5 text-[#64748B]">
                  Filter by department or search exam, level and subjects.
                </p>
              </div>

              <label className="relative block">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search syllabus"
                  className="h-12 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFF] pl-10 pr-3 text-sm font-medium text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#1A56DB] focus:bg-white focus:ring-4 focus:ring-[#DBEAFE]"
                />
              </label>

              <div className="mt-5 grid gap-2">
                {examGroups.map((group) => {
                  const isActive = selectedGroup === group;

                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => setSelectedGroup(group)}
                      className={`flex min-h-11 items-center justify-between gap-3 rounded-xl border px-3 text-left text-sm font-extrabold transition ${
                        isActive
                          ? "border-[#93C5FD] bg-[#1A56DB] text-white shadow-[0_10px_22px_rgba(26,86,219,0.2)]"
                          : "border-transparent bg-[#F8FAFF] text-[#475569] hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                      }`}
                    >
                      <span className="min-w-0 truncate">{group}</span>
                      <span
                        className={`flex h-6 min-w-8 shrink-0 items-center justify-center rounded-full px-2 text-xs font-extrabold ${
                          isActive
                            ? "bg-white/18 text-white"
                            : "bg-white text-[#64748B] ring-1 ring-[#E2E8F0]"
                        }`}
                      >
                        {getGroupCount(group)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 hidden lg:block">
              <TelegramCta compact />
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-extrabold text-[#64748B]">
                  <BookOpen className="h-4 w-4 text-[#1A56DB]" />
                  {filteredResources.length} syllabus entries
                </p>
                <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#0F172A]">
                  {selectedGroup}
                </h2>
              </div>
              <p className="flex items-center gap-2 text-sm font-bold text-[#64748B]">
                <GraduationCap className="h-4 w-4 text-[#F59E0B]" />
                Official portals open in a new tab
              </p>
            </div>

            {filteredResources.length ? (
              <div className="grid gap-5 xl:grid-cols-2">
                {filteredResources.map((item) => (
                  <SyllabusCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <EmptySyllabusState
                onReset={() => {
                  setSelectedGroup("All Exams");
                  setSearchQuery("");
                }}
              />
            )}

            <div className="mt-6 lg:hidden">
              <TelegramCta />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Syllabus;
