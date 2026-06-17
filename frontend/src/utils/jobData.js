export const logoMap = {
  UPSC: "/logos/upsc.svg",
  SSC: "/logos/ssc.svg",
  Banking: "/logos/bank.svg",
  Railway: "/logos/railway.svg",
  Defence: "/logos/defence.svg",
  "State PSC": "/logos/gov.svg",
  Police: "/logos/police.svg",
  Teaching: "/logos/teaching.svg",
};

export const getLogoSrc = (category) => logoMap[category] || "/logos/gov.svg";

export const formatDate = (value, fallback = "Not announced") => {
  if (!value) return fallback;

  const stringValue = String(value);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(stringValue)
    ? new Date(`${stringValue}T00:00:00`)
    : new Date(stringValue);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

const parseVacancyCount = (value) => {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;

  const match = String(value).match(/[\d,]+/);
  if (!match) return null;

  const count = Number(match[0].replace(/,/g, ""));
  return Number.isFinite(count) ? count : null;
};

export const mapJobFromApi = (job) => ({
  id: job.id,
  slug: job.slug,
  title: job.title,
  category: job.department,
  sector: job.sector || job.department,
  location: job.location,
  qualification: job.qualification_display || job.qualification,
  qualificationValue: job.qualification,
  date: formatDate(job.last_date),
  rawDate: job.last_date,
  last_date: job.last_date,
  vacancies: parseVacancyCount(job.vacancies ?? job.total_posts),
  apply_link: job.apply_link,
  official_link: job.official_link || job.apply_link,
  summary: job.summary,
  organization_name: job.organization_name,
  advertisement_number: job.advertisement_number,
  total_posts: job.total_posts,
  application_start_date: formatDate(job.application_start_date, ""),
  fee_payment_last_date: formatDate(job.fee_payment_last_date, ""),
  exam_date: formatDate(job.exam_date, ""),
  admit_card_date: formatDate(job.admit_card_date, ""),
  result_date: formatDate(job.result_date, ""),
  interview_date: formatDate(job.interview_date, ""),
  document_verification_date: formatDate(job.document_verification_date, ""),
  application_fee: job.application_fee,
  age_limit: job.age_limit,
  vacancy_details: job.vacancy_details,
  vacancy_visible_columns: Array.isArray(job.vacancy_visible_columns)
    ? job.vacancy_visible_columns
    : [],
  educational_qualification: job.educational_qualification,
  physical_standard: job.physical_standard,
  physical_efficiency_test: job.physical_efficiency_test,
  vacancy_table: Array.isArray(job.vacancy_table) ? job.vacancy_table : [],
  physical_standard_table: Array.isArray(job.physical_standard_table)
    ? job.physical_standard_table
    : [],
  physical_efficiency_table: Array.isArray(job.physical_efficiency_table)
    ? job.physical_efficiency_table
    : [],
  how_to_apply: job.how_to_apply,
  selection_process: job.selection_process,
  official_website: job.official_website,
  notification_url: job.notification_url,
  notification_pdf_url: job.notification_source_url || job.notification_pdf_url,
  short_notification_url: job.short_notification_url,
  job_banner_url: job.job_banner_url,
  badge: job.badge,
  created_at: job.created_at,
});
