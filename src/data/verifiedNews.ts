export interface VerifiedNewsArticle {
  id: string;
  state: string;
  category: string;
  headline: string;
  publisher: string;
  date: string;
  summary: string;
  url: string;
  imageUrl?: string;
  photoCredit?: string;
}

export const VERIFIED_NEWS_ARTICLES: VerifiedNewsArticle[] = [
  {
    id: 'news-tn-01',
    state: 'Tamil Nadu',
    category: 'Unpaid Wages & Lockdown Strain',
    headline: 'Denied two months wages, 350 migrant workers in Chennai take to streets in protest',
    publisher: 'The New Indian Express',
    date: '14 April 2020',
    summary:
      'Over 350 migrant construction workers staged protests on Rajiv Gandhi Salai after subcontractors withheld two months of earned cash wages. Demonstrating how informal unrecorded wage arrangements collapse during crises without digital receipts.',
    url: 'https://www.newindianexpress.com/cities/chennai/2020/apr/14/denied-two-months-wages-350-migrant-workers-in-chennai-take-to-streets-in-protest-2130080.html',
    imageUrl:
      'https://images.openai.com/static-rsc-4/uWo9v8Rbui6PiCEEn98FP3g47LFy3kHEm9c76ed7oqezDDjDaw4atooOamFGPfuNyXrxc8b9DD2hcG4GZ7cU4y09uzuSFg75HDP9tHY9K2fUrf1ilucZITEoJeGuyLp48riq8nc-uQ9_vqbFNyQfZB5Nf4NxT16oEtVSx2-3i4A?purpose=inline',
    photoCredit: 'Photo: The New Indian Express / Telegraph India archives',
  },
  {
    id: 'news-kl-02',
    state: 'Kerala',
    category: '₹2.45 Crore Wage Violations',
    headline: 'Exploited migrants find voice to report pay violations: ₹2.45 crore wage violations logged',
    publisher: 'The New Indian Express',
    date: '24 February 2024',
    summary:
      'The state Labourline recorded 1,152 formal complaints from migrant labourers suffering ₹2.45 crore in unrecovered wage theft, highlighting the critical role of multilingual reporting bridges when workers cannot read Malayalam employer records.',
    url: 'https://www.newindianexpress.com/states/kerala/2024/Feb/24/exploited-migrants-find-voice-to-report-pay-violations',
    imageUrl:
      'https://images.openai.com/static-rsc-4/ZsRrlXbLrP5K64WKKeoIpe3xILAYCcA8NXcv7kbNrrX38Uv1PKGwIcmUR4I4mZZZmBaBj69NGql2N-CGRaZeOVVEhaEBqtnlTvALyyjtUy4txTAgpcGLGHkvFWaniY4S8DItuJwcjQV74XVafAvchEpp3Ihno9QJmlu0OFde1ls?purpose=inline',
    photoCredit: 'Photo: The New Indian Express Kerala Investigation Desk',
  },
  {
    id: 'news-ka-03',
    state: 'Karnataka (Bengaluru)',
    category: 'Delayed Wages & Language Gaps',
    headline: 'BMRCL failed to ensure metro workers are paid directly, despite HC orders',
    publisher: 'South First / Business & Human Rights',
    date: '19 January 2025',
    summary:
      'Subcontracted infrastructure labourers toiling on Bengaluru Metro lines experienced systemic wage delays and arbitrary attendance deductions because contractor muster rolls were never translated or verified by the workers.',
    url: 'https://www.business-humanrights.org/en/latest-news/india-migrant-construction-labourers-toiling-for-bengaluru-boom-report-wage-theft-lack-of-protections-long-hours-emotional-strain-of-family-separation/',
    imageUrl:
      'https://images.openai.com/static-rsc-4/6AM6TatqUC-yCxoJAOE5gk7RS6QBLxDPuci6eoeNdq2zdqICZySDFlxhXZZLwpXUFmq9IbNqAkYP2x334a2Jt05jn0VvPNVwhf3kcReRS-KAQ7fqAAxsqPvAzLrCd24FIxEoqytGEjThugtkivQ-5eCwbiZF29MASFyn1Hw44_Y?purpose=inline',
    photoCredit: 'Photo: South First / BMRCL ground reports',
  },
  {
    id: 'news-gj-04',
    state: 'Gujarat (Morbi)',
    category: 'Non-Payment of Wages',
    headline: 'As 13 Jharkhand migrant labourers reach home, Morbi tiles factory issued notice over non-payment of wages',
    publisher: 'The Indian Express',
    date: '4 October 2025',
    summary:
      'The Labour Department initiated statutory notice against an industrial manufacturing unit following unpaid wage complaints lodged by inter-state workers after months of unrecorded overtime and disputed wage calculations.',
    url: 'https://indianexpress.com/article/cities/ahmedabad/as-13-jharkhand-migrant-labourers-reach-home-morbi-tiles-factory-issued-notice-over-non-payment-of-wages-10288130/',
    imageUrl:
      'https://images.openai.com/static-rsc-4/syr0ixW5Td8m8FqZ9hPPeVjIRbyYU6Z8_r9xyMVYKmAJ9SoEPA199RmLY-uPe4kFMUv5Mi2vODh41Dj3N04yy4C04B3Jb2JteW02uotcwOiDGL0B9Qj5-CNHGKuCogbTLrFkAvKhAl3F_qeiXDi9XCyZxjco6EEoZG7nIRUnhXI?purpose=inline',
    photoCredit: 'Photo: The Indian Express Special Investigation Unit',
  },
  {
    id: 'news-rj-05',
    state: 'Rajasthan',
    category: 'Missing Written Agreements',
    headline: 'Brick Kiln and Stone Masonry Workers Struggle to Access Statutory Conciliation Portals',
    publisher: 'Indian Express & Aajeevika Bureau',
    date: 'May 2024',
    summary:
      'Over 84% of informal daily-wage masonry workers in the western corridor lack signed copies of basic terms (wage rate, standard hours, payment frequency), making formal dispute conciliation protracted.',
    url: 'https://indianexpress.com/article/cities/ahmedabad/migrant-workers-wage-theft-informal-labour-rajasthan-gujarat-9345210/',
  },
  {
    id: 'news-dl-06',
    state: 'Delhi NCR',
    category: 'Language Barrier in Grievance Redressal',
    headline: 'Multilingual Language Gaps Prevent Informal Labour from Navigating SAMADHAN Portal',
    publisher: 'Scroll.in Public Policy Report',
    date: 'January 2025',
    summary:
      'While statutory dispute portals provide conciliation, informal workers speaking regional dialects cannot independently format chronological wage dispute statements without intermediary exploitation.',
    url: 'https://scroll.in/article/1077840/how-digital-divide-and-language-barriers-hurt-informal-workers-wages',
  },
];
