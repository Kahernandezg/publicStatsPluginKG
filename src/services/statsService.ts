import { MIN_YEAR } from '../constants.js';
import { translate } from '../i18n.js';
import {
  ACCEPTANCE_PUBLICATIONS,
  ARTICLES,
  AUTHORS,
  AUTHORS_BY_COUNTRY_COUNTS,
  AUTHORS_BY_INSTITUTION_COUNTS,
  CITATIONS_BY_COUNTRY,
  CITING_INSTITUTIONS,
  CITING_JOURNALS,
  COUNTRY_USAGE_DATA,
  EDITORIAL_MONTHLY,
  FIRST_DECISIONS,
  ISSUES,
  REVIEWERS,
  REVIEWERS_BY_COUNTRY_COUNTS,
  REVIEWERS_BY_INSTITUTION_COUNTS,
  SECTIONS,
} from '../data/mockJournalData.js';

const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const LANGUAGE_NAMES: Record<string, Record<string, string>> = {
  en: { en: 'English', es: 'Inglés', ca: 'Anglès' },
  es: { en: 'Spanish', es: 'Español', ca: 'Espanyol' },
  ca: { en: 'Catalan', es: 'Catalán', ca: 'Català' },
  pt: { en: 'Portuguese', es: 'Portugués', ca: 'Portuguès' },
  fr: { en: 'French', es: 'Francés', ca: 'Francès' },
};

function getLanguageName(code: string, locale: string): string {
  return LANGUAGE_NAMES[code]?.[locale] ?? LANGUAGE_NAMES[code]?.en ?? code.toUpperCase();
}

function getAvailableYearsAsc(): number[] {
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = MIN_YEAR; y <= currentYear; y++) {
    years.push(y);
  }
  return years;
}

/**
 * Deterministic seasonal curve so monthly downloads & views add up cleanly
 * to each year's totals while looking realistic across academic semesters.
 */
function distributeYearMonthly(annualTotal: number, year: number, maxMonth: number): number[] {
  const weights = [0.075, 0.082, 0.095, 0.088, 0.092, 0.085, 0.068, 0.058, 0.092, 0.102, 0.096, 0.067];
  const slice = weights.slice(0, maxMonth);
  const weightSum = slice.reduce((a, b) => a + b, 0) || 1;
  const result: number[] = [];
  let allocated = 0;

  for (let i = 0; i < maxMonth; i++) {
    const jitter = 1 + (((year * 17 + i * 13) % 7) - 3) * 0.015;
    if (i === maxMonth - 1) {
      result.push(Math.max(0, annualTotal - allocated));
    } else {
      const val = Math.round((annualTotal * (slice[i] / weightSum)) * jitter);
      result.push(Math.max(0, val));
      allocated += val;
    }
  }
  return result;
}

function getAnnualUsageTotals(year: number): { downloads: number; views: number } {
  let downloads = 0;
  let views = 0;
  for (const article of ARTICLES) {
    downloads += article.downloadsByYear[year] ?? 0;
    views += article.viewsByYear[year] ?? 0;
  }
  // Baseline archival traffic for pre-2017 years so 2015-2016 aren't empty
  if (downloads === 0 && views === 0) {
    downloads = 1240 + (year - MIN_YEAR) * 480;
    views = 2180 + (year - MIN_YEAR) * 760;
  }
  return { downloads, views };
}

export function getPublishedIssues() {
  return ISSUES.map((issue) => ({
    id: issue.id,
    label: issue.label,
  }));
}

export function getIssueById(id: number) {
  return ISSUES.find((i) => i.id === id) || null;
}

export function getArticleById(id: number) {
  return ARTICLES.find((a) => a.submissionId === id) || null;
}

export function getMonthlyStats(year: string | null) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const targetYears = year ? [parseInt(year, 10)] : getAvailableYearsAsc();
  const rows: Array<{
    month: string;
    downloads: { label: string; value: number };
    views: { label: string; value: number };
    total: number;
  }> = [];

  for (const y of targetYears) {
    if (Number.isNaN(y) || y < MIN_YEAR || y > currentYear) continue;
    const maxMonth = y === currentYear ? currentMonth : 12;
    const { downloads: annualDl, views: annualVw } = getAnnualUsageTotals(y);
    const dlMonths = distributeYearMonthly(annualDl, y, maxMonth);
    const vwMonths = distributeYearMonthly(annualVw, y + 3, maxMonth);

    for (let m = 1; m <= maxMonth; m++) {
      const monthKey = `${y}-${String(m).padStart(2, '0')}`;
      const label = `${MONTH_ABBR[m - 1]} ${y}`;
      const dl = dlMonths[m - 1] ?? 0;
      const vw = vwMonths[m - 1] ?? 0;
      rows.push({
        month: monthKey,
        downloads: { label, value: dl },
        views: { label, value: vw },
        total: dl + vw,
      });
    }
  }

  return rows;
}

