export type OpenAccessType = 'diamond' | 'gold' | 'hybrid' | 'green' | 'bronze' | 'closed' | 'unknown';

export interface JournalIssue {
  id: number;
  volume: number;
  number: number;
  year: number;
  title: string;
  label: string;
  datePublished: string;
  urlPublished: string;
}

export interface JournalSection {
  id: number;
  title: string;
}

export interface AuthorRecord {
  key: string;
  ids: number[];
  fullName: string;
  affiliation: string;
  countryCode: string;
  countryName: string;
  orcid: string | null;
}

export interface ArticleRecord {
  submissionId: number;
  title: string;
  authors: string;
  authorKeys: string[];
  issueId: number;
  sectionId: number;
  sectionTitle: string;
  languageCode: string;
  datePublished: string;
  year: number;
  doi: string;
  urlPublished: string;
  oaType: OpenAccessType;
  topics: string[];
  /** Downloads broken down by year (e.g. { 2024: 410, 2025: 520 }) */
  downloadsByYear: Record<number, number>;
  /** Views broken down by year */
  viewsByYear: Record<number, number>;
  /** Last 60 days activity */
  recentDownloads: number;
  recentViews: number;
  /** External citations broken down by citation year */
  citationsByYear: Record<number, number>;
}

export interface ReviewerRecord {
  id: number;
  fullName: string;
  affiliation: string;
  countryCode: string;
  countryName: string;
  yearsActive: number[];
}

export interface EditorialMonthRecord {
  year: number;
  month: number; // 1..12
  received: number;
  published: number;
  declined: number;
  inProcess: number;
}

export interface FirstDecisionRecord {
  submission_id: number;
  date_submitted: string;
  date_decided: string;
  days_to_decision: number;
  decision_key: 'accept' | 'revisions' | 'decline';
  has_review: boolean;
  year: number;
}

export interface AcceptancePublicationRecord {
  submission_id: number;
  date_submitted: string;
  date_published: string;
  days_to_publication: number;
  has_review: boolean;
  year: number;
}

export interface CitingJournalCitedArticle {
  id: number;
  title: string;
  authors: string;
  year: number;
  citation_year: number;
  times_cited: number;
  url: string;
}

export interface CitingJournalRecord {
  id: string;
  name: string;
  issn: string;
  type: string;
  host_organization: string;
  citations: number;
  citations_by_year: Record<string, number>;
  cited_articles: CitingJournalCitedArticle[];
}

export interface CitingInstitutionRecord {
  name: string;
  country_code: string;
  country_name: string;
  type: string;
  citations: number;
  citations_by_year: Record<string, number>;
}

export const SECTIONS: JournalSection[] = [
  { id: 1, title: 'Research Articles' },
  { id: 2, title: 'Review Essays' },
  { id: 3, title: 'Case Studies' },
  { id: 4, title: 'Brief Reports' },
  { id: 5, title: 'Editorial Notes' },
];

export const ISSUES: JournalIssue[] = [
  { id: 16, volume: 9, number: 1, year: 2026, title: 'Vol. 9 No. 1 (2026): Open Science Infrastructures', label: 'Vol. 9 No. 1 (2026)', datePublished: '2026-02-15', urlPublished: '/issue/view/16' },
  { id: 15, volume: 8, number: 2, year: 2025, title: 'Vol. 8 No. 2 (2025): Multilingual Scholarly Publishing', label: 'Vol. 8 No. 2 (2025)', datePublished: '2025-10-20', urlPublished: '/issue/view/15' },
  { id: 14, volume: 8, number: 1, year: 2025, title: 'Vol. 8 No. 1 (2025): Research Assessment & Metrics', label: 'Vol. 8 No. 1 (2025)', datePublished: '2025-04-12', urlPublished: '/issue/view/14' },
  { id: 13, volume: 7, number: 2, year: 2024, title: 'Vol. 7 No. 2 (2024): Diamond Open Access Models', label: 'Vol. 7 No. 2 (2024)', datePublished: '2024-11-05', urlPublished: '/issue/view/13' },
  { id: 12, volume: 7, number: 1, year: 2024, title: 'Vol. 7 No. 1 (2024): Peer Review Transparency', label: 'Vol. 7 No. 1 (2024)', datePublished: '2024-05-18', urlPublished: '/issue/view/12' },
  { id: 11, volume: 6, number: 2, year: 2023, title: 'Vol. 6 No. 2 (2023): Citation Networks & Discovery', label: 'Vol. 6 No. 2 (2023)', datePublished: '2023-11-10', urlPublished: '/issue/view/11' },
  { id: 10, volume: 6, number: 1, year: 2023, title: 'Vol. 6 No. 1 (2023): Digital Humanities Repositories', label: 'Vol. 6 No. 1 (2023)', datePublished: '2023-04-22', urlPublished: '/issue/view/10' },
  { id: 9, volume: 5, number: 2, year: 2022, title: 'Vol. 5 No. 2 (2022): FAIR Data & Reproducibility', label: 'Vol. 5 No. 2 (2022)', datePublished: '2022-10-14', urlPublished: '/issue/view/9' },
  { id: 8, volume: 5, number: 1, year: 2022, title: 'Vol. 5 No. 1 (2022): Academic Library Consortia', label: 'Vol. 5 No. 1 (2022)', datePublished: '2022-03-30', urlPublished: '/issue/view/8' },
  { id: 7, volume: 4, number: 2, year: 2021, title: 'Vol. 4 No. 2 (2021): Preprints & Rapid Dissemination', label: 'Vol. 4 No. 2 (2021)', datePublished: '2021-11-02', urlPublished: '/issue/view/7' },
  { id: 6, volume: 4, number: 1, year: 2021, title: 'Vol. 4 No. 1 (2021): Persistent Identifiers & Metadata', label: 'Vol. 4 No. 1 (2021)', datePublished: '2021-04-19', urlPublished: '/issue/view/6' },
  { id: 5, volume: 3, number: 1, year: 2020, title: 'Vol. 3 No. 1 (2020): Open Educational Resources', label: 'Vol. 3 No. 1 (2020)', datePublished: '2020-06-25', urlPublished: '/issue/view/5' },
  { id: 4, volume: 2, number: 1, year: 2019, title: 'Vol. 2 No. 1 (2019): Institutional Repositories', label: 'Vol. 2 No. 1 (2019)', datePublished: '2019-07-11', urlPublished: '/issue/view/4' },
  { id: 3, volume: 1, number: 2, year: 2018, title: 'Vol. 1 No. 2 (2018): Mediterranean Research Perspectives', label: 'Vol. 1 No. 2 (2018)', datePublished: '2018-11-28', urlPublished: '/issue/view/3' },
  { id: 2, volume: 1, number: 1, year: 2017, title: 'Vol. 1 No. 1 (2017): Inaugural Issue', label: 'Vol. 1 No. 1 (2017)', datePublished: '2017-06-15', urlPublished: '/issue/view/2' },
];

