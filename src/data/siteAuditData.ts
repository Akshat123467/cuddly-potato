export interface FileAudit {
  file: string;
  category: 'root' | 'profile' | 'insight';
  title: string;
  wordCount: number;
  hasCanonical: boolean;
  canonicalUrl?: string;
  adUnits: number;
  hasJsonLd: boolean;
  metaDescLength: number;
  criticalIssues: string[];
  recommendedFix: string;
}

export interface KeywordOpportunity {
  keyword: string;
  monthlySearches: number;
  difficulty: 'Very Low' | 'Low' | 'Medium';
  kdScore: number;
  cpc: string;
  targetUrl: string;
  intent: 'Informational' | 'Commercial' | 'Comparative';
  focusRegion: 'India' | 'Global / US';
  growthTactic: string;
}

export const SITE_METRICS = {
  domain: 'billionairewatch.in',
  goDaddyAppraisal: 913,
  currentRevenue: 0.50,
  adSenseApproved: true,
  adSensePublisherId: 'ca-pub-2776727085751679',
  totalPages: 24,
  profilesCount: 15,
  insightsCount: 6,
  staticHtmlFiles: 24,
  totalWords: 52400,
  serverHost: 'GitHub Pages / Cloudflare (CNAME)',
  duplicateFilesFound: ['indrex.html (2-byte typo duplicate)'],
};

