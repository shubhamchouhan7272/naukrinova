import React, { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion as Motion } from "framer-motion";
import {
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  Layers,
  Search,
  Share2,
} from "lucide-react";
import { resultsAPI } from "../services/api";
import { formatDate } from "../utils/jobData";

const inferCategory = (title = "") => {
  const name = title.toLowerCase();

  if (name.includes("ssc")) return "SSC";
  if (name.includes("railway") || name.includes("rrb")) return "Railway";
  if (name.includes("police")) return "Police";
  if (name.includes("upsc") || name.includes("uppsc")) return "UPSC";
  if (name.includes("rpsc") || name.includes("psc")) return "State PSC";
  if (name.includes("bank") || name.includes("ibps") || name.includes("sbi")) {
    return "Banking";
  }
  if (name.includes("army") || name.includes("navy") || name.includes("defence")) {
    return "Defence";
  }

  return "General";
};

const getResultCategory = (result) =>
  result.category || inferCategory(result.title);

const getResultStatus = (result) => {
  const map = {
    declared: { label: "Declared", bg: "#DCFCE7", color: "#15803D" },
    merit_list: { label: "Merit List", bg: "#DBEAFE", color: "#1D4ED8" },
    cutoff: { label: "Cut Off", bg: "#F3E8FF", color: "#6D28D9" },
    scorecard: { label: "Scorecard", bg: "#FEF3C7", color: "#92400E" },
    expected: { label: "Expected", bg: "#F1F5F9", color: "#64748B" },
  };

  return map[result.result_type || result.status] || map.declared;
};