export const AUTHORS: AuthorRecord[] = [
  { key: 'marta_soler', ids: [101], fullName: 'Marta Soler-Vidal', affiliation: 'Universitat Rovira i Virgili', countryCode: 'ES', countryName: 'Spain', orcid: '0000-0002-1845-3921' },
  { key: 'carlos_mendoza', ids: [102], fullName: 'Carlos Mendoza-Ruiz', affiliation: 'Universidad Nacional Autónoma de México', countryCode: 'MX', countryName: 'Mexico', orcid: '0000-0001-7432-8810' },
  { key: 'elena_martinez', ids: [103], fullName: 'Elena Martínez-Cano', affiliation: 'Universitat de Barcelona', countryCode: 'ES', countryName: 'Spain', orcid: '0000-0003-2291-5044' },
  { key: 'sarah_jenkins', ids: [104], fullName: 'Sarah E. Jenkins', affiliation: 'University of Edinburgh', countryCode: 'GB', countryName: 'United Kingdom', orcid: '0000-0002-6619-1128' },
  { key: 'lucas_ferreira', ids: [105], fullName: 'Lucas Ferreira-Lima', affiliation: 'Universidade de São Paulo', countryCode: 'BR', countryName: 'Brazil', orcid: '0000-0001-9054-7732' },
  { key: 'laura_gomez', ids: [106], fullName: 'Laura Gómez-Álvarez', affiliation: 'Universidad de Buenos Aires', countryCode: 'AR', countryName: 'Argentina', orcid: '0000-0002-4901-6539' },
  { key: 'hans_richter', ids: [107], fullName: 'Hans-Peter Richter', affiliation: 'Humboldt-Universität zu Berlin', countryCode: 'DE', countryName: 'Germany', orcid: '0000-0003-1180-4276' },
  { key: 'claire_dubois', ids: [108], fullName: 'Claire Dubois-Laurent', affiliation: 'Université de Montréal', countryCode: 'CA', countryName: 'Canada', orcid: '0000-0001-5528-9940' },
  { key: 'daniel_okafor', ids: [109], fullName: 'Daniel C. Okafor', affiliation: 'University of Cape Town', countryCode: 'ZA', countryName: 'South Africa', orcid: '0000-0002-8140-3305' },
  { key: 'paula_torres', ids: [110], fullName: 'Paula Torres-Castro', affiliation: 'Universidad de los Andes', countryCode: 'CO', countryName: 'Colombia', orcid: '0000-0003-4112-8021' },
  { key: 'marco_bellini', ids: [111], fullName: 'Marco Bellini', affiliation: 'Università di Bologna', countryCode: 'IT', countryName: 'Italy', orcid: '0000-0001-6239-4412' },
  { key: 'david_park', ids: [112], fullName: 'David H. Park', affiliation: 'University of Michigan', countryCode: 'US', countryName: 'United States', orcid: '0000-0002-7731-9084' },
  { key: 'nuria_puig', ids: [113], fullName: 'Núria Puig-Ferrer', affiliation: 'Universitat Rovira i Virgili', countryCode: 'ES', countryName: 'Spain', orcid: '0000-0003-5902-1765' },
  { key: 'anne_vandenberg', ids: [114], fullName: 'Anne van den Berg', affiliation: 'Leiden University', countryCode: 'NL', countryName: 'Netherlands', orcid: '0000-0002-3309-6417' },
  { key: 'kenji_takahashi', ids: [115], fullName: 'Kenji Takahashi', affiliation: 'University of Tokyo', countryCode: 'JP', countryName: 'Japan', orcid: '0000-0001-8443-2209' },
  { key: 'mateo_silva', ids: [116], fullName: 'Mateo Silva-Rojas', affiliation: 'Pontificia Universidad Católica de Chile', countryCode: 'CL', countryName: 'Chile', orcid: '0000-0002-9910-5328' },
];

