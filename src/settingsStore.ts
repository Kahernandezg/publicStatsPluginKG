import {
  DEFAULT_COLOR,
  SUBSECTIONS,
  getAllSubsectionIds,
  calculateColorVariants,
  type ColorVariants,
} from './constants.js';

export interface PluginSettings {
  primaryColor: string;
  openAlexEmail: string;
  openAlexSourceId: string;
  journalIssn: string;
  journalName: string;
  enabledSubsections: string[];
}

export function normalizeIssn(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().toUpperCase().replace(/[^0-9X]/g, '');
  if (cleaned.length !== 8 || !/^\d{7}[\dX]$/.test(cleaned)) {
    return '';
  }
  return `${cleaned.slice(0, 4)}-${cleaned.slice(4)}`;
}

export function normalizeOpenAlexSourceId(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  const withoutHost = trimmed.replace(/^https?:\/\/(www\.)?openalex\.org\/(sources\/)?/i, '');
  const upper = withoutHost.toUpperCase();
  if (/^S\d{4,15}$/.test(upper)) {
    return upper;
  }
  return '';
}

export function normalizeJournalIdentifier(raw: unknown): { sourceId: string; issn: string } {
  const sourceId = normalizeOpenAlexSourceId(raw);
  if (sourceId) return { sourceId, issn: '' };
  const issn = normalizeIssn(raw);
  return { sourceId: '', issn };
}

const settings: PluginSettings = {
  primaryColor: DEFAULT_COLOR,
  openAlexEmail: process.env.OPENALEX_EMAIL || '',
  openAlexSourceId: normalizeOpenAlexSourceId(process.env.OPENALEX_SOURCE_ID) || '',
  journalIssn: normalizeIssn(process.env.JOURNAL_ISSN) || '1386-6710',
  journalName: '',
  enabledSubsections: getAllSubsectionIds(),
};

export function getSettings(): PluginSettings {
  return {
    ...settings,
    enabledSubsections: [...settings.enabledSubsections],
  };
}

export function getColorVariants(): ColorVariants {
  return calculateColorVariants(settings.primaryColor);
}

export function getDefaultSection(): string {
  for (const groupSections of Object.values(SUBSECTIONS)) {
    for (const sectionId of Object.keys(groupSections)) {
      if (settings.enabledSubsections.includes(sectionId)) {
        return sectionId;
      }
    }
  }
  return 'monthly-trends';
}

export function updateSettings(input: {
  primaryColor?: string;
  openAlexEmail?: string;
  openAlexSourceId?: string;
  journalIssn?: string;
  journalName?: string;
  enabledSubsections?: string[];
}): PluginSettings {
  if (typeof input.primaryColor === 'string') {
    const hex = input.primaryColor.trim();
    if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex)) {
      settings.primaryColor = hex;
    } else {
      settings.primaryColor = DEFAULT_COLOR;
    }
  }

  if (typeof input.openAlexEmail === 'string') {
    settings.openAlexEmail = input.openAlexEmail.trim();
  }

  if (typeof input.openAlexSourceId === 'string') {
    settings.openAlexSourceId = input.openAlexSourceId.trim()
      ? normalizeOpenAlexSourceId(input.openAlexSourceId)
      : '';
  }

  if (typeof input.journalIssn === 'string') {
    settings.journalIssn = input.journalIssn.trim() ? normalizeIssn(input.journalIssn) : '';
  }

  if (typeof input.journalName === 'string') {
    settings.journalName = input.journalName.trim();
  }

  if (Array.isArray(input.enabledSubsections)) {
    const valid = new Set(getAllSubsectionIds());
    settings.enabledSubsections = input.enabledSubsections.filter((id) => valid.has(id));
  }

  return getSettings();
}
