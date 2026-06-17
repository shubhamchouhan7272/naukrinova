import React, { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  CheckCircle2,
  Download,
  FileText,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { admitCardsAPI } from "../services/api";
import { formatDate, getLogoSrc } from "../utils/jobData";

const cardOverrides = {
  "SSC CGL 2026 Tier I Admit Card": {
    category: "SSC",
    available_until: "2026-05-21",
  },
  "RRB NTPC 2026 Admit Card": {
    category: "Railway",
    available_until: "2026-05-15",
  },
  "SSC GD Constable Admit Card 2026": {
    category: "SSC",
    available_until: "2026-05-18",
  },
  "MPESB PAT Admit Card 2026": {
    category: "MPESB",
    available_until: "2026-05-08",
  },
  "MPESB MP Police SI Admit Card 2026": {
    category: "Police",
    available_until: "2026-05-25",
  },
};

const inferCategory = (examName = "") => {
  const name = examName.toLowerCase();

  if (name.includes("mpesb")) return "MPESB";
  if (name.includes("ssc")) return "SSC";
  if (
    name.includes("ibps") ||
    name.includes("sbi") ||
    name.includes("rbi") ||
    name.includes("bank")
  ) {
    return "Banking";
  }
  if (name.includes("rrb") || name.includes("railway")) return "Railway";
  if (
    name.includes("nda") ||
    name.includes("cds") ||
    name.includes("afcat") ||
    name.includes("army") ||
    name.includes("navy") ||
    name.includes("crpf") ||
    name.includes("defence") ||
    name.includes("defense")
  ) {
    return "Defence";
  }
  if (name.includes("police")) return "Police";
  if (name.includes("upsc")) return "UPSC";
  if (name.includes("psc")) return "State PSC";
  if (name.includes("state")) return "State Board";

  return "Other";
};

const getCardStatus = (card) => {
  if (!card.available_until) {
    return {
      label: card.status === "available" ? "Available" : "Coming Soon",
      className:
        card.status === "available"
          ? "bg-[#DCFCE7] text-[#15803D]"
          : "bg-[#FEF3C7] text-[#92400E]",
      isExpired: false,
      isDownloadable: Boolean(card.official_link) && card.status === "available",
    };
  }

  const daysLeft = Math.ceil(
    (new Date(card.available_until) - new Date()) / 86400000,
  );

  if (daysLeft < 0) {
    return {
      label: "Expired",
      className: "bg-[#F1F5F9] text-[#64748B]",
      isExpired: true,
      isDownloadable: false,
    };
  }

  if (daysLeft <= 3) {
    return {
      label: `Last ${daysLeft} day${daysLeft === 1 ? "" : "s"}!`,
      className: "bg-[#FEE2E2] text-[#991B1B]",
      isExpired: false,
      isDownloadable: Boolean(card.official_link),
    };
  }

  return {
    label: "Available",
    className: "bg-[#DCFCE7] text-[#15803D]",
    isExpired: false,
    isDownloadable: Boolean(card.official_link),
  };
};

const AdmitCards = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [admitCards, setAdmitCards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isActive = true;

    const fetchAdmitCards = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await admitCardsAPI.getAllAdmitCards();
        const data = Array.isArray(response.data)
          ? response.data
          : response.data?.results || [];

        const mappedCards = data.map((card) => {
          const override = cardOverrides[card.exam_name] || {};
          const category =
            override.category ||
            (card.category && card.category !== "General"
              ? card.category
              : inferCategory(card.exam_name));

          return {
            id: card.id,
            org: category,
            category,
            title: card.exam_name,
            date: card.date,
            formattedDate: formatDate(card.date),
            available_until: card.available_until || override.available_until || "",
            status: String(card.status || "").toLowerCase(),
            logo: getLogoSrc(category),
            official_link: card.official_link || card.download_link || "",
          };
        });

        if (isActive) {
          setAdmitCards(mappedCards);
        }
      } catch (err) {
        console.error("Error fetching admit cards:", err);
        if (isActive) {
          setError("Failed to load admit cards. Please try again later.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    fetchAdmitCards();

    return () => {
      isActive = false;
    };
  }, []);

  const categories = useMemo(
    () => [
      { name: "All", count: admitCards.length },
      ...Object.entries(
        admitCards.reduce((acc, card) => {
          acc[card.category] = (acc[card.category] || 0) + 1;
          return acc;
        }, {}),
      ).map(([name, count]) => ({ name, count })),
    ],
    [admitCards],
  );

  const availableCount = useMemo(
    () =>
      admitCards.filter((card) => {
        const status = getCardStatus(card);
        return !status.isExpired && status.label === "Available";
      }).length,
    [admitCards],
  );

  const filteredCards = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return admitCards.filter((card) => {
      const matchesCategory =
        selectedCategory === "All" || card.category === selectedCategory;
      const matchesSearch =
        !query ||
        card.title.toLowerCase().includes(query) ||
        card.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [admitCards, searchQuery, selectedCategory]);

  const showPlaceholderCard =
    !isLoading && !error && filteredCards.length > 0 && filteredCards.length % 3 === 2;

  return (
    <div className="min-h-screen bg-[#F8FAFF]">
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://naukrinova.com",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Admit Cards",
                item: "https://naukrinova.com/admit-card",
              },
            ],
          })}
        </script>
      </Helmet>

      <nav aria-label="breadcrumb" className="hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-2">
          {/* <Link to="/" className="text-[#1A56DB]">
            Home
          </Link>
          <span>›</span>
          <span>Admit Cards</span> */}
        </div>
      </nav>

      <section>
        <div>
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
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
                  OFFICIAL ADMIT CARD ALERTS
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
                  Download Admit Cards
                </h1>

                <p
                  style={{
                    fontSize: "15px",
                    color: "rgba(255,255,255,0.6)",
                    marginBottom: "24px",
                  }}
                >
                  Fast, reliable, and official admit card updates in one place.
                </p>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    background: "#fff",
                    borderRadius: "10px",
                    padding: "10px 16px",
                    gap: "10px",
                    marginBottom: "16px",
                    maxWidth: "560px",
                    boxShadow: "0 14px 40px rgba(2,6,23,0.16)",
                  }}
                >
                  <span style={{ color: "#94A3B8", fontSize: "16px" }}>🔍</span>
                  <input
                    type="text"
                    placeholder="Search exam name or organization"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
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

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {categories.map((cat) => (
                    <button
                      key={cat.name}
                      onClick={() => setSelectedCategory(cat.name)}
                      style={{
                        padding: "5px 14px",
                        borderRadius: "20px",
                        border:
                          selectedCategory === cat.name
                            ? "none"
                            : "1px solid rgba(255,255,255,0.25)",
                        background:
                          selectedCategory === cat.name
                            ? "#1A56DB"
                            : "rgba(255,255,255,0.08)",
                        color:
                          selectedCategory === cat.name
                            ? "#fff"
                            : "rgba(255,255,255,0.75)",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "DM Sans, sans-serif",
                        transition: "all 0.15s",
                      }}
                      type="button"
                    >
                      {cat.name} · {cat.count}
                    </button>
                  ))}
                </div>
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
                  { icon: "📋", value: admitCards.length, label: "Total" },
                  {
                    icon: "✅",
                    value: availableCount,
                    label: "Available",
                  },
                  {
                    icon: "🗂️",
                    value: categories.length - 1,
                    label: "Categories",
                  },
                ].map((stat, i, arr) => (
                  <div
                    key={stat.label}
                    style={{
                      paddingBottom: i < arr.length - 1 ? "16px" : 0,
                      marginBottom: i < arr.length - 1 ? "16px" : 0,
                      borderBottom:
                        i < arr.length - 1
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
                        fontSize: "13px",
                        color: "rgba(255,255,255,0.55)",
                        marginTop: "6px",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      {stat.label === "Total" && (
                        <FileText size={16} color="#34D399" aria-hidden="true" />
                      )}
                      {stat.label === "Available" && (
                        <CheckCircle2
                          size={16}
                          color="#34D399"
                          aria-hidden="true"
                        />
                      )}
                      {stat.label === "Categories" && (
                        <Layers size={16} color="#34D399" aria-hidden="true" />
                      )}
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </Motion.div>
        </div>
      </section>

      <section className="px-5 py-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-lg font-bold text-[#64748B]">
                {filteredCards.length} Admit Card
                {filteredCards.length === 1 ? "" : "s"} Found
              </p>
              <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#0F172A]">
                {selectedCategory === "All"
                  ? "Latest Admit Cards"
                  : `${selectedCategory} Admit Cards`}
              </h2>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-sm font-bold text-[#1D4ED8]">
              <ShieldCheck className="h-4 w-4" />
              Verify before downloading
            </div>
          </div>

          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {isLoading &&
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[240px] animate-pulse rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="h-11 w-11 rounded-xl bg-slate-200" />
                    <div className="h-7 w-20 rounded-full bg-slate-200" />
                  </div>
                  <div className="mt-5 h-4 w-16 rounded bg-slate-200" />
                  <div className="mt-3 h-5 w-2/3 rounded bg-slate-200" />
                  <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
                  <div className="mt-2 h-4 w-1/3 rounded bg-slate-100" />
                  <div className="mt-6 h-10 rounded-lg bg-slate-200" />
                </div>
              ))}

            {!isLoading && error && (
              <div className="col-span-full rounded-[14px] border border-red-200 bg-red-50 p-6 text-center font-medium text-red-700">
                {error}
              </div>
            )}

            {!isLoading && !error && filteredCards.length === 0 && (
              <div className="col-span-full rounded-[14px] bg-white px-5 py-[60px] text-center text-[#94A3B8]">
                <div className="mb-3 text-5xl">📭</div>
                <p className="text-base font-semibold text-[#475569]">
                  No admit cards in "{selectedCategory}"
                </p>
                <p className="mb-4 mt-2 text-sm">
                  Check back soon or browse all categories
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("All")}
                  className="inline-flex rounded-lg bg-[#1A56DB] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#1749ba]"
                >
                  Show all admit cards
                </button>
              </div>
            )}

            {!isLoading &&
              !error &&
              filteredCards.map((card, index) => {
                const status = getCardStatus(card);
                return (
                  <Motion.article
                    key={card.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: index * 0.04 }}
                    className="flex min-h-[240px] flex-col rounded-[14px] border-[1.5px] border-[#E2E8F0] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1A56DB] hover:shadow-[0_4px_20px_rgba(26,86,219,0.12)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white">
                        <img
                          src={card.logo}
                          alt={`${card.org} logo`}
                          className="h-12 w-12 object-contain"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${status.className}`}
                        >
                          {status.label}
                        </span>
            
                      </div>
                    </div>

                    <div className="mt-4 flex-1">
                      <p className="text-xs font-bold uppercase tracking-[1px] text-[#64748B]">
                        {card.category}
                      </p>
                      <h3
                        className={`mt-1 line-clamp-2 font-heading text-lg font-extrabold leading-6 text-[#0F172A] ${
                          status.isExpired ? "text-[#94A3B8] line-through" : ""
                        }`}
                      >
                        {card.title}
                      </h3>
                      <p className="mt-2 text-sm font-medium text-[#64748B]">
                        Start Date : {card.formattedDate}
                      </p>
                      {card.available_until && (
                        <p className="mt-1 text-sm font-semibold text-[#D97706]">
                          Last Date : {formatDate(card.available_until)}
                        </p>
                      )}
                    </div>

                    {status.isDownloadable ? (
                      <a
                        href={card.official_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          window.gtag?.("event", "admit_card_download", {
                            card_id: card.id,
                            card_title: card.title,
                          })
                        }
                        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#1A56DB] px-4 font-heading text-sm font-bold text-white transition hover:bg-[#1749ba]"
                      >
                        <Download className="h-4 w-4" /> Download Now
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="mt-4 inline-flex h-10 w-full cursor-not-allowed items-center justify-center rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] font-heading text-sm font-bold text-[#64748B]"
                      >
                        {card.official_link
                          ? "Download expired"
                          : "Link coming soon"}
                      </button>
                    )}
                  </Motion.article>
                );
              })}

            {showPlaceholderCard && (
              <div
                style={{
                  border: "2px dashed #E2E8F0",
                  borderRadius: "14px",
                  padding: "40px 20px",
                  textAlign: "center",
                  color: "#94A3B8",
                  fontSize: "13px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
                className="hidden xl:flex xl:min-h-[240px]"
              >
                <span style={{ fontSize: "28px" }}>📬</span>
                <span style={{ fontWeight: 600, color: "#64748B" }}>
                  More coming soon
                </span>
                <span>New admit cards appear here as they are released</span>
              </div>
            )}
          </Motion.div>
        </div>
      </section>

      <section className="px-5 pb-12 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-[14px] border border-[#BFDBFE] bg-[#EFF6FF] p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#0F172A]">
                  Trusted updates
                </h2>
                <p className="mt-1 text-sm leading-6 text-[#475569]">
                  Always verify roll number, exam date, venue, and reporting
                  time from the official website before downloading.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdmitCards;