export const ARTICLES: ArticleRecord[] = [
  {
    submissionId: 1041,
    title: 'Diamond Open Access Governance in European Public Universities',
    authors: 'Marta Soler-Vidal, Elena Martínez-Cano, Hans-Peter Richter',
    authorKeys: ['marta_soler', 'elena_martinez', 'hans_richter'],
    issueId: 16,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'en',
    datePublished: '2026-02-15',
    year: 2026,
    doi: '10.5555/ps.2026.9.1.1041',
    urlPublished: '/article/view/1041',
    oaType: 'diamond',
    topics: ['Open Access Publishing', 'Scholarly Communication', 'Higher Education Policy'],
    downloadsByYear: { 2026: 1840 },
    viewsByYear: { 2026: 2910 },
    recentDownloads: 960,
    recentViews: 1510,
    citationsByYear: { 2026: 8 },
  },
  {
    submissionId: 1042,
    title: 'Infrastructures obertes per a la gestió de dades de recerca a Catalunya',
    authors: 'Núria Puig-Ferrer, Marta Soler-Vidal',
    authorKeys: ['nuria_puig', 'marta_soler'],
    issueId: 16,
    sectionId: 3,
    sectionTitle: 'Case Studies',
    languageCode: 'ca',
    datePublished: '2026-02-15',
    year: 2026,
    doi: '10.5555/ps.2026.9.1.1042',
    urlPublished: '/article/view/1042',
    oaType: 'diamond',
    topics: ['Research Data Management', 'Institutional Repositories', 'Open Science'],
    downloadsByYear: { 2026: 1120 },
    viewsByYear: { 2026: 1790 },
    recentDownloads: 640,
    recentViews: 980,
    citationsByYear: { 2026: 4 },
  },
  {
    submissionId: 1043,
    title: 'Evaluación responsable de la investigación y métricas abiertas en América Latina',
    authors: 'Carlos Mendoza-Ruiz, Laura Gómez-Álvarez, Paula Torres-Castro',
    authorKeys: ['carlos_mendoza', 'laura_gomez', 'paula_torres'],
    issueId: 16,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'es',
    datePublished: '2026-02-15',
    year: 2026,
    doi: '10.5555/ps.2026.9.1.1043',
    urlPublished: '/article/view/1043',
    oaType: 'diamond',
    topics: ['Research Assessment', 'Scientometrics', 'Bibliometrics'],
    downloadsByYear: { 2026: 1490 },
    viewsByYear: { 2026: 2380 },
    recentDownloads: 820,
    recentViews: 1340,
    citationsByYear: { 2026: 6 },
  },
  {
    submissionId: 1031,
    title: 'Multilingual Metadata Discovery in OpenAlex and Crossref Workflows',
    authors: 'Sarah E. Jenkins, Anne van den Berg, Marta Soler-Vidal',
    authorKeys: ['sarah_jenkins', 'anne_vandenberg', 'marta_soler'],
    issueId: 15,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'en',
    datePublished: '2025-10-20',
    year: 2025,
    doi: '10.5555/ps.2025.8.2.1031',
    urlPublished: '/article/view/1031',
    oaType: 'diamond',
    topics: ['Bibliographic Metadata', 'OpenAlex', 'Multilingual Publishing'],
    downloadsByYear: { 2025: 1920, 2026: 1210 },
    viewsByYear: { 2025: 3150, 2026: 1880 },
    recentDownloads: 590,
    recentViews: 940,
    citationsByYear: { 2025: 9, 2026: 16 },
  },
  {
    submissionId: 1032,
    title: 'Revistas científicas multilingües y visibilidad internacional en ciencias sociales',
    authors: 'Elena Martínez-Cano, Carlos Mendoza-Ruiz',
    authorKeys: ['elena_martinez', 'carlos_mendoza'],
    issueId: 15,
    sectionId: 2,
    sectionTitle: 'Review Essays',
    languageCode: 'es',
    datePublished: '2025-10-20',
    year: 2025,
    doi: '10.5555/ps.2025.8.2.1032',
    urlPublished: '/article/view/1032',
    oaType: 'gold',
    topics: ['Multilingual Publishing', 'Scholarly Communication', 'Social Sciences'],
    downloadsByYear: { 2025: 1340, 2026: 890 },
    viewsByYear: { 2025: 2210, 2026: 1410 },
    recentDownloads: 420,
    recentViews: 720,
    citationsByYear: { 2025: 5, 2026: 11 },
  },
  {
    submissionId: 1033,
    title: 'Traduction automatique et édition savante en sciences humaines',
    authors: 'Claire Dubois-Laurent, Marco Bellini',
    authorKeys: ['claire_dubois', 'marco_bellini'],
    issueId: 15,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'fr',
    datePublished: '2025-10-20',
    year: 2025,
    doi: '10.5555/ps.2025.8.2.1033',
    urlPublished: '/article/view/1033',
    oaType: 'green',
    topics: ['Digital Humanities', 'Multilingual Publishing', 'Natural Language Processing'],
    downloadsByYear: { 2025: 960, 2026: 610 },
    viewsByYear: { 2025: 1590, 2026: 1040 },
    recentDownloads: 280,
    recentViews: 470,
    citationsByYear: { 2025: 3, 2026: 8 },
  },
  {
    submissionId: 1034,
    title: 'Polítiques lingüístiques en revistes universitàries de l’arc mediterrani',
    authors: 'Núria Puig-Ferrer, Elena Martínez-Cano',
    authorKeys: ['nuria_puig', 'elena_martinez'],
    issueId: 15,
    sectionId: 4,
    sectionTitle: 'Brief Reports',
    languageCode: 'ca',
    datePublished: '2025-10-20',
    year: 2025,
    doi: '10.5555/ps.2025.8.2.1034',
    urlPublished: '/article/view/1034',
    oaType: 'diamond',
    topics: ['Multilingual Publishing', 'Higher Education Policy', 'Open Access Publishing'],
    downloadsByYear: { 2025: 780, 2026: 460 },
    viewsByYear: { 2025: 1290, 2026: 810 },
    recentDownloads: 210,
    recentViews: 360,
    citationsByYear: { 2025: 2, 2026: 6 },
  },
  {
    submissionId: 1021,
    title: 'Field-Weighted Citation Impact vs. Local Relevance in Regional Journals',
    authors: 'David H. Park, Anne van den Berg, Sarah E. Jenkins',
    authorKeys: ['david_park', 'anne_vandenberg', 'sarah_jenkins'],
    issueId: 14,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'en',
    datePublished: '2025-04-12',
    year: 2025,
    doi: '10.5555/ps.2025.8.1.1021',
    urlPublished: '/article/view/1021',
    oaType: 'diamond',
    topics: ['Bibliometrics', 'Research Assessment', 'Scientometrics'],
    downloadsByYear: { 2025: 2450, 2026: 1380 },
    viewsByYear: { 2025: 3920, 2026: 2140 },
    recentDownloads: 540,
    recentViews: 890,
    citationsByYear: { 2025: 14, 2026: 22 },
  },
  {
    submissionId: 1022,
    title: 'Indicadores de uso público en plataformas editoriales OJS: un estudio comparado',
    authors: 'Marta Soler-Vidal, Lucas Ferreira-Lima',
    authorKeys: ['marta_soler', 'lucas_ferreira'],
    issueId: 14,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'es',
    datePublished: '2025-04-12',
    year: 2025,
    doi: '10.5555/ps.2025.8.1.1022',
    urlPublished: '/article/view/1022',
    oaType: 'diamond',
    topics: ['Open Journal Systems', 'Altmetrics', 'Scholarly Communication'],
    downloadsByYear: { 2025: 2110, 2026: 1120 },
    viewsByYear: { 2025: 3440, 2026: 1760 },
    recentDownloads: 480,
    recentViews: 780,
    citationsByYear: { 2025: 11, 2026: 19 },
  },
  {
    submissionId: 1023,
    title: 'Ciência Aberta e sustentabilidade financeira de periódicos universitários',
    authors: 'Lucas Ferreira-Lima, Mateo Silva-Rojas',
    authorKeys: ['lucas_ferreira', 'mateo_silva'],
    issueId: 14,
    sectionId: 2,
    sectionTitle: 'Review Essays',
    languageCode: 'pt',
    datePublished: '2025-04-12',
    year: 2025,
    doi: '10.5555/ps.2025.8.1.1023',
    urlPublished: '/article/view/1023',
    oaType: 'gold',
    topics: ['Open Access Publishing', 'Open Science', 'Higher Education Policy'],
    downloadsByYear: { 2025: 1580, 2026: 740 },
    viewsByYear: { 2025: 2630, 2026: 1210 },
    recentDownloads: 310,
    recentViews: 520,
    citationsByYear: { 2025: 8, 2026: 14 },
  },
  {
    submissionId: 1011,
    title: 'Collaborative Funding Frameworks for Non-APC Academic Journals',
    authors: 'Hans-Peter Richter, Anne van den Berg, Daniel C. Okafor',
    authorKeys: ['hans_richter', 'anne_vandenberg', 'daniel_okafor'],
    issueId: 13,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'en',
    datePublished: '2024-11-05',
    year: 2024,
    doi: '10.5555/ps.2024.7.2.1011',
    urlPublished: '/article/view/1011',
    oaType: 'diamond',
    topics: ['Open Access Publishing', 'Library Consortia', 'Scholarly Communication'],
    downloadsByYear: { 2024: 1850, 2025: 2210, 2026: 980 },
    viewsByYear: { 2024: 2940, 2025: 3610, 2026: 1540 },
    recentDownloads: 370,
    recentViews: 610,
    citationsByYear: { 2024: 6, 2025: 24, 2026: 21 },
  },
  {
    submissionId: 1012,
    title: 'Publicación diamante en Iberoamérica: costes reales y alianzas institucionales',
    authors: 'Paula Torres-Castro, Carlos Mendoza-Ruiz, Mateo Silva-Rojas',
    authorKeys: ['paula_torres', 'carlos_mendoza', 'mateo_silva'],
    issueId: 13,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'es',
    datePublished: '2024-11-05',
    year: 2024,
    doi: '10.5555/ps.2024.7.2.1012',
    urlPublished: '/article/view/1012',
    oaType: 'diamond',
    topics: ['Open Access Publishing', 'Higher Education Policy', 'Library Consortia'],
    downloadsByYear: { 2024: 1620, 2025: 1980, 2026: 840 },
    viewsByYear: { 2024: 2480, 2025: 3180, 2026: 1320 },
    recentDownloads: 290,
    recentViews: 490,
    citationsByYear: { 2024: 5, 2025: 19, 2026: 17 },
  },
  {
    submissionId: 1013,
    title: 'Editorial Note: Towards Open Peer Review and Public Dashboards',
    authors: 'Marta Soler-Vidal',
    authorKeys: ['marta_soler'],
    issueId: 13,
    sectionId: 5,
    sectionTitle: 'Editorial Notes',
    languageCode: 'en',
    datePublished: '2024-11-05',
    year: 2024,
    doi: '10.5555/ps.2024.7.2.1013',
    urlPublished: '/article/view/1013',
    oaType: 'diamond',
    topics: ['Open Journal Systems', 'Peer Review'],
    downloadsByYear: { 2024: 740, 2025: 890, 2026: 340 },
    viewsByYear: { 2024: 1180, 2025: 1410, 2026: 540 },
    recentDownloads: 110,
    recentViews: 190,
    citationsByYear: { 2024: 2, 2025: 7, 2026: 5 },
  },
  {
    submissionId: 1001,
    title: 'Measuring Reviewer Workload and Turnaround Fairness Across Disciplines',
    authors: 'Sarah E. Jenkins, David H. Park, Claire Dubois-Laurent',
    authorKeys: ['sarah_jenkins', 'david_park', 'claire_dubois'],
    issueId: 12,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'en',
    datePublished: '2024-05-18',
    year: 2024,
    doi: '10.5555/ps.2024.7.1.1001',
    urlPublished: '/article/view/1001',
    oaType: 'hybrid',
    topics: ['Peer Review', 'Research Assessment', 'Scholarly Communication'],
    downloadsByYear: { 2024: 2340, 2025: 1890, 2026: 760 },
    viewsByYear: { 2024: 3820, 2025: 3010, 2026: 1190 },
    recentDownloads: 260,
    recentViews: 430,
    citationsByYear: { 2024: 12, 2025: 27, 2026: 23 },
  },
  {
    submissionId: 1002,
    title: 'Transparència en els processos d’avaluació per parells: experiències europees',
    authors: 'Núria Puig-Ferrer, Marco Bellini',
    authorKeys: ['nuria_puig', 'marco_bellini'],
    issueId: 12,
    sectionId: 3,
    sectionTitle: 'Case Studies',
    languageCode: 'ca',
    datePublished: '2024-05-18',
    year: 2024,
    doi: '10.5555/ps.2024.7.1.1002',
    urlPublished: '/article/view/1002',
    oaType: 'diamond',
    topics: ['Peer Review', 'Open Science'],
    downloadsByYear: { 2024: 1180, 2025: 940, 2026: 390 },
    viewsByYear: { 2024: 1920, 2025: 1510, 2026: 620 },
    recentDownloads: 140,
    recentViews: 230,
    citationsByYear: { 2024: 4, 2025: 11, 2026: 9 },
  },
  {
    submissionId: 991,
    title: 'Citation Graph Completeness in Open Bibliographic Databases',
    authors: 'Anne van den Berg, Kenji Takahashi, David H. Park',
    authorKeys: ['anne_vandenberg', 'kenji_takahashi', 'david_park'],
    issueId: 11,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'en',
    datePublished: '2023-11-10',
    year: 2023,
    doi: '10.5555/ps.2023.6.2.991',
    urlPublished: '/article/view/991',
    oaType: 'gold',
    topics: ['OpenAlex', 'Scientometrics', 'Bibliographic Metadata'],
    downloadsByYear: { 2023: 1510, 2024: 2640, 2025: 2080, 2026: 820 },
    viewsByYear: { 2023: 2450, 2024: 4120, 2025: 3320, 2026: 1310 },
    recentDownloads: 240,
    recentViews: 410,
    citationsByYear: { 2023: 5, 2024: 28, 2025: 34, 2026: 26 },
  },
  {
    submissionId: 992,
    title: 'Redes de coautoría internacional y acceso abierto en revistas latinoamericanas',
    authors: 'Laura Gómez-Álvarez, Paula Torres-Castro, Lucas Ferreira-Lima',
    authorKeys: ['laura_gomez', 'paula_torres', 'lucas_ferreira'],
    issueId: 11,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'es',
    datePublished: '2023-11-10',
    year: 2023,
    doi: '10.5555/ps.2023.6.2.992',
    urlPublished: '/article/view/992',
    oaType: 'green',
    topics: ['Scientometrics', 'Open Access Publishing', 'Social Sciences'],
    downloadsByYear: { 2023: 1190, 2024: 1940, 2025: 1520, 2026: 610 },
    viewsByYear: { 2023: 1890, 2024: 3080, 2025: 2440, 2026: 970 },
    recentDownloads: 175,
    recentViews: 310,
    citationsByYear: { 2023: 4, 2024: 18, 2025: 22, 2026: 15 },
  },
  {
    submissionId: 981,
    title: 'Long-Term Preservation of XML JATS Archives in Humanities Repositories',
    authors: 'Marco Bellini, Elena Martínez-Cano',
    authorKeys: ['marco_bellini', 'elena_martinez'],
    issueId: 10,
    sectionId: 3,
    sectionTitle: 'Case Studies',
    languageCode: 'en',
    datePublished: '2023-04-22',
    year: 2023,
    doi: '10.5555/ps.2023.6.1.981',
    urlPublished: '/article/view/981',
    oaType: 'bronze',
    topics: ['Digital Humanities', 'Institutional Repositories', 'Bibliographic Metadata'],
    downloadsByYear: { 2023: 1420, 2024: 1680, 2025: 1210, 2026: 480 },
    viewsByYear: { 2023: 2290, 2024: 2690, 2025: 1950, 2026: 760 },
    recentDownloads: 150,
    recentViews: 260,
    citationsByYear: { 2023: 6, 2024: 14, 2025: 16, 2026: 11 },
  },
  {
    submissionId: 971,
    title: 'Implementing FAIR Data Principles Across Interdisciplinary Social Science Archives',
    authors: 'Daniel C. Okafor, Hans-Peter Richter, Sarah E. Jenkins',
    authorKeys: ['daniel_okafor', 'hans_richter', 'sarah_jenkins'],
    issueId: 9,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'en',
    datePublished: '2022-10-14',
    year: 2022,
    doi: '10.5555/ps.2022.5.2.971',
    urlPublished: '/article/view/971',
    oaType: 'gold',
    topics: ['Research Data Management', 'Open Science', 'Social Sciences'],
    downloadsByYear: { 2022: 1290, 2023: 2410, 2024: 2150, 2025: 1690, 2026: 650 },
    viewsByYear: { 2022: 2080, 2023: 3890, 2024: 3410, 2025: 2740, 2026: 1020 },
    recentDownloads: 195,
    recentViews: 340,
    citationsByYear: { 2022: 4, 2023: 21, 2024: 29, 2025: 25, 2026: 18 },
  },
  {
    submissionId: 972,
    title: 'Reproducibilidad computacional y depósitos de código en revistas abiertas',
    authors: 'Mateo Silva-Rojas, Marta Soler-Vidal',
    authorKeys: ['mateo_silva', 'marta_soler'],
    issueId: 9,
    sectionId: 2,
    sectionTitle: 'Review Essays',
    languageCode: 'es',
    datePublished: '2022-10-14',
    year: 2022,
    doi: '10.5555/ps.2022.5.2.972',
    urlPublished: '/article/view/972',
    oaType: 'diamond',
    topics: ['Research Data Management', 'Open Science'],
    downloadsByYear: { 2022: 980, 2023: 1710, 2024: 1490, 2025: 1120, 2026: 410 },
    viewsByYear: { 2022: 1580, 2023: 2740, 2024: 2380, 2025: 1810, 2026: 660 },
    recentDownloads: 120,
    recentViews: 205,
    citationsByYear: { 2022: 3, 2023: 14, 2024: 17, 2025: 15, 2026: 10 },
  },
  {
    submissionId: 961,
    title: 'Consortial Subscribe-to-Open Agreements: Lessons from Five European Libraries',
    authors: 'Hans-Peter Richter, Anne van den Berg',
    authorKeys: ['hans_richter', 'anne_vandenberg'],
    issueId: 8,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'en',
    datePublished: '2022-03-30',
    year: 2022,
    doi: '10.5555/ps.2022.5.1.961',
    urlPublished: '/article/view/961',
    oaType: 'closed',
    topics: ['Library Consortia', 'Open Access Publishing'],
    downloadsByYear: { 2022: 1450, 2023: 1920, 2024: 1580, 2025: 1180, 2026: 430 },
    viewsByYear: { 2022: 2350, 2023: 3090, 2024: 2520, 2025: 1910, 2026: 710 },
    recentDownloads: 130,
    recentViews: 215,
    citationsByYear: { 2022: 6, 2023: 19, 2024: 21, 2025: 17, 2026: 12 },
  },
  {
    submissionId: 951,
    title: 'Preprint Adoption Dynamics and Journal Versioning Policies',
    authors: 'Kenji Takahashi, David H. Park, Claire Dubois-Laurent',
    authorKeys: ['kenji_takahashi', 'david_park', 'claire_dubois'],
    issueId: 7,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'en',
    datePublished: '2021-11-02',
    year: 2021,
    doi: '10.5555/ps.2021.4.2.951',
    urlPublished: '/article/view/951',
    oaType: 'green',
    topics: ['Preprints', 'Scholarly Communication', 'Peer Review'],
    downloadsByYear: { 2021: 1120, 2022: 2240, 2023: 1980, 2024: 1540, 2025: 1120, 2026: 390 },
    viewsByYear: { 2021: 1810, 2022: 3620, 2023: 3190, 2024: 2490, 2025: 1810, 2026: 640 },
    recentDownloads: 105,
    recentViews: 175,
    citationsByYear: { 2021: 4, 2022: 22, 2023: 26, 2024: 23, 2025: 19, 2026: 12 },
  },
  {
    submissionId: 941,
    title: 'ORCID, ROR, and DOI Synchronization in University Journal Hosting',
    authors: 'Marta Soler-Vidal, David H. Park',
    authorKeys: ['marta_soler', 'david_park'],
    issueId: 6,
    sectionId: 3,
    sectionTitle: 'Case Studies',
    languageCode: 'en',
    datePublished: '2021-04-19',
    year: 2021,
    doi: '10.5555/ps.2021.4.1.941',
    urlPublished: '/article/view/941',
    oaType: 'diamond',
    topics: ['Bibliographic Metadata', 'Open Journal Systems', 'OpenAlex'],
    downloadsByYear: { 2021: 1380, 2022: 1960, 2023: 1740, 2024: 1410, 2025: 980, 2026: 350 },
    viewsByYear: { 2021: 2210, 2022: 3140, 2023: 2790, 2024: 2260, 2025: 1570, 2026: 560 },
    recentDownloads: 95,
    recentViews: 160,
    citationsByYear: { 2021: 5, 2022: 16, 2023: 19, 2024: 18, 2025: 14, 2026: 9 },
  },
  {
    submissionId: 942,
    title: 'Identificadores persistentes en repositorios universitarios iberoamericanos',
    authors: 'Carlos Mendoza-Ruiz, Paula Torres-Castro',
    authorKeys: ['carlos_mendoza', 'paula_torres'],
    issueId: 6,
    sectionId: 4,
    sectionTitle: 'Brief Reports',
    languageCode: 'es',
    datePublished: '2021-04-19',
    year: 2021,
    doi: '10.5555/ps.2021.4.1.942',
    urlPublished: '/article/view/942',
    oaType: 'diamond',
    topics: ['Institutional Repositories', 'Bibliographic Metadata'],
    downloadsByYear: { 2021: 890, 2022: 1240, 2023: 1080, 2024: 860, 2025: 620, 2026: 220 },
    viewsByYear: { 2021: 1420, 2022: 1990, 2023: 1730, 2024: 1380, 2025: 990, 2026: 360 },
    recentDownloads: 65,
    recentViews: 110,
    citationsByYear: { 2021: 2, 2022: 9, 2023: 11, 2024: 10, 2025: 8, 2026: 5 },
  },
  {
    submissionId: 931,
    title: 'Open Educational Resources and Academic Publishing Synergies',
    authors: 'Claire Dubois-Laurent, Daniel C. Okafor',
    authorKeys: ['claire_dubois', 'daniel_okafor'],
    issueId: 5,
    sectionId: 2,
    sectionTitle: 'Review Essays',
    languageCode: 'en',
    datePublished: '2020-06-25',
    year: 2020,
    doi: '10.5555/ps.2020.3.1.931',
    urlPublished: '/article/view/931',
    oaType: 'gold',
    topics: ['Open Science', 'Higher Education Policy'],
    downloadsByYear: { 2020: 1480, 2021: 1890, 2022: 1540, 2023: 1210, 2024: 910, 2025: 640, 2026: 210 },
    viewsByYear: { 2020: 2380, 2021: 3020, 2022: 2470, 2023: 1940, 2024: 1460, 2025: 1030, 2026: 340 },
    recentDownloads: 60,
    recentViews: 105,
    citationsByYear: { 2020: 5, 2021: 15, 2022: 18, 2023: 15, 2024: 12, 2025: 9, 2026: 6 },
  },
  {
    submissionId: 932,
    title: 'Recursos educacionais abertos em universidades públicas brasileiras',
    authors: 'Lucas Ferreira-Lima, Laura Gómez-Álvarez',
    authorKeys: ['lucas_ferreira', 'laura_gomez'],
    issueId: 5,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'pt',
    datePublished: '2020-06-25',
    year: 2020,
    doi: '10.5555/ps.2020.3.1.932',
    urlPublished: '/article/view/932',
    oaType: 'diamond',
    topics: ['Open Science', 'Higher Education Policy'],
    downloadsByYear: { 2020: 980, 2021: 1320, 2022: 1080, 2023: 840, 2024: 610, 2025: 430, 2026: 150 },
    viewsByYear: { 2020: 1560, 2021: 2110, 2022: 1730, 2023: 1340, 2024: 980, 2025: 690, 2026: 240 },
    recentDownloads: 42,
    recentViews: 75,
    citationsByYear: { 2020: 3, 2021: 10, 2022: 12, 2023: 10, 2024: 8, 2025: 6, 2026: 4 },
  },
  {
    submissionId: 921,
    title: 'Interoperability Between Institutional Repositories and OJS Installations',
    authors: 'Elena Martínez-Cano, Núria Puig-Ferrer, Marta Soler-Vidal',
    authorKeys: ['elena_martinez', 'nuria_puig', 'marta_soler'],
    issueId: 4,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'en',
    datePublished: '2019-07-11',
    year: 2019,
    doi: '10.5555/ps.2019.2.1.921',
    urlPublished: '/article/view/921',
    oaType: 'green',
    topics: ['Institutional Repositories', 'Open Journal Systems', 'Bibliographic Metadata'],
    downloadsByYear: { 2019: 1150, 2020: 1620, 2021: 1490, 2022: 1230, 2023: 980, 2024: 740, 2025: 520, 2026: 180 },
    viewsByYear: { 2019: 1840, 2020: 2590, 2021: 2380, 2022: 1970, 2023: 1570, 2024: 1180, 2025: 830, 2026: 290 },
    recentDownloads: 55,
    recentViews: 90,
    citationsByYear: { 2019: 4, 2020: 12, 2021: 15, 2022: 14, 2023: 11, 2024: 9, 2025: 7, 2026: 4 },
  },
  {
    submissionId: 911,
    title: 'Estudis bibliomètrics sobre la producció científica en llengües romàniques',
    authors: 'Núria Puig-Ferrer, Elena Martínez-Cano, Marco Bellini',
    authorKeys: ['nuria_puig', 'elena_martinez', 'marco_bellini'],
    issueId: 3,
    sectionId: 1,
    sectionTitle: 'Research Articles',
    languageCode: 'ca',
    datePublished: '2018-11-28',
    year: 2018,
    doi: '10.5555/ps.2018.1.2.911',
    urlPublished: '/article/view/911',
    oaType: 'diamond',
    topics: ['Bibliometrics', 'Multilingual Publishing', 'Scientometrics'],
    downloadsByYear: { 2018: 720, 2019: 1140, 2020: 1090, 2021: 920, 2022: 760, 2023: 610, 2024: 480, 2025: 340, 2026: 120 },
    viewsByYear: { 2018: 1150, 2019: 1820, 2020: 1740, 2021: 1470, 2022: 1220, 2023: 980, 2024: 770, 2025: 540, 2026: 190 },
    recentDownloads: 38,
    recentViews: 65,
    citationsByYear: { 2018: 2, 2019: 8, 2020: 11, 2021: 10, 2022: 9, 2023: 7, 2024: 6, 2025: 4, 2026: 3 },
  },
  {
    submissionId: 901,
    title: 'Foundational Principles for Transparent Journal Statistics',
    authors: 'Marta Soler-Vidal, Sarah E. Jenkins',
    authorKeys: ['marta_soler', 'sarah_jenkins'],
    issueId: 2,
    sectionId: 5,
    sectionTitle: 'Editorial Notes',
    languageCode: 'en',
    datePublished: '2017-06-15',
    year: 2017,
    doi: '10.5555/ps.2017.1.1.901',
    urlPublished: '/article/view/901',
    oaType: 'diamond',
    topics: ['Scholarly Communication', 'Altmetrics', 'Open Science'],
    downloadsByYear: { 2017: 640, 2018: 980, 2019: 1120, 2020: 1040, 2021: 890, 2022: 750, 2023: 620, 2024: 510, 2025: 390, 2026: 140 },
    viewsByYear: { 2017: 1020, 2018: 1570, 2019: 1790, 2020: 1660, 2021: 1420, 2022: 1200, 2023: 990, 2024: 820, 2025: 620, 2026: 220 },
    recentDownloads: 40,
    recentViews: 70,
    citationsByYear: { 2017: 2, 2018: 7, 2019: 10, 2020: 11, 2021: 9, 2022: 8, 2023: 7, 2024: 6, 2025: 5, 2026: 3 },
  },
];

