export const MIN_YEAR = 2015;
export const DEFAULT_COLOR = '#8b2635';

export const SECTION_GROUPS: Record<string, string> = {
  general: 'plugins.generic.publicStats.settings.section.general',
  editorial: 'plugins.generic.publicStats.settings.section.editorial',
  reach: 'plugins.generic.publicStats.settings.section.reach',
  impact: 'plugins.generic.publicStats.settings.section.impact',
};

export const OPT_IN_SUBSECTIONS = [
  'reviewer-list',
  'author-individual-stats',
];

export const SUBSECTIONS: Record<string, Record<string, string>> = {
  general: {
    'monthly-trends': 'plugins.generic.publicStats.monthlyTrends',
    'annual-trends': 'plugins.generic.publicStats.annualTrends',
    'general-downloads': 'plugins.generic.publicStats.contributionsDownloads',
    'general-views': 'plugins.generic.publicStats.contributionsViews',
    'general-sections': 'plugins.generic.publicStats.sections',
    'general-issues': 'plugins.generic.publicStats.issues',
    'general-languages': 'plugins.generic.publicStats.languageDistribution',
    'language-trends': 'plugins.generic.publicStats.languageTrends',
    'geographic-distribution': 'plugins.generic.publicStats.geographicDistribution',
  },
  editorial: {
    'author-individual-stats': 'plugins.generic.publicStats.authorIndividualStats',
    'editorial-submissions': 'plugins.generic.publicStats.monthlyContributions',
    'editorial-annual': 'plugins.generic.publicStats.annualContributions',
    'authors-by-country': 'plugins.generic.publicStats.authorsByCountry',
    'authors-by-institution': 'plugins.generic.publicStats.authorsByInstitution',
    'reviewers-by-country': 'plugins.generic.publicStats.reviewersByCountry',
    'reviewers-by-institution': 'plugins.generic.publicStats.reviewersByInstitution',
    'reviewer-list': 'plugins.generic.publicStats.reviewerList',
    'first-decision-stats': 'plugins.generic.publicStats.firstDecisionDays',
    'acceptance-publication-stats': 'plugins.generic.publicStats.acceptancePublicationDays',
    'rejection-rate': 'plugins.generic.publicStats.rejectionRate',
  },
  reach: {
    'recent-downloads': 'plugins.generic.publicStats.mostDownloaded60Days',
    'recent-views': 'plugins.generic.publicStats.mostViewed60Days',
  },
  impact: {
    'bibliometric-notebook': 'plugins.generic.publicStats.bibliometricNotebook',
    'top-cited': 'plugins.generic.publicStats.topCitedArticles',
    'citation-evolution': 'plugins.generic.publicStats.citationEvolution',
    'open-access-stats': 'plugins.generic.publicStats.openAccessStats',
    'thematic-profile': 'plugins.generic.publicStats.thematicProfile',
    'citations-map': 'plugins.generic.publicStats.citationsByCountry',
    'citing-journals': 'plugins.generic.publicStats.citingJournals',
  },
};

export interface ColorVariants {
  primary: string;
  light: string;
  dark: string;
  darker: string;
  rgb: string;
}

export function getDefaultColorVariants(): ColorVariants {
  return {
    primary: '#8b2635',
    light: '#9b3645',
    dark: '#6b1e2a',
    darker: '#5b1620',
    rgb: '139, 38, 53',
  };
}

function adjustBrightness(r: number, g: number, b: number, factor: number): string {
  const clamp = (n: number) => Math.round(Math.min(255, Math.max(0, n)));
  const hex = (n: number) => clamp(n).toString(16).padStart(2, '0');
  return `#${hex(r * factor)}${hex(g * factor)}${hex(b * factor)}`;
}

export function calculateColorVariants(inputHex: string): ColorVariants {
  let hex = inputHex.trim().replace(/^#/, '').toLowerCase();
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  }
  if (!/^[a-f0-9]{6}$/.test(hex)) {
    return getDefaultColorVariants();
  }
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);

  return {
    primary: `#${hex}`,
    light: adjustBrightness(r, g, b, 1.12),
    dark: adjustBrightness(r, g, b, 0.77),
    darker: adjustBrightness(r, g, b, 0.65),
    rgb: `${r}, ${g}, ${b}`,
  };
}

export function getAllSubsectionIds(): string[] {
  return Object.values(SUBSECTIONS).flatMap((group) => Object.keys(group));
}

export function getAvailableYears(): string[] {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];
  for (let y = currentYear; y >= MIN_YEAR; y--) {
    years.push(String(y));
  }
  return years;
}

export function validateYear(raw: unknown): string | null {
  if (typeof raw !== 'string' || !/^\d{4}$/.test(raw.trim())) {
    return null;
  }
  const y = parseInt(raw.trim(), 10);
  const maxYear = new Date().getFullYear() + 1;
  if (y < MIN_YEAR || y > maxYear) {
    return null;
  }
  return String(y);
}

export function validateLimit(raw: unknown, defaultVal: number, maxVal: number): number {
  if (typeof raw !== 'string' || !/^\d+$/.test(raw.trim())) {
    return defaultVal;
  }
  const n = parseInt(raw.trim(), 10);
  if (n < 1) return defaultVal;
  return Math.min(n, maxVal);
}

export function validatePositiveInt(raw: unknown): number | null {
  if (typeof raw !== 'string' || !/^\d+$/.test(raw.trim())) {
    return null;
  }
  const n = parseInt(raw.trim(), 10);
  return n > 0 ? n : null;
}