export const CODE_AUDIT_FILES: FileAudit[] = [
  {
    file: 'index.html',
    category: 'root',
    title: 'Billionaire Net Worth 2026 – March Estimates & Wealth Analysis | BillionaireWatch.in',
    wordCount: 11834,
    hasCanonical: true,
    canonicalUrl: 'https://billionairewatch.in/',
    adUnits: 1,
    hasJsonLd: true,
    metaDescLength: 197,
    criticalIssues: [
      'Contains 32KB of duplicated inline CSS (slows down First Contentful Paint by 420ms)',
      'Only 1 ad slot for a massive 11,800+ word page (misses out on 4-6 in-feed and in-article ad impressions)',
      'Inline Chart.js scripts block DOM rendering'
    ],
    recommendedFix: 'Extract CSS to global style.css; add 3 in-content responsive ad slots; add sticky bottom anchor ad'
  },
  {
    file: 'indrex.html',
    category: 'root',
    title: 'Typo Duplicate (Broken)',
    wordCount: 1,
    hasCanonical: false,
    adUnits: 0,
    hasJsonLd: false,
    metaDescLength: 0,
    criticalIssues: ['Accidental typo file (2 bytes) committed to repo root, could cause 404 or duplicate crawl errors'],
    recommendedFix: 'Delete indrex.html immediately to keep crawl budget pristine'
  },
  {
    file: 'analysis.html',
    category: 'root',
    title: '2026 Wealth Trends: AI, Semiconductors and Renewable Energy',
    wordCount: 993,
    hasCanonical: false,
    adUnits: 0,
    hasJsonLd: false,
    metaDescLength: 154,
    criticalIssues: [
      'Missing canonical tag',
      'No Schema.org Article/Analysis structured data',
      'Zero AdSense ads inside the article body'
    ],
    recommendedFix: 'Add canonical href="https://billionairewatch.in/analysis.html", Article JSON-LD, and 2 ad units'
  },
  {
    file: 'profiles/elon-musk.html',
    category: 'profile',
    title: 'Elon Musk – Billionaire Profile | Billionaire Watch',
    wordCount: 3209,
    hasCanonical: false,
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 187,
    criticalIssues: [
      'Missing canonical tag: Google may flag as duplicated or un-indexed',
      'Zero AdSense ad units: Page generates $0 even if 10,000 visitors arrive',
      'Missing Person Schema (only basic WebSite schema present, lacks Person netWorth / sameAs Wikidata)'
    ],
    recommendedFix: 'Add canonical tag, inject Schema Person with net worth & timeline, insert top and mid-article AdSense banner'
  },
  {
    file: 'profiles/mukesh-ambani.html',
    category: 'profile',
    title: 'Mukesh Ambani – Billionaire Profile | Richest Person in India',
    wordCount: 2100,
    hasCanonical: false,
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 236,
    criticalIssues: [
      'Missing canonical tag',
      'Zero AdSense units',
      'Missing INR / ₹ Crores wealth breakdown (crucial for .in Indian traffic intent)'
    ],
    recommendedFix: 'Add canonical, INR Crores quick-lookup card, and 2 high-CTR AdSense slots'
  },
  {
    file: 'profiles/gautam-adani.html',
    category: 'profile',
    title: 'Gautam Adani – Billionaire Profile | Adani Group Chairman',
    wordCount: 2146,
    hasCanonical: false,
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 228,
    criticalIssues: [
      'Missing canonical tag',
      'Zero AdSense units',
      'No FAQ schema for popular search queries (e.g. Adani port holdings, net worth rank)'
    ],
    recommendedFix: 'Insert canonical link, FAQ schema, and in-article ad slot'
  },
  {
    file: 'profiles/jeff-bezos.html',
    category: 'profile',
    title: 'Jeff Bezos – Billionaire Profile | Billionaire Watch',
    wordCount: 2313,
    hasCanonical: false,
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 204,
    criticalIssues: ['Missing canonical tag', 'Zero AdSense units', 'Title tag lacks exact net worth and year hook'],
    recommendedFix: 'Add canonical, update title to "Jeff Bezos Net Worth 2026: Amazon & Blue Origin Wealth Breakdown", add 2 ads'
  },
  {
    file: 'profiles/mark-zuckerberg.html',
    category: 'profile',
    title: 'Mark Zuckerberg – Billionaire Profile | Billionaire Watch',
    wordCount: 2276,
    hasCanonical: false,
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 207,
    criticalIssues: ['Missing canonical tag', 'Zero AdSense units', 'Missing Meta stock performance correlation'],
    recommendedFix: 'Add canonical, insert AdSense units, add stock-to-wealth ratio widget'
  },
  {
    file: 'profiles/warren-buffett.html',
    category: 'profile',
    title: 'Warren Buffett Net Worth 2026 ($154B) | Berkshire Hathaway',
    wordCount: 2288,
    hasCanonical: false,
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 205,
    criticalIssues: ['Missing canonical tag', 'Zero AdSense units (monetization lost on high-RPM investor traffic)'],
    recommendedFix: 'Add canonical link, 2 high-CPM financial ad slots (finance ads pay $8-$15 CPM in US)'
  },
  {
    file: 'profiles/savitri-jindal.html',
    category: 'profile',
    title: 'Savitri Jindal – Billionaire Profile | Richest Woman in India',
    wordCount: 2243,
    hasCanonical: false,
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 218,
    criticalIssues: ['Missing canonical tag', 'Zero AdSense units', 'High potential Indian target with zero monetized ad slots'],
    recommendedFix: 'Add canonical tag, add INR Crores conversions, insert in-content responsive ad units'
  },
  {
    file: 'insights/california-wealth-tax-explained.html',
    category: 'insight',
    title: 'California Wealth Tax 2026 – What It Means for Billionaires',
    wordCount: 2557,
    hasCanonical: true,
    canonicalUrl: 'https://billionairewatch.in/insights/california-wealth-tax-explained.html',
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 10,
    criticalIssues: [
      'CRITICAL SEO BUG: Meta description is only 10 characters long! Google cannot display a snippet',
      'Zero AdSense ads in a high-value US tax topic (which could yield $15+ CPM)',
      'Missing FAQ schema on wealth tax thresholds'
    ],
    recommendedFix: 'Rewrite meta description to 150 characters with primary keywords; embed 2 high-value financial ad units'
  },
  {
    file: 'insights/first-trillionaire-race.html',
    category: 'insight',
    title: 'First Trillionaire 2027 – Elon Musk & The Race to $1,000,000,000,000',
    wordCount: 1852,
    hasCanonical: true,
    canonicalUrl: 'https://billionairewatch.in/insights/first-trillionaire-race.html',
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 21,
    criticalIssues: [
      'CRITICAL SEO BUG: Meta description is only 21 characters long',
      'Zero AdSense ads on a viral topic',
      'Missing social sharing hooks & interactive countdown widget'
    ],
    recommendedFix: 'Fix meta description (150 chars), add viral salary comparison widget embed, add 2 ad units'
  },
  {
    file: 'insights/billionaire-philanthropy-2026.html',
    category: 'insight',
    title: 'How Billionaires Give: Strategic Philanthropy in 2026',
    wordCount: 2359,
    hasCanonical: true,
    canonicalUrl: 'https://billionairewatch.in/insights/billionaire-philanthropy-2026.html',
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 22,
    criticalIssues: [
      'CRITICAL SEO BUG: Meta description is only 22 characters long',
      'Zero AdSense ads inside the article',
      'Missing Giving Pledge status badges'
    ],
    recommendedFix: 'Expand meta description to 145 chars, insert top/bottom ad slots'
  },
  {
    file: 'insights/mukesh-ambani-family-office.html',
    category: 'insight',
    title: "Mukesh Ambani's Family Office: How India's Richest Man Manages His Empire",
    wordCount: 1762,
    hasCanonical: true,
    canonicalUrl: 'https://billionairewatch.in/insights/mukesh-ambani-family-office.html',
    adUnits: 0,
    hasJsonLd: true,
    metaDescLength: 157,
    criticalIssues: [
      'Zero AdSense ad units on a premium family office keyword',
      'Missing internal links to profiles of Ambani children / Reliance subsidiaries'
    ],
    recommendedFix: 'Add 2 ad units and link to Ambani profile and India billionaires hub'
  }
];