export const COUNTRY_USAGE_DATA: Array<{ country_code: string; country_name: string; total_access: number }> = [
  { country_code: 'ES', country_name: 'Spain', total_access: 38420 },
  { country_code: 'US', country_name: 'United States', total_access: 24890 },
  { country_code: 'MX', country_name: 'Mexico', total_access: 19540 },
  { country_code: 'BR', country_name: 'Brazil', total_access: 15320 },
  { country_code: 'CO', country_name: 'Colombia', total_access: 12870 },
  { country_code: 'AR', country_name: 'Argentina', total_access: 11450 },
  { country_code: 'GB', country_name: 'United Kingdom', total_access: 10290 },
  { country_code: 'DE', country_name: 'Germany', total_access: 8940 },
  { country_code: 'CL', country_name: 'Chile', total_access: 7680 },
  { country_code: 'FR', country_name: 'France', total_access: 6910 },
  { country_code: 'PE', country_name: 'Peru', total_access: 5840 },
  { country_code: 'CA', country_name: 'Canada', total_access: 5320 },
  { country_code: 'IT', country_name: 'Italy', total_access: 4890 },
  { country_code: 'NL', country_name: 'Netherlands', total_access: 4210 },
  { country_code: 'PT', country_name: 'Portugal', total_access: 3790 },
  { country_code: 'EC', country_name: 'Ecuador', total_access: 2940 },
  { country_code: 'JP', country_name: 'Japan', total_access: 2180 },
  { country_code: 'AU', country_name: 'Australia', total_access: 1950 },
  { country_code: 'ZA', country_name: 'South Africa', total_access: 1420 },
  { country_code: 'IN', country_name: 'India', total_access: 1290 },
  { country_code: 'PL', country_name: 'Poland', total_access: 920 },
  { country_code: 'SE', country_name: 'Sweden', total_access: 780 },
  { country_code: 'CH', country_name: 'Switzerland', total_access: 640 },
  { country_code: 'KR', country_name: 'South Korea', total_access: 480 },
];

