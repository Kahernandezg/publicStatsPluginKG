import {
  getAcceptancePublicationStats,
  getAnnualStats,
  getAuthorsByCountry,
  getAuthorsByInstitution,
  getCitationEvolution,
  getCitationsByCountry,
  getCitingInstitutions,
  getCitingJournals,
  getCountryStatistics,
  getEditorialAnnualStats,
  getEditorialStats,
  getFirstDecisionStats,
  getIssueStats,
  getLanguageStats,
  getLanguageTrends,
  getMonthlyStats,
  getOpenAccessStats,
  getRecentTopDownloadedArticles,
  getRecentTopViewedArticles,
  getReviewerList,
  getReviewersByCountry,
  getReviewersByInstitution,
  getSectionStats,
  getThematicProfile,
  getTopCitedArticles,
  getTopDownloadedArticles,
  getTopViewedArticles,
} from './statsService.js';
import {
  getBibliometricNotebookReport,
  getJournalAuthorsByCountry,
  getJournalAuthorsByInstitution,
  getJournalCitationEvolution,
  getJournalCitationsByCountry,
  getJournalCitingInstitutions,
  getJournalCitingJournals,
  getJournalLanguageStats,
  getJournalLanguageTrends,
  getJournalOpenAccessStats,
  getJournalThematicProfile,
  getJournalTopCitedArticles,
} from './openAlexClient.js';

