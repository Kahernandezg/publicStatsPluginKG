import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  DEFAULT_COLOR,
  SECTION_GROUPS,
  SUBSECTIONS,
  getAvailableYears,
  validateLimit,
  validatePositiveInt,
  validateYear,
} from './src/constants.js';
import { ARTICLES } from './src/data/mockJournalData.js';
import { buildJsI18nObject, resolveLocale, translate, type SupportedLocale } from './src/i18n.js';
import {
  getColorVariants,
  getDefaultSection,
  getSettings,
  normalizeIssn,
  normalizeJournalIdentifier,
  normalizeOpenAlexSourceId,
  updateSettings,
} from './src/settingsStore.js';
import * as csvExporter from './src/services/csvExporter.js';
import * as statsService from './src/services/statsService.js';
import {
  getBibliometricNotebookReport,
  getJournalAuthorStats,
  getJournalAuthorsByCountry,
  getJournalAuthorsByInstitution,
  getJournalAuthorsList,
  getJournalCitationEvolution,
  getJournalCitationsByCountry,
  getJournalCitingInstitutions,
  getJournalCitingJournals,
  getJournalLanguageStats,
  getJournalLanguageTrends,
  getJournalOpenAccessStats,
  getJournalThematicProfile,
  getJournalTopCitedArticles,
  hasConfiguredOpenAlexApiKey,
  lookupOpenAlexSource,
  resolveActiveIdentifier,
  searchOpenAlexSources,
} from './src/services/openAlexClient.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/templates', express.static(path.join(process.cwd(), 'templates')));

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

function getRequestLocale(req: Request, res: Response): SupportedLocale {
  const queryLang = typeof req.query.lang === 'string' ? req.query.lang : undefined;
  if (queryLang) {
    const resolved = resolveLocale(queryLang);
    res.cookie('ps_locale', resolved, { httpOnly: false, sameSite: 'lax', maxAge: 30 * 24 * 3600 * 1000 });
    return resolved;
  }
  const cookies = parseCookies(req.headers.cookie);
  if (cookies.ps_locale) {
    return resolveLocale(cookies.ps_locale);
  }
  const acceptLang = typeof req.headers['accept-language'] === 'string' ? req.headers['accept-language'] : undefined;
  return resolveLocale(acceptLang?.split(',')[0]?.split('-')[0]);
}

function sendJsonError(res: Response, message: string, code = 500) {
  res.status(code).json({ error: true, message, code });
}

function requireSubsection(subsectionId: string, res: Response): boolean {
  const { enabledSubsections } = getSettings();
  if (!enabledSubsections.includes(subsectionId)) {
    sendJsonError(res, 'Not found', 404);
    return false;
  }
  return true;
}

function requireAnySubsection(subsectionIds: string[], res: Response): boolean {
  const { enabledSubsections } = getSettings();
  if (!subsectionIds.some((id) => enabledSubsections.includes(id))) {
    sendJsonError(res, 'Not found', 404);
    return false;
  }
  return true;
}

function sendCsv(res: Response, payload: csvExporter.CsvPayload) {
  const body = csvExporter.serializeCsv(payload);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${payload.filename}"`);
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.send(body);
}

// Root redirects
app.get('/', (_req, res) => {
  res.redirect('/publicStats/total');
});

app.get('/publicStats', (_req, res) => {
  res.redirect('/publicStats/total');
});