export const AUTHORS_BY_COUNTRY_COUNTS: Array<{ country_code: string; country_name: string; total_count: number }> = [
  { country_code: 'ES', country_name: 'Spain', total_count: 118 },
  { country_code: 'MX', country_name: 'Mexico', total_count: 64 },
  { country_code: 'BR', country_name: 'Brazil', total_count: 52 },
  { country_code: 'AR', country_name: 'Argentina', total_count: 41 },
  { country_code: 'CO', country_name: 'Colombia', total_count: 35 },
  { country_code: 'GB', country_name: 'United Kingdom', total_count: 28 },
  { country_code: 'DE', country_name: 'Germany', total_count: 24 },
  { country_code: 'US', country_name: 'United States', total_count: 22 },
  { country_code: 'CL', country_name: 'Chile', total_count: 19 },
  { country_code: 'IT', country_name: 'Italy', total_count: 16 },
  { country_code: 'FR', country_name: 'France', total_count: 14 },
  { country_code: 'NL', country_name: 'Netherlands', total_count: 12 },
  { country_code: 'CA', country_name: 'Canada', total_count: 11 },
  { country_code: 'PT', country_name: 'Portugal', total_count: 9 },
  { country_code: 'ZA', country_name: 'South Africa', total_count: 7 },
  { country_code: 'JP', country_name: 'Japan', total_count: 6 },
];