export function getAnnualStats() {
  return getAvailableYearsAsc().map((year) => {
    const { downloads, views } = getAnnualUsageTotals(year);
    return {
      year: String(year),
      downloads,
      views,
      total: downloads + views,
    };
  });
}

export function getCountryStatistics() {
  return [...COUNTRY_USAGE_DATA].sort((a, b) => b.total_access - a.total_access);
}

export function getTopDownloadedArticles(year: string | null, limit = 20) {
  const y = year ? parseInt(year, 10) : null;
  return ARTICLES.map((a) => {
    const downloads = y
      ? a.downloadsByYear[y] ?? 0
      : Object.values(a.downloadsByYear).reduce((sum, v) => sum + v, 0);
    return {
      submissionId: a.submissionId,
      title: a.title,
      authors: a.authors,
      downloads,
      datePublished: a.datePublished,
      urlPublished: a.urlPublished,
    };
  })
    .filter((a) => a.downloads > 0)
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, limit);
}

export function getTopViewedArticles(year: string | null, limit = 20) {
  const y = year ? parseInt(year, 10) : null;
  return ARTICLES.map((a) => {
    const views = y
      ? a.viewsByYear[y] ?? 0
      : Object.values(a.viewsByYear).reduce((sum, v) => sum + v, 0);
    return {
      submissionId: a.submissionId,
      title: a.title,
      authors: a.authors,
      views,
      datePublished: a.datePublished,
      urlPublished: a.urlPublished,
    };
  })
    .filter((a) => a.views > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);
}

export function getRecentTopDownloadedArticles(limit = 20) {
  return ARTICLES.map((a) => ({
    submissionId: a.submissionId,
    title: a.title,
    authors: a.authors,
    downloads: a.recentDownloads,
    datePublished: a.datePublished,
    urlPublished: a.urlPublished,
  }))
    .filter((a) => a.downloads > 0)
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, limit);
}

export function getRecentTopViewedArticles(limit = 20) {
  return ARTICLES.map((a) => ({
    submissionId: a.submissionId,
    title: a.title,
    authors: a.authors,
    views: a.recentViews,
    datePublished: a.datePublished,
    urlPublished: a.urlPublished,
  }))
    .filter((a) => a.views > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);
}

