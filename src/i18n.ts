import fs from 'node:fs';
import path from 'node:path';

export type SupportedLocale = 'en' | 'es' | 'ca';

const SUPPORTED_LOCALES: SupportedLocale[] = ['en', 'es', 'ca'];

function unescapePoString(str: string): string {
  return str
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

function parsePoFile(filePath: string): Record<string, string> {
  const content = fs.readFileSync(filePath, 'utf-8');
  const dict: Record<string, string> = {};
  let currentId: string | null = null;
  let currentStr = '';
  let mode: 'msgid' | 'msgstr' | null = null;

  const commit = () => {
    if (currentId !== null && currentId !== '') {
      dict[currentId] = currentStr;
    }
    currentId = null;
    currentStr = '';
    mode = null;
  };

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      if (!line) commit();
      continue;
    }

    if (line.startsWith('msgid ')) {
      commit();
      mode = 'msgid';
      const match = line.match(/^msgid\s+"(.*)"$/);
      currentId = match ? unescapePoString(match[1]) : '';
    } else if (line.startsWith('msgstr ')) {
      mode = 'msgstr';
      const match = line.match(/^msgstr\s+"(.*)"$/);
      currentStr = match ? unescapePoString(match[1]) : '';
    } else if (line.startsWith('"') && line.endsWith('"')) {
      const fragment = unescapePoString(line.slice(1, -1));
      if (mode === 'msgid' && currentId !== null) {
        currentId += fragment;
      } else if (mode === 'msgstr') {
        currentStr += fragment;
      }
    }
  }
  commit();
  return dict;
}

const dictionaries: Record<SupportedLocale, Record<string, string>> = {
  en: {},
  es: {},
  ca: {},
};

for (const loc of SUPPORTED_LOCALES) {
  const poPath = path.join(process.cwd(), 'locale', loc, 'locale.po');
  if (fs.existsSync(poPath)) {
    dictionaries[loc] = parsePoFile(poPath);
  }
}

export function resolveLocale(raw: unknown): SupportedLocale {
  if (typeof raw === 'string') {
    const norm = raw.toLowerCase().slice(0, 2);
    if (norm === 'es' || norm === 'ca' || norm === 'en') {
      return norm;
    }
  }
  return 'en';
}

export function translate(locale: SupportedLocale | string, key: string, fallback?: string): string {
  const loc = resolveLocale(locale);
  return dictionaries[loc]?.[key] || dictionaries.en?.[key] || fallback || key;
}