export const AUTHORS_BY_INSTITUTION_COUNTS: Array<{ institution: string; total_count: number }> = [
  { institution: 'Universitat Rovira i Virgili', total_count: 42 },
  { institution: 'Universidad Nacional Autónoma de México', total_count: 29 },
  { institution: 'Universitat de Barcelona', total_count: 25 },
  { institution: 'Universidade de São Paulo', total_count: 21 },
  { institution: 'Universidad de Buenos Aires', total_count: 18 },
  { institution: 'Universidad de los Andes', total_count: 15 },
  { institution: 'University of Edinburgh', total_count: 13 },
  { institution: 'Humboldt-Universität zu Berlin', total_count: 11 },
  { institution: 'Leiden University', total_count: 9 },
  { institution: 'Università di Bologna', total_count: 8 },
  { institution: 'Université de Montréal', total_count: 7 },
  { institution: 'University of Michigan', total_count: 6 },
  { institution: 'Pontificia Universidad Católica de Chile', total_count: 5 },
  { institution: 'University of Cape Town', total_count: 4 },
  { institution: 'University of Tokyo', total_count: 3 },
];

export const REVIEWERS_BY_COUNTRY_COUNTS: Array<{ country_code: string; country_name: string; total_count: number }> = [
  { country_code: 'ES', country_name: 'Spain', total_count: 108 },
  { country_code: 'MX', country_name: 'Mexico', total_count: 57 },
  { country_code: 'CO', country_name: 'Colombia', total_count: 44 },
  { country_code: 'AR', country_name: 'Argentina', total_count: 36 },
  { country_code: 'BR', country_name: 'Brazil', total_count: 32 },
  { country_code: 'GB', country_name: 'United Kingdom', total_count: 27 },
  { country_code: 'DE', country_name: 'Germany', total_count: 21 },
  { country_code: 'US', country_name: 'United States', total_count: 19 },
  { country_code: 'IT', country_name: 'Italy', total_count: 15 },
  { country_code: 'CL', country_name: 'Chile', total_count: 14 },
  { country_code: 'NL', country_name: 'Netherlands', total_count: 11 },
  { country_code: 'FR', country_name: 'France', total_count: 10 },
  { country_code: 'PT', country_name: 'Portugal', total_count: 8 },
  { country_code: 'CA', country_name: 'Canada', total_count: 7 },
];

export const REVIEWERS_BY_INSTITUTION_COUNTS: Array<{ institution: string; total_count: number }> = [
  { institution: 'Universitat de Barcelona', total_count: 31 },
  { institution: 'Universitat Rovira i Virgili', total_count: 28 },
  { institution: 'Universidad Nacional Autónoma de México', total_count: 24 },
  { institution: 'Universidad de Antioquia', total_count: 19 },
  { institution: 'Universidade Estadual de Campinas', total_count: 16 },
  { institution: 'Universidad de Buenos Aires', total_count: 14 },
  { institution: 'University of Oxford', total_count: 12 },
  { institution: 'Freie Universität Berlin', total_count: 10 },
  { institution: 'Università degli Studi di Milano', total_count: 9 },
  { institution: 'University of Amsterdam', total_count: 8 },
  { institution: 'Universidad de Chile', total_count: 7 },
  { institution: 'Universidade do Porto', total_count: 5 },
  { institution: 'McGill University', total_count: 4 },
];

export const REVIEWERS: ReviewerRecord[] = [
  { id: 201, fullName: 'Dr. Adrià Casals-Roca', affiliation: 'Universitat de Barcelona', countryCode: 'ES', countryName: 'Spain', yearsActive: [2023, 2024, 2025, 2026] },
  { id: 202, fullName: 'Dra. Beatriz Navarro-Sánchez', affiliation: 'Universidad Complutense de Madrid', countryCode: 'ES', countryName: 'Spain', yearsActive: [2022, 2024, 2025, 2026] },
  { id: 203, fullName: 'Prof. Ricardo Herrera-Vega', affiliation: 'Universidad Nacional Autónoma de México', countryCode: 'MX', countryName: 'Mexico', yearsActive: [2021, 2023, 2025, 2026] },
  { id: 204, fullName: 'Dra. Juliana Restrepo-Mejía', affiliation: 'Universidad de Antioquia', countryCode: 'CO', countryName: 'Colombia', yearsActive: [2024, 2025, 2026] },
  { id: 205, fullName: 'Dr. Gabriel Costa-Oliveira', affiliation: 'Universidade Estadual de Campinas', countryCode: 'BR', countryName: 'Brazil', yearsActive: [2022, 2023, 2025] },
  { id: 206, fullName: 'Prof. Fiona MacLeod', affiliation: 'University of Oxford', countryCode: 'GB', countryName: 'United Kingdom', yearsActive: [2023, 2024, 2025, 2026] },
  { id: 207, fullName: 'Dr. Tobias Weber', affiliation: 'Freie Universität Berlin', countryCode: 'DE', countryName: 'Germany', yearsActive: [2024, 2025] },
  { id: 208, fullName: 'Dra. Valeria Morales-Paz', affiliation: 'Universidad de Buenos Aires', countryCode: 'AR', countryName: 'Argentina', yearsActive: [2022, 2024, 2025, 2026] },
  { id: 209, fullName: 'Prof. Chiara Rossi', affiliation: 'Università degli Studi di Milano', countryCode: 'IT', countryName: 'Italy', yearsActive: [2023, 2025] },
  { id: 210, fullName: 'Dr. Pieter De Vries', affiliation: 'University of Amsterdam', countryCode: 'NL', countryName: 'Netherlands', yearsActive: [2021, 2023, 2024, 2025] },
  { id: 211, fullName: 'Dra. Sofía Muñoz-Bravo', affiliation: 'Universidad de Chile', countryCode: 'CL', countryName: 'Chile', yearsActive: [2024, 2025, 2026] },
  { id: 212, fullName: 'Dr. João Almeida-Santos', affiliation: 'Universidade do Porto', countryCode: 'PT', countryName: 'Portugal', yearsActive: [2022, 2024, 2025] },
  { id: 213, fullName: 'Prof. Nathalie Tremblay', affiliation: 'McGill University', countryCode: 'CA', countryName: 'Canada', yearsActive: [2023, 2025, 2026] },
  { id: 214, fullName: 'Dr. Jordi Vidal-Font', affiliation: 'Universitat Rovira i Virgili', countryCode: 'ES', countryName: 'Spain', yearsActive: [2020, 2022, 2024, 2025, 2026] },
  { id: 215, fullName: 'Prof. Hannah Brooks', affiliation: 'University of Michigan', countryCode: 'US', countryName: 'United States', yearsActive: [2021, 2023, 2025] },
  { id: 216, fullName: 'Dr. Andrés Villalba-Cruz', affiliation: 'Universidad de los Andes', countryCode: 'CO', countryName: 'Colombia', yearsActive: [2022, 2024, 2025] },
];

/** Monthly editorial pipeline metrics 2015..2026 */
export const EDITORIAL_MONTHLY: EditorialMonthRecord[] = (() => {
  const rows: EditorialMonthRecord[] = [];
  const baseByYear: Record<number, { recv: number; pub: number; decl: number; proc: number }> = {
    2015: { recv: 4, pub: 2, decl: 2, proc: 0 },
    2016: { recv: 5, pub: 2, decl: 2, proc: 0 },
    2017: { recv: 6, pub: 3, decl: 3, proc: 0 },
    2018: { recv: 7, pub: 3, decl: 3, proc: 0 },
    2019: { recv: 8, pub: 4, decl: 4, proc: 0 },
    2020: { recv: 10, pub: 4, decl: 5, proc: 0 },
    2021: { recv: 11, pub: 5, decl: 5, proc: 0 },
    2022: { recv: 12, pub: 5, decl: 6, proc: 0 },
    2023: { recv: 13, pub: 5, decl: 7, proc: 1 },
    2024: { recv: 14, pub: 6, decl: 7, proc: 1 },
    2025: { recv: 15, pub: 6, decl: 7, proc: 2 },
    2026: { recv: 16, pub: 5, decl: 7, proc: 4 },
  };
  const now = new Date();
  const maxYear = now.getFullYear();
  const maxMonth = now.getMonth() + 1;

  for (let year = 2015; year <= maxYear; year++) {
    const base = baseByYear[year] || { recv: 12, pub: 5, decl: 6, proc: 1 };
    const endMonth = year === maxYear ? maxMonth : 12;
    for (let month = 1; month <= endMonth; month++) {
      const wave = (month % 3) - 1; // -1, 0, +1
      const received = Math.max(2, base.recv + (month % 4 === 0 ? 2 : wave));
      const declined = Math.max(1, Math.min(received - 1, base.decl + (month % 2 === 0 ? 1 : 0)));
      const inProcess = year >= 2024 ? Math.max(0, base.proc + (month % 3 === 0 ? 1 : 0)) : 0;
      const published = Math.max(1, received - declined - inProcess);
      rows.push({ year, month, received, published, declined, inProcess });
    }
  }
  return rows;
})();