// Main dashboard page
app.get('/publicStats/total', (req, res) => {
  const locale = getRequestLocale(req, res);
  const selectedYear = validateYear(req.query.year);
  const queryId =
    (typeof req.query.source === 'string' && req.query.source.trim()) ||
    (typeof req.query.sourceId === 'string' && req.query.sourceId.trim()) ||
    (typeof req.query.issn === 'string' && req.query.issn.trim()) ||
    '';
  if (queryId) {
    const parsed = normalizeJournalIdentifier(queryId);
    if (parsed.sourceId) {
      updateSettings({ openAlexSourceId: parsed.sourceId });
    } else if (parsed.issn) {
      updateSettings({ journalIssn: parsed.issn, openAlexSourceId: '' });
    }
  }

  const settings = getSettings();
  const colors = getColorVariants();
  const requestedSection = typeof req.query.section === 'string' ? req.query.section.trim() : '';
  const defaultSection =
    requestedSection && settings.enabledSubsections.includes(requestedSection)
      ? requestedSection
      : getDefaultSection();
  const embed = req.query.embed === '1';
  const i18nJson = JSON.stringify(buildJsI18nObject(locale)).replace(/</g, '\\u003c');

  res.render('publicStats', {
    locale,
    t: (key: string, fallback?: string) => translate(locale, key, fallback),
    selectedYear,
    availableYears: getAvailableYears(),
    availableIssues: statsService.getPublishedIssues(),
    enabledSubsections: settings.enabledSubsections,
    defaultSection,
    openAlexSourceId: settings.openAlexSourceId,
    journalIssn: settings.journalIssn,
    journalName: settings.journalName,
    hasApiKey: hasConfiguredOpenAlexApiKey(),
    embed,
    colors,
    i18nJson,
  });
});

// Settings page & form submission
app.get('/publicStats/settings', (req, res) => {
  const locale = getRequestLocale(req, res);
  const settings = getSettings();
  const saved = req.query.saved === '1';
  const host = req.get('host') || `localhost:${PORT}`;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const baseUrl = `${proto}://${host}`;

  res.render('settingsForm', {
    locale,
    t: (key: string, fallback?: string) => translate(locale, key, fallback),
    primaryColor: settings.primaryColor,
    defaultPrimaryColor: DEFAULT_COLOR,
    openAlexEmail: settings.openAlexEmail,
    openAlexSourceId: settings.openAlexSourceId,
    journalIssn: settings.journalIssn,
    hasApiKey: hasConfiguredOpenAlexApiKey(),
    baseUrl,
    enabledSubsections: settings.enabledSubsections,
    sectionGroups: SECTION_GROUPS,
    subsections: SUBSECTIONS,
    saved,
  });
});

app.post('/publicStats/settings', (req, res) => {
  const locale = getRequestLocale(req, res);
  const rawPrimaryColor = typeof req.body.primaryColor === 'string' ? req.body.primaryColor : undefined;
  const rawOpenAlexEmail = typeof req.body.openAlexEmail === 'string' ? req.body.openAlexEmail : '';
  const rawSourceId = typeof req.body.openAlexSourceId === 'string' ? req.body.openAlexSourceId : undefined;
  const normalizedSourceId = rawSourceId !== undefined ? normalizeOpenAlexSourceId(rawSourceId) : undefined;
  const rawJournalIssn = typeof req.body.journalIssn === 'string' ? req.body.journalIssn : undefined;
  const normalizedIssn = rawJournalIssn !== undefined ? normalizeIssn(rawJournalIssn) : undefined;
  const rawSubsections = req.body.enabledSubsections;
  const enabledSubsections = Array.isArray(rawSubsections)
    ? rawSubsections.filter((v): v is string => typeof v === 'string')
    : typeof rawSubsections === 'string'
      ? [rawSubsections]
      : [];

  updateSettings({
    primaryColor: rawPrimaryColor,
    openAlexEmail: rawOpenAlexEmail,
    ...(rawSourceId !== undefined && (normalizedSourceId || rawSourceId.trim() === '')
      ? { openAlexSourceId: normalizedSourceId }
      : {}),
    ...(rawJournalIssn !== undefined && (normalizedIssn || rawJournalIssn.trim() === '')
      ? { journalIssn: normalizedIssn }
      : {}),
    enabledSubsections,
  });

  if (req.headers.accept?.includes('application/json') && !req.headers.accept?.includes('text/html')) {
    res.json({ ok: true, settings: getSettings() });
    return;
  }

  res.redirect(`/publicStats/settings?lang=${encodeURIComponent(locale)}&saved=1`);
});