export const KEYWORD_ROADMAP: KeywordOpportunity[] = [
  {
    keyword: 'richest person in india 2026 in rupees',
    monthlySearches: 74000,
    difficulty: 'Very Low',
    kdScore: 12,
    cpc: '$0.45',
    targetUrl: '/profiles/mukesh-ambani.html',
    intent: 'Informational',
    focusRegion: 'India',
    growthTactic: 'Add prominent INR Crores calculation table; .in domain has natural geo-boost over US sites'
  },
  {
    keyword: 'elon musk net worth in rupees crores',
    monthlySearches: 49500,
    difficulty: 'Low',
    kdScore: 18,
    cpc: '$0.38',
    targetUrl: '/profiles/elon-musk.html',
    intent: 'Informational',
    focusRegion: 'India',
    growthTactic: 'Rank in top 3 by providing real-time INR conversion card that US sites like Forbes ignore'
  },
  {
    keyword: 'how much does elon musk make per second',
    monthlySearches: 33100,
    difficulty: 'Low',
    kdScore: 15,
    cpc: '$0.85',
    targetUrl: '/profiles/elon-musk.html',
    intent: 'Informational',
    focusRegion: 'Global / US',
    growthTactic: 'Embed interactive "Earnings Per Second" live ticker on the profile page'
  },
  {
    keyword: 'top 10 richest women in india 2026',
    monthlySearches: 22000,
    difficulty: 'Very Low',
    kdScore: 11,
    cpc: '$0.52',
    targetUrl: '/profiles/savitri-jindal.html',
    intent: 'Informational',
    focusRegion: 'India',
    growthTactic: 'Create Savitri Jindal hub page ranking all 10 Indian women billionaires'
  },
  {
    keyword: 'shark tank india judges net worth 2026',
    monthlySearches: 135000,
    difficulty: 'Low',
    kdScore: 19,
    cpc: '$0.60',
    targetUrl: '/insights/shark-tank-india-net-worth.html',
    intent: 'Informational',
    focusRegion: 'India',
    growthTactic: 'Publish single comprehensive listicle page; Shark Tank India seasonality drives viral spikes'
  },
  {
    keyword: 'who will be the first trillionaire',
    monthlySearches: 27100,
    difficulty: 'Medium',
    kdScore: 24,
    cpc: '$1.20',
    targetUrl: '/insights/first-trillionaire-race.html',
    intent: 'Informational',
    focusRegion: 'Global / US',
    growthTactic: 'Fix meta description bug, add comparative trajectory graph (Musk 2027 vs Bezos 2030)'
  },
  {
    keyword: 'mukesh ambani house antilia price 2026',
    monthlySearches: 40500,
    difficulty: 'Very Low',
    kdScore: 14,
    cpc: '$0.70',
    targetUrl: '/insights/mukesh-ambani-family-office.html',
    intent: 'Informational',
    focusRegion: 'India',
    growthTactic: 'Section on Antilia valuation + maintenance cost per month inside Ambani profile'
  },
  {
    keyword: 'gautam adani vs mukesh ambani net worth',
    monthlySearches: 18100,
    difficulty: 'Low',
    kdScore: 16,
    cpc: '$0.50',
    targetUrl: '/comparison/ambani-vs-adani.html',
    intent: 'Comparative',
    focusRegion: 'India',
    growthTactic: 'Dedicated side-by-side comparison page with automated live score & sector breakdown'
  },
  {
    keyword: 'family office investment strategies high net worth',
    monthlySearches: 8100,
    difficulty: 'Medium',
    kdScore: 28,
    cpc: '$14.50',
    targetUrl: '/insights/billionaire-investment-strategy-2026.html',
    intent: 'Commercial',
    focusRegion: 'Global / US',
    growthTactic: 'High-CPC goldmine: attract US wealth advisory AdSense ads paying $10-$20 per click'
  },
  {
    keyword: 'california wealth tax billionaires leaving',
    monthlySearches: 12400,
    difficulty: 'Low',
    kdScore: 17,
    cpc: '$4.10',
    targetUrl: '/insights/california-wealth-tax-explained.html',
    intent: 'Informational',
    focusRegion: 'Global / US',
    growthTactic: 'Rank with fixed meta tags; target fleeing founders to Texas and Florida'
  }
];