const Results = () => {
  const [results, setResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await resultsAPI.getAllResults();
        setResults(response.data);
      } catch (err) {
        console.error("Error fetching results:", err);
        setError("Failed to load results. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, []);

  const categories = useMemo(
    () => [
      { name: "All", count: results.length },
      ...Object.entries(
        results.reduce((acc, result) => {
          const category = getResultCategory(result);
          acc[category] = (acc[category] || 0) + 1;
          return acc;
        }, {}),
      ).map(([name, count]) => ({ name, count })),
    ],
    [results],
  );

  const filteredResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return results.filter((result) => {
      const category = getResultCategory(result);
      const matchesCategory = activeFilter === "All" || category === activeFilter;
      const matchesSearch =
        !query ||
        result.title.toLowerCase().includes(query) ||
        (result.organization || "").toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeFilter, results, searchQuery]);

  const declaredCount = useMemo(
    () =>
      results.filter(
        (result) =>
          (result.status || result.result_type || "").toLowerCase() === "declared",
      ).length,
    [results],
  );

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFF" }}>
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
                name: "Results",
                item: "https://naukrinova.com/results",
              },
            ],
          })}
        </script>
      </Helmet>

      <Motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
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
            LATEST RESULTS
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
            Exam Results
          </h1>

          <p
            style={{
              fontSize: "15px",
              color: "rgba(255,255,255,0.6)",
              marginBottom: "24px",
              maxWidth: "620px",
            }}
          >
            Check declared results, merit lists, scorecards and cut offs, all in
            one place.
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
            <Search size={18} color="#94A3B8" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search exam results..."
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
                type="button"
                onClick={() => setActiveFilter(cat.name)}
                style={{
                  padding: "5px 14px",
                  borderRadius: "20px",
                  border:
                    activeFilter === cat.name
                      ? "none"
                      : "1px solid rgba(255,255,255,0.25)",
                  background:
                    activeFilter === cat.name
                      ? "#1A56DB"
                      : "rgba(255,255,255,0.08)",
                  color:
                    activeFilter === cat.name
                      ? "#fff"
                      : "rgba(255,255,255,0.75)",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "DM Sans, sans-serif",
                  transition: "all 0.15s",
                }}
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
            minWidth: "200px",
            flexShrink: 0,
          }}
        >
          {[
            {
              icon: <FileText size={16} color="#34D399" aria-hidden="true" />,
              value: results.length,
              label: "Total Results",
            },
            {
              icon: <CheckCircle2 size={16} color="#34D399" aria-hidden="true" />,
              value: declaredCount,
              label: "Declared",
            },
            {
              icon: <Layers size={16} color="#34D399" aria-hidden="true" />,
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

      <div
        style={{
          padding: "10px min(60px, 5vw)",
          fontSize: "13px",
          color: "#64748B",
          borderBottom: "1px solid #F1F5F9",
          background: "#FFFFFF",
        }}
      >
        <a href="/" style={{ color: "#1A56DB", textDecoration: "none" }}>
          Home
        </a>
        {" > "}
        <span>Results</span>
      </div>

      <div
        style={{
          padding: "20px min(60px, 5vw) 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <p style={{ fontSize: "13px", color: "#64748B", margin: 0 }}>
            {filteredResults.length} results found
          </p>
          <h2
            style={{
              fontSize: "22px",
              fontWeight: 800,
              fontFamily: "Sora, sans-serif",
              color: "#0F172A",
              margin: "4px 0 0",
            }}
          >
            Latest Results
          </h2>
        </div>
      </div>

      <Motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "16px",
          padding: "16px min(60px, 5vw) 48px",
        }}
      >
        {isLoading &&
          Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              style={{
                minHeight: "214px",
                background: "#fff",
                border: "1.5px solid #E2E8F0",
                borderRadius: "14px",
                padding: "20px",
              }}
            >
              <div
                style={{
                  height: "42px",
                  width: "42px",
                  borderRadius: "10px",
                  background: "#E2E8F0",
                  marginBottom: "18px",
                }}
              />
              <div
                style={{
                  height: "16px",
                  width: "72%",
                  borderRadius: "8px",
                  background: "#E2E8F0",
                  marginBottom: "10px",
                }}
              />
              <div
                style={{
                  height: "12px",
                  width: "52%",
                  borderRadius: "8px",
                  background: "#F1F5F9",
                  marginBottom: "28px",
                }}
              />
              <div
                style={{
                  height: "36px",
                  width: "100%",
                  borderRadius: "8px",
                  background: "#E2E8F0",
                }}
              />
            </div>
          ))}

        {!isLoading && error && (
          <div
            style={{
              gridColumn: "1 / -1",
              background: "#FEF2F2",
              border: "1px solid #FECACA",
              borderRadius: "14px",
              padding: "32px 20px",
              textAlign: "center",
              color: "#B91C1C",
              fontSize: "14px",
              fontWeight: 700,
            }}
          >
            {error}
          </div>
        )}

        {!isLoading &&
          !error &&
          filteredResults.map((result) => {
            const category = getResultCategory(result);
            const status = getResultStatus(result);
            const officialLink = result.official_link || result.pdf_link || "#";
            const shareText = encodeURIComponent(
              `${result.title} - Result Declared!\nReleased: ${formatDate(
                result.release_date,
              )}\nhttps://naukrinova.com/results`,
            );

            return (
              <div
              key={result.id}
                style={{
                  background: "#fff",
                  border: "1.5px solid #E2E8F0",
                  borderRadius: "14px",
                  padding: "20px",
                  transition: "all 0.2s",
                  cursor: "default",
                  position: "relative",
                  minHeight: "224px",
                  display: "flex",
                  flexDirection: "column",
                }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.borderColor = "#1A56DB";
                  event.currentTarget.style.boxShadow =
                    "0 4px 20px rgba(26,86,219,0.1)";
                  event.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.borderColor = "#E2E8F0";
                  event.currentTarget.style.boxShadow = "none";
                  event.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "12px",
                    marginBottom: "12px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div
                      style={{
                        width: "42px",
                        height: "42px",
                        borderRadius: "10px",
                        background: "#F1F5F9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <FileText size={21} color="#1A56DB" aria-hidden="true" />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "#64748B",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                        }}
                      >
                        {category}
                      </div>
                      <div style={{ fontSize: "11px", color: "#94A3B8" }}>
                        {result.organization || "Official update"}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span
                      style={{
                        fontSize: "10px",
                        fontWeight: 700,
                        padding: "3px 9px",
                        borderRadius: "20px",
                        background: status.bg,
                        color: status.color,
                        fontFamily: "Sora, sans-serif",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {status.label}
                    </span>

                    <a
                      href={`https://wa.me/?text=${shareText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "8px",
                        background: "#F1F5F9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        textDecoration: "none",
                        flexShrink: 0,
                      }}
                      title="Share on WhatsApp"
                      aria-label={`Share ${result.title}`}
                    >
                      <Share2 size={14} color="#1A56DB" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <h3
                  style={{
                    fontSize: "15px",
                    fontWeight: 700,
                    color: "#0F172A",
                    fontFamily: "Sora, sans-serif",
                    margin: "0 0 10px",
                    lineHeight: 1.35,
                  }}
                >
                  {result.title}
                </h3>

                <div
                  style={{
                    display: "flex",
                    gap: "14px",
                    marginBottom: "14px",
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontSize: "12px",
                      color: "#64748B",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <CalendarDays size={14} color="#64748B" aria-hidden="true" />
                    Released: {formatDate(result.release_date)}
                  </span>
                  {result.total_posts && (
                    <span
                      style={{
                        fontSize: "12px",
                        color: "#64748B",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <Briefcase size={14} color="#64748B" aria-hidden="true" />
                      {result.total_posts} Posts
                    </span>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    borderTop: "1px solid #F1F5F9",
                    paddingTop: "12px",
                    marginTop: "auto",
                  }}
                >
                  <a
                    href={officialLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      window.gtag?.("event", "result_check", {
                        result_id: result.id,
                        result_title: result.title,
                      })
                    }
                    style={{
                      flex: 1,
                      padding: "9px 0",
                      textAlign: "center",
                      background: "#1A56DB",
                      color: "#fff",
                      borderRadius: "8px",
                      fontSize: "13px",
                      fontWeight: 600,
                      textDecoration: "none",
                      fontFamily: "DM Sans, sans-serif",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    <ExternalLink size={14} color="#FFFFFF" aria-hidden="true" />
                    Check Result
                  </a>
                  {result.cutoff_link && (
                    <a
                      href={result.cutoff_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: "9px 14px",
                        textAlign: "center",
                        background: "#F1F5F9",
                        color: "#1A56DB",
                        borderRadius: "8px",
                        fontSize: "13px",
                        fontWeight: 600,
                        textDecoration: "none",
                        fontFamily: "DM Sans, sans-serif",
                      }}
                    >
                      Cut Off
                    </a>
                  )}
                </div>
              </div>
            );
          })}

        {!isLoading && !error && filteredResults.length === 0 && (
          <div
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: "60px 20px",
              color: "#94A3B8",
              background: "#FFFFFF",
              borderRadius: "14px",
              border: "1.5px dashed #E2E8F0",
            }}
          >
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>
              <FileText size={48} color="#94A3B8" aria-hidden="true" />
            </div>
            <p
              style={{
                fontSize: "16px",
                fontWeight: 600,
                color: "#64748B",
                margin: "0 0 8px",
              }}
            >
              No results found for "{activeFilter}"
            </p>
            <p style={{ fontSize: "14px", margin: "0 0 16px" }}>
              Check back soon or browse all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter("All");
                setSearchQuery("");
              }}
              style={{
                padding: "8px 20px",
                background: "#1A56DB",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Show all results
            </button>
          </div>
        )}
      </Motion.div>
    </div>
  );
};

export default Results;