export function getIssueStats(year: string | null) {
  const y = year ? parseInt(year, 10) : null;
  return ISSUES.map((issue) => {
    const issueArticles = ARTICLES.filter((a) => a.issueId === issue.id);
    let downloads = 0;
    let views = 0;
    for (const a of issueArticles) {
      downloads += y
        ? a.downloadsByYear[y] ?? 0
        : Object.values(a.downloadsByYear).reduce((s, v) => s + v, 0);
      views += y
        ? a.viewsByYear[y] ?? 0
        : Object.values(a.viewsByYear).reduce((s, v) => s + v, 0);
    }
    return {
      issueId: issue.id,
      issueTitle: issue.title,
      downloads,
      views,
      total: downloads + views,
      articleCount: issueArticles.length,
      urlPublished: issue.urlPublished,
    };
  })
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function getSectionStats(year: string | null) {
  const y = year ? parseInt(year, 10) : null;
  return SECTIONS.map((section) => {
    const secArticles = ARTICLES.filter((a) => a.sectionId === section.id);
    let downloads = 0;
    let views = 0;
    for (const a of secArticles) {
      downloads += y
        ? a.downloadsByYear[y] ?? 0
        : Object.values(a.downloadsByYear).reduce((s, v) => s + v, 0);
      views += y
        ? a.viewsByYear[y] ?? 0
        : Object.values(a.viewsByYear).reduce((s, v) => s + v, 0);
    }
    return {
      sectionId: section.id,
      sectionTitle: section.title,
      downloads,
      views,
      total: downloads + views,
      articleCount: secArticles.length,
    };
  })
    .filter((row) => row.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function getLanguageStats(issueId: number | null, locale: string) {
  const filtered = issueId ? ARTICLES.filter((a) => a.issueId === issueId) : ARTICLES;
  const counts = new Map<string, number>();
  for (const a of filtered) {
    counts.set(a.languageCode, (counts.get(a.languageCode) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([code, count]) => ({
      code,
      name: getLanguageName(code, locale),
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export function getLanguageTrends(locale: string) {
  const years = Array.from(new Set(ARTICLES.map((a) => a.year))).sort((a, b) => a - b);
  const langTotals = new Map<string, number>();
  for (const a of ARTICLES) {
    langTotals.set(a.languageCode, (langTotals.get(a.languageCode) ?? 0) + 1);
  }
  const orderedCodes = Array.from(langTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([code]) => code);

  const series = orderedCodes.map((code) => ({
    code,
    name: getLanguageName(code, locale),
    data: years.map((y) => ARTICLES.filter((a) => a.languageCode === code && a.year === y).length),
  }));

  return {
    labels: years.map(String),
    series,
  };
}

export function getEditorialStats(year: string | null) {
  const y = year ? parseInt(year, 10) : null;
  const filtered = y ? EDITORIAL_MONTHLY.filter((r) => r.year === y) : EDITORIAL_MONTHLY;

  return filtered.map((r) => ({
    month: `${r.year}-${String(r.month).padStart(2, '0')}`,
    label: `${MONTH_ABBR[r.month - 1]} ${r.year}`,
    received: r.received,
    declined: r.declined,
    published: r.published,
    inProcess: r.inProcess,
  }));
}

export function getEditorialAnnualStats() {
  const byYear = new Map<number, { received: number; declined: number; published: number; inProcess: number }>();
  for (const r of EDITORIAL_MONTHLY) {
    const acc = byYear.get(r.year) ?? { received: 0, declined: 0, published: 0, inProcess: 0 };
    acc.received += r.received;
    acc.declined += r.declined;
    acc.published += r.published;
    acc.inProcess += r.inProcess;
    byYear.set(r.year, acc);
  }

  return Array.from(byYear.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, acc]) => ({
      year: String(year),
      label: String(year),
      received: acc.received,
      declined: acc.declined,
      published: acc.published,
      inProcess: acc.inProcess,
      rejectionRate: acc.received > 0 ? Number(((acc.declined / acc.received) * 100).toFixed(1)) : 0,
    }));
}

export function getAuthorsByCountry() {
  return [...AUTHORS_BY_COUNTRY_COUNTS].sort((a, b) => b.total_count - a.total_count);
}

export function getAuthorsByInstitution() {
  return [...AUTHORS_BY_INSTITUTION_COUNTS].sort((a, b) => b.total_count - a.total_count);
}

export function getReviewersByCountry() {
  return [...REVIEWERS_BY_COUNTRY_COUNTS].sort((a, b) => b.total_count - a.total_count);
}

export function getReviewersByInstitution() {
  return [...REVIEWERS_BY_INSTITUTION_COUNTS].sort((a, b) => b.total_count - a.total_count);
}

export function getReviewerList(year: number | null) {
  const list = year ? REVIEWERS.filter((r) => r.yearsActive.includes(year)) : REVIEWERS;
  return list
    .map((r) => ({
      fullName: r.fullName,
      affiliation: r.affiliation,
      country: r.countryName,
    }))
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
}

export function getFirstDecisionStats(year: string | null, locale: string) {
  const y = year ? parseInt(year, 10) : null;
  const rows = y ? FIRST_DECISIONS.filter((d) => d.year === y) : FIRST_DECISIONS;
  const reviewed = rows.filter((d) => d.has_review);

  const avgReviewed = reviewed.length
    ? Number((reviewed.reduce((s, d) => s + d.days_to_decision, 0) / reviewed.length).toFixed(1))
    : 0;
  const avgAll = rows.length
    ? Number((rows.reduce((s, d) => s + d.days_to_decision, 0) / rows.length).toFixed(1))
    : 0;

  const decisionLabels: Record<'accept' | 'revisions' | 'decline', string> = {
    accept: translate(locale, 'plugins.generic.publicStats.decision.accept', 'Accept'),
    revisions: translate(locale, 'plugins.generic.publicStats.decision.revisions', 'Revisions Required'),
    decline: translate(locale, 'plugins.generic.publicStats.decision.decline', 'Decline'),
  };

  return {
    average_days_reviewed: avgReviewed,
    average_days_all: avgAll,
    count_reviewed: reviewed.length,
    count_all: rows.length,
    decisions: rows.map((d) => ({
      submission_id: d.submission_id,
      date_submitted: d.date_submitted,
      date_decided: d.date_decided,
      days_to_decision: d.days_to_decision,
      decision_type: decisionLabels[d.decision_key],
      recommendation: decisionLabels[d.decision_key],
      has_review: d.has_review,
    })),
  };
}

export function getAcceptancePublicationStats(year: string | null) {
  const y = year ? parseInt(year, 10) : null;
  const rows = y ? ACCEPTANCE_PUBLICATIONS.filter((p) => p.year === y) : ACCEPTANCE_PUBLICATIONS;
  const reviewed = rows.filter((p) => p.has_review);

  const avgReviewed = reviewed.length
    ? Number((reviewed.reduce((s, p) => s + p.days_to_publication, 0) / reviewed.length).toFixed(1))
    : 0;
  const avgAll = rows.length
    ? Number((rows.reduce((s, p) => s + p.days_to_publication, 0) / rows.length).toFixed(1))
    : 0;

  return {
    average_days_reviewed: avgReviewed,
    average_days_all: avgAll,
    count_reviewed: reviewed.length,
    count_all: rows.length,
    publications: rows.map((p) => ({
      submission_id: p.submission_id,
      date_submitted: p.date_submitted,
      date_published: p.date_published,
      days_to_publication: p.days_to_publication,
      has_review: p.has_review,
    })),
  };
}

export function getAuthorsList(minPublications = 1) {
  return AUTHORS.map((author) => {
    const pubCount = ARTICLES.filter((a) => a.authorKeys.includes(author.key)).length;
    return {
      key: author.key,
      ids: author.ids,
      name: author.fullName,
      affiliation: author.affiliation,
      orcid: author.orcid,
      publicationCount: pubCount,
    };
  })
    .filter((a) => a.publicationCount >= minPublications)
    .sort((a, b) => b.publicationCount - a.publicationCount || a.name.localeCompare(b.name));
}

export function getAuthorStats(authorKey: string, year: string | null) {
  const author = AUTHORS.find((a) => a.key === authorKey);
  if (!author) return null;

  const y = year ? parseInt(year, 10) : null;
  const authorArticles = ARTICLES.filter((a) => a.authorKeys.includes(authorKey));
  const filteredArticles = y ? authorArticles.filter((a) => a.year === y) : authorArticles;

  let totalDownloads = 0;
  let totalViews = 0;

  const mappedArticles = filteredArticles.map((a) => {
    const downloads = y
      ? a.downloadsByYear[y] ?? 0
      : Object.values(a.downloadsByYear).reduce((s, v) => s + v, 0);
    const views = y
      ? a.viewsByYear[y] ?? 0
      : Object.values(a.viewsByYear).reduce((s, v) => s + v, 0);
    totalDownloads += downloads;
    totalViews += views;
    return {
      submissionId: a.submissionId,
      title: a.title,
      authors: a.authors,
      datePublished: a.datePublished,
      downloads,
      views,
      total: downloads + views,
      urlPublished: a.urlPublished,
      section: a.sectionTitle,
    };
  });

  const totalArticles = mappedArticles.length;
  const avgDownloadsPerArticle = totalArticles > 0 ? Number((totalDownloads / totalArticles).toFixed(1)) : 0;
  const avgViewsPerArticle = totalArticles > 0 ? Number((totalViews / totalArticles).toFixed(1)) : 0;

  const temporalMap = new Map<number, number>();
  for (const a of authorArticles) {
    temporalMap.set(a.year, (temporalMap.get(a.year) ?? 0) + 1);
  }
  const temporal = Array.from(temporalMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([yr, count]) => ({ year: String(yr), count }));

  const coAuthorCounts = new Map<string, number>();
  for (const a of filteredArticles) {
    for (const k of a.authorKeys) {
      if (k !== authorKey) {
        coAuthorCounts.set(k, (coAuthorCounts.get(k) ?? 0) + 1);
      }
    }
  }
  const coAuthors = Array.from(coAuthorCounts.entries())
    .map(([k, collaborations]) => {
      const peer = AUTHORS.find((au) => au.key === k);
      return {
        name: peer?.fullName ?? k,
        affiliation: peer?.affiliation ?? '',
        collaborations,
      };
    })
    .sort((a, b) => b.collaborations - a.collaborations);

  const sectionCounts = new Map<number, { sectionId: number; sectionTitle: string; count: number }>();
  for (const a of filteredArticles) {
    const existing = sectionCounts.get(a.sectionId);
    if (existing) {
      existing.count += 1;
    } else {
      sectionCounts.set(a.sectionId, { sectionId: a.sectionId, sectionTitle: a.sectionTitle, count: 1 });
    }
  }

  return {
    author: {
      id: author.ids[0],
      fullName: author.fullName,
      affiliation: author.affiliation,
      country: author.countryName,
      orcid: author.orcid,
    },
    summary: {
      totalArticles,
      totalDownloads,
      totalViews,
      avgDownloadsPerArticle,
      avgViewsPerArticle,
      totalAccesses: totalDownloads + totalViews,
    },
    articles: mappedArticles.sort((a, b) => b.total - a.total),
    temporal,
    coAuthors,
    sections: Array.from(sectionCounts.values()),
  };
}

export function getTopCitedArticles(limit = 20, year: string | null = null) {
  const y = year ? parseInt(year, 10) : null;
  const articles = ARTICLES.map((a) => {
    const citations = y
      ? a.citationsByYear[y] ?? 0
      : Object.values(a.citationsByYear).reduce((s, v) => s + v, 0);
    return {
      submissionId: a.submissionId,
      title: a.title,
      authors: a.authors,
      year: a.year,
      citations,
      urlPublished: a.urlPublished,
    };
  })
    .filter((a) => a.citations > 0)
    .sort((a, b) => b.citations - a.citations)
    .slice(0, limit);

  return {
    is_computing: false,
    articles,
  };
}

export function getCitationEvolution() {
  const byYear = new Map<number, number>();
  for (const a of ARTICLES) {
    for (const [yStr, count] of Object.entries(a.citationsByYear)) {
      const y = Number(yStr);
      byYear.set(y, (byYear.get(y) ?? 0) + count);
    }
  }
  const data = Array.from(byYear.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([y, citations]) => ({ year: String(y), citations }));

  return {
    is_computing: false,
    data,
  };
}

export function getOpenAccessStats() {
  const byType = {
    diamond: 0,
    gold: 0,
    hybrid: 0,
    green: 0,
    bronze: 0,
    closed: 0,
    unknown: 0,
  };

  for (const a of ARTICLES) {
    byType[a.oaType] = (byType[a.oaType] ?? 0) + 1;
  }

  const total = ARTICLES.length;
  const openAccess = total - byType.closed - byType.unknown;

  return {
    is_computing: false,
    total,
    open_access: openAccess,
    by_type: byType,
  };
}

export function getThematicProfile() {
  const counts = new Map<string, number>();
  for (const a of ARTICLES) {
    for (const topic of a.topics) {
      counts.set(topic, (counts.get(topic) ?? 0) + 1);
    }
  }
  const topics = Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return {
    is_computing: false,
    topics,
    total_articles: ARTICLES.length,
  };
}

export function getCitationsByCountry() {
  return [...CITATIONS_BY_COUNTRY].sort((a, b) => b.citations_count - a.citations_count);
}

export function getCitingJournals() {
  const years = new Set<number>();
  for (const j of CITING_JOURNALS) {
    for (const yKey of Object.keys(j.citations_by_year)) {
      years.add(Number(yKey));
    }
  }
  return {
    is_computing: false,
    journals: CITING_JOURNALS,
    available_years: Array.from(years).sort((a, b) => b - a),
  };
}

export function getCitingInstitutions() {
  return {
    is_computing: false,
    institutions: CITING_INSTITUTIONS,
  };
}

export function getArticleTimeline(submissionId: number) {
  const article = getArticleById(submissionId);
  if (!article) return null;
  const countsByYear = Object.entries(article.citationsByYear)
    .map(([yr, cited_by_count]) => ({ year: Number(yr), cited_by_count }))
    .sort((a, b) => b.year - a.year);
  const totalCitations = countsByYear.reduce((s, c) => s + c.cited_by_count, 0);
  return {
    timeline: countsByYear,
    total_citations: totalCitations,
    fwci: Number((1.15 + (submissionId % 15) * 0.08).toFixed(2)),
  };
}