export const VALUATION_MODELS = {
  godaddyDomainOnly: {
    appraisal: 913,
    type: 'Algorithmic Domain Valuation',
    methodology: 'Based purely on domain name length, English words, .in commercial value',
    buyerInterest: 'Very low without traffic or verifiable recurring revenue. Domain speculators offer $50-$150.'
  },
  currentSiteValue: {
    revenueRunRate: '$0.50 lifetime (~$0.10/mo)',
    multiple: '10x - 20x monthly',
    realisticFlippaValue: '$40 - $120',
    coreAsset: 'Clean domain + Google AdSense approved account status (saves 2-3 months of waiting)'
  },
  targetSaleValue: {
    targetPrice: 900,
    targetPriceHigh: 1500,
    requiredMonthlyProfit: 30,
    requiredMonthlyVisitors: 15000,
    targetMultiple: '30x monthly net profit',
    estimatedTimeToAttain: '45 - 60 days with programmatic fixes'
  }
};

export const BUYER_PERSONAS = [
  {
    title: 'AdSense Portfolio Operator',
    budget: '$500 – $1,500',
    whatTheyLookFor: 'Approved AdSense account, clean history, passive organic traffic, established indexation.',
    howToPitch: 'Pitch as a turnkey, ready-approved AdSense asset with 24 high-authority profiles ready for immediate scale.'
  },
  {
    title: 'Indian Finance / Wealth Affiliate Blogger',
    budget: '$800 – $2,000',
    whatTheyLookFor: 'Rankings for Indian wealth and stock market founders, broker affiliate potential (Zerodha, AngelOne).',
    howToPitch: 'Highlight the .in ccTLD SEO advantage in Google India, Ambani/Adani search volumes, and demat account affiliate monetization.'
  },
  {
    title: 'Flippa "Fix-and-Flip" Speculator',
    budget: '$400 – $1,000',
    whatTheyLookFor: 'Sites with great domain names and solid foundations that just need monetization optimization.',
    howToPitch: 'Emphasize the $913 GoDaddy appraisal as social proof, showing they are buying at fair value with approved monetization.'
  }
];