export function buildJsI18nObject(locale: SupportedLocale): Record<string, string> {
  const t = (k: string) => translate(locale, k);
  return {
    downloads: t('plugins.generic.publicStats.downloads'),
    views: t('plugins.generic.publicStats.views'),
    received: t('plugins.generic.publicStats.received'),
    published: t('plugins.generic.publicStats.published'),
    declined: t('plugins.generic.publicStats.declined'),
    inProcess: t('plugins.generic.publicStats.inProcess'),
    totalReceived: t('plugins.generic.publicStats.totalReceived'),
    totalAccesses: t('plugins.generic.publicStats.totalAccesses'),
    errorLoading: t('plugins.generic.publicStats.errorLoading'),
    monthlyOverview: t('plugins.generic.publicStats.monthlyOverview'),
    mostDownloadedArticles: t('plugins.generic.publicStats.mostDownloadedArticles'),
    mostViewedArticles: t('plugins.generic.publicStats.mostViewedArticles'),
    downloadsByIssue: t('plugins.generic.publicStats.downloadsByIssue'),
    downloadsBySection: t('plugins.generic.publicStats.downloadsBySection'),
    submissionsOverview: t('plugins.generic.publicStats.submissionsOverview'),
    totalAuthors: t('plugins.generic.publicStats.totalAuthors'),
    totalReviewers: t('plugins.generic.publicStats.totalReviewers'),
    otherInstitutions: t('plugins.generic.publicStats.otherInstitutions'),
    acceptancePublicationStats: t('plugins.generic.publicStats.acceptancePublicationDaysTitle'),
    firstDecisionStats: t('plugins.generic.publicStats.firstDecisionDaysTitle'),
    rejectionRatePercent: t('plugins.generic.publicStats.rejectionRatePercent'),
    overallRejectionRate: t('plugins.generic.publicStats.overallRejectionRate'),
    peakRejectionYear: t('plugins.generic.publicStats.peakRejectionYear'),
    noDataAvailable: t('plugins.generic.publicStats.noDataAvailable'),
    noDataMessage: t('plugins.generic.publicStats.noDataMessage'),
    noAuthorsData: t('plugins.generic.publicStats.noAuthorsData'),
    noReviewersData: t('plugins.generic.publicStats.noReviewersData'),
    noReviewerListData: t('plugins.generic.publicStats.noReviewerListData'),
    reviewerListCardTitle: t('plugins.generic.publicStats.reviewerListCardTitle'),
    noInstitutionData: t('plugins.generic.publicStats.noInstitutionData'),
    noMonthlyData: t('plugins.generic.publicStats.noMonthlyData'),
    noAnnualData: t('plugins.generic.publicStats.noAnnualData'),
    noIssueData: t('plugins.generic.publicStats.noIssueData'),
    noSectionData: t('plugins.generic.publicStats.noSectionData'),
    noEditorialData: t('plugins.generic.publicStats.noEditorialData'),
    noEditorialAnnualData: t('plugins.generic.publicStats.noEditorialAnnualData'),
    noDownloadsData: t('plugins.generic.publicStats.noDownloadsData'),
    noViewsData: t('plugins.generic.publicStats.noViewsData'),
    noGeographicData: t('plugins.generic.publicStats.noGeographicData'),
    noRecentDownloadsData: t('plugins.generic.publicStats.noRecentDownloadsData'),
    noRecentViewsData: t('plugins.generic.publicStats.noRecentViewsData'),
    externalCitations: t('plugins.generic.publicStats.externalCitations'),
    year: t('plugins.generic.publicStats.year'),
    noCitationData: t('plugins.generic.publicStats.noCitationData'),
    computingPlaceholder: t('plugins.generic.publicStats.computingPlaceholder'),
    citationsReceived: t('plugins.generic.publicStats.citationsReceived'),
    citationsReceivedInYear: t('plugins.generic.publicStats.citationsReceivedInYear'),
    openAccess: t('plugins.generic.publicStats.openAccess'),
    oaPercentage: t('plugins.generic.publicStats.oaPercentage'),
    oaDiamond: t('plugins.generic.publicStats.oaDiamond'),
    oaGold: t('plugins.generic.publicStats.oaGold'),
    oaHybrid: t('plugins.generic.publicStats.oaHybrid'),
    oaGreen: t('plugins.generic.publicStats.oaGreen'),
    oaBronze: t('plugins.generic.publicStats.oaBronze'),
    oaClosed: t('plugins.generic.publicStats.oaClosed'),
    oaUnknown: t('plugins.generic.publicStats.oaUnknown'),
    articlesAnalyzed: t('plugins.generic.publicStats.articlesAnalyzed'),
    noOaData: t('plugins.generic.publicStats.noOaData'),
    articlesInArea: t('plugins.generic.publicStats.articlesInArea'),
    noThematicData: t('plugins.generic.publicStats.noThematicData'),
    citationsFromCountry: t('plugins.generic.publicStats.citationsFromCountry'),
    noCitationMapData: t('plugins.generic.publicStats.noCitationMapData'),
    noCitingJournalsData: t('plugins.generic.publicStats.noCitingJournalsData'),
    citationsFromJournal: t('plugins.generic.publicStats.citationsFromJournal'),
    citedArticlesFromJournal: t('plugins.generic.publicStats.citedArticlesFromJournal'),
    timesCited: t('plugins.generic.publicStats.timesCited'),
    allTime: t('plugins.generic.publicStats.allTime'),
    noLanguageData: t('plugins.generic.publicStats.noLanguageData'),
    noLanguageTrendsData: t('plugins.generic.publicStats.noLanguageTrendsData'),
    totalArticles: t('plugins.generic.publicStats.totalArticles'),
    languagesIdentified: t('plugins.generic.publicStats.languagesIdentified'),
    leadingLanguage: t('plugins.generic.publicStats.leadingLanguage'),
    dataPeriod: t('plugins.generic.publicStats.dataPeriod'),
    affiliation: t('plugins.generic.publicStats.affiliation'),
    annualStats: t('plugins.generic.publicStats.annualStats'),
    articleTitle: t('plugins.generic.publicStats.articleTitle'),
    authors: t('plugins.generic.publicStats.authors'),
    authorsByCountry: t('plugins.generic.publicStats.authorsByCountry'),
    citations: t('plugins.generic.publicStats.citations'),
    country: t('plugins.generic.publicStats.country'),
    countryStats: t('plugins.generic.publicStats.countryStats'),
    days: t('plugins.generic.publicStats.days'),
    daysAverage: t('plugins.generic.publicStats.daysAverage'),
    editorialStats: t('plugins.generic.publicStats.editorialStats'),
    export: t('plugins.generic.publicStats.export'),
    exportCsv: t('plugins.generic.publicStats.exportCsv'),
    exportOptions: t('plugins.generic.publicStats.exportOptions'),
    fullReport: t('plugins.generic.publicStats.fullReport'),
    monthlyStats: t('plugins.generic.publicStats.monthlyStats'),
    name: t('plugins.generic.publicStats.name'),
    noArticles: t('plugins.generic.publicStats.noArticles'),
    noArticlesData: t('plugins.generic.publicStats.noArticlesData'),
    noCoAuthors: t('plugins.generic.publicStats.noCoAuthors'),
    noDecisionData: t('plugins.generic.publicStats.noDecisionData'),
    noPublicationData: t('plugins.generic.publicStats.noPublicationData'),
    publications: t('plugins.generic.publicStats.publications'),
    publicationsReviewed: t('plugins.generic.publicStats.publicationsReviewed'),
    reviewersByCountry: t('plugins.generic.publicStats.reviewersByCountry'),
    selectAuthorPlaceholder: t('plugins.generic.publicStats.selectAuthorPlaceholder'),
    submissionsReviewed: t('plugins.generic.publicStats.submissionsReviewed'),
    topCited: t('plugins.generic.publicStats.topCited'),
    topCitedArticles: t('plugins.generic.publicStats.topCitedArticles'),
    topDownloaded: t('plugins.generic.publicStats.topDownloaded'),
    topViewed: t('plugins.generic.publicStats.topViewed'),
    totalPublications: t('plugins.generic.publicStats.totalPublications'),
    totalSubmissions: t('plugins.generic.publicStats.totalSubmissions'),
    nbSourceLive: t('plugins.generic.publicStats.notebook.sourceLive'),
    nbSourceFallback: t('plugins.generic.publicStats.notebook.sourceFallback'),
    nbWorksIndexed: t('plugins.generic.publicStats.notebook.worksIndexed'),
    nbTotalCitations: t('plugins.generic.publicStats.notebook.totalCitations'),
    nbCitationsPerWork: t('plugins.generic.publicStats.notebook.citationsPerWork'),
    nbHIndex: t('plugins.generic.publicStats.notebook.hIndex'),
    nbI10Index: t('plugins.generic.publicStats.notebook.i10Index'),
    nbTwoYearImpact: t('plugins.generic.publicStats.notebook.twoYearImpact'),
    nbDoiCoverage: t('plugins.generic.publicStats.notebook.doiCoverage'),
    nbOrcidCoverage: t('plugins.generic.publicStats.notebook.orcidCoverage'),
    nbOaCoverage: t('plugins.generic.publicStats.notebook.oaCoverage'),
    nbSdgCoverage: t('plugins.generic.publicStats.notebook.sdgCoverage'),
    nbSelfCitationRate: t('plugins.generic.publicStats.notebook.selfCitationRate'),
    nbExternalCitations: t('plugins.generic.publicStats.notebook.externalCitations'),
    nbSelfCitations: t('plugins.generic.publicStats.notebook.selfCitations'),
    nbObservedAuthors: t('plugins.generic.publicStats.notebook.observedAuthors'),
    nbLotkaTheoretical: t('plugins.generic.publicStats.notebook.lotkaTheoretical'),
    nbWorksPublished: t('plugins.generic.publicStats.notebook.worksPublished'),
    nbTopicsTitle: t('plugins.generic.publicStats.notebook.topicsTitle'),
    nbGlobalReach: t('plugins.generic.publicStats.notebook.globalReach'),
    nbSources: t('plugins.generic.publicStats.notebook.sources'),
    nbCountries: t('plugins.generic.publicStats.notebook.countries'),
    nbSinglePaperAuthors: t('plugins.generic.publicStats.notebook.singlePaperAuthors'),
    nbUniqueAuthors: t('plugins.generic.publicStats.notebook.uniqueAuthors'),
    nbActiveYears: t('plugins.generic.publicStats.notebook.activeYears'),
    nbPrimaryTopic: t('plugins.generic.publicStats.notebook.primaryTopic'),
    nbOaTitle: t('plugins.generic.publicStats.notebook.oaTitle'),
    nbAuthorsTitle: t('plugins.generic.publicStats.notebook.authorsTitle'),
    nbCountriesTitle: t('plugins.generic.publicStats.notebook.countriesTitle'),
    nbInstitutionsTitle: t('plugins.generic.publicStats.notebook.institutionsTitle'),
    nbCitingCountriesTitle: t('plugins.generic.publicStats.notebook.citingCountriesTitle'),
    nbCitingJournalsTitle: t('plugins.generic.publicStats.notebook.citingJournalsTitle'),
    journalBarTitle: t('plugins.generic.publicStats.journalBar.title'),
    journalBarConnected: t('plugins.generic.publicStats.journalBar.connected'),
  };
}