export const FIRST_DECISIONS: FirstDecisionRecord[] = [
  { submission_id: 1068, date_submitted: '2026-01-14', date_decided: '2026-02-22', days_to_decision: 39, decision_key: 'accept', has_review: true, year: 2026 },
  { submission_id: 1065, date_submitted: '2026-01-09', date_decided: '2026-02-11', days_to_decision: 33, decision_key: 'revisions', has_review: true, year: 2026 },
  { submission_id: 1062, date_submitted: '2026-01-04', date_decided: '2026-01-13', days_to_decision: 9, decision_key: 'decline', has_review: false, year: 2026 },
  { submission_id: 1058, date_submitted: '2025-11-18', date_decided: '2025-12-29', days_to_decision: 41, decision_key: 'accept', has_review: true, year: 2025 },
  { submission_id: 1054, date_submitted: '2025-10-27', date_decided: '2025-12-03', days_to_decision: 37, decision_key: 'revisions', has_review: true, year: 2025 },
  { submission_id: 1051, date_submitted: '2025-10-05', date_decided: '2025-10-16', days_to_decision: 11, decision_key: 'decline', has_review: false, year: 2025 },
  { submission_id: 1047, date_submitted: '2025-09-12', date_decided: '2025-10-28', days_to_decision: 46, decision_key: 'accept', has_review: true, year: 2025 },
  { submission_id: 1044, date_submitted: '2025-08-21', date_decided: '2025-10-02', days_to_decision: 42, decision_key: 'revisions', has_review: true, year: 2025 },
  { submission_id: 1039, date_submitted: '2025-07-15', date_decided: '2025-08-19', days_to_decision: 35, decision_key: 'decline', has_review: true, year: 2025 },
  { submission_id: 1036, date_submitted: '2025-05-03', date_decided: '2025-06-14', days_to_decision: 42, decision_key: 'accept', has_review: true, year: 2025 },
  { submission_id: 1029, date_submitted: '2024-11-11', date_decided: '2024-12-19', days_to_decision: 38, decision_key: 'accept', has_review: true, year: 2024 },
  { submission_id: 1025, date_submitted: '2024-09-23', date_decided: '2024-11-05', days_to_decision: 43, decision_key: 'revisions', has_review: true, year: 2024 },
  { submission_id: 1019, date_submitted: '2024-08-08', date_decided: '2024-08-18', days_to_decision: 10, decision_key: 'decline', has_review: false, year: 2024 },
  { submission_id: 1015, date_submitted: '2024-06-19', date_decided: '2024-07-31', days_to_decision: 42, decision_key: 'accept', has_review: true, year: 2024 },
  { submission_id: 1007, date_submitted: '2024-03-14', date_decided: '2024-04-28', days_to_decision: 45, decision_key: 'revisions', has_review: true, year: 2024 },
  { submission_id: 998, date_submitted: '2023-10-02', date_decided: '2023-11-18', days_to_decision: 47, decision_key: 'accept', has_review: true, year: 2023 },
  { submission_id: 994, date_submitted: '2023-07-22', date_decided: '2023-08-03', days_to_decision: 12, decision_key: 'decline', has_review: false, year: 2023 },
  { submission_id: 985, date_submitted: '2023-04-11', date_decided: '2023-05-24', days_to_decision: 43, decision_key: 'revisions', has_review: true, year: 2023 },
];

export const ACCEPTANCE_PUBLICATIONS: AcceptancePublicationRecord[] = [
  { submission_id: 1041, date_submitted: '2025-10-08', date_published: '2026-02-15', days_to_publication: 130, has_review: true, year: 2026 },
  { submission_id: 1042, date_submitted: '2025-10-22', date_published: '2026-02-15', days_to_publication: 116, has_review: true, year: 2026 },
  { submission_id: 1043, date_submitted: '2025-11-01', date_published: '2026-02-15', days_to_publication: 106, has_review: true, year: 2026 },
  { submission_id: 1031, date_submitted: '2025-06-14', date_published: '2025-10-20', days_to_publication: 128, has_review: true, year: 2025 },
  { submission_id: 1032, date_submitted: '2025-06-29', date_published: '2025-10-20', days_to_publication: 113, has_review: true, year: 2025 },
  { submission_id: 1033, date_submitted: '2025-06-18', date_published: '2025-10-20', days_to_publication: 124, has_review: true, year: 2025 },
  { submission_id: 1034, date_submitted: '2025-07-07', date_published: '2025-10-20', days_to_publication: 105, has_review: false, year: 2025 },
  { submission_id: 1021, date_submitted: '2024-12-03', date_published: '2025-04-12', days_to_publication: 130, has_review: true, year: 2025 },
  { submission_id: 1022, date_submitted: '2024-12-16', date_published: '2025-04-12', days_to_publication: 117, has_review: true, year: 2025 },
  { submission_id: 1023, date_submitted: '2024-12-20', date_published: '2025-04-12', days_to_publication: 113, has_review: true, year: 2025 },
  { submission_id: 1011, date_submitted: '2024-06-25', date_published: '2024-11-05', days_to_publication: 133, has_review: true, year: 2024 },
  { submission_id: 1012, date_submitted: '2024-07-04', date_published: '2024-11-05', days_to_publication: 124, has_review: true, year: 2024 },
  { submission_id: 1013, date_submitted: '2024-09-10', date_published: '2024-11-05', days_to_publication: 56, has_review: false, year: 2024 },
  { submission_id: 1001, date_submitted: '2024-01-12', date_published: '2024-05-18', days_to_publication: 127, has_review: true, year: 2024 },
  { submission_id: 1002, date_submitted: '2024-01-25', date_published: '2024-05-18', days_to_publication: 114, has_review: true, year: 2024 },
  { submission_id: 991, date_submitted: '2023-06-20', date_published: '2023-11-10', days_to_publication: 143, has_review: true, year: 2023 },
  { submission_id: 992, date_submitted: '2023-07-02', date_published: '2023-11-10', days_to_publication: 131, has_review: true, year: 2023 },
];

export const CITATIONS_BY_COUNTRY: Array<{ country_code: string; country_name: string; citations_count: number }> = [
  { country_code: 'ES', country_name: 'Spain', citations_count: 312 },
  { country_code: 'US', country_name: 'United States', citations_count: 248 },
  { country_code: 'GB', country_name: 'United Kingdom', citations_count: 194 },
  { country_code: 'DE', country_name: 'Germany', citations_count: 162 },
  { country_code: 'BR', country_name: 'Brazil', citations_count: 138 },
  { country_code: 'MX', country_name: 'Mexico', citations_count: 124 },
  { country_code: 'NL', country_name: 'Netherlands', citations_count: 108 },
  { country_code: 'FR', country_name: 'France', citations_count: 95 },
  { country_code: 'CA', country_name: 'Canada', citations_count: 86 },
  { country_code: 'IT', country_name: 'Italy', citations_count: 74 },
  { country_code: 'CO', country_name: 'Colombia', citations_count: 63 },
  { country_code: 'AR', country_name: 'Argentina', citations_count: 58 },
  { country_code: 'AU', country_name: 'Australia', citations_count: 47 },
  { country_code: 'CH', country_name: 'Switzerland', citations_count: 39 },
  { country_code: 'JP', country_name: 'Japan', citations_count: 34 },
  { country_code: 'SE', country_name: 'Sweden', citations_count: 29 },
];