// ---- OpenAlex Server-Side Proxy Endpoints (API key kept strictly in process.env) ----

app.get('/api/openalex/status', (_req, res) => {
  const settings = getSettings();
  const active = resolveActiveIdentifier();
  res.json({
    ok: true,
    hasApiKey: hasConfiguredOpenAlexApiKey(),
    emailConfigured: Boolean(settings.openAlexEmail || process.env.OPENALEX_EMAIL),
    defaultIssn: settings.journalIssn,
    openAlexSourceId: settings.openAlexSourceId,
    journalName: settings.journalName,
    activeIdentifier: active,
  });
});

app.get('/api/openalex/search-sources', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';
    const data = await searchOpenAlexSources(q);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

app.get('/api/openalex/active-journal', (_req, res) => {
  const settings = getSettings();
  const active = resolveActiveIdentifier();
  res.json({
    ok: true,
    openAlexSourceId: settings.openAlexSourceId,
    journalIssn: settings.journalIssn,
    journalName: settings.journalName,
    activeIdentifier: active,
  });
});

app.post('/api/openalex/active-journal', async (req, res, next) => {
  try {
    const rawIdentifier =
      (typeof req.body?.identifier === 'string' && req.body.identifier.trim()) ||
      (typeof req.body?.sourceId === 'string' && req.body.sourceId.trim()) ||
      (typeof req.body?.issn === 'string' && req.body.issn.trim()) ||
      '';

    if (!rawIdentifier) {
      sendJsonError(res, 'Provide an OpenAlex Source ID (e.g. S2764681832) or ISSN (e.g. 1386-6710).', 400);
      return;
    }

    const parsed = normalizeJournalIdentifier(rawIdentifier);
    if (!parsed.sourceId && !parsed.issn) {
      sendJsonError(res, 'Invalid format. Expected OpenAlex ID (S...) or 8-digit ISSN (1386-6710).', 400);
      return;
    }

    const forceRefresh = req.body?.refresh === true;
    const report = await getBibliometricNotebookReport(parsed.sourceId || parsed.issn, forceRefresh);

    const updated = updateSettings({
      openAlexSourceId: report.source.id.startsWith('S') && report.source.id !== 'S_LOCAL_OJS' ? report.source.id : parsed.sourceId,
      journalIssn: report.source.issnL || parsed.issn || getSettings().journalIssn,
      journalName: report.source.displayName,
    });

    res.json({
      ok: true,
      activeJournal: {
        openAlexSourceId: updated.openAlexSourceId,
        journalIssn: updated.journalIssn,
        journalName: updated.journalName,
      },
      report,
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/openalex/source', async (req, res, next) => {
  try {
    const rawId =
      (typeof req.query.identifier === 'string' && req.query.identifier.trim()) ||
      (typeof req.query.sourceId === 'string' && req.query.sourceId.trim()) ||
      (typeof req.query.issn === 'string' && req.query.issn.trim()) ||
      '';
    const fallbackId = getSettings().openAlexSourceId || getSettings().journalIssn;
    const target = rawId || fallbackId;
    const parsed = normalizeJournalIdentifier(target);
    if (!parsed.sourceId && !parsed.issn) {
      sendJsonError(res, 'Invalid OpenAlex Source ID or ISSN format.', 400);
      return;
    }
    const data = await lookupOpenAlexSource(parsed.sourceId || parsed.issn);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

app.get('/api/openalex/bibliometrics', async (req, res, next) => {
  try {
    const rawId =
      (typeof req.query.identifier === 'string' && req.query.identifier.trim()) ||
      (typeof req.query.sourceId === 'string' && req.query.sourceId.trim()) ||
      (typeof req.query.issn === 'string' && req.query.issn.trim()) ||
      '';
    let target: string | undefined;
    if (rawId) {
      const parsed = normalizeJournalIdentifier(rawId);
      if (!parsed.sourceId && !parsed.issn) {
        sendJsonError(res, 'Invalid OpenAlex ID or ISSN format (e.g. S2764681832 or 1386-6710).', 400);
        return;
      }
      target = parsed.sourceId || parsed.issn;
    }
    const forceRefresh = req.query.refresh === '1';
    const report = await getBibliometricNotebookReport(target, forceRefresh);
    res.json(report);
  } catch (err) {
    next(err);
  }
});

// ---- JSON Statistics Endpoints ----

app.get('/publicStats/monthly', (req, res) => {
  if (!requireSubsection('monthly-trends', res)) return;
  const year = validateYear(req.query.year);
  res.json(statsService.getMonthlyStats(year));
});

app.get('/publicStats/annual', (_req, res) => {
  if (!requireSubsection('annual-trends', res)) return;
  res.json(statsService.getAnnualStats());
});

app.get('/publicStats/countries', (_req, res) => {
  if (!requireSubsection('geographic-distribution', res)) return;
  res.json(statsService.getCountryStatistics());
});

app.get('/publicStats/topDownloaded', (req, res) => {
  if (!requireSubsection('general-downloads', res)) return;
  const year = validateYear(req.query.year);
  const limit = validateLimit(req.query.limit, 20, 100);
  res.json(statsService.getTopDownloadedArticles(year, limit));
});

app.get('/publicStats/topViewed', (req, res) => {
  if (!requireSubsection('general-views', res)) return;
  const year = validateYear(req.query.year);
  const limit = validateLimit(req.query.limit, 20, 100);
  res.json(statsService.getTopViewedArticles(year, limit));
});

app.get('/publicStats/recentDownloaded', (req, res) => {
  if (!requireSubsection('recent-downloads', res)) return;
  const limit = validateLimit(req.query.limit, 20, 100);
  res.json(statsService.getRecentTopDownloadedArticles(limit));
});

app.get('/publicStats/recentViewed', (req, res) => {
  if (!requireSubsection('recent-views', res)) return;
  const limit = validateLimit(req.query.limit, 20, 100);
  res.json(statsService.getRecentTopViewedArticles(limit));
});

app.get('/publicStats/issues', (req, res) => {
  if (!requireSubsection('general-issues', res)) return;
  const year = validateYear(req.query.year);
  res.json(statsService.getIssueStats(year));
});

app.get('/publicStats/sections', (req, res) => {
  if (!requireSubsection('general-sections', res)) return;
  const year = validateYear(req.query.year);
  res.json(statsService.getSectionStats(year));
});

app.get('/publicStats/languages', async (req, res, next) => {
  if (!requireSubsection('general-languages', res)) return;
  try {
    const locale = getRequestLocale(req, res);
    const issueId = validatePositiveInt(req.query.issueId);
    res.json(await getJournalLanguageStats(issueId, locale));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/languageTrends', async (req, res, next) => {
  if (!requireSubsection('language-trends', res)) return;
  try {
    const locale = getRequestLocale(req, res);
    res.json(await getJournalLanguageTrends(locale));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/authorsListForStats', async (req, res, next) => {
  if (!requireSubsection('author-individual-stats', res)) return;
  try {
    const minPubs = validatePositiveInt(req.query.minPublications) ?? 1;
    res.json(await getJournalAuthorsList(minPubs));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/authorsList', async (req, res, next) => {
  if (!requireSubsection('author-individual-stats', res)) return;
  try {
    const minPubs = validatePositiveInt(req.query.minPublications) ?? 1;
    res.json(await getJournalAuthorsList(minPubs));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/authorStats', async (req, res, next) => {
  if (!requireSubsection('author-individual-stats', res)) return;
  try {
    const authorKey = typeof req.query.authorKey === 'string' ? req.query.authorKey.trim() : '';
    if (!authorKey) {
      sendJsonError(res, 'Author key required', 400);
      return;
    }
    const year = validateYear(req.query.year);
    const data = await getJournalAuthorStats(authorKey, year);
    if (!data) {
      sendJsonError(res, 'Author not found', 404);
      return;
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/editorial', (req, res) => {
  if (!requireSubsection('editorial-submissions', res)) return;
  const year = validateYear(req.query.year);
  res.json(statsService.getEditorialStats(year));
});

app.get('/publicStats/editorialAnnual', (_req, res) => {
  if (!requireAnySubsection(['editorial-annual', 'rejection-rate'], res)) return;
  res.json(statsService.getEditorialAnnualStats());
});

app.get('/publicStats/authorsByCountry', async (_req, res, next) => {
  if (!requireSubsection('authors-by-country', res)) return;
  try {
    res.json(await getJournalAuthorsByCountry());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/authorsByInstitution', async (_req, res, next) => {
  if (!requireSubsection('authors-by-institution', res)) return;
  try {
    res.json(await getJournalAuthorsByInstitution());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/reviewersByCountry', (_req, res) => {
  if (!requireSubsection('reviewers-by-country', res)) return;
  res.json(statsService.getReviewersByCountry());
});

app.get('/publicStats/reviewersByInstitution', (_req, res) => {
  if (!requireSubsection('reviewers-by-institution', res)) return;
  res.json(statsService.getReviewersByInstitution());
});

app.get('/publicStats/reviewerList', (req, res) => {
  if (!requireSubsection('reviewer-list', res)) return;
  const yearStr = validateYear(req.query.year);
  const yearInt = yearStr ? Number(yearStr) : null;
  res.json(statsService.getReviewerList(yearInt));
});

app.get('/publicStats/firstDecision', (req, res) => {
  if (!requireSubsection('first-decision-stats', res)) return;
  const locale = getRequestLocale(req, res);
  const year = validateYear(req.query.year);
  res.json(statsService.getFirstDecisionStats(year, locale));
});

app.get('/publicStats/acceptancePublication', (req, res) => {
  if (!requireSubsection('acceptance-publication-stats', res)) return;
  const year = validateYear(req.query.year);
  res.json(statsService.getAcceptancePublicationStats(year));
});

app.get('/publicStats/topCited', async (req, res, next) => {
  if (!requireAnySubsection(['top-cited', 'citation-evolution'], res)) return;
  try {
    const limit = validateLimit(req.query.limit, 20, 100);
    const year = validateYear(req.query.year);
    res.json(await getJournalTopCitedArticles(limit, year));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/topCitedArticles', async (req, res, next) => {
  if (!requireAnySubsection(['top-cited', 'citation-evolution'], res)) return;
  try {
    const limit = validateLimit(req.query.limit, 20, 100);
    const year = validateYear(req.query.year);
    res.json(await getJournalTopCitedArticles(limit, year));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/citationEvolution', async (_req, res, next) => {
  if (!requireSubsection('citation-evolution', res)) return;
  try {
    res.json(await getJournalCitationEvolution());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/openAccessStats', async (_req, res, next) => {
  if (!requireSubsection('open-access-stats', res)) return;
  try {
    res.json(await getJournalOpenAccessStats());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/thematicProfile', async (_req, res, next) => {
  if (!requireSubsection('thematic-profile', res)) return;
  try {
    res.json(await getJournalThematicProfile());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/topicsDistribution', async (_req, res, next) => {
  if (!requireSubsection('thematic-profile', res)) return;
  try {
    res.json(await getJournalThematicProfile());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/citationsByCountry', async (_req, res, next) => {
  if (!requireSubsection('citations-map', res)) return;
  try {
    res.json(await getJournalCitationsByCountry());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/citingJournals', async (_req, res, next) => {
  if (!requireSubsection('citing-journals', res)) return;
  try {
    res.json(await getJournalCitingJournals());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/citingInstitutions', async (_req, res, next) => {
  if (!requireSubsection('citing-journals', res)) return;
  try {
    res.json(await getJournalCitingInstitutions());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/articleCitationTimeline', (req, res) => {
  if (!requireSubsection('top-cited', res)) return;
  const submissionId = validatePositiveInt(req.query.submissionId);
  if (!submissionId) {
    sendJsonError(res, 'Invalid or unauthorized submission ID', 400);
    return;
  }
  const data = statsService.getArticleTimeline(submissionId);
  if (!data) {
    sendJsonError(res, 'Publication not found', 404);
    return;
  }
  res.json(data);
});

app.get('/publicStats/totalEnriched', async (_req, res, next) => {
  if (!requireAnySubsection(Object.keys(SUBSECTIONS.impact), res)) return;
  try {
    const [topCited, citationEvolution, openAccess, thematicProfile] = await Promise.all([
      getJournalTopCitedArticles(20),
      getJournalCitationEvolution(),
      getJournalOpenAccessStats(),
      getJournalThematicProfile(),
    ]);
    res.json({
      external: {
        top_cited: topCited,
        citation_evolution: citationEvolution,
        open_access: openAccess,
        thematic_profile: thematicProfile,
        is_computing: false,
      },
    });
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/bibliometricNotebook', async (req, res, next) => {
  if (!requireSubsection('bibliometric-notebook', res)) return;
  try {
    const rawId =
      (typeof req.query.identifier === 'string' && req.query.identifier.trim()) ||
      (typeof req.query.sourceId === 'string' && req.query.sourceId.trim()) ||
      (typeof req.query.issn === 'string' && req.query.issn.trim()) ||
      '';
    let target: string | undefined;
    if (rawId) {
      const parsed = normalizeJournalIdentifier(rawId);
      if (!parsed.sourceId && !parsed.issn) {
        sendJsonError(res, 'Invalid OpenAlex ID or ISSN format (e.g. S2764681832 or 1386-6710).', 400);
        return;
      }
      target = parsed.sourceId || parsed.issn;
    }
    const forceRefresh = req.query.refresh === '1';
    const report = await getBibliometricNotebookReport(target, forceRefresh);
    res.json(report);
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/externalCitations', async (_req, res, next) => {
  if (!requireAnySubsection(Object.keys(SUBSECTIONS.impact), res)) return;
  try {
    const [topCited, citationEvolution] = await Promise.all([
      getJournalTopCitedArticles(20),
      getJournalCitationEvolution(),
    ]);
    res.json({
      is_computing: false,
      top_cited: topCited,
      citation_evolution: citationEvolution,
    });
  } catch (err) {
    next(err);
  }
});

// ---- CSV Export Endpoints ----

app.get('/publicStats/exportMonthly', (req, res) => {
  if (!requireSubsection('monthly-trends', res)) return;
  sendCsv(res, csvExporter.exportMonthly(validateYear(req.query.year)));
});

app.get('/publicStats/exportAnnual', (_req, res) => {
  if (!requireSubsection('annual-trends', res)) return;
  sendCsv(res, csvExporter.exportAnnual());
});

app.get('/publicStats/exportCountries', (_req, res) => {
  if (!requireSubsection('geographic-distribution', res)) return;
  sendCsv(res, csvExporter.exportCountries());
});

app.get('/publicStats/exportTopDownloaded', (req, res) => {
  if (!requireSubsection('general-downloads', res)) return;
  sendCsv(
    res,
    csvExporter.exportTopDownloaded(validateYear(req.query.year), validateLimit(req.query.limit, 100, 500)),
  );
});

app.get('/publicStats/exportTopViewed', (req, res) => {
  if (!requireSubsection('general-views', res)) return;
  sendCsv(
    res,
    csvExporter.exportTopViewed(validateYear(req.query.year), validateLimit(req.query.limit, 100, 500)),
  );
});

app.get('/publicStats/exportRecentDownloaded', (req, res) => {
  if (!requireSubsection('recent-downloads', res)) return;
  sendCsv(res, csvExporter.exportRecentDownloaded(validateLimit(req.query.limit, 100, 500)));
});

app.get('/publicStats/exportRecentViewed', (req, res) => {
  if (!requireSubsection('recent-views', res)) return;
  sendCsv(res, csvExporter.exportRecentViewed(validateLimit(req.query.limit, 100, 500)));
});

app.get('/publicStats/exportEditorial', (req, res) => {
  if (!requireSubsection('editorial-submissions', res)) return;
  sendCsv(res, csvExporter.exportEditorial(validateYear(req.query.year)));
});

app.get('/publicStats/exportEditorialAnnual', (_req, res) => {
  if (!requireAnySubsection(['editorial-annual', 'rejection-rate'], res)) return;
  sendCsv(res, csvExporter.exportEditorialAnnual());
});

app.get('/publicStats/exportAuthorsByCountry', async (_req, res, next) => {
  if (!requireSubsection('authors-by-country', res)) return;
  try {
    sendCsv(res, await csvExporter.exportAuthorsByCountry());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportAuthorsByInstitution', async (_req, res, next) => {
  if (!requireSubsection('authors-by-institution', res)) return;
  try {
    sendCsv(res, await csvExporter.exportAuthorsByInstitution());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportReviewersByCountry', (_req, res) => {
  if (!requireSubsection('reviewers-by-country', res)) return;
  sendCsv(res, csvExporter.exportReviewersByCountry());
});

app.get('/publicStats/exportReviewersByInstitution', (_req, res) => {
  if (!requireSubsection('reviewers-by-institution', res)) return;
  sendCsv(res, csvExporter.exportReviewersByInstitution());
});

app.get('/publicStats/exportReviewerList', (req, res) => {
  if (!requireSubsection('reviewer-list', res)) return;
  sendCsv(res, csvExporter.exportReviewerList(validateYear(req.query.year)));
});

app.get('/publicStats/exportFirstDecision', (req, res) => {
  if (!requireSubsection('first-decision-stats', res)) return;
  const locale = getRequestLocale(req, res);
  sendCsv(res, csvExporter.exportFirstDecision(validateYear(req.query.year), locale));
});

app.get('/publicStats/exportAcceptancePublication', (req, res) => {
  if (!requireSubsection('acceptance-publication-stats', res)) return;
  sendCsv(res, csvExporter.exportAcceptancePublication(validateYear(req.query.year)));
});

app.get('/publicStats/exportIssues', (req, res) => {
  if (!requireSubsection('general-issues', res)) return;
  sendCsv(res, csvExporter.exportIssues(validateYear(req.query.year)));
});

app.get('/publicStats/exportSections', (req, res) => {
  if (!requireSubsection('general-sections', res)) return;
  sendCsv(res, csvExporter.exportSections(validateYear(req.query.year)));
});

app.get('/publicStats/exportLanguageTrends', async (req, res, next) => {
  if (!requireSubsection('language-trends', res)) return;
  try {
    const locale = getRequestLocale(req, res);
    sendCsv(res, await csvExporter.exportLanguageTrends(locale));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportLanguages', async (req, res, next) => {
  if (!requireSubsection('general-languages', res)) return;
  try {
    const locale = getRequestLocale(req, res);
    const issueId = validatePositiveInt(req.query.issueId);
    sendCsv(res, await csvExporter.exportLanguages(issueId, locale));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportTopCited', async (req, res, next) => {
  if (!requireAnySubsection(['top-cited', 'citation-evolution'], res)) return;
  try {
    sendCsv(res, await csvExporter.exportTopCited(validateLimit(req.query.limit, 100, 500)));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportCitationEvolution', async (_req, res, next) => {
  if (!requireSubsection('citation-evolution', res)) return;
  try {
    sendCsv(res, await csvExporter.exportCitationEvolution());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportOpenAccessStats', async (_req, res, next) => {
  if (!requireSubsection('open-access-stats', res)) return;
  try {
    sendCsv(res, await csvExporter.exportOpenAccessStats());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportCitationsByCountry', async (_req, res, next) => {
  if (!requireSubsection('citations-map', res)) return;
  try {
    sendCsv(res, await csvExporter.exportCitationsByCountry());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportThematicProfile', async (_req, res, next) => {
  if (!requireSubsection('thematic-profile', res)) return;
  try {
    sendCsv(res, await csvExporter.exportThematicProfile());
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportCitingJournals', async (req, res, next) => {
  if (!requireSubsection('citing-journals', res)) return;
  try {
    sendCsv(res, await csvExporter.exportCitingJournals(validateYear(req.query.year)));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportCitingInstitutions', async (req, res, next) => {
  if (!requireSubsection('citing-journals', res)) return;
  try {
    sendCsv(res, await csvExporter.exportCitingInstitutions(validateYear(req.query.year)));
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportBibliometricNotebook', async (req, res, next) => {
  if (!requireSubsection('bibliometric-notebook', res)) return;
  try {
    const rawId =
      (typeof req.query.identifier === 'string' && req.query.identifier.trim()) ||
      (typeof req.query.sourceId === 'string' && req.query.sourceId.trim()) ||
      (typeof req.query.issn === 'string' && req.query.issn.trim()) ||
      '';
    let target: string | undefined;
    if (rawId) {
      const parsed = normalizeJournalIdentifier(rawId);
      if (!parsed.sourceId && !parsed.issn) {
        sendJsonError(res, 'Invalid OpenAlex ID or ISSN format (e.g. S2764681832 or 1386-6710).', 400);
        return;
      }
      target = parsed.sourceId || parsed.issn;
    }
    const payload = await csvExporter.exportBibliometricNotebook(target);
    sendCsv(res, payload);
  } catch (err) {
    next(err);
  }
});

app.get('/publicStats/exportFullReport', (req, res) => {
  sendCsv(res, csvExporter.exportFullReport(validateYear(req.query.year)));
});

// ---- Article & Issue Detail Views (targets for table links) ----

app.get('/article/view/:id', (req, res) => {
  const locale = getRequestLocale(req, res);
  const id = validatePositiveInt(req.params.id);
  const article = id ? statsService.getArticleById(id) : null;
  if (!article) {
    res.status(404).send('Article not found');
    return;
  }
  const totalDownloads = Object.values(article.downloadsByYear).reduce((a, b) => a + b, 0);
  const totalViews = Object.values(article.viewsByYear).reduce((a, b) => a + b, 0);
  const totalCitations = Object.values(article.citationsByYear).reduce((a, b) => a + b, 0);
  res.render('detail', {
    locale,
    t: (key: string, fallback?: string) => translate(locale, key, fallback),
    primaryColor: getSettings().primaryColor,
    kind: 'article',
    title: article.title,
    article,
    totalDownloads,
    totalViews,
    totalCitations,
    issue: null,
    issueArticles: [],
  });
});

app.get('/issue/view/:id', (req, res) => {
  const locale = getRequestLocale(req, res);
  const id = validatePositiveInt(req.params.id);
  const issue = id ? statsService.getIssueById(id) : null;
  if (!issue) {
    res.status(404).send('Issue not found');
    return;
  }
  const issueArticles = ARTICLES.filter((a) => a.issueId === issue.id);
  res.render('detail', {
    locale,
    t: (key: string, fallback?: string) => translate(locale, key, fallback),
    primaryColor: getSettings().primaryColor,
    kind: 'issue',
    title: issue.title,
    article: null,
    totalDownloads: 0,
    totalViews: 0,
    totalCitations: 0,
    issue,
    issueArticles,
  });
});

// Error fallback
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: true, message: 'Internal server error', code: 500 });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Public Statistics Dashboard listening on http://0.0.0.0:${PORT}`);
});
