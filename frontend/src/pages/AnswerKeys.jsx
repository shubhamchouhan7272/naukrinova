import React, { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileQuestion,
  FileText,
  Search,
  ShieldCheck,
} from "lucide-react";
import { answerKeyResources, examGroups } from "../utils/prepResources";

const statusStyles = {
  Available: "bg-[#DCFCE7] text-[#15803D]",
  "Exam-wise": "bg-[#DBEAFE] text-[#1D4ED8]",
  Limited: "bg-[#FEF3C7] text-[#92400E]",
  "Final key": "bg-[#E0E7FF] text-[#3730A3]",
  "State-wise": "bg-[#FCE7F3] text-[#BE185D]",
};

const statusOptions = [
  "All Status",
  ...Array.from(new Set(answerKeyResources.map((item) => item.status))),
];

const AnswerKeyCard = ({ item }) => (
  <article className="rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1A56DB] hover:shadow-[0_4px_20px_rgba(26,86,219,0.12)]">
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#1A56DB]">
          {item.group}
        </p>
        <h2 className="mt-2 font-heading text-xl font-extrabold text-[#0F172A]">
          {item.exam}
        </h2>
      </div>
      <span
        className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${
          statusStyles[item.status] || "bg-[#F1F5F9] text-[#475569]"
        }`}
      >
        {item.status}
      </span>
    </div>

    <p className="mt-4 text-sm leading-6 text-[#64748B]">
      {item.description}
    </p>

    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      <div className="rounded-lg bg-[#F8FAFF] p-3">
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[1px] text-[#64748B]">
          <FileText className="h-4 w-4 text-[#1A56DB]" />
          Stage
        </span>
        <p className="mt-2 text-sm font-bold text-[#0F172A]">{item.stage}</p>
      </div>
      <div className="rounded-lg bg-[#F8FAFF] p-3">
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[1px] text-[#64748B]">
          <Clock3 className="h-4 w-4 text-[#1A56DB]" />
          Release
        </span>
        <p className="mt-2 text-sm font-bold text-[#0F172A]">{item.release}</p>
      </div>
      <div className="rounded-lg bg-[#F8FAFF] p-3">
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[1px] text-[#64748B]">
          <FileQuestion className="h-4 w-4 text-[#1A56DB]" />
          Objection
        </span>
        <p className="mt-2 text-sm font-bold text-[#0F172A]">
          {item.objection}
        </p>
      </div>
      <div className="rounded-lg bg-[#F8FAFF] p-3">
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[1px] text-[#64748B]">
          <ShieldCheck className="h-4 w-4 text-[#1A56DB]" />
          Fee
        </span>
        <p className="mt-2 text-sm font-bold text-[#0F172A]">{item.fee}</p>
      </div>
    </div>

    <div className="mt-6 flex flex-col gap-3 border-t border-[#E2E8F0] pt-4 sm:flex-row">
      <a
        href={item.officialUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#1A56DB] px-4 font-heading text-sm font-bold text-white transition hover:bg-[#1749ba]"
      >
        Official Answer Key
        <ExternalLink className="h-4 w-4" />
      </a>
      <Link
        to={item.jobsUrl}
        className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E2E8F0] px-4 font-heading text-sm font-bold text-[#0F172A] transition hover:border-[#1A56DB] hover:text-[#1A56DB]"
      >
        Related Jobs
      </Link>
    </div>
  </article>
);

const AnswerKeys = () => {
  const [selectedGroup, setSelectedGroup] = useState("All Exams");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredResources = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return answerKeyResources.filter((item) => {
      const matchesGroup =
        selectedGroup === "All Exams" || item.group === selectedGroup;
      const matchesStatus =
        selectedStatus === "All Status" || item.status === selectedStatus;
      const matchesSearch =
        !query ||
        item.exam.toLowerCase().includes(query) ||
        item.group.toLowerCase().includes(query) ||
        item.stage.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      return matchesGroup && matchesStatus && matchesSearch;
    });
  }, [searchQuery, selectedGroup, selectedStatus]);

  return (
    <div className="min-h-screen bg-[#F8FAFF] text-[#0F172A]">
      <Helmet>
        <title>Answer Key - NaukriNova</title>
        <meta
          name="description"
          content="Find official answer key portals, response sheet links, objection windows, and final answer key updates for government exams."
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
              Answer Key
          </h1>
          <p
            style={{
              fontSize: "15px",
              color: "rgba(255,255,255,0.6)",
              marginBottom: 0,
              maxWidth: "620px",
            }}
          >
              Official answer key portals, response sheet notices, objection
              windows, and final key references by department.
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
          {[
            {
              icon: <FileText size={16} color="#34D399" aria-hidden="true" />,
              value: answerKeyResources.length,
              label: "Answer Key Sources",
            },
            {
              icon: <CheckCircle2 size={16} color="#34D399" aria-hidden="true" />,
              value: statusOptions.length - 1,
              label: "Status Types",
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
      </section>

      <section className="px-5 py-10 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-4 shadow-sm">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search answer keys"
                  className="h-11 w-full rounded-lg border border-[#E2E8F0] pl-10 pr-3 text-sm outline-none transition focus:border-[#1A56DB] focus:ring-2 focus:ring-[#DBEAFE]"
                />
              </label>

              <select
                value={selectedStatus}
                onChange={(event) => setSelectedStatus(event.target.value)}
                className="mt-3 h-11 w-full rounded-lg border border-[#E2E8F0] px-3 text-sm font-bold text-[#0F172A] outline-none transition focus:border-[#1A56DB] focus:ring-2 focus:ring-[#DBEAFE]"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <div className="mt-4 grid gap-2">
                {examGroups.map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setSelectedGroup(group)}
                    className={`flex h-10 items-center justify-between rounded-lg px-3 text-sm font-bold transition ${
                      selectedGroup === group
                        ? "bg-[#1A56DB] text-white"
                        : "bg-[#F8FAFF] text-[#475569] hover:bg-[#DBEAFE] hover:text-[#1D4ED8]"
                    }`}
                  >
                    <span>{group}</span>
                    <span>
                      {group === "All Exams"
                        ? answerKeyResources.length
                        : answerKeyResources.filter((item) => item.group === group)
                            .length}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-[#64748B]">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                  {filteredResources.length} answer key entries
                </p>
                <h2 className="mt-1 font-heading text-2xl font-extrabold">
                  {selectedGroup}
                </h2>
              </div>
              <p className="text-sm font-medium text-[#64748B]">
                {selectedStatus}
              </p>
            </div>

            {filteredResources.length ? (
              <div className="grid gap-4 xl:grid-cols-2">
                {filteredResources.map((item) => (
                  <AnswerKeyCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="rounded-[14px] border border-dashed border-[#CBD5E1] bg-white p-10 text-center text-[#64748B]">
                No answer key entries found.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AnswerKeys;