export const CITING_JOURNALS: CitingJournalRecord[] = [
  {
    id: 'https://openalex.org/S111111111',
    name: 'Scientometrics',
    issn: '0138-9130',
    type: 'journal',
    host_organization: 'Springer Nature',
    citations: 54,
    citations_by_year: { '2021': 4, '2022': 8, '2023': 12, '2024': 14, '2025': 11, '2026': 5 },
    cited_articles: [
      { id: 991, title: 'Citation Graph Completeness in Open Bibliographic Databases', authors: 'Anne van den Berg, Kenji Takahashi, David H. Park', year: 2023, citation_year: 2024, times_cited: 12, url: '/article/view/991' },
      { id: 991, title: 'Citation Graph Completeness in Open Bibliographic Databases', authors: 'Anne van den Berg, Kenji Takahashi, David H. Park', year: 2023, citation_year: 2025, times_cited: 9, url: '/article/view/991' },
      { id: 1021, title: 'Field-Weighted Citation Impact vs. Local Relevance in Regional Journals', authors: 'David H. Park, Anne van den Berg, Sarah E. Jenkins', year: 2025, citation_year: 2026, times_cited: 5, url: '/article/view/1021' },
      { id: 951, title: 'Preprint Adoption Dynamics and Journal Versioning Policies', authors: 'Kenji Takahashi, David H. Park, Claire Dubois-Laurent', year: 2021, citation_year: 2023, times_cited: 10, url: '/article/view/951' },
    ],
  },
  {
    id: 'https://openalex.org/S222222222',
    name: 'Profesional de la Información',
    issn: '1386-6710',
    type: 'journal',
    host_organization: 'Ediciones Profesionales de la Información',
    citations: 46,
    citations_by_year: { '2021': 3, '2022': 7, '2023': 10, '2024': 12, '2025': 10, '2026': 4 },
    cited_articles: [
      { id: 1022, title: 'Indicadores de uso público en plataformas editoriales OJS: un estudio comparado', authors: 'Marta Soler-Vidal, Lucas Ferreira-Lima', year: 2025, citation_year: 2025, times_cited: 8, url: '/article/view/1022' },
      { id: 1012, title: 'Publicación diamante en Iberoamérica: costes reales y alianzas institucionales', authors: 'Paula Torres-Castro, Carlos Mendoza-Ruiz, Mateo Silva-Rojas', year: 2024, citation_year: 2025, times_cited: 7, url: '/article/view/1012' },
      { id: 941, title: 'ORCID, ROR, and DOI Synchronization in University Journal Hosting', authors: 'Marta Soler-Vidal, David H. Park', year: 2021, citation_year: 2024, times_cited: 9, url: '/article/view/941' },
    ],
  },
  {
    id: 'https://openalex.org/S333333333',
    name: 'Quantitative Science Studies',
    issn: '2641-3337',
    type: 'journal',
    host_organization: 'MIT Press',
    citations: 38,
    citations_by_year: { '2022': 5, '2023': 9, '2024': 11, '2025': 9, '2026': 4 },
    cited_articles: [
      { id: 991, title: 'Citation Graph Completeness in Open Bibliographic Databases', authors: 'Anne van den Berg, Kenji Takahashi, David H. Park', year: 2023, citation_year: 2024, times_cited: 11, url: '/article/view/991' },
      { id: 1021, title: 'Field-Weighted Citation Impact vs. Local Relevance in Regional Journals', authors: 'David H. Park, Anne van den Berg, Sarah E. Jenkins', year: 2025, citation_year: 2026, times_cited: 4, url: '/article/view/1021' },
      { id: 971, title: 'Implementing FAIR Data Principles Across Interdisciplinary Social Science Archives', authors: 'Daniel C. Okafor, Hans-Peter Richter, Sarah E. Jenkins', year: 2022, citation_year: 2023, times_cited: 8, url: '/article/view/971' },
    ],
  },
  {
    id: 'https://openalex.org/S444444444',
    name: 'Learned Publishing',
    issn: '0953-1513',
    type: 'journal',
    host_organization: 'Wiley',
    citations: 31,
    citations_by_year: { '2021': 2, '2022': 5, '2023': 7, '2024': 8, '2025': 6, '2026': 3 },
    cited_articles: [
      { id: 1001, title: 'Measuring Reviewer Workload and Turnaround Fairness Across Disciplines', authors: 'Sarah E. Jenkins, David H. Park, Claire Dubois-Laurent', year: 2024, citation_year: 2025, times_cited: 6, url: '/article/view/1001' },
      { id: 1011, title: 'Collaborative Funding Frameworks for Non-APC Academic Journals', authors: 'Hans-Peter Richter, Anne van den Berg, Daniel C. Okafor', year: 2024, citation_year: 2025, times_cited: 5, url: '/article/view/1011' },
    ],
  },
  {
    id: 'https://openalex.org/S555555555',
    name: 'Revista Española de Documentación Científica',
    issn: '0210-0614',
    type: 'journal',
    host_organization: 'CSIC',
    citations: 27,
    citations_by_year: { '2020': 2, '2021': 3, '2022': 4, '2023': 6, '2024': 6, '2025': 4, '2026': 2 },
    cited_articles: [
      { id: 921, title: 'Interoperability Between Institutional Repositories and OJS Installations', authors: 'Elena Martínez-Cano, Núria Puig-Ferrer, Marta Soler-Vidal', year: 2019, citation_year: 2023, times_cited: 6, url: '/article/view/921' },
      { id: 911, title: 'Estudis bibliomètrics sobre la producció científica en llengües romàniques', authors: 'Núria Puig-Ferrer, Elena Martínez-Cano, Marco Bellini', year: 2018, citation_year: 2024, times_cited: 5, url: '/article/view/911' },
    ],
  },
  {
    id: 'https://openalex.org/S666666666',
    name: 'Journal of the Association for Information Science and Technology',
    issn: '2330-1635',
    type: 'journal',
    host_organization: 'Wiley',
    citations: 22,
    citations_by_year: { '2022': 3, '2023': 5, '2024': 6, '2025': 5, '2026': 3 },
    cited_articles: [
      { id: 971, title: 'Implementing FAIR Data Principles Across Interdisciplinary Social Science Archives', authors: 'Daniel C. Okafor, Hans-Peter Richter, Sarah E. Jenkins', year: 2022, citation_year: 2024, times_cited: 6, url: '/article/view/971' },
      { id: 1031, title: 'Multilingual Metadata Discovery in OpenAlex and Crossref Workflows', authors: 'Sarah E. Jenkins, Anne van den Berg, Marta Soler-Vidal', year: 2025, citation_year: 2026, times_cited: 3, url: '/article/view/1031' },
    ],
  },
  {
    id: 'https://openalex.org/S777777777',
    name: 'Transinformação',
    issn: '0103-3786',
    type: 'journal',
    host_organization: 'PUC-Campinas',
    citations: 18,
    citations_by_year: { '2022': 2, '2023': 4, '2024': 5, '2025': 5, '2026': 2 },
    cited_articles: [
      { id: 992, title: 'Redes de coautoría internacional y acceso abierto en revistas latinoamericanas', authors: 'Laura Gómez-Álvarez, Paula Torres-Castro, Lucas Ferreira-Lima', year: 2023, citation_year: 2024, times_cited: 5, url: '/article/view/992' },
      { id: 1023, title: 'Ciência Aberta e sustentabilidade financeira de periódicos universitários', authors: 'Lucas Ferreira-Lima, Mateo Silva-Rojas', year: 2025, citation_year: 2025, times_cited: 4, url: '/article/view/1023' },
    ],
  },
  {
    id: 'https://openalex.org/S888888888',
    name: 'LIBER Quarterly',
    issn: '2213-056X',
    type: 'journal',
    host_organization: 'Uopen Journals',
    citations: 15,
    citations_by_year: { '2023': 3, '2024': 5, '2025': 5, '2026': 2 },
    cited_articles: [
      { id: 961, title: 'Consortial Subscribe-to-Open Agreements: Lessons from Five European Libraries', authors: 'Hans-Peter Richter, Anne van den Berg', year: 2022, citation_year: 2024, times_cited: 5, url: '/article/view/961' },
      { id: 1041, title: 'Diamond Open Access Governance in European Public Universities', authors: 'Marta Soler-Vidal, Elena Martínez-Cano, Hans-Peter Richter', year: 2026, citation_year: 2026, times_cited: 2, url: '/article/view/1041' },
    ],
  },
];

export const CITING_INSTITUTIONS: CitingInstitutionRecord[] = [
  { name: 'Universitat de Barcelona', country_code: 'ES', country_name: 'Spain', type: 'education', citations: 62, citations_by_year: { '2023': 14, '2024': 20, '2025': 19, '2026': 9 } },
  { name: 'Leiden University', country_code: 'NL', country_name: 'Netherlands', type: 'education', citations: 54, citations_by_year: { '2023': 12, '2024': 18, '2025': 16, '2026': 8 } },
  { name: 'Universidad Nacional Autónoma de México', country_code: 'MX', country_name: 'Mexico', type: 'education', citations: 48, citations_by_year: { '2023': 11, '2024': 15, '2025': 15, '2026': 7 } },
  { name: 'University of Edinburgh', country_code: 'GB', country_name: 'United Kingdom', type: 'education', citations: 41, citations_by_year: { '2023': 9, '2024': 14, '2025': 12, '2026': 6 } },
  { name: 'Universidade de São Paulo', country_code: 'BR', country_name: 'Brazil', type: 'education', citations: 37, citations_by_year: { '2023': 8, '2024': 12, '2025': 11, '2026': 6 } },
];