export interface CsvPayload {
  filename: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Prevent Excel CSV formula injection while leaving numeric values untouched.
 */
function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  let safe = str;
  if (safe !== '' && Number.isNaN(Number(safe)) && '=+-@\t\r'.includes(safe[0])) {
    safe = `'${safe}`;
  }
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function serializeCsv(payload: CsvPayload): string {
  const lines: string[] = [];
  lines.push(payload.headers.map(escapeCsvCell).join(','));
  for (const row of payload.rows) {
    lines.push(row.map(escapeCsvCell).join(','));
  }
  // UTF-8 BOM for Excel compatibility
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

function normalizeYearFilter(yearFilter: string | null): string {
  if (!yearFilter || yearFilter === 'all') return 'all';
  if (/^\d{4}$/.test(yearFilter)) {
    const y = Number(yearFilter);
    if (y >= 1900 && y <= new Date().getFullYear() + 1) {
      return yearFilter;
    }
  }
  return 'all';
}

function resolveCitationCount(
  entity: { citations?: number; citations_by_year?: Record<string, number> },
  filter: string,
): number {
  if (filter !== 'all') {
    const byYear = entity.citations_by_year || {};
    return Number(byYear[filter] ?? 0);
  }
  if (typeof entity.citations === 'number') return entity.citations;
  return Object.values(entity.citations_by_year || {}).reduce((a, b) => a + b, 0);
}

export function exportMonthly(year: string | null): CsvPayload {
  const data = getMonthlyStats(year);
  return {
    filename: `monthly_stats_${year ?? 'all'}_${todayIso()}.csv`,
    headers: ['Month', 'Month Label', 'Downloads', 'Views', 'Total'],
    rows: data.map((item) => [
      item.month,
      item.downloads.label,
      item.downloads.value,
      item.views.value,
      item.total,
    ]),
  };
}

export function exportAnnual(): CsvPayload {
  const data = getAnnualStats();
  return {
    filename: `annual_stats_${todayIso()}.csv`,
    headers: ['Year', 'Downloads', 'Views', 'Total'],
    rows: data.map((item) => [item.year, item.downloads, item.views, item.total]),
  };
}

export function exportCountries(): CsvPayload {
  const data = getCountryStatistics();
  return {
    filename: `country_stats_${todayIso()}.csv`,
    headers: ['Country Code', 'Country Name', 'Total Access'],
    rows: data.map((item) => [item.country_code, item.country_name, item.total_access]),
  };
}

export function exportTopDownloaded(year: string | null, limit: number): CsvPayload {
  const data = getTopDownloadedArticles(year, limit);
  return {
    filename: `top_downloaded_${year ?? 'all'}_${todayIso()}.csv`,
    headers: ['Rank', 'Title', 'Authors', 'Downloads', 'Date Published'],
    rows: data.map((item, idx) => [idx + 1, item.title, item.authors, item.downloads, item.datePublished]),
  };
}

export function exportTopViewed(year: string | null, limit: number): CsvPayload {
  const data = getTopViewedArticles(year, limit);
  return {
    filename: `top_viewed_${year ?? 'all'}_${todayIso()}.csv`,
    headers: ['Rank', 'Title', 'Authors', 'Views', 'Date Published'],
    rows: data.map((item, idx) => [idx + 1, item.title, item.authors, item.views, item.datePublished]),
  };
}

export function exportRecentDownloaded(limit: number): CsvPayload {
  const data = getRecentTopDownloadedArticles(limit);
  return {
    filename: `recent_top_downloaded_${todayIso()}.csv`,
    headers: ['Rank', 'Title', 'Authors', 'Downloads (60 days)', 'Date Published'],
    rows: data.map((item, idx) => [idx + 1, item.title, item.authors, item.downloads, item.datePublished]),
  };
}

export function exportRecentViewed(limit: number): CsvPayload {
  const data = getRecentTopViewedArticles(limit);
  return {
    filename: `recent_top_viewed_${todayIso()}.csv`,
    headers: ['Rank', 'Title', 'Authors', 'Views (60 days)', 'Date Published'],
    rows: data.map((item, idx) => [idx + 1, item.title, item.authors, item.views, item.datePublished]),
  };
}

export function exportEditorial(year: string | null): CsvPayload {
  const data = getEditorialStats(year);
  return {
    filename: `editorial_stats_${year ?? 'all'}_${todayIso()}.csv`,
    headers: ['Month', 'Label', 'Received', 'Declined', 'Published', 'In Process'],
    rows: data.map((item) => [item.month, item.label, item.received, item.declined, item.published, item.inProcess]),
  };
}

export function exportEditorialAnnual(): CsvPayload {
  const data = getEditorialAnnualStats();
  return {
    filename: `editorial_annual_stats_${todayIso()}.csv`,
    headers: ['Year', 'Received', 'Declined', 'Published', 'In Process', 'Acceptance Rate (%)'],
    rows: data.map((item) => {
      const acceptanceRate = item.received > 0 ? Number(((item.published / item.received) * 100).toFixed(1)) : 0;
      return [item.year, item.received, item.declined, item.published, item.inProcess, acceptanceRate];
    }),
  };
}

export function exportFirstDecision(year: string | null, locale: string): CsvPayload {
  const data = getFirstDecisionStats(year, locale);
  const rows: Array<Array<string | number>> = [
    [
      'SUMMARY',
      `Avg Days (with review): ${data.average_days_reviewed}`,
      `Avg Days (all): ${data.average_days_all}`,
      `Count with review: ${data.count_reviewed}`,
      `Total count: ${data.count_all}`,
      '',
    ],
    ['', '', '', '', '', ''],
  ];

  for (const item of data.decisions) {
    rows.push([
      item.submission_id,
      item.date_submitted,
      item.date_decided,
      item.days_to_decision,
      item.decision_type,
      item.has_review ? 'Yes' : 'No',
    ]);
  }

  return {
    filename: `first_decision_stats_${year ?? 'all'}_${todayIso()}.csv`,
    headers: ['Submission ID', 'Date Submitted', 'Date Decided', 'Days to Decision', 'Decision Type', 'Had Review'],
    rows,
  };
}

export function exportAcceptancePublication(year: string | null): CsvPayload {
  const data = getAcceptancePublicationStats(year);
  const rows: Array<Array<string | number>> = [
    [
      'SUMMARY',
      `Avg Days (with review): ${data.average_days_reviewed}`,
      `Avg Days (all): ${data.average_days_all}`,
      `Count with review: ${data.count_reviewed}`,
      `Total count: ${data.count_all}`,
    ],
    ['', '', '', '', ''],
  ];

  for (const item of data.publications) {
    rows.push([
      item.submission_id,
      item.date_submitted,
      item.date_published,
      item.days_to_publication,
      item.has_review ? 'Yes' : 'No',
    ]);
  }

  return {
    filename: `acceptance_publication_stats_${year ?? 'all'}_${todayIso()}.csv`,
    headers: ['Submission ID', 'Date Submitted', 'Date Published', 'Days to Publication', 'Had Review'],
    rows,
  };
}

export async function exportAuthorsByCountry(): Promise<CsvPayload> {
  const data = await getJournalAuthorsByCountry();
  return {
    filename: `authors_by_country_${todayIso()}.csv`,
    headers: ['Country Code', 'Country Name', 'Authors Count'],
    rows: data.map((item) => [item.country_code, item.country_name, item.total_count]),
  };
}

export async function exportAuthorsByInstitution(): Promise<CsvPayload> {
  const data = await getJournalAuthorsByInstitution();
  return {
    filename: `authors_by_institution_${todayIso()}.csv`,
    headers: ['Institution', 'Authors Count'],
    rows: data.map((item) => [item.institution, item.total_count]),
  };
}

export function exportReviewersByCountry(): CsvPayload {
  const data = getReviewersByCountry();
  return {
    filename: `reviewers_by_country_${todayIso()}.csv`,
    headers: ['Country Code', 'Country Name', 'Reviewers Count'],
    rows: data.map((item) => [item.country_code, item.country_name, item.total_count]),
  };
}

export function exportReviewersByInstitution(): CsvPayload {
  const data = getReviewersByInstitution();
  return {
    filename: `reviewers_by_institution_${todayIso()}.csv`,
    headers: ['Institution', 'Reviewers Count'],
    rows: data.map((item) => [item.institution, item.total_count]),
  };
}

export function exportReviewerList(year: string | null): CsvPayload {
  const yearInt = year !== null ? Number(year) : null;
  const data = getReviewerList(yearInt);
  return {
    filename: `reviewer-list-${year ?? 'all'}.csv`,
    headers: ['Name', 'Institution', 'Country'],
    rows: data.map((r) => [r.fullName, r.affiliation || '', r.country || '']),
  };
}

export function exportIssues(year: string | null): CsvPayload {
  const data = getIssueStats(year);
  return {
    filename: `issue_stats_${year ?? 'all'}_${todayIso()}.csv`,
    headers: ['Issue ID', 'Issue Title', 'Articles', 'Downloads', 'Views', 'Total'],
    rows: data.map((item) => [
      item.issueId,
      item.issueTitle,
      item.articleCount,
      item.downloads,
      item.views,
      item.total,
    ]),
  };
}

export function exportSections(year: string | null): CsvPayload {
  const data = getSectionStats(year);
  return {
    filename: `section_stats_${year ?? 'all'}_${todayIso()}.csv`,
    headers: ['Section ID', 'Section Title', 'Articles', 'Downloads', 'Views', 'Total'],
    rows: data.map((item) => [
      item.sectionId,
      item.sectionTitle,
      item.articleCount,
      item.downloads,
      item.views,
      item.total,
    ]),
  };
}

export async function exportLanguageTrends(locale: string): Promise<CsvPayload> {
  const data = await getJournalLanguageTrends(locale);
  const rows: Array<Array<string | number>> = [];
  data.labels.forEach((yr, idx) => {
    for (const s of data.series) {
      rows.push([yr, s.code, s.name, s.data[idx] ?? 0]);
    }
  });
  return {
    filename: `language_trends_${todayIso()}.csv`,
    headers: ['Year', 'Language Code', 'Language', 'Articles'],
    rows,
  };
}

export async function exportLanguages(issueId: number | null, locale: string): Promise<CsvPayload> {
  const data = await getJournalLanguageStats(issueId, locale);
  const suffix = issueId ? `issue${issueId}` : 'all';
  return {
    filename: `language_stats_${suffix}_${todayIso()}.csv`,
    headers: ['Language Code', 'Language', 'Articles'],
    rows: data.map((item) => [item.code, item.name, item.count]),
  };
}

export async function exportTopCited(limit: number): Promise<CsvPayload> {
  const response = await getJournalTopCitedArticles(limit);
  return {
    filename: `top_cited_articles_${todayIso()}.csv`,
    headers: ['Rank', 'Title', 'Authors', 'Year', 'Citations'],
    rows: response.articles.map((a, idx) => [idx + 1, a.title, a.authors, a.year, a.citations]),
  };
}

export async function exportCitationEvolution(): Promise<CsvPayload> {
  const response = await getJournalCitationEvolution();
  return {
    filename: `citation_evolution_${todayIso()}.csv`,
    headers: ['Year', 'Citations'],
    rows: response.data.map((d) => [d.year, d.citations]),
  };
}

export async function exportOpenAccessStats(): Promise<CsvPayload> {
  const data = await getJournalOpenAccessStats();
  const rate = data.total > 0 ? Number(((data.open_access / data.total) * 100).toFixed(1)) : 0;
  return {
    filename: `open_access_stats_${todayIso()}.csv`,
    headers: ['Metric', 'Value'],
    rows: [
      ['Total Articles Analyzed', data.total],
      ['Open Access Articles', data.open_access],
      ['Open Access Rate (%)', rate],
      ['', ''],
      ['By Type:', ''],
      ['Diamond OA', data.by_type.diamond],
      ['Gold OA', data.by_type.gold],
      ['Hybrid OA', data.by_type.hybrid],
      ['Green OA', data.by_type.green],
      ['Bronze OA', data.by_type.bronze],
      ['Closed Access', data.by_type.closed],
    ],
  };
}

export async function exportCitationsByCountry(): Promise<CsvPayload> {
  const data = await getJournalCitationsByCountry();
  return {
    filename: `citations_by_country_${todayIso()}.csv`,
    headers: ['Country Code', 'Country Name', 'Citations'],
    rows: data.map((item) => [item.country_code, item.country_name, item.citations_count]),
  };
}

export async function exportThematicProfile(): Promise<CsvPayload> {
  const data = await getJournalThematicProfile();
  return {
    filename: `thematic_profile_${todayIso()}.csv`,
    headers: ['Topic', 'Publications Count'],
    rows: data.topics.map((t) => [t.name, t.count]),
  };
}

export async function exportCitingJournals(yearFilter: string | null): Promise<CsvPayload> {
  const filter = normalizeYearFilter(yearFilter);
  const response = await getJournalCitingJournals();
  const rows: Array<Array<string | number>> = [];
  for (const journal of response.journals) {
    if (!journal.name.trim()) continue;
    const citations = resolveCitationCount(journal, filter);
    if (citations <= 0) continue;
    rows.push([journal.name.trim(), journal.issn || '', journal.type || '', citations]);
  }
  rows.sort((a, b) => Number(b[3]) - Number(a[3]));
  const suffix = filter !== 'all' ? `_${filter}` : '';
  return {
    filename: `citing_journals${suffix}_${todayIso()}.csv`,
    headers: ['Journal', 'ISSN', 'Type', 'Citations'],
    rows,
  };
}

export async function exportCitingInstitutions(yearFilter: string | null): Promise<CsvPayload> {
  const filter = normalizeYearFilter(yearFilter);
  const response = await getJournalCitingInstitutions();
  const rows: Array<Array<string | number>> = [];
  for (const inst of response.institutions) {
    const citations = resolveCitationCount(inst, filter);
    if (filter !== 'all' && citations <= 0) continue;
    rows.push([inst.name, inst.country_name || inst.country_code, inst.type, citations]);
  }
  rows.sort((a, b) => Number(b[3]) - Number(a[3]));
  const suffix = filter !== 'all' ? `_${filter}` : '';
  return {
    filename: `citing_institutions${suffix}_${todayIso()}.csv`,
    headers: ['Institution', 'Country', 'Type', 'Citations'],
    rows,
  };
}

export function exportFullReport(year: string | null): CsvPayload {
  const monthly = getMonthlyStats(year);
  const annual = getAnnualStats();
  const countries = getCountryStatistics();

  const rows: Array<Array<string | number>> = [];
  for (const item of monthly) {
    rows.push(['Monthly', item.month, 'Downloads', item.downloads.value]);
    rows.push(['Monthly', item.month, 'Views', item.views.value]);
  }
  for (const item of annual) {
    rows.push(['Annual', item.year, 'Downloads', item.downloads]);
    rows.push(['Annual', item.year, 'Views', item.views]);
  }
  for (const item of countries.slice(0, 50)) {
    rows.push(['Country', item.country_name, 'Total Access', item.total_access]);
  }

  return {
    filename: `full_statistics_report_${year ?? 'all'}_${todayIso()}.csv`,
    headers: ['Section', 'Category', 'Metric', 'Value'],
    rows,
  };
}

export async function exportBibliometricNotebook(issn?: string): Promise<CsvPayload> {
  const report = await getBibliometricNotebookReport(issn);
  const ind = report.indicators;
  const rows: Array<Array<string | number>> = [
    ['Source', 'Display Name', report.source.displayName, report.mode],
    ['Source', 'ISSN-L', report.source.issnL, report.source.publisher],
    ['Indicator 01', 'Indexed Works', ind.worksCount, 'works'],
    ['Indicator 02', 'Total Citations', ind.totalCitations, 'citations'],
    ['Indicator 03', 'Citations / Work', ind.citationsPerWork, 'ratio'],
    ['Indicator 04', 'h-index', ind.hIndex, 'index'],
    ['Indicator 05', 'i10-index', ind.i10Index, 'index'],
    ['Indicator 06', '2-Year Mean Citedness', ind.twoYearMeanCitedness, 'ratio'],
    ['Indicator 07', 'DOI Coverage (%)', ind.doiCoveragePct, '%'],
    ['Indicator 08', 'ORCID Coverage (%)', ind.orcidCoveragePct, '%'],
    ['Indicator 09', 'Open Access Rate (%)', ind.openAccessPct, '%'],
    ['Indicator 10', 'UN SDGs Coverage (%)', ind.sdgCoveragePct, '%'],
    ['Indicator 11', 'Self-Citation Rate (%)', ind.selfCitationRatePct, '%'],
    ['Indicator 12', 'External Citations', ind.externalCitations, 'citations'],
    ['Indicator 13', 'Journal Self-Citations', ind.selfCitations, 'citations'],
    ['Indicator 14', 'Unique Authors Sampled', ind.uniqueAuthorsSampled, 'authors'],
    ['Indicator 15', 'Single-Paper Authors (Lotka %)', ind.singlePaperAuthorsPct, '%'],
    ['Indicator 16', 'Active Publication Years', ind.activeYearsCount, 'years'],
    ['Indicator 17', 'Top Research Topic', ind.topTopicName, 'topic'],
    ['Indicator 18', 'Citing Sources (Sample)', ind.citingSourcesCount, 'sources'],
    ['Indicator 19', 'Citing Countries', ind.citingCountriesCount, 'countries'],
  ];

  for (const yr of report.annualSeries) {
    rows.push(['Annual Series', yr.year, 'Works Published', yr.works]);
    rows.push(['Annual Series', yr.year, 'Citations Received', yr.citations]);
  }

  for (const row of report.lotkaDistribution) {
    rows.push(['Lotka Law', `n=${row.publications}`, 'Observed Authors', row.observedAuthors]);
    rows.push(['Lotka Law', `n=${row.publications}`, 'Theoretical (1/n^2)', row.theoreticalAuthors]);
  }

  const safeIssn = report.source.issnL.replace(/[^0-9X-]/gi, '') || 'journal';
  return {
    filename: `openalex_bibliometric_notebook_${safeIssn}_${todayIso()}.csv`,
    headers: ['Section', 'Item', 'Metric / Label', 'Value / Unit'],
    rows,
  };
}

